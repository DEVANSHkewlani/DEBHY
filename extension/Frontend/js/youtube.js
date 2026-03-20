// YouTube Summarizer functionality
let currentSummary = null;

export function initializeYoutube() {
    initializeYouTubeEvents();

    const summarizeVideoBtn = document.getElementById('summarizeVideoBtn');
    if (summarizeVideoBtn) summarizeVideoBtn.addEventListener('click', summarizeVideo);

    const copySummaryBtn = document.getElementById('copySummaryBtn');
    if (copySummaryBtn) copySummaryBtn.addEventListener('click', copySummary);

    const shareSummaryBtn = document.getElementById('shareSummaryBtn');
    if (shareSummaryBtn) shareSummaryBtn.addEventListener('click', shareSummary);
}

function initializeYouTubeEvents() {
    const youtubeUrl = document.getElementById('youtubeUrl');
    if (youtubeUrl) {
        youtubeUrl.addEventListener('paste', function () {
            setTimeout(() => {
                if (this.value.includes('youtube.com') || this.value.includes('youtu.be')) {
                    // Auto-trigger summarization after URL is pasted
                    setTimeout(() => {
                        summarizeVideo();
                    }, 1000);
                }
            }, 100);
        });
    }
}

function summarizeVideo() {
    const urlInput = document.getElementById('youtubeUrl');
    const languageSelect = document.getElementById('summaryLanguage');
    const summaryContent = document.getElementById('summaryContent');
    const summaryIndicator = document.getElementById('summaryIndicator');

    const url = urlInput.value.trim();
    const language = languageSelect.value;

    if (!url) {
        return;
    }

    if (!isValidYouTubeUrl(url)) {
        return;
    }

    // Show loading state
    summaryIndicator.className = 'w-1.5 h-1.5 rounded-full bg-primary animate-pulse';
    summaryContent.innerHTML = `
        <div class="flex flex-col items-center justify-center py-12">
            <div class="flex items-center gap-3 mb-4">
                <span class="material-symbols-outlined text-primary text-2xl animate-spin">refresh</span>
                <span class="text-primary font-semibold">Analyzing video...</span>
            </div>
            <div class="w-full max-w-xs bg-white/5 rounded-full h-2 mb-4">
                <div class="bg-primary h-2 rounded-full animate-pulse" style="width: 45%"></div>
            </div>
            <p class="text-gray-500 text-sm text-center">This may take a few moments depending on video length</p>
        </div>
    `;

    // Simulate video processing
    setTimeout(() => {
        const summary = generateVideoSummary(url, language);
        displaySummary(summary);
        summaryIndicator.className = 'w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse';
    }, 3000);
}

function isValidYouTubeUrl(url) {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)/;
    return youtubeRegex.test(url);
}

function generateVideoSummary(url, language) {
    // Simulate different video summaries based on URL patterns
    const summaries = {
        default: {
            title: "Quantum Computing and Cryptography",
            overview: "This video explores the intersection of quantum computing and modern cryptography, detailing how upcoming hardware breakthroughs might impact digital security protocols globally.",
            keyTakeaways: [
                {
                    timestamp: "02:14",
                    content: "Current encryption standards (RSA/AES) are potentially vulnerable to Shor's algorithm as qubits scale."
                },
                {
                    timestamp: "05:45",
                    content: "The speaker introduces \"Post-Quantum Cryptography\" (PQC) as the primary defense mechanism."
                },
                {
                    timestamp: "12:30",
                    content: "Implementation timelines for major tech infrastructures suggest a 5-10 year migration window."
                },
                {
                    timestamp: "18:22",
                    content: "Discussion of NIST's standardization process for quantum-resistant algorithms."
                }
            ],
            conclusion: "The transition to quantum-resistant algorithms is no longer theoretical but a practical necessity for long-term data sovereignty.",
            duration: "24:15",
            language: language
        },
        productivity: {
            title: "The Science of Productivity",
            overview: "A comprehensive guide to evidence-based productivity techniques, covering cognitive science research and practical implementation strategies for knowledge workers.",
            keyTakeaways: [
                {
                    timestamp: "01:30",
                    content: "The Pomodoro Technique increases focus by leveraging natural attention cycles."
                },
                {
                    timestamp: "07:12",
                    content: "Deep work requires eliminating context switching and notification interruptions."
                },
                {
                    timestamp: "14:45",
                    content: "Time-blocking is more effective than traditional to-do lists for complex tasks."
                },
                {
                    timestamp: "21:08",
                    content: "Regular breaks and physical movement enhance cognitive performance."
                }
            ],
            conclusion: "Sustainable productivity comes from understanding your cognitive limits and designing systems that work with, not against, human psychology.",
            duration: "28:42",
            language: language
        }
    };

    // Select summary based on URL content or use default
    if (url.toLowerCase().includes('productivity') || url.toLowerCase().includes('focus')) {
        return summaries.productivity;
    }

    return summaries.default;
}

