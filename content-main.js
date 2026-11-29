// Selectra - MAIN World Controller (MV3)
// Runs in the webpage context at document_start to defeat JS-level protection scripts:
// 1. Hooks Event.prototype.preventDefault & EventTarget.prototype.addEventListener dynamically
// 2. Anti-Clipboard Poisoning: Protects selected text from injected spam / "Read more at" links
// 3. Anti-Selection Stripping: Prevents scripts from wiping user selection via removeAllRanges()
// 4. Anti-Debugger / Anti-DevTools: Neutralizes infinite debugger loops & console.clear() spam
// 5. Stubs known anti-copy global functions (disable_copy, wpcp, nocontext, etc.)
// 6. Silences alert() when alert blocking is enabled (confirm() and prompt() are never touched)
// 7. A message-port bridge to the content script that only the two scripts hold: the page can neither see nor forge it
//
// Everything is gated by `state` and does nothing until the content script has delivered the user's settings. The patched functions
// answer toString(), name and length like the natives they replace, and Function itself is replaced only when the keyboard protection is on.

(function () {
  'use strict';

  const state = {
    rightClick: false,
    copy: false,
    clipboard: false,
    edit: false,
    alert: false,
    dragDrop: false,
    keyboard: false,
    antiDebugger: false,
    scrollbar: false,
    print: false,
    tabActive: false
  };

  const nativePreventDefault = Event.prototype.preventDefault;
  const nativeStopImmediatePropagation = Event.prototype.stopImmediatePropagation;
  const nativeAddEventListener = EventTarget.prototype.addEventListener;
  const nativeRemoveEventListener = EventTarget.prototype.removeEventListener;
  const nativeSetData = DataTransfer.prototype.setData;
  const nativeRemoveAllRanges = Selection.prototype.removeAllRanges;
  const nativeEmpty = Selection.prototype.empty;
  const nativeCollapse = Selection.prototype.collapse;
  const nativeCollapseToEnd = Selection.prototype.collapseToEnd;
  const nativeCollapseToStart = Selection.prototype.collapseToStart;
  const nativeRemoveRange = Selection.prototype.removeRange;
  const nativeFunction = window.Function;
  const nativeFunctionPrototype = nativeFunction.prototype;
  const nativeFunctionToString = nativeFunctionPrototype.toString;
  const nativeSetTimeout = window.setTimeout;
  const nativeSetInterval = window.setInterval;
  const nativeConsoleClear = console.clear;
  const nativePrint = window.print;
  const nativeAttachShadow = Element.prototype.attachShadow;
  const nativeClosest = Element.prototype.closest;
  let pagePrint = null; // the page's own window.print while the native one stands in for it (Print Unlock)
  // A form's controls show up as properties of the form: with a control named "closest", form.closest is that control and not a function (and a page can replace the method too).
  // The element is asked with the native method, and a failure is "no match", so that the page's own call of preventDefault() never throws because of this script.
  const closestOf = (element, selector) => { try { return callWith(nativeClosest, element, selector); } catch { return null; } };

  // ─── Primordials ───
  // The calls this script depends on are taken now, before any page script can replace them.
  const reflectApply = Reflect.apply;
  const reflectConstruct = Reflect.construct;
  const uncurryThis = Function.prototype.bind.bind(Function.prototype.call);
  const weakMapGet = uncurryThis(WeakMap.prototype.get);
  const weakMapSet = uncurryThis(WeakMap.prototype.set);
  const mapGet = uncurryThis(Map.prototype.get);
  const mapSet = uncurryThis(Map.prototype.set);
  const mapDelete = uncurryThis(Map.prototype.delete);
  const mapHas = uncurryThis(Map.prototype.has);
  const mapClear = uncurryThis(Map.prototype.clear);
  const setAdd = uncurryThis(Set.prototype.add);
  const setClear = uncurryThis(Set.prototype.clear);
  const stringIncludes = uncurryThis(String.prototype.includes);
  const stringIndexOf = uncurryThis(String.prototype.indexOf);
  const arrayIncludes = uncurryThis(Array.prototype.includes);
  const arraySome = uncurryThis(Array.prototype.some);
  const arrayFilter = uncurryThis(Array.prototype.filter);
  const toPrimitiveString = String; // the one the page cannot replace later
  // Everything the hooks call at run time is a copy taken here: a page can replace Function.prototype.call and apply, Object.defineProperty, the Map
  // constructors and the like, and a hook that looked them up again would throw into the page's own calls (addEventListener, setTimeout, ...).
  const callWith = (fn, thisArg, ...args) => reflectApply(fn, thisArg, args); // fn.call(thisArg, ...args) without a lookup of Function.prototype.call
  const stringToLowerCase = uncurryThis(String.prototype.toLowerCase);
  const stringTrim = uncurryThis(String.prototype.trim);
  const objectDefineProperty = Object.defineProperty;
  const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  const objectGetPrototypeOf = Object.getPrototypeOf;
  const NativeProxy = Proxy;
  const NativeMap = Map;
  const NativeWeakMap = WeakMap;
  const NativeSet = Set;
  const NativeWeakRef = WeakRef;
  const nativePostMessage = window.postMessage;

  // The private bridge to the content script (see the end of this file).
  let mainPort = null;
  let established = false;

  // ─── Patched functions look native ───
  // Some page code (frameworks, polyfill loaders, hardened runtimes) checks whether a built-in is genuine by comparing it with what the browser
  // ships: toString(), name and length. A wrapper that fails that check makes such a page stop working, so the wrappers answer like the natives.
  // Every patched function is registered here together with the native it replaces.
  const nativeSources = new NativeWeakMap();
  const disguise = (wrapper, original) => {
    try {
      if (typeof wrapper !== 'function' || typeof original !== 'function') return wrapper;
      weakMapSet(nativeSources, wrapper, callWith(nativeFunctionToString, original));
      objectDefineProperty(wrapper, 'name', { value: original.name, configurable: true });
      objectDefineProperty(wrapper, 'length', { value: original.length, configurable: true });
    } catch {}
    return wrapper;
  };
  const maskedToString = function toString() {
    const disguised = weakMapGet(nativeSources, this);
    return disguised !== undefined ? disguised : reflectApply(nativeFunctionToString, this, []);
  };
  try {
    weakMapSet(nativeSources, maskedToString, callWith(nativeFunctionToString, nativeFunctionToString));
    objectDefineProperty(nativeFunctionPrototype, 'toString', { value: maskedToString, writable: true, configurable: true, enumerable: false });
  } catch {}

  // True once content.js has delivered the first SET_STATE. Page scripts that run before
  // that moment cannot be judged against the user's settings yet (see timer hooks below).
  let stateReceived = false;

  const originalGlobals = new NativeMap();
  let dialogOriginals = null;
  let guardCleanups = [];

  // ─── 0. Selection-blocking mousedown ───
  // Cancelling the default of a left-button mousedown stops text selection from starting ("no selection" scripts do this on
  // document/window/body). Page-wide handlers are ignored for that one case, and only on plain text: a slider, a menu or a
  // drag handle attaches its mousedown handler to its own element, so those keep working untouched.
  const INTERACTIVE_SELECTOR = 'a[href], button, input, select, textarea, label, summary, option, canvas, video, audio, iframe, embed, object, svg, [contenteditable]:not([contenteditable="false"]), [draggable="true"], [role="button"], [role="slider"], [role="scrollbar"], [role="tab"], [role="menuitem"], [role="textbox"], [role="spinbutton"], [role="separator"], [role="option"], [role="switch"], [role="checkbox"], [role="combobox"]';
  const isPlainTextTarget = (target) => target instanceof Element && closestOf(target, INTERACTIVE_SELECTOR) === null;
  const isGlobalTarget = (target) => target === window || target === document || target === document.documentElement || target === document.body;
  const cancelsSelection = (event) => state.copy && !!event && event.button === 0 && isPlainTextTarget(deepTarget(event));

  // ─── Surfaces the page itself owns ───
  // Editors and drawing tools handle copy, cut, keys, the wheel and the right button themselves, and cancel the browser's default to do it (a code
  // editor's Ctrl+S, a rich-text editor's copy event, a map's wheel zoom, a 3D camera on the right button). Neutralising those cancellations there
  // breaks the application, so on such a surface the page keeps its events. An attribute [contenteditable] counts, designMode does not (the Page
  // Editor turns that on for the whole document).
  const EDITOR_SURFACE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="application"], canvas, .monaco-editor, .cm-editor, .CodeMirror, .ProseMirror, .ql-editor';
  const APP_SURFACE = 'canvas, [role="application"]';
  const deepTarget = (event) => {
    try {
      const path = event.composedPath();
      if (path && path[0] instanceof Element) return path[0];
    } catch {}
    return event && event.target instanceof Element ? event.target : null;
  };
  const within = (target, selector) => {
    return !!target && closestOf(target, selector) !== null;
  };
  const DEV_KEYS = ['i', 'j', 'c', 'k', 'e'];
  // The letter a shortcut means, whatever the layout: the character itself when it is a Latin letter (QWERTY, AZERTY, Dvorak: Ctrl+C is the key that types "c"),
  // else the physical key (a Russian or Greek layout types "с", and Option on a Mac turns a letter into a symbol: the shortcut is still the key marked C).
  const shortcutLetter = (event) => {
    const key = stringToLowerCase(toPrimitiveString(event.key || ''));
    if (key.length === 1 && key >= 'a' && key <= 'z') return key;
    const code = toPrimitiveString(event.code || '');
    if (code.length === 4 && code[0] === 'K' && code[1] === 'e' && code[2] === 'y') return stringToLowerCase(code[3]); // "KeyC" (indexing, not a method the page could replace)
    return key;
  };
  const shortcutKind = (event) => {
    const key = shortcutLetter(event);
    // Ctrl or Cmd, but not with Alt: no browser shortcut has Alt in it (except Cmd+Option on a Mac, below), and AltGr on Windows and Linux is Ctrl and Alt together
    // (the keys it types, a Polish ć or ú, are not Ctrl+C or Ctrl+U)
    const ctrl = (event.ctrlKey || event.metaKey) && !event.altKey;
    const macDev = event.metaKey && event.altKey && arrayIncludes(['i', 'j', 'c', 'u'], key); // Cmd+Option+I, J, C (DevTools) and U (the source) on a Mac
    if (key === 'f12' || macDev || (ctrl && (key === 'u' || (event.shiftKey && arrayIncludes(DEV_KEYS, key))))) return 'dev';
    if (key === 'f5' || (ctrl && arrayIncludes(['s', 'c', 'a', 'x', 'v', 'p', 'r'], key))) return 'app';
    return null;
  };
  // Does the page keep this event, whatever the settings say?
  const pageKeeps = (type, event) => {
    const target = deepTarget(event);
    switch (type) {
      case 'copy': case 'cut': case 'selectstart': case 'wheel': case 'touchmove': case 'beforeinput':
        return within(target, EDITOR_SURFACE);
      case 'dragstart':
        return !(target instanceof HTMLImageElement || within(target, 'picture')); // only pictures are ours to free
      case 'mousedown': case 'pointerdown': case 'pointerup':
        return within(target, APP_SURFACE);
      case 'keydown': case 'keyup': case 'keypress':
        return shortcutKind(event) === 'app' && within(target, EDITOR_SURFACE);
      default:
        return false;
    }
  };

  // ─── 1. Hook Event.prototype.preventDefault ───
  // What a refusal is reported as (the kind of event only, never its content), at most every two seconds per kind: the content script keeps it as
  // evidence of the barrier, which the unlocker would otherwise hide.
  const ignoredAt = new NativeMap();
  const noteIgnored = (kind) => {
    if (!established || !mainPort) return;
    const now = performance.now();
    if (now - (mapGet(ignoredAt, kind) || -Infinity) < 2000) return;
    mapSet(ignoredAt, kind, now);
    try { mainPort.postMessage({ type: 'ignored', kind }); } catch {}
  };

  Event.prototype.preventDefault = function () {
    const type = this.type ? toPrimitiveString(this.type) : ''; // event names are case sensitive: a page's own "Copy" is not the browser's "copy"

    if (state.copy && type === 'mousedown' && this.button === 0 && isGlobalTarget(this.currentTarget) && isPlainTextTarget(deepTarget(this))) {
      noteIgnored('selectstart');
      return; // a page-wide mousedown handler must not stop text selection from starting
    }

    if (state.rightClick && (type === 'contextmenu' || ((type === 'mousedown' || type === 'pointerdown' || type === 'pointerup') && this.button === 2 && !pageKeeps(type, this)))) {
      noteIgnored('contextmenu');
      return; // Ignore website canceling right-click
    }

    if (state.copy && (type === 'copy' || type === 'cut' || type === 'selectstart') && !pageKeeps(type, this)) {
      noteIgnored(type === 'selectstart' ? 'selectstart' : 'copy');
      return; // Ignore website canceling text selection or copy
    }


    // Only dragstart, and only of a picture. dragover, dragenter and drop are what make a drop zone accept a file or a card: cancelling them is
    // how the page says "drop here", so they are never touched.
    if (state.dragDrop && type === 'dragstart' && !pageKeeps(type, this)) {
      return; // Ignore website canceling image drag
    }

    if (state.edit && type === 'beforeinput' && !pageKeeps(type, this)) {
      return; // Never allow sites to prevent user typing in designMode (an editor's own beforeinput handling is left alone)
    }

    if (state.scrollbar && (type === 'wheel' || type === 'touchmove') && !pageKeeps(type, this)) {
      return; // Ignore website canceling mouse wheel or touch scroll
    }

    if (state.scrollbar && (type === 'keydown' || type === 'keyup')) {
      const key = stringToLowerCase(toPrimitiveString(this.key || ''));
      if (arrayIncludes(['arrowdown', 'arrowup', 'pagedown', 'pageup', 'home', 'end', ' '], key)) {
        const target = deepTarget(this); // (a field inside a shadow tree: this.target is its host here)
        if (!(target instanceof Element && closestOf(target, 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'))) {
          return; // Ignore website canceling keyboard scroll
        }
      }
    }

    if (state.keyboard && (type === 'keydown' || type === 'keyup' || type === 'keypress')) {
      const kind = shortcutKind(this);
      if (kind === 'dev' || (kind === 'app' && !pageKeeps(type, this))) {
        return; // Ignore website canceling DevTools or copy shortcuts
      }
    }

    return reflectApply(nativePreventDefault, this, arguments);
  };

  // ─── 2. Hook EventTarget.prototype.addEventListener Dynamically ───
  // Evaluates state dynamically at EVENT runtime, completely eliminating race conditions!
  // listener -> EventTarget -> Map<"type:capture", wrappedFn>. The target level matters: the same
  // function is routinely attached to several elements, and each (target, type, capture) needs its
  // own wrapper so that removeEventListener on one target cannot orphan the wrapper on another.
  const wrappedListenerRegistry = new NativeWeakMap();

  const isObjectLike = (value) => (typeof value === 'object' && value !== null) || typeof value === 'function';
  // a listener is a function, or an object with a handleEvent() method
  const isListener = (listener) => typeof listener === 'function' || (isObjectLike(listener) && typeof listener.handleEvent === 'function');

  function getCaptureFlag(options) {
    return typeof options === 'boolean' ? options : !!(options && options.capture);
  }

  function getWrapperMap(listener, target, create) {
    let perTarget = weakMapGet(wrappedListenerRegistry, listener);
    if (!perTarget) {
      if (!create) return null;
      perTarget = new NativeWeakMap();
      weakMapSet(wrappedListenerRegistry, listener, perTarget);
    }
    let perKey = weakMapGet(perTarget, target);
    if (!perKey) {
      if (!create) return null;
      perKey = new NativeMap();
      weakMapSet(perTarget, target, perKey);
    }
    return perKey;
  }

  // Is this page listener to be skipped for this event, at the moment it would run?
  const skippedByState = (t, event) => {
    switch (t) {
      case 'contextmenu':
        return state.rightClick;
      case 'mousedown': case 'pointerdown': case 'pointerup':
        return state.rightClick && !!event && event.button === 2 && !pageKeeps(t, event);
      case 'copy': case 'cut': case 'selectstart':
        return state.copy && !pageKeeps(t, event);
      case 'dragstart':
        return state.dragDrop && !pageKeeps(t, event);
      case 'wheel': case 'touchmove':
        return state.scrollbar && !pageKeeps(t, event);
      case 'beforeprint':
        return state.print;
      case 'visibilitychange': case 'blur':
        return state.tabActive;
      case 'keydown': case 'keyup': case 'keypress': {
        if (!state.keyboard || !event) return false;
        const kind = shortcutKind(event);
        return kind === 'dev' || (kind === 'app' && !pageKeeps(t, event));
      }
      default:
        return false;
    }
  };

  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (typeof type === 'string' && isListener(listener) && isObjectLike(this)) {
      const t = type; // the browser matches event names exactly, so does this hook
      const isRightClick = t === 'contextmenu' || t === 'mousedown' || t === 'pointerdown' || t === 'pointerup';
      const isCopy = t === 'copy' || t === 'cut' || t === 'selectstart';
      const isDrag = t === 'dragstart';
      const isKey = t === 'keydown' || t === 'keyup' || t === 'keypress';
      const isScroll = t === 'wheel' || t === 'touchmove';
      const isPrint = t === 'beforeprint';
      const isTabWatch = t === 'visibilitychange' || (t === 'blur' && (this === window || this === document));

      if (isRightClick || isCopy || isDrag || isKey || isScroll || isPrint || isTabWatch) {
        const capture = getCaptureFlag(options);
        const mapKey = `${t}:${capture}`;
        const perListener = getWrapperMap(listener, this, true);
        const once = !!(options && typeof options === 'object' && options.once);

        let wrappedListener = mapGet(perListener, mapKey);
        if (!wrappedListener) {
          wrappedListener = function (event) {
            // Neutralize site blocker if feature is enabled at execution time!
            if (skippedByState(t, event)) return;
            if (once) { // `once` is kept by hand: the browser would use up a listener that was only SKIPPED
              try {
                callWith(nativeRemoveEventListener, this, type, wrappedListener, capture);
                mapDelete(perListener, mapKey);
              } catch {}
            }
            return typeof listener === 'function' ? reflectApply(listener, this, arguments) : reflectApply(listener.handleEvent, listener, arguments);
          };
          mapSet(perListener, mapKey, wrappedListener);
          // The browser drops a listener whose signal is aborted without telling this map. A wrapper left behind would still carry its `once`
          // when the page adds the same function again without one, and would remove itself after the first event.
          const signal = options && typeof options === 'object' ? options.signal : null;
          if (signal && typeof signal === 'object') {
            try {
              if (signal.aborted) mapDelete(perListener, mapKey);
              else callWith(nativeAddEventListener, signal, 'abort', () => { if (mapGet(perListener, mapKey) === wrappedListener) mapDelete(perListener, mapKey); }, { once: true });
            } catch {}
          }
        }

        return callWith(nativeAddEventListener, this, type, wrappedListener, once ? { ...options, once: false } : options);
      }
    }
    return callWith(nativeAddEventListener, this, type, listener, options);
  };

  // ─── 2b. Hook EventTarget.prototype.removeEventListener to match ───
  EventTarget.prototype.removeEventListener = function (type, listener, options) {
    if (typeof type === 'string' && isObjectLike(listener) && isObjectLike(this)) {
      const t = type;
      const mapKey = `${t}:${getCaptureFlag(options)}`;
      const perListener = getWrapperMap(listener, this, false);
      const wrappedListener = perListener ? mapGet(perListener, mapKey) : undefined;
      if (wrappedListener) {
        mapDelete(perListener, mapKey);
        return callWith(nativeRemoveEventListener, this, type, wrappedListener, options);
      }
    }
    return callWith(nativeRemoveEventListener, this, type, listener, options);
  };

  // ─── 3. Anti-Clipboard Poisoning (Pano Koruması) ───
  // Prevents sites from appending "Read more at:", "Kaynak: ..." or replacing user copy content
  let copyEventTarget = null; // where the browser's last copy or cut event went (set by noteClipboardEvent below)
  function isTamperedClipboardText(selected, data) {
    if (!selected || stringTrim(selected).length === 0 || typeof data !== 'string') return false;
    // A "Copy link" / "Copy code" button writes its own text through a copy event while some page text happens to be selected: that is the
    // button doing its job, not poisoning. (The focus is on the button after the click; a user's Ctrl+C has it on the page.)
    const active = document.activeElement;
    if (active && closestOf(active, 'button, [role="button"], a[href], summary')) return false;
    // An editor (a code editor, a rich-text box, a form field) writes the text of its own buffer: a line copied without a selection, lines that are not
    // drawn at the moment. That is not what the browser calls "selected", and cutting it down to that would damage what the person copied. The copy event's
    // target, the focused element and the selection say where the copy happens.
    const anchor = window.getSelection()?.anchorNode;
    const places = [copyEventTarget, active, anchor instanceof Element ? anchor : anchor && anchor.parentElement];
    if (arraySome(places, (place) => place instanceof Element && within(place, EDITOR_SURFACE))) return false;
    if (data === selected) return false;

    const lowerData = stringToLowerCase(data);
    const spamIndicators = [
      'http://', 'https://', '©', 'copyright', 'kaynak', 'read more', 'devamını oku',
      'tüm hakları', 'all rights', 'quelle:', 'source:', 'lire la suite', 'fuente:',
      'kopyalamak yasak', 'kopyalayamaz', 'copy disabled', 'cannot copy'
    ];

    // an indicator counts only when it is NEW: a page that copies a selection which itself holds an address or the word "source" has not added it
    const lowerSelected = stringToLowerCase(selected);
    const hasSpamPattern = arraySome(spamIndicators, (indicator) => stringIncludes(lowerData, indicator) && !stringIncludes(lowerSelected, indicator));
    const isAppendedWithExtra = data.length > selected.length + 10;
    const strippedOriginal = !stringIncludes(data, stringTrim(selected));

    return hasSpamPattern || isAppendedWithExtra || (strippedOriginal && selected.length > 5);
  }

  // Only writes that happen while the browser is dispatching a copy/cut event can be clipboard
  // poisoning. A "Copy link" button, a drag payload or a code editor writing outside such an
  // event must be left alone even if the user happens to have text selected.
  const CLIPBOARD_EVENT_WINDOW_MS = 300;
  let activeClipboardData = null;
  let clipboardWindowEnd = 0;

  const noteClipboardEvent = (event) => {
    if (!event.isTrusted) return; // a page can dispatch copy events itself; only the browser's own count
    activeClipboardData = event.clipboardData || null;
    copyEventTarget = deepTarget(event);
    clipboardWindowEnd = performance.now() + CLIPBOARD_EVENT_WINDOW_MS;
    callWith(nativeSetTimeout, window, () => {
      if (performance.now() >= clipboardWindowEnd) activeClipboardData = null;
    }, CLIPBOARD_EVENT_WINDOW_MS + 20);
  };
  callWith(nativeAddEventListener, window, 'copy', noteClipboardEvent, true);
  callWith(nativeAddEventListener, window, 'cut', noteClipboardEvent, true);

  const inClipboardEvent = () => performance.now() < clipboardWindowEnd;

  try {
    DataTransfer.prototype.setData = function (format, data) {
      if (
        state.clipboard &&
        this === activeClipboardData &&
        typeof format === 'string' && stringToLowerCase(format) === 'text/plain'
      ) {
        const selected = window.getSelection()?.toString();
        if (isTamperedClipboardText(selected, data)) {
          return callWith(nativeSetData, this, format, selected);
        }
      }
      return reflectApply(nativeSetData, this, arguments);
    };
  } catch {}

  try {
    const hookWriteText = (targetObj) => {
      if (!targetObj || typeof targetObj.writeText !== 'function') return;
      const nativeWriteText = targetObj.writeText;
      targetObj.writeText = function (text) {
        if (state.clipboard && inClipboardEvent() && typeof text === 'string') {
          const selected = window.getSelection()?.toString();
          if (isTamperedClipboardText(selected, text)) {
            return callWith(nativeWriteText, this, selected);
          }
        }
        return reflectApply(nativeWriteText, this, arguments);
      };
      disguise(targetObj.writeText, nativeWriteText);
    };

    if (window.Clipboard && window.Clipboard.prototype) {
      hookWriteText(window.Clipboard.prototype);
    }
    // navigator.clipboard inherits writeText from the prototype hooked above: a second wrapper around it would show the first one's code to the page
    // (disguise() reads the source of what it wraps) and add an own property no browser has. Only an object that does not inherit it is hooked.
    if (navigator.clipboard && !(window.Clipboard && window.Clipboard.prototype && navigator.clipboard.writeText === window.Clipboard.prototype.writeText)) {
      hookWriteText(navigator.clipboard);
    }
  } catch {}

  // ─── 4. Anti-Selection Stripping ───
  // Prevents sites from wiping the selection the person has made via removeAllRanges, empty, collapse, or removeRange. Not inside an editor: a
  // rich-text editor moves the selection all the time ("clear, then set") and stops working if that is refused, so where the selection or the
  // target of the call is in an editing surface the browser's own method runs.
  try {
    const inEditor = (node) => {
      try {
        const element = node instanceof Element ? node : (node && node.parentElement);
        return within(element, EDITOR_SURFACE);
      } catch { return false; }
    };
    const guardSelectionMethod = (name, nativeMethod, targetOf) => {
      if (!nativeMethod) return;
      Selection.prototype[name] = function () {
        if (state.copy) {
          const current = this.toString();
          if (current && current.length > 0) {
            const target = targetOf ? targetOf(arguments) : null;
            if (!(inEditor(this.anchorNode) || inEditor(this.focusNode) || inEditor(target))) return;
          }
        }
        return reflectApply(nativeMethod, this, arguments);
      };
    };
    guardSelectionMethod('removeAllRanges', nativeRemoveAllRanges, null);
    guardSelectionMethod('empty', nativeEmpty, null);
    guardSelectionMethod('collapse', nativeCollapse, (args) => args[0]);
    guardSelectionMethod('collapseToEnd', nativeCollapseToEnd, null);
    guardSelectionMethod('collapseToStart', nativeCollapseToStart, null);
    guardSelectionMethod('removeRange', nativeRemoveRange, (args) => args[0] && args[0].commonAncestorContainer);
  } catch {}

  // ─── 5. Anti-Debugger & Anti-DevTools Protection ───
  // Does this source hold a debugger STATEMENT? The word alone is not one ("open in debugger", a comment, debuggerAttached, a name in a template). A small scanner
  // goes over the source and skips comments, strings and templates; what is left is code, and in code `debugger` is a reserved word: it is the statement wherever it
  // stands (after nothing, ";", "{", ")", else, do, a comment), except as a property (x.debugger) or a key ({ debugger: 1 }). Scanned by hand: a page can replace
  // RegExp.prototype.exec, and what is checked here must be what the browser compiles.
  const isWordChar = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c === '_' || c === '$';
  const hasDebuggerStatement = (src) => {
    const n = src.length;
    let i = 0;
    let prev = ''; // the last character of code (not blank, not in a comment or a string)
    while (i < n) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '/') { i += 2; while (i < n && src[i] !== '\n' && src[i] !== '\r') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
      if (c === '"' || c === "'" || c === '`') {
        i++;
        while (i < n && src[i] !== c) { if (src[i] === '\\') i++; i++; }
        i++;
        prev = c;
        continue;
      }
      if (isWordChar(c)) {
        let j = i;
        while (j < n && isWordChar(src[j])) j++;
        if (j - i === 8 && src[i] === 'd' && src[i + 1] === 'e' && src[i + 2] === 'b' && src[i + 3] === 'u' && src[i + 4] === 'g' && src[i + 5] === 'g' && src[i + 6] === 'e' && src[i + 7] === 'r' && prev !== '.') {
          let k = j;
          while (k < n && (src[k] === ' ' || src[k] === '\t' || src[k] === '\n' || src[k] === '\r')) k++;
          if (src[k] !== ':') return true; // (a key of an object is not a statement)
        }
        i = j;
        prev = 'a';
        continue;
      }
      if (c !== ' ' && c !== '\t' && c !== '\n' && c !== '\r') prev = c;
      i++;
    }
    return false;
  };

  // Neutralizes infinite debugger loops built on Function / .constructor, setInterval and setTimeout.
  // window.eval is deliberately NOT wrapped: replacing it turns every direct eval() in page code into
  // an indirect (global-scope) eval and breaks sites even when every feature is off.
  // The constructors that make code from a string are replaced only once the keyboard / developer-tools protection has been switched on (and not put
  // back afterwards: while it is off they pass everything through). A page the extension has no business with keeps the browser's own Function.
  let constructorGuardsInstalled = false;
  function installConstructorGuards() {
    if (constructorGuardsInstalled) return;
    constructorGuardsInstalled = true;
    try {
    // `Function('debugger')`, `new Function(...)` and the constructors reached through a function's prototype chain
    // (`(function () {}).constructor('debugger')`, and the same for async and generator functions) all make code from a string.
    // The language turns every argument into a string, and an object decides which string it gives (toString, valueOf, Symbol.toPrimitive) every
    // time it is asked, so a check that reads an argument and then hands the same argument on can be told one thing and compiled another. Each
    // argument is therefore asked ONCE here and the browser is handed the answers: what is checked is what is compiled.
    const sourcesOf = (args) => {
      const strings = [];
      for (let i = 0; i < args.length; i++) strings[i] = toPrimitiveString(args[i]);
      return strings;
    };
    const runGuarded = (args, standIn, run) => {
      if (!state.antiDebugger) return run(args);
      let strings;
      try { strings = sourcesOf(args); } catch { return run(args); } // an argument that cannot become a string (a Symbol): the browser raises its own error
      for (let i = 0; i < strings.length; i++) if (hasDebuggerStatement(strings[i])) return standIn;
      return run(strings);
    };
    // The stand-in is a no-op of the same kind as what the page asked for (a generator function must still give a generator).
    const guardConstructor = (nativeCtor, standIn) => new NativeProxy(nativeCtor, {
      construct(target, args, newTarget) {
        return runGuarded(args, standIn, (usable) => reflectConstruct(target, usable, newTarget));
      },
      apply(target, thisArg, args) {
        return runGuarded(args, standIn, (usable) => reflectApply(target, thisArg, usable));
      }
    });
    const functionProxy = guardConstructor(nativeFunction, function () {});
    weakMapSet(nativeSources, functionProxy, callWith(nativeFunctionToString, nativeFunction));
    window.Function = functionProxy;
    // `(function () {}).constructor('debugger')` reaches Function through the prototype, not the
    // global binding, so the prototype link must point at the proxy as well.
    objectDefineProperty(nativeFunctionPrototype, 'constructor', {
      value: functionProxy, writable: true, configurable: true, enumerable: false
    });
    for (const sample of [async function () {}, function* () {}, async function* () {}]) {
      try {
        const proto = objectGetPrototypeOf(sample);
        const ctor = proto.constructor;
        const proxied = guardConstructor(ctor, sample);
        weakMapSet(nativeSources, proxied, callWith(nativeFunctionToString, ctor));
        objectDefineProperty(proto, 'constructor', { value: proxied, writable: true, configurable: true, enumerable: false });
      } catch {}
    }
    } catch {}
  }

  try {
    const looksLikeDebuggerTrap = (handler) => {
      if (typeof handler === 'string') return hasDebuggerStatement(handler);
      if (typeof handler !== 'function') return false;
      try {
        const src = callWith(nativeFunctionToString, handler);
        return hasDebuggerStatement(src) && (stringIncludes(src, 'constructor') || stringIncludes(src, 'Function') || stringIncludes(src, 'eval'));
      } catch {
        return false;
      }
    };

    // Page scripts that run before content.js delivers the settings cannot be judged yet, so a trap-shaped
    // handler registered in that window is wrapped and re-checked against the state at every tick.
    const scheduleGuarded = (nativeSchedule, self, handler, timeout, args) => {
      if ((state.antiDebugger || !stateReceived) && looksLikeDebuggerTrap(handler)) {
        if (state.antiDebugger) return 0;
        // Only function handlers can be gated. A string handler would have to be run through Function()/eval to
        // be deferred, and this extension deliberately never executes strings; it passes through untouched.
        if (typeof handler === 'function') {
          const original = handler;
          const gated = function () { if (!state.antiDebugger) return reflectApply(original, this, arguments); };
          return callWith(nativeSchedule, self, gated, timeout, ...args);
        }
      }
      return callWith(nativeSchedule, self, handler, timeout, ...args);
    };

    window.setInterval = function (handler, timeout, ...args) {
      return scheduleGuarded(nativeSetInterval, this, handler, timeout, args);
    };

    window.setTimeout = function (handler, timeout, ...args) {
      return scheduleGuarded(nativeSetTimeout, this, handler, timeout, args);
    };

    console.clear = function () {
      if (state.antiDebugger) return;
      return reflectApply(nativeConsoleClear, this, arguments);
    };
  } catch {}

  // ─── 6. Anti-Copy Global Functions Stubs ───
  const protectedGlobals = [
    'disable_copy',
    'disable_copy_ie',
    'disableEnterKey',
    'show_wpcp_message',
    'hide_message',
    'nocontext',
    'norightclick',
    'disableSelection',
    'wccp_free_iscontenteditable',
    'wccp_free_is498',
    'wccpDisableSelection',
    'reEnable',
    'disableCtrlKeyCombination'
  ];

  function installProtectionGlobals() {
    for (const name of protectedGlobals) {
      if (!mapHas(originalGlobals, name)) {
        mapSet(originalGlobals, name, objectGetOwnPropertyDescriptor(window, name) || null);
      }
      const isMessage = stringIncludes(name, 'message') || name === 'hide_message';
      const replacement = function () { return isMessage ? false : true; };

      try {
        objectDefineProperty(window, name, {
          value: replacement,
          writable: false,
          configurable: true,
          enumerable: false
        });
      } catch {
        try { window[name] = replacement; } catch {}
      }
    }
  }

  function restoreProtectionGlobals() {
    for (const [name, descriptor] of originalGlobals) {
      try {
        if (descriptor) objectDefineProperty(window, name, descriptor);
        else delete window[name];
      } catch {}
    }
    mapClear(originalGlobals);
  }

  // ─── 7. Clear Inline Event Handlers ───
  // Inline handlers (<body oncontextmenu="return false">, <img ondragstart="return false">) never go
  // through Event.prototype.preventDefault, so the hooks above cannot neutralise them, and the ISOLATED
  // world cannot even see them (typeof body.ondragstart is "object" there). They have to be removed from
  // this world, and also for nodes that did not exist when the settings arrived.
  const INLINE_BLOCKER_PROPS = ['oncontextmenu', 'oncopy', 'oncut', 'onselectstart', 'onmousedown', 'ondragstart', 'onkeydown', 'onbeforeprint'];
  const INLINE_BLOCKER_SELECTOR = INLINE_BLOCKER_PROPS.map(prop => `[${prop}]`).join(',');

  // handlers taken off (remembered weakly, newest 600), put back when every protection is off again
  const sweptHandlers = [];
  function restoreSweptHandlers() {
    for (const { ref, prop, fn } of sweptHandlers.splice(0)) {
      try {
        const target = ref.deref();
        if (target && target[prop] === null) target[prop] = fn;
      } catch {}
    }
  }

  // Which setting frees which handler: a handler is taken off only while a setting that frees it is on (Reading Clarity or Scroll Restoration on its
  // own touches none), and the mousedown and key handlers of a control the page works with (a toolbar button that keeps the focus in an editor, a
  // field that swallows Enter) stay: those are the page's own, like the mousedown handlers of a slider that the cancelsSelection rule above leaves.
  const INLINE_PROP_SETTINGS = {
    oncontextmenu: ['rightClick'],
    oncopy: ['copy'], oncut: ['copy'], onselectstart: ['copy'],
    onmousedown: ['copy', 'rightClick', 'dragDrop'],
    ondragstart: ['dragDrop'],
    onkeydown: ['keyboard', 'copy'],
    onbeforeprint: ['print']
  };
  const INLINE_PROPS_OF_CONTROLS = ['onmousedown', 'onkeydown'];
  const WORKING_CONTROL = 'button, input, select, textarea, summary, option, [role="button"], [role="slider"], [role="scrollbar"], [role="tab"], [role="menuitem"], [role="textbox"], [role="spinbutton"], [role="combobox"], [role="checkbox"], [role="switch"], [role="option"], [contenteditable]:not([contenteditable="false"])';
  const activeInlineProps = () => arrayFilter(INLINE_BLOCKER_PROPS, (prop) => arraySome(INLINE_PROP_SETTINGS[prop], (setting) => state[setting]));

  function sweepInlineHandlers(target) {
    const isControl = target instanceof Element && target !== document.documentElement && target !== document.body && within(target, WORKING_CONTROL);
    for (const prop of activeInlineProps()) {
      if (isControl && arrayIncludes(INLINE_PROPS_OF_CONTROLS, prop)) continue;
      try {
        const fn = target[prop];
        if (typeof fn !== 'function') continue;
        const source = stringToLowerCase(callWith(nativeFunctionToString, fn));
        if (
          stringIncludes(source, 'wpcp') ||
          stringIncludes(source, 'wccp') ||
          stringIncludes(source, 'nocontext') ||
          stringIncludes(source, 'disable_copy') ||
          stringIncludes(source, 'disableselection') ||
          stringIncludes(source, 'preventdefault') ||
          stringIncludes(source, 'return false')
        ) {
          sweptHandlers.push({ ref: new NativeWeakRef(target), prop, fn });
          if (sweptHandlers.length > 600) sweptHandlers.shift();
          target[prop] = null;
        }
      } catch {}
    }
  }

  function cleanKnownInlineHandlers(root) {
    for (const target of [window, document, document.documentElement, document.body]) {
      if (target) sweepInlineHandlers(target);
    }
    try {
      (root || document).querySelectorAll(INLINE_BLOCKER_SELECTOR).forEach(sweepInlineHandlers);
    } catch {}
  }

  // Property handlers (document.onmousedown = function () { return false }) are assigned whenever the page likes: at load,
  // late, or over and over again. A one-time sweep misses all but the first, so the assignment itself is intercepted:
  // the page's own function still runs (it may do real work), only its "return false" is not allowed to stop a selection.
  const pageMouseDownHandlers = new NativeWeakMap(); // our wrapper -> the page's own function
  function hookMouseDownProperty(target, appliesTo) {
    let owner = target;
    let descriptor = null;
    while (owner && !(descriptor = objectGetOwnPropertyDescriptor(owner, 'onmousedown'))) owner = objectGetPrototypeOf(owner);
    if (!descriptor || typeof descriptor.get !== 'function' || typeof descriptor.set !== 'function') return;
    try {
      const getter = function () {
        const value = callWith(descriptor.get, this);
        return weakMapGet(pageMouseDownHandlers, value) || value; // the page reads back its own function
      };
      const setter = function (handler) {
        if (typeof handler !== 'function' || !appliesTo(this)) { callWith(descriptor.set, this, handler); return; }
        const wrapper = function (event) {
          const result = reflectApply(handler, this, arguments);
          return result === false && cancelsSelection(event) ? undefined : result;
        };
        weakMapSet(pageMouseDownHandlers, wrapper, handler);
        callWith(descriptor.set, this, wrapper);
      };
      disguise(getter, descriptor.get); // like every other patched function: the browser's name, length and toString()
      disguise(setter, descriptor.set);
      objectDefineProperty(target, 'onmousedown', { configurable: true, enumerable: descriptor.enumerable, get: getter, set: setter });
    } catch {}
  }
  hookMouseDownProperty(window, () => true);
  hookMouseDownProperty(document, () => true);
  hookMouseDownProperty(HTMLElement.prototype, (el) => el === document.body || el === document.documentElement);

  let inlineSweepObserver = null;
  function setInlineSweepObserver(active) {
    if (!active) {
      inlineSweepObserver?.disconnect();
      inlineSweepObserver = null;
      return;
    }
    if (inlineSweepObserver || !document.documentElement) return;
    inlineSweepObserver = new MutationObserver((records) => {
      for (const record of records) {
        // an inline handler written onto an existing node later (body.setAttribute('onmousedown', ...))
        if (record.type === 'attributes') {
          if (record.target instanceof Element) sweepInlineHandlers(record.target);
          continue;
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          sweepInlineHandlers(node);
          try { node.querySelectorAll(INLINE_BLOCKER_SELECTOR).forEach(sweepInlineHandlers); } catch {}
        }
      }
    });
    inlineSweepObserver.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: INLINE_BLOCKER_PROPS });
  }

  // ─── 8. Capturing Event Guards ───
  // Registered with the NATIVE addEventListener: the patched one skips listeners of exactly these types while the feature is on, which made
  // these guards do nothing at all.
  function installPageGuards() {
    const cleanups = [];
    const guard = (type, shouldStop) => {
      const handler = (event) => { if (shouldStop(event)) callWith(nativeStopImmediatePropagation, event); };
      callWith(nativeAddEventListener, window, type, handler, true);
      cleanups.push(() => callWith(nativeRemoveEventListener, window, type, handler, true));
    };

    if (state.rightClick) {
      guard('contextmenu', () => true);
      guard('mousedown', (event) => event.button === 2 && !pageKeeps('mousedown', event));
    }

    if (state.copy) {
      for (const type of ['copy', 'cut', 'selectstart']) guard(type, (event) => !pageKeeps(type, event));
    }

    if (state.tabActive) {
      // window.onblur = fn and document.onvisibilitychange = fn are listeners as well, and they do not go through addEventListener: this guard, capturing on the window,
      // runs before them. Only the window's and the document's own events: the blur of a field or a button is the page's business and is left alone.
      guard('visibilitychange', () => true);
      guard('blur', (event) => event.target === window || event.target === document);
    }

    guardCleanups = cleanups;
  }

  function removePageGuards() {
    for (const cleanup of guardCleanups.splice(0)) {
      try { cleanup(); } catch {}
    }
  }

  // ─── 9. Dialog Management ───
  // Only alert() is silenced. confirm() and prompt() ask the user a real question ("Delete this account?"): answering them on the user's behalf
  // would confirm destructive actions nobody agreed to, and answering "no" would break checkout and delete flows without a word. They are never touched.
  function enableDialogs() {
    if (dialogOriginals) return;
    const originalAlert = window.alert;
    dialogOriginals = { alert: originalAlert };

    try {
      window.alert = disguise(function (...args) {
        return state.alert ? undefined : reflectApply(originalAlert, this, args);
      }, originalAlert);
    } catch {}
  }

  function disableDialogs() {
    if (!dialogOriginals) return;
    try { window.alert = dialogOriginals.alert; } catch {}
    dialogOriginals = null;
  }

  // ─── 10. Anti-Blur / Tab Visibility Protection ───
  try {
    const nativeHiddenDescriptor = objectGetOwnPropertyDescriptor(Document.prototype, 'hidden') ||
                                  objectGetOwnPropertyDescriptor(document, 'hidden');
    const nativeVisibilityStateDescriptor = objectGetOwnPropertyDescriptor(Document.prototype, 'visibilityState') ||
                                           objectGetOwnPropertyDescriptor(document, 'visibilityState');

    const hiddenGetter = function () {
      if (state.tabActive) return false;
      return nativeHiddenDescriptor?.get ? callWith(nativeHiddenDescriptor.get, this) : false;
    };

    const visibilityGetter = function () {
      if (state.tabActive) return 'visible';
      return nativeVisibilityStateDescriptor?.get ? callWith(nativeVisibilityStateDescriptor.get, this) : 'visible';
    };

    disguise(hiddenGetter, nativeHiddenDescriptor?.get);
    disguise(visibilityGetter, nativeVisibilityStateDescriptor?.get);

    if (window.Document && Document.prototype) {
      objectDefineProperty(Document.prototype, 'hidden', {
        get: hiddenGetter,
        configurable: true
      });
      objectDefineProperty(Document.prototype, 'visibilityState', {
        get: visibilityGetter,
        configurable: true
      });
    }

    // (Only the prototype: the browser gives the document no own "hidden" or "visibilityState", and a page can see the difference.)

    // document.hasFocus() is the other way to ask whether the tab is in front.
    const nativeHasFocus = Document.prototype.hasFocus;
    const hasFocusWrapper = function () { return state.tabActive ? true : reflectApply(nativeHasFocus, this, arguments); };
    disguise(hasFocusWrapper, nativeHasFocus);
    objectDefineProperty(Document.prototype, 'hasFocus', { value: hasFocusWrapper, writable: true, configurable: true, enumerable: true });
  } catch {}

  // ─── 10b. Shadow root announcements ───
  // attachShadow is not a DOM mutation, so content.js (ISOLATED world) cannot discover roots that are
  // attached after their host was inserted. Attachments are announced, debounced and without a payload, over the private port.
  let shadowSignalTimer = 0;
  try {
    Element.prototype.attachShadow = function () {
      const root = reflectApply(nativeAttachShadow, this, arguments);
      if (!shadowSignalTimer) {
        shadowSignalTimer = callWith(nativeSetTimeout, window, () => {
          shadowSignalTimer = 0;
          try { if (established && mainPort) mainPort.postMessage({ type: 'shadow' }); } catch {}
        }, 40);
      }
      return root;
    };
  } catch {}

  // ─── 11. State Applicator ───
  function applyState(next) {
    stateReceived = true;
    state.rightClick = !!next?.rightClick;
    state.copy = !!next?.copy;
    state.clipboard = !!next?.clipboard;
    state.edit = !!next?.edit;
    state.alert = !!next?.alert;
    state.dragDrop = !!next?.dragDrop;
    state.keyboard = !!next?.keyboard;
    state.antiDebugger = !!next?.antiDebugger || !!next?.keyboard;
    if (state.antiDebugger) installConstructorGuards();
    state.scrollbar = !!next?.scrollbar;
    state.print = !!next?.print;
    state.tabActive = !!next?.tabActive;

    removePageGuards();

    if (state.rightClick || state.copy || state.clipboard || state.alert || state.dragDrop || state.keyboard || state.scrollbar || state.edit || state.print || state.tabActive) {
      // the names of the copy-protection plugins' own functions: only where a setting that frees copying, the menu, the messages or the keys is on
      if (state.rightClick || state.copy || state.alert || state.keyboard) installProtectionGlobals();
      else restoreProtectionGlobals();
      restoreSweptHandlers(); // what a setting that is off now had taken off comes back; the sweep below takes off what the settings on now free
      setInlineSweepObserver(activeInlineProps().length > 0); // before the sweep, so a node added in between cannot slip through (and not at all where no setting frees an inline handler)
      cleanKnownInlineHandlers();
      installPageGuards();
    } else {
      setInlineSweepObserver(false);
      restoreProtectionGlobals();
      restoreSweptHandlers();
    }

    if (state.print && nativePrint) {
      if (window.print !== nativePrint) pagePrint = window.print; // what the page put there (a blocker): kept, to be given back
      try { window.print = nativePrint; } catch {}
    } else if (pagePrint) {
      try { if (window.print === nativePrint) window.print = pagePrint; } catch {} // (not when the page has replaced it again by itself)
      pagePrint = null;
    }

    if (state.alert) enableDialogs();
    else disableDialogs();
  }

  // ─── 11b. The patched functions answer like the natives ───
  disguise(Event.prototype.preventDefault, nativePreventDefault);
  disguise(EventTarget.prototype.addEventListener, nativeAddEventListener);
  disguise(EventTarget.prototype.removeEventListener, nativeRemoveEventListener);
  disguise(DataTransfer.prototype.setData, nativeSetData);
  disguise(Selection.prototype.removeAllRanges, nativeRemoveAllRanges);
  disguise(Selection.prototype.empty, nativeEmpty);
  disguise(Selection.prototype.collapse, nativeCollapse);
  disguise(Selection.prototype.collapseToEnd, nativeCollapseToEnd);
  disguise(Selection.prototype.collapseToStart, nativeCollapseToStart);
  disguise(Selection.prototype.removeRange, nativeRemoveRange);
  disguise(window.setTimeout, nativeSetTimeout);
  disguise(window.setInterval, nativeSetInterval);
  disguise(console.clear, nativeConsoleClear);
  disguise(Element.prototype.attachShadow, nativeAttachShadow);

  // ─── 12. Bridge to the content script ───
  // The user's settings arrive through a MessagePort. Only this script and the content script hold its two ends: the port is handed over in a
  // window message that the content script (listening since before any page script can run) takes and stops, and it is never named in an event,
  // an attribute or a property the page can read. (The earlier bridge put a secret in an event's detail, which any page listener could read and
  // then forge commands with.) Nothing the page can post makes this script offer a port: the only thing that ever repeats the offer is its own
  // clock, and only while nobody has taken it (an earlier "hello" message asked for a new offer, so a page could post one, break the connection
  // that was just made and hear the new offer).
  const pendingPorts = new NativeSet();
  const connect = () => {
    const channel = new MessageChannel();
    const port = channel.port1;
    setAdd(pendingPorts, port);
    port.onmessage = (event) => {
      const message = event.data;
      if (!message || typeof message !== 'object') return;
      if (message.type === 'ack') {
        if (established) return;
        established = true;
        mainPort = port;
        for (const other of pendingPorts) if (other !== port) { try { other.close(); } catch {} }
        setClear(pendingPorts);
      } else if (port === mainPort) {
        if (message.type === 'SET_STATE') applyState(message.value || {});
        else if (message.type === 'SWEEP') cleanKnownInlineHandlers();
      }
    };
    reflectApply(nativePostMessage, window, [{ __su: 'offer' }, '*', [channel.port2]]);
  };
  connect();
  // Both scripts start in the same task, so the first offer is always taken. Should it ever not be, it is made again later from here (the
  // earlier ones stay open until one is answered, so a slow content script is not cut off).
  for (const delay of [400, 1500, 4000]) callWith(nativeSetTimeout, window, () => { if (!established) connect(); }, delay);
})();
