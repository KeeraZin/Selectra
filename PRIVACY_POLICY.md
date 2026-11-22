# Privacy Policy for Selectra

**Effective Date:** September 6, 2026  
**Last Updated:** November 22, 2026  

Selectra ("the Extension", "we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how our browser extension operates, what data is accessed, and confirms that **we do not collect, store, transmit, or sell any of your personal data.**

---

## 1. Core Commitment: Zero Data Collection

Selectra is designed with privacy as a foundational principle:
- **No Personal Information Collected:** We do not collect names, email addresses, IP addresses, browsing history, or device identifiers.
- **No Keystroke Logging:** The extension never logs or records your keystrokes or form inputs and never reads what you type. Key presses are only observed, while a feature is on, so that shortcuts keep working (see 2.4).
- **No Clipboard Snooping:** When you copy text, the extension prevents malicious websites from tampering with your clipboard or injecting unwanted tracking links. It does not read, transmit, or save your clipboard contents to any external server.
- **No Remote Tracking or Analytics:** The extension contains **zero** third-party trackers, telemetry libraries, Google Analytics, or remote tracking beacons.
- **No Remote Code Execution:** All extension code is bundled locally within the extension package in full compliance with Chrome Web Store Manifest V3 guidelines.

---

## 2. Information Handled Locally

All data processed by Selectra stays entirely within your local browser:

### 2.1 User Preferences & Settings
- **What is stored:** Selected UI theme (dark/light/system), preferred interface language, the Global/This-site mode, and the feature toggles. Per-site toggles are stored under the exact host name of the site (for example `www.example.com`), for sites where you switched something on.
- **Where it is stored:** On your machine, using Chrome's `chrome.storage.local` API and, for the theme and language, the local storage of the extension's own pages. In a private (incognito) window the toggles of a site are kept in memory only (`chrome.storage.session`) and are gone when the browser closes, so that no list of sites visited privately is written to your disk.
- **Data Sharing:** This data never leaves your browser and is never uploaded to any remote server or cloud service. Removing the extension removes it: the browser deletes an extension's storage when it is uninstalled.

### 2.2 Images and Page Screenshots You Save
When you Alt+Click a picture or use the "Download image" context-menu entry, Selectra asks the browser to download that picture. This download request is made by the browser itself, exactly as any other download you start (so it carries the cookies the browser would send for that address), and Selectra refuses to start it for a private-network address (localhost, local-network addresses) when the page you are on is a public website. If the file turns out to come from a private-network address after redirects, or is not a picture (an error page, for example), it is removed again.

If the picture's own server refuses the request because it carries no page address, Selectra requests the picture itself from that server, sending the address of the **website you are on, without its path or query** (for example `https://example.com/`), as the `Referer` header. That request made by Selectra **carries no cookies or other credentials**, is stopped after at most 32 MB and a short time limit, is never made to a private-network address on behalf of a public page (nor redirected into one), and its result is saved by the extension; it is not handed to the web page. A picture larger than a URL can carry is passed in pieces to the script of the frame that asked for the download, which builds a temporary file reference there; it is removed as soon as the download is over. A picture that is a vector drawing (SVG) is saved through the browser's "save as" dialog, because such a file can contain scripts. Nothing is sent to the developer or to any third party other than the server that hosts the picture you chose to save.

To find the best version of a picture, Selectra's script in the page may load candidate picture addresses found on that page and, derived from a picture's own address by the naming scheme of its image host (WordPress, Wikimedia, Cloudinary, Shopify, Google, X/Twitter, Pinterest, Amazon, Flickr, imgur, and image services that resize through parameters in the address), a larger size of the same picture from the same host (Wikimedia's thumbnails are served from a thumbnail host, their originals from its upload host), the way the page itself loads pictures; those ordinary picture requests carry whatever the browser sends for any picture on that page (including cookies and the page address).

When you drag a picture out of the page to your desktop or a folder (Direct Image Drag), Selectra adds that picture's address to the data the browser carries with the drag, in the form the browser's own drag-out save understands, so the browser itself saves the file, with the cookies it would send for any other picture on that page. For a picture that a page draws as a background inside a link, the address is the one in the page's own style rule. Selectra does not add the address when the picture is on a private-network address and the page is a public website, and it cleans the file name (invisible direction characters and Windows device names are removed). Unlike the Alt+Click save, the browser's drag-out save does not have its file checked afterwards, and nothing is sent to Selectra or to any third party.

When you press the "Visible" or "Full page" button on the Page Screenshot card in the popup, or choose "Selectra: Full-page screenshot" from the right-click menu, Selectra takes a picture of the tab you are on with the browser's own call for that (`chrome.tabs.captureVisibleTab`). "Visible" saves what is on the screen. "Full page" scrolls the page in steps and takes one picture per step; while it does, it hides the scrollbars and whatever floats over the page (a header, a side menu, a message box, a floating button) so that none of it is repeated in every piece: headers and menus are in the first picture, a message box or cookie bar comes back once at the very end, and buttons stay out; sticky headings are held where the page has them. When it is done it puts the scroll position and the page's look back, and if the extension's background script disappears in the middle, the page puts itself back after thirty seconds. The pieces are joined in the memory of Selectra's background script and saved as a PNG file; a picture too large for a PNG is saved as a JPEG instead. A very tall page is saved as several files, one under the other, because one picture can only be so tall: their names end in `-part1`, `-part2` and so on, and they are saved only when the whole page has been taken, so if you press the Stop button (or Esc), or something goes wrong on the way, none of them is saved and the page is put back; if one of the files cannot be saved, or you press Stop while they are being saved, the files already saved are removed again. A page that keeps growing while it is scrolled (an endless feed) is saved as far as it had loaded, and a capture that has taken more than two and a half minutes, or has reached two hundred pictures, ends with what it has; the message you see says so in each of these cases. A capture also ends, and saves nothing, if the window changes size while it runs (a resize, a zoom change, the developer tools opening), because pictures of two sizes cannot be put together. While a full page is being taken, a small card of the extension on the page shows the progress and a Stop button; it is part of Selectra, it is not recorded or sent anywhere, it is in none of the pictures (it is hidden for the first and the last one, and in between the strip of the window it covers is left out of each picture and taken from the next), and the person cannot scroll the page meanwhile (a wheel turn or a key would put a picture in the wrong place).

The file is saved through the browser's download function, under a name made only of the site's host name and the time (for example `selectra-example.com-2026-11-05-143012.png`, and with `-part2` before the extension for the second file of a page saved in several), never the path, the query or any other part of the address. A finished picture larger than a URL can carry (nearly every full-page picture is) is passed in pieces to Selectra's script in the tab you are on, which builds a temporary file reference for the download there, exactly as described above for pictures; that script runs in an isolated environment the page's own scripts cannot reach, and the reference is removed as soon as the download is over.

A screenshot is taken only when you press the button or the menu entry. Nothing is taken on the captcha, payment and sign-in pages of the short list of services where Selectra does not run (see 2.4), and none on messaging sites (WhatsApp Web, Telegram, Messenger, Discord, Slack, Teams, Google Chat, and the message pages of Instagram, Facebook, X and LinkedIn): there the buttons and the menu entry are off, so that the extension never photographs a conversation, while the other switches keep working. This concerns only Selectra's own screenshot; it cannot stop the screenshot tools of your system or browser. The browser itself draws protected (DRM) video black. A screenshot shows whatever the page shows at that moment, including frames of other sites embedded in it, so look at the page before you share the file. Selectra keeps no copy and sends the picture nowhere: the only copy is the file in your downloads folder.

### 2.3 Issue Reports
The popup's "report" button builds a text from the address of the page you are on (the site only, for example `https://example.com`: never the path, the query string or the fragment), the extension version, the list of active features and detected restrictions, your browser's user-agent string, a timestamp and the notes you type. It then copies that text to your clipboard and opens Selectra's own page in the Chrome Web Store (its Support tab) so that you can paste it there yourself. **Selectra itself sends nothing anywhere**: whether the text is ever submitted is entirely your decision, and the full text can be previewed in the popup before you use it. A separate "copy" button copies the same text without opening anything.

### 2.4 Page Content and Input Events (Processed Locally)
When you turn a feature on, Selectra's scripts run in the pages you visit (in every frame, except the captcha, payment and sign-in frames of a short list of services, where Selectra does not run at all) and read what they need to lift that page's restriction: the selected text, the page's links and image addresses, element styles, and which scripts have blocked right-click, selection, copying, scrolling or printing. They also watch clicks, mouse movement over images, key presses (for shortcuts such as Ctrl+C or F12) and scrolling, so that the page cannot block them. All of this happens inside your browser, only while the feature is on.

Three things happen on every page, also with every feature off, and stay inside your browser: (a) so that the "Download image" entry of the right-click menu can be offered where a picture is under the pointer, the page's script notes where you last right-clicked and, when the pointer rests, whether a picture is under it, and passes only that yes-or-no to Selectra's background script; (b) a few passive listeners note, for the diagnosis card in the popup, that the page cancelled a copy, selection or context-menu event. Only the kind of event, and the page's own short warning messages (such as "copying is disabled"), are kept, in the memory of that tab, until you leave the page; never the text you selected or copied; (c) so that a switch takes effect without reloading the page, Selectra's script in the page's own environment replaces a number of the browser's own functions (adding and removing event listeners, cancelling an event, clipboard and selection methods, timers, `console.clear`, the page-visibility properties, `Function.prototype.toString`) with wrappers that pass everything through while the matching switch is off. The wrappers are made to answer like the browser's own functions, so that a page that checks whether a built-in function is genuine keeps working. They read nothing and send nothing.

**None of it is stored, logged or transmitted** (your settings, described in 2.1, are the only thing Selectra keeps), apart from the actions you start yourself that are described in 2.2 and 2.3. Selectra never records what you type or what you copy.

The "Tab Always Visible" switch is separate from "Reading Clarity & Anti-Blur" (which only clears blur filters and overlays). It is off until you turn it on, and the "unlock all" button and menu entry do not switch it on. When it is on, the page believes that its tab is visible and focused (it reports `visible` and swallows the events that announce that the tab was hidden or that the window lost focus), so that a page which pauses, blurs or logs you out when its tab is hidden keeps working. A page that uses those events to know whether you are looking at it (an online exam, a proctored test) can then no longer tell: switch it on only where you are entitled to that.

The "Keyboard Shortcuts" switch, when on, also stops a page's script from freezing the developer tools with the `debugger` statement: it replaces the constructors that make code from text (`Function` and its asynchronous and generator forms) with wrappers that return a do-nothing function for code that contains `debugger`, ignores timers whose code is such a trap, and ignores the page's calls to `console.clear()`. The replaced constructors stay in place until the page is reloaded and pass everything through while the switch is off.

---

## 3. Chrome Web Store Permissions & Why They Are Needed

Selectra requests only the minimum permissions necessary to deliver its core utility functions:

| Permission | Purpose & Technical Justification |
| :--- | :--- |
| `<all_urls>` | Required to inject content scripts into web pages where copy, context menu, or text selection restrictions are imposed by website scripts, and to capture a screenshot of the active tab when you press the Page Screenshot button or menu item. The scripts and screenshot capture do not run on the captcha, payment and sign-in pages of a short list of services. |
| `declarativeNetRequestWithHostAccess` | Used only while saving an image whose host rejects requests that carry no `Referer`, and only on your request. Up to five temporary rules exist for the duration of that single request, and apply to the extension's own request only: one sets the `Referer` header for that one URL, to the origin of the page you are on; four block the request from being redirected into a private network (localhost, local names, LAN address ranges). They are removed when the request finishes. Selectra installs no permanent rules and does not inspect, log or transmit network traffic. |
| `downloads` | Required to save pictures you choose to download (Alt+Click on a picture, or the "Download image" entry of the right-click menu) and the screenshots (PNG, or JPEG for a page too large for a PNG) you capture from the popup or right-click menu. |
| `storage` | Required to save your preferences (active toggles, theme, language, Global/This-site mode) locally via `chrome.storage.local` (and, in private windows, `chrome.storage.session`). |
| `contextMenus` | Adds four entries to the browser's right-click menu: "Selectra: Toggle all", "Selectra: Clean copy" (when text is selected), "Selectra: Download image", and "Selectra: Full-page screenshot". |

---

## 4. Third-Party Services & Links

Selectra does not share data with any third-party services. The only external page the extension opens on its own is its Chrome Web Store listing (Support tab), and only when you press the report button. When you follow that link, you are subject to Google's privacy policy for the Chrome Web Store.

### 4.1 Fonts
The popup uses the "DM Sans" and "JetBrains Mono" typefaces, and "Manrope" for the Cyrillic letters of the Russian interface. All are included in the extension package (SIL Open Font License 1.1, see `fonts/OFL.txt`); the popup makes no request to Google Fonts or to any other server.

### 4.2 Icons
The interface icons come from the Feather (MIT License) and Lucide (ISC License) icon sets and are part of the extension package. Their notices are in the "Open-source licenses" page of the popup.

---

## 5. Children's Online Privacy Protection

Selectra does not collect personal information from any user, including children under the age of 13.

---

## 6. Your Rights and Who Is Responsible

The developer of Selectra, whose name and contact address are shown on the extension's Chrome Web Store listing, is the party responsible for this extension. Because Selectra collects and transmits no personal data, the developer holds none about you: there is nothing to access, correct, export or erase on the developer's side. What the extension keeps on your device (2.1) is under your control: you can reset it from the popup, and removing the extension deletes it. If you believe this description is wrong, or you want to exercise a right you have under the GDPR or the Turkish KVKK, use the contact channel below.

---

## 7. Policy Changes

If we ever update this Privacy Policy, the revised version will be published with an updated "Last Updated" date (the "Effective Date" is the day this policy first took effect). Because we do not collect contact details, please review this policy periodically or check the release notes on the extension's Chrome Web Store listing.

---

## 8. Contact Us

If you have questions, feedback, or concerns regarding this Privacy Policy or the security of Selectra, please use the **Support** tab of the Selectra listing in the Chrome Web Store. That is the only contact channel; the extension itself contains no e-mail address and no contact form.