function displaySummary(summary) {
    const summaryContent = document.getElementById('summaryContent');

    summaryContent.innerHTML = `
        <div class="space-y-4 text-sm leading-relaxed text-gray-300">
            <div class="bg-white/5 rounded-xl p-4 border border-white/10">
                <h4 class="text-white font-semibold mb-2 flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-lg">smart_display</span>
                    ${summary.title}
                </h4>
                <div class="flex items-center gap-4 text-xs text-gray-500">
                    <span class="flex items-center gap-1">
                        <span class="material-symbols-outlined text-[12px]">schedule</span>
                        ${summary.duration}
                    </span>
                    <span class="flex items-center gap-1">
                        <span class="material-symbols-outlined text-[12px]">language</span>
                        ${summary.language.toUpperCase()}
                    </span>
                </div>
            </div>
            
            <div>
                <h4 class="text-white font-semibold mb-3 flex items-center gap-2">
                    <span class="w-1 h-4 bg-primary rounded-full"></span>
                    Overview
                </h4>
                <p class="text-gray-300 leading-relaxed">${summary.overview}</p>
            </div>
            
            <div>
                <h4 class="text-white font-semibold mb-3 flex items-center gap-2">
                    <span class="w-1 h-4 bg-neon-purple rounded-full"></span>
                    Key Takeaways
                </h4>
                <ul class="space-y-3">
                    ${summary.keyTakeaways.map(item => `
                        <li class="flex gap-3 group hover:bg-white/5 rounded-lg p-2 -m-2 transition-colors">
                            <span class="text-primary font-mono text-xs mt-0.5 bg-primary/10 px-2 py-1 rounded-md border border-primary/20">${item.timestamp}</span>
                            <span class="flex-1">${item.content}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
            
            <div>
                <h4 class="text-white font-semibold mb-3 flex items-center gap-2">
                    <span class="w-1 h-4 bg-neon-rose rounded-full"></span>
                    Conclusion
                </h4>
                <p class="text-gray-300 leading-relaxed">${summary.conclusion}</p>
            </div>
            
            <div class="bg-gradient-to-r from-primary/10 to-neon-cyan/10 rounded-xl p-4 border border-primary/20">
                <div class="flex items-center gap-2 mb-2">
                    <span class="material-symbols-outlined text-primary text-lg">lightbulb</span>
                    <span class="text-white font-semibold text-sm">AI Insights</span>
                </div>
                <p class="text-gray-300 text-sm">This video contains advanced technical concepts. Consider taking notes on the key timestamps for future reference.</p>
            </div>
        </div>
    `;

    currentSummary = summary;
}

function copySummary() {
    if (!currentSummary) {
        return;
    }

    const summaryText = formatSummaryForCopy(currentSummary);

    navigator.clipboard.writeText(summaryText).catch(err => {
        console.error('Failed to copy:', err);
    });
}

function shareSummary() {
    if (!currentSummary) {
        return;
    }

    const summaryText = formatSummaryForCopy(currentSummary);

    if (navigator.share) {
        navigator.share({
            title: `Video Summary: ${currentSummary.title}`,
            text: summaryText
        }).catch(() => {
            // Fallback to copy
            copySummary();
        });
    } else {
        // Fallback to copy
        copySummary();
    }
}

function formatSummaryForCopy(summary) {
    let text = `# ${summary.title}\n\n`;
    text += `**Duration:** ${summary.duration}\n`;
    text += `**Language:** ${summary.language.toUpperCase()}\n\n`;
    text += `## Overview\n${summary.overview}\n\n`;
    text += `## Key Takeaways\n`;

    summary.keyTakeaways.forEach(item => {
        text += `- **${item.timestamp}:** ${item.content}\n`;
    });

    text += `\n## Conclusion\n${summary.conclusion}\n\n`;
    text += `*Generated by AI Video Summarizer*`;

    return text;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white text-sm z-50 transition-all ${type === 'success' ? 'bg-green-600' :
        type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}