// Page content loader
import { initializeBookmarks } from './bookmarks.js';
import { initializeTranslator } from './translator.js';
import { initializeNotepad } from './notepad.js';
import { initializeYoutube } from './youtube.js';
import { initializeSettings } from './settings.js';

const pageContents = {
    bookmarks: `
        <div class="flex flex-col gap-1 p-6 pb-4">
            <h1 class="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tight text-2xl font-bold leading-tight">Smart Bookmarks</h1>
            <p class="text-gray-500 text-sm font-normal leading-normal">Orchestrate your focus with AI bookmarks</p>
        </div>
        <div class="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-6 pb-6">
            <div id="addBookmarkPanel" class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 mt-2 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-sm font-semibold tracking-wide uppercase">Add New Bookmark</h2>
                    <span id="collapseArrow" class="material-symbols-outlined text-gray-500 cursor-pointer hover:text-white transition-colors">keyboard_arrow_up</span>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Destination URL</label>
                    <div class="relative group">
                        <input id="bookmarkUrl" class="form-input glowing-input w-full rounded-xl text-white border-white/10 bg-black/40 h-11 placeholder:text-gray-600 px-4 text-sm focus:ring-0 transition-all" placeholder="https://resource.io/docs" value=""/>
                        <div class="absolute right-3 top-2.5">
                            <span class="material-symbols-outlined text-primary text-xl opacity-70 group-hover:opacity-100 transition-opacity">magic_button</span>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Categorization</label>
                    <div class="flex gap-2 flex-wrap">
                        <div class="flex h-7 items-center justify-center gap-x-1 rounded-lg bg-primary/10 text-primary px-3 border border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer tag-button active" data-tag="Deep Work">
                            <span class="material-symbols-outlined text-[14px]">tag</span>
                            <p class="text-[11px] font-bold">Deep Work</p>
                        </div>
                        <div class="flex h-7 items-center justify-center gap-x-1 rounded-lg bg-white/5 text-gray-300 px-3 border border-white/5 hover:border-white/20 transition-all cursor-pointer tag-button" data-tag="Resources">
                            <span class="material-symbols-outlined text-[14px]">tag</span>
                            <p class="text-[11px] font-medium">Resources</p>
                        </div>
                        <div id="addTagBtn" class="flex h-7 items-center justify-center gap-x-1 rounded-lg bg-transparent border border-dashed border-white/20 text-gray-500 px-3 hover:border-white/40 hover:text-gray-300 transition-all cursor-pointer">
                            <span class="material-symbols-outlined text-[14px]">add</span>
                            <p class="text-[11px] font-medium">Add Tag</p>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Smart Notes</label>
                    <textarea id="bookmarkNotes" class="form-input glowing-input w-full resize-none rounded-xl text-white border-white/10 bg-black/40 min-h-[70px] placeholder:text-gray-600 p-3 text-sm focus:ring-0 transition-all" placeholder="Auto-summarization enabled..."></textarea>
                </div>
                <div class="flex flex-col gap-3 pt-4 border-t border-white/5">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span class="material-symbols-outlined text-primary">alarm_on</span>
                            <span class="text-xs font-semibold text-gray-300">Countdown Deadline</span>
                        </div>
                        <div id="deadlineToggle" class="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer border border-primary/40 group" data-enabled="true">
                            <div class="absolute right-1 top-1 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all"></div>
                        </div>
                    </div>
                    <div id="deadlineInputs" class="flex gap-2">
                        <input id="deadlineDate" class="form-input glowing-input flex-1 rounded-lg text-white border-white/10 bg-black/40 h-9 px-3 text-[11px] focus:ring-0" type="date" value="2024-12-31"/>
                        <input id="deadlineTime" class="form-input glowing-input flex-1 rounded-lg text-white border-white/10 bg-black/40 h-9 px-3 text-[11px] focus:ring-0" type="time" value="23:59"/>
                    </div>
                </div>
                <button id="saveBookmarkBtn" class="w-full bg-primary hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-primary/20 transition-all active:scale-[0.98]">
                    Secure Bookmark
                </button>
            </div>
            <div class="mt-10 mb-5 flex items-center justify-between">
                <h3 class="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Live Queue (<span id="bookmarkCount">3</span>)</h3>
                <span class="material-symbols-outlined text-gray-500 text-lg cursor-pointer hover:text-white">tune</span>
            </div>
            <div id="bookmarksList" class="flex flex-col gap-3 overflow-hidden">
                <!-- Bookmarks will be loaded here -->
            </div>
        </div>
    `,

    translator: `
        <div class="flex flex-col gap-1 p-6 pb-4">
            <h1 class="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tight text-2xl font-bold leading-tight">Translator & Stopwatch</h1>
            <p class="text-gray-500 text-sm font-normal leading-normal">Smart tools for efficient focus</p>
        </div>
        <div class="flex-1 overflow-y-auto custom-scrollbar px-6 pb-8 flex flex-col gap-6">
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-xs font-black tracking-[0.2em] uppercase">AI Translator</h2>
                    <span class="material-symbols-outlined text-primary text-xl">translate</span>
                </div>
                <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div class="flex flex-col gap-1.5">
                        <label class="text-[9px] font-bold text-gray-500 uppercase tracking-[0.15em] ml-1">Source</label>
                        <select id="sourceLanguage" class="bg-black/40 border-white/10 rounded-lg text-xs py-2 pl-3 focus:ring-primary focus:border-primary text-gray-300">
                            <option value="auto">Auto-Detect</option>
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                            <option value="it">Italian</option>
                            <option value="pt">Portuguese</option>
                            <option value="ru">Russian</option>
                            <option value="ja">Japanese</option>
                            <option value="ko">Korean</option>
                            <option value="zh">Chinese</option>
                        </select>
                    </div>
                    <div class="pt-5">
                        <span id="swapLanguagesBtn" class="material-symbols-outlined text-gray-600 text-sm cursor-pointer hover:text-white transition-colors">swap_horiz</span>
                    </div>
                    <div class="flex flex-col gap-1.5">
                        <label class="text-[9px] font-bold text-gray-500 uppercase tracking-[0.15em] ml-1">Target</label>
                        <select id="targetLanguage" class="bg-black/40 border-white/10 rounded-lg text-xs py-2 pl-3 focus:ring-primary focus:border-primary text-gray-300">
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                            <option value="it">Italian</option>
                            <option value="pt">Portuguese</option>
                            <option value="ru">Russian</option>
                            <option value="ja">Japanese</option>
                            <option value="ko">Korean</option>
                            <option value="zh">Chinese</option>
                        </select>
                    </div>
                </div>
                <div class="flex flex-col gap-3">
                    <div class="relative group">
                        <textarea id="sourceText" class="form-input glowing-input w-full resize-none rounded-xl text-white border-white/10 bg-black/40 min-h-[80px] placeholder:text-gray-600 p-3 text-sm focus:ring-0 transition-all" placeholder="Enter text to translate..."></textarea>
                        <div class="absolute right-3 bottom-2.5">
                            <span class="material-symbols-outlined text-gray-500 text-lg cursor-pointer hover:text-white transition-colors">mic</span>
                        </div>
                    </div>
                    <div class="relative">
                        <div id="translatedText" class="w-full rounded-xl border border-white/10 bg-black/60 min-h-[80px] p-3 text-sm text-gray-400 italic">
                            Translation will appear here...
                        </div>
                        <div class="absolute right-3 bottom-2.5 flex gap-2">
                            <span id="copyTranslationBtn" class="material-symbols-outlined text-gray-500 text-lg cursor-pointer hover:text-white transition-colors">content_copy</span>
                        </div>
                    </div>
                </div>
                <button id="translateTextBtn" class="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 font-bold py-2.5 rounded-xl text-[10px] uppercase tracking-[0.2em] transition-all active:scale-[0.98]">
                    Translate Now
                </button>
            </div>
            <div class="bg-gradient-to-br from-card-start to-card-end rounded-2xl border border-white/5 p-4 flex flex-col gap-3 relative overflow-hidden neon-border-glow transition-all">
                <div class="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>
                <div class="flex items-center justify-between relative z-10">
                    <h2 class="text-white/90 text-xs font-black tracking-[0.2em] uppercase">Focus Stopwatch</h2>
                    <span class="material-symbols-outlined text-neon-cyan text-xl">timer</span>
                </div>
                <div class="flex flex-col items-center justify-center py-2 relative z-10">
                    <div id="stopwatchDisplay" class="text-4xl font-mono font-black text-neon-cyan neon-text-shadow tracking-tighter mb-1">
                        00:00:00
                    </div>
                    <div class="text-[9px] uppercase font-bold text-gray-500 tracking-[0.2em]">Hours : Min : Sec</div>
                </div>
                <div class="flex gap-2 relative z-10 pb-1">
                    <button id="setTimeBtn" class="px-2 py-2 bg-white/5 hover:bg-white/10 text-white/50 border border-white/10 rounded-lg flex items-center justify-center transition-all" title="Set Timer">
                        <span class="material-symbols-outlined text-base">alarm_add</span>
                    </button>
                    <button id="startStopBtn" class="flex-1 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/20 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all">
                        <span class="material-symbols-outlined text-base">play_arrow</span>
                        <span class="text-[9px] font-black uppercase tracking-widest">Start</span>
                    </button>
                    <button id="resetStopwatchBtn" class="px-2 py-2 bg-white/5 hover:bg-white/10 text-white/50 border border-white/10 rounded-lg flex items-center justify-center transition-all">
                        <span class="material-symbols-outlined text-base">restart_alt</span>
                    </button>
                </div>
            </div>
        </div>
    `,

    notepad: `
        <div class="flex flex-col gap-1 p-6 pb-4 shrink-0">
            <div class="flex items-center justify-between">
                <h1 class="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tight text-2xl font-bold leading-tight">Full Notepad Workspace</h1>
                <span class="material-symbols-outlined text-gray-500 hover:text-white cursor-pointer transition-colors">settings</span>
            </div>
            <p class="text-gray-500 text-sm font-normal leading-normal italic">Productivity focused rich-text editor</p>
        </div>
        <div class="flex-1 flex flex-col overflow-hidden px-6 pb-6">
            <div class="flex-1 flex flex-col min-h-0 bg-gradient-to-br from-card-start to-card-end rounded-2xl border border-white/5 p-4 shadow-2xl relative">
                <div class="absolute inset-0 rounded-2xl border border-white/5 pointer-events-none shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]"></div>
                <div class="flex items-center justify-between mb-4 relative z-10">
                    <div class="flex items-center gap-2">
                        <h3 class="text-[10px] font-black text-white/90 uppercase tracking-[0.2em]">Notepad</h3>
                        <div class="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse"></div>
                    </div>
                    <span id="createNewNoteBtn" class="material-symbols-outlined text-gray-500 text-lg cursor-pointer hover:text-neon-cyan transition-colors">add_circle</span>
                </div>
                <div class="flex flex-col gap-1.5 mb-4 relative z-10">
                    <label class="text-[9px] font-bold text-gray-500 uppercase tracking-[0.15em] ml-1">Browse Previous Entries</label>
                    <select id="noteSelector" class="bg-black/80 border-white/10 rounded-xl text-xs py-3 pl-4 focus:ring-primary focus:border-primary text-white/90 w-full shadow-inner">
                        <option value="">Select a note...</option>
                    </select>
                </div>
                <div class="flex-1 flex flex-col relative z-10 min-h-0 overflow-hidden rounded-xl border border-white/10 bg-black/40 shadow-inner">
                    <div class="flex items-center gap-1.5 px-3 py-2 border-b border-white/10 bg-white/5">
                        <button class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors format-btn" data-format="bold">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">format_bold</span>
                        </button>
                        <button class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors format-btn" data-format="italic">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">format_italic</span>
                        </button>
                        <button class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors format-btn" data-format="underline">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">format_underlined</span>
                        </button>
                        <div class="w-px h-4 bg-white/10 mx-1"></div>
                        <button class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors format-btn" data-format="insertUnorderedList">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">format_list_bulleted</span>
                        </button>
                        <button class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors format-btn" data-format="insertOrderedList">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">format_list_numbered</span>
                        </button>
                        <div class="w-px h-4 bg-white/10 mx-1"></div>
                        <button id="insertLinkBtn" class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">link</span>
                        </button>
                        <button id="insertImageBtn" class="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors">
                            <span class="material-symbols-outlined text-gray-400 text-[18px]">image</span>
                        </button>
                    </div>
                    <div id="noteEditor" class="flex-1 w-full bg-transparent border-none text-sm p-4 focus:ring-0 text-gray-300 leading-relaxed resize-none custom-scrollbar overflow-y-auto" contenteditable="true">
                        <p class="text-gray-500 italic">Start typing your ideas here...</p>
                    </div>
                </div>
                <div class="flex justify-between items-center mt-4 relative z-10">
                    <span class="text-[9px] text-gray-600 font-mono flex items-center gap-1.5">
                        <span id="saveIndicator" class="w-1.5 h-1.5 rounded-full bg-green-500/50"></span>
                        <span id="saveStatus">Auto-saved 2m ago</span>
                    </span>
                    <div class="flex gap-2">
                        <button id="discardNoteBtn" class="px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors border border-white/5 text-gray-400 hover:text-white">Discard</button>
                        <button id="saveNoteBtn" class="px-5 py-2.5 bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/20 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all shadow-[0_0_10px_rgba(0,243,255,0.1)] hover:shadow-[0_0_15px_rgba(0,243,255,0.2)]">Save Note</button>
                    </div>
                </div>
            </div>
        </div>
    `,

    youtube: `
        <div class="flex flex-col gap-1 p-6 pb-4 shrink-0">
            <div class="flex items-center justify-between">
                <h1 class="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tight text-2xl font-bold leading-tight">Video Summarizer</h1>
                <span class="material-symbols-outlined text-gray-500 hover:text-white cursor-pointer transition-colors">history</span>
            </div>
            <p class="text-gray-500 text-sm font-normal leading-normal italic">Instant AI insights from any video</p>
        </div>
        <div class="px-6 flex flex-col gap-4 shrink-0">
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-4 border border-white/10 flex flex-col gap-4 shadow-xl">
                <div class="flex flex-col gap-2">
                    <label class="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">YouTube URL</label>
                    <div class="relative group">
                        <input id="youtubeUrl" class="form-input glowing-input w-full rounded-xl text-white border-white/10 bg-black/40 h-11 placeholder:text-gray-600 px-4 text-sm focus:ring-0 transition-all" placeholder="https://youtube.com/watch?v=..." value=""/>
                        <div class="absolute right-3 top-2.5">
                            <span class="material-symbols-outlined text-primary text-xl opacity-70 group-hover:opacity-100 transition-opacity">smart_display</span>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-1.5">
                    <label class="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Summary Language</label>
                    <select id="summaryLanguage" class="bg-black/60 border-white/10 rounded-lg text-xs py-2.5 pl-3 focus:ring-primary focus:border-primary text-gray-300 w-full transition-all">
                        <option value="en">English (US)</option>
                        <option value="es">Spanish</option>
                        <option value="hi">Hindi</option>
                        <option value="fr">French</option>
                        <option value="ja">Japanese</option>
                        <option value="de">German</option>
                        <option value="pt">Portuguese</option>
                        <option value="ru">Russian</option>
                        <option value="ko">Korean</option>
                        <option value="zh">Chinese</option>
                    </select>
                </div>
                <button id="summarizeVideoBtn" class="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-[0.15em] border border-white/10 transition-all active:scale-[0.98] glowing-button flex items-center justify-center gap-2">
                    <span class="material-symbols-outlined text-lg">smart_toy</span>
                    Summarize Video
                </button>
            </div>
        </div>
        <div class="flex-1 flex flex-col overflow-hidden px-6 pt-6 pb-6">
            <div class="flex-1 flex flex-col min-h-0 bg-gradient-to-br from-card-start to-card-end rounded-2xl border border-white/5 p-5 shadow-2xl relative">
                <div class="absolute inset-0 rounded-2xl border border-white/5 pointer-events-none shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]"></div>
                <div class="flex items-center justify-between mb-5 relative z-10">
                    <div class="flex items-center gap-2">
                        <h3 class="text-[10px] font-black text-white/90 uppercase tracking-[0.2em]">AI Summary</h3>
                        <div id="summaryIndicator" class="w-1.5 h-1.5 rounded-full bg-gray-500"></div>
                    </div>
                    <div class="flex gap-2">
                        <span id="copySummaryBtn" class="material-symbols-outlined text-gray-500 text-lg cursor-pointer hover:text-white transition-colors">content_copy</span>
                        <span id="shareSummaryBtn" class="material-symbols-outlined text-gray-500 text-lg cursor-pointer hover:text-white transition-colors">share</span>
                    </div>
                </div>
                <div id="summaryContent" class="flex-1 overflow-y-auto custom-scrollbar relative z-10 pr-2">
                    <div class="space-y-4 text-sm leading-relaxed text-gray-300">
                        <div class="text-center py-8">
                            <span class="material-symbols-outlined text-4xl text-gray-600 mb-4 block">smart_display</span>
                            <p class="text-gray-500">Enter a YouTube URL above and click "Summarize Video" to get started.</p>
                        </div>
                    </div>
                </div>
                <div class="flex justify-between items-center mt-6 pt-4 border-t border-white/5 relative z-10">
                    <span class="text-[9px] text-gray-600 font-mono flex items-center gap-1.5 uppercase tracking-wider">
                        <span class="material-symbols-outlined text-[12px]">verified</span>
                        Generated by GPT-4o
                    </span>
                    <div class="flex gap-2">
                        <button class="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors border border-white/5 text-gray-400">Feedback</button>
                    </div>
                </div>
            </div>
        </div>
    `,

    settings: `
        <div class="flex flex-col gap-1 p-6 pb-4">
            <h1 class="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tight text-2xl font-bold leading-tight">Settings</h1>
            <p class="text-gray-500 text-sm font-normal leading-normal">Customize your workspace experience</p>
        </div>
        <div class="flex-1 overflow-y-auto custom-scrollbar px-6 pb-6 flex flex-col gap-6">
            <!-- Profile Section -->
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-sm font-semibold tracking-wide uppercase">Profile Settings</h2>
                    <span class="material-symbols-outlined text-primary text-xl">person</span>
                </div>
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 rounded-2xl border-2 border-white/10 p-1 hover:border-primary/50 transition-colors cursor-pointer group overflow-hidden">
                        <div class="w-full h-full rounded-xl bg-cover bg-center grayscale group-hover:grayscale-0 transition-all" style='background-image: url("https://lh3.googleusercontent.com/aida-public/AB6AXuBtS7KBk7-_nQxpoz6v5zYOyjtz0L96UIQNLsFe0_ZGiYtlO71L071aJsoqXJRzJy1Wvy0cZL0gZTTsiY1bZuuM6YzEcyMX9Ui70_itqGSUXZhmn2rFcRVGNM3wVeJZ2Mw0NJFi0Ty4mV0xJTHo332KLF-ko9b5JPD5Ggrjj3o4eT2YGnqo0SE6sMbu6QYZ1OHyHZ6MxFblD4g1Plp5iTIxFPQ5pXcS2dNLcjDAdqwS2TjHDYBMnTaafEGN3Qg2y6IPglseBJTN9lM");'></div>
                    </div>
                    <div class="flex-1">
                        <div class="flex flex-col gap-2">
                            <label class="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Display Name</label>
                            <input id="displayName" class="form-input glowing-input w-full rounded-xl text-white border-white/10 bg-black/40 h-10 placeholder:text-gray-600 px-4 text-sm focus:ring-0 transition-all" placeholder="Your Name" value="Workspace User"/>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Email Address</label>
                    <input id="userEmail" class="form-input glowing-input w-full rounded-xl text-white border-white/10 bg-black/40 h-10 placeholder:text-gray-600 px-4 text-sm focus:ring-0 transition-all" placeholder="user@example.com" readonly/>
                </div>
            </div>

            <!-- Appearance Section -->
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-sm font-semibold tracking-wide uppercase">Appearance</h2>
                    <span class="material-symbols-outlined text-primary text-xl">palette</span>
                </div>
                <div class="flex flex-col gap-4">
                    <div class="flex items-center justify-between">
                        <div class="flex flex-col">
                            <span class="text-sm font-semibold text-white">Dark Mode</span>
                            <span class="text-xs text-gray-500">Always enabled for optimal focus</span>
                        </div>
                        <div class="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer border border-primary/40 group toggle-switch" data-enabled="true">
                            <div class="absolute right-1 top-1 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all"></div>
                        </div>
                    </div>
                    <div class="flex items-center justify-between">
                        <div class="flex flex-col">
                            <span class="text-sm font-semibold text-white">Neon Accents</span>
                            <span class="text-xs text-gray-500">Colorful highlights and glows</span>
                        </div>
                        <div class="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer border border-primary/40 group toggle-switch" data-enabled="true">
                            <div class="absolute right-1 top-1 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all"></div>
                        </div>
                    </div>
                    <div class="flex items-center justify-between">
                        <div class="flex flex-col">
                            <span class="text-sm font-semibold text-white">Animations</span>
                            <span class="text-xs text-gray-500">Smooth transitions and effects</span>
                        </div>
                        <div class="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer border border-primary/40 group toggle-switch" data-enabled="true">
                            <div class="absolute right-1 top-1 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Productivity Section -->
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-sm font-semibold tracking-wide uppercase">Productivity</h2>
                    <span class="material-symbols-outlined text-primary text-xl">speed</span>
                </div>
                <div class="flex flex-col gap-4">
                    <div class="flex items-center justify-between">
                        <div class="flex flex-col">
                            <span class="text-sm font-semibold text-white">Auto-save Notes</span>
                            <span class="text-xs text-gray-500">Save notes every 30 seconds</span>
                        </div>
                        <div class="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer border border-primary/40 group toggle-switch" data-enabled="true">
                            <div class="absolute right-1 top-1 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all"></div>
                        </div>
                    </div>
                    <div class="flex items-center justify-between">
                        <div class="flex flex-col">
                            <span class="text-sm font-semibold text-white">Smart Notifications</span>
                            <span class="text-xs text-gray-500">Bookmark deadline alerts</span>
                        </div>
                        <div class="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer border border-primary/40 group toggle-switch" data-enabled="true">
                            <div class="absolute right-1 top-1 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all"></div>
                        </div>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Default Language</label>
                        <select id="defaultLanguage" class="bg-black/40 border-white/10 rounded-lg text-sm py-2.5 pl-3 focus:ring-primary focus:border-primary text-gray-300 w-full transition-all">
                            <option value="en">English (US)</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                            <option value="ja">Japanese</option>
                            <option value="zh">Chinese</option>
                        </select>
                    </div>
                </div>
            </div>

            <!-- Data & Privacy Section -->
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-sm font-semibold tracking-wide uppercase">Data & Privacy</h2>
                    <span class="material-symbols-outlined text-primary text-xl">security</span>
                </div>
                <div class="flex flex-col gap-3">
                    <button id="exportDataBtn" class="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                        <span class="material-symbols-outlined text-sm">download</span>
                        Export All Data
                    </button>
                    <button id="clearDataBtn" class="w-full bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-600/20 font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                        <span class="material-symbols-outlined text-sm">delete</span>
                        Clear All Data
                    </button>
                </div>
            </div>

            <!-- About Section -->
            <div class="bg-gradient-to-b from-white/5 to-transparent rounded-2xl p-5 border border-white/10 flex flex-col gap-5 shadow-2xl">
                <div class="flex items-center justify-between">
                    <h2 class="text-white/90 text-sm font-semibold tracking-wide uppercase">About</h2>
                    <span class="material-symbols-outlined text-primary text-xl">info</span>
                </div>
                <div class="flex flex-col gap-3 text-sm text-gray-300">
                    <div class="flex justify-between">
                        <span>Version</span>
                        <span class="text-primary font-mono">1.0.0</span>
                    </div>
                    <div class="flex justify-between">
                        <span>Build</span>
                        <span class="text-gray-500 font-mono">2024.01.27</span>
                    </div>
                    <div class="flex justify-between">
                        <span>Storage Used</span>
                        <span class="text-neon-cyan font-mono">2.4 MB</span>
                    </div>
                </div>
            </div>
        </div>
    `
};

export function loadPageContent(pageName) {
    const pageElement = document.getElementById(`${pageName}-page`);

    if (pageElement && pageContents[pageName] && !pageElement.hasAttribute('data-loaded')) {
        pageElement.innerHTML = pageContents[pageName];
        pageElement.setAttribute('data-loaded', 'true');

        // Initialize page-specific functionality
        initializePageFunctionality(pageName);
    }
}

function initializePageFunctionality(pageName) {
    switch (pageName) {
        case 'bookmarks':
            initializeBookmarks();
            break;
        case 'translator':
            initializeTranslator();
            break;
        case 'notepad':
            initializeNotepad();
            break;
        case 'youtube':
            initializeYoutube();
            break;
        case 'settings':
            initializeSettings();
            break;
    }
}