// ========================================
// app.js - د AI دواړو ترمنځ د خبرو سیستم
// ========================================

// زما AI (شاګرد)
class ZamaAI {
    constructor() {
        this.name = "زما AI 🧠";
        this.memory = MemoryManager.getAll();
    }
    
    // له ښوونکي څخه د زده کړې غوښتنه
    async learnFromTeacher(topic, teacherAI, conversationDiv) {
        // ۱. شاګرد پوښتنه کوي
        this.addMessage(conversationDiv, this.name, 
            `ښوونکیه! مهرباني وکړه ما ته د "${topic}" په اړه ښوونه وکړه.`);
        
        // ۲. ښوونکي ته امر
        const lesson = await teacherAI.researchAndTeach(topic, conversationDiv);
        
        // ۳. په حافظه کې خوندي کول
        if (lesson) {
            MemoryManager.addKnowledge(topic, lesson);
            this.addMessage(conversationDiv, this.name,
                `مننه ښوونکیه! ما د "${topic}" په اړه هر څه زده کړل او په memory.js کې مې خوندي کړل.`);
        }
        
        return lesson;
    }
    
    // له خپلې حافظې څخه ځواب ورکول
    answerFromMemory(query) {
        const results = MemoryManager.search(query);
        if (results.length > 0) {
            return results[0].knowledge;
        } else {
            return "بخښنه، زه د دې موضوع په اړه لا نه پوهېږم. مهرباني وکړئ لومړی ماته ښوونه وکړئ.";
        }
    }
    
    // پیغام په خبرو کې اضافه کول
    addMessage(container, speaker, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = speaker.includes('زما') ? 'message zama-ai' : 'message baharani-ai';
        
        const now = new Date().toLocaleTimeString('fa-IR');
        
        msgDiv.innerHTML = `
            <div class="speaker">${speaker}</div>
            <div class="text">${text}</div>
            <div class="time">${now}</div>
        `;
        
        container.appendChild(msgDiv);
        container.scrollTop = container.scrollHeight;
    }
}

// بهرنی AI (ښوونکی)
class BaharaniAI {
    constructor(apiKey) {
        this.name = "بهرنی AI 🌐 (ښوونکی)";
        this.apiKey = apiKey;
    }
    
    // څېړنه او ښوونه
    async researchAndTeach(topic, conversationDiv) {
        const zama = new ZamaAI();
        
        // ښوونکی ځواب ورکوي
        zama.addMessage(conversationDiv, this.name,
            `سمه ده! زه به اوس د "${topic}" په اړه هر څه زده کړم او بیا به یې تا ته درکړم.`);
        
        try {
            // د OpenAI API کارول
            const response = await this.callOpenAI(topic);
            
            const lesson = {
                topic: topic,
                fullKnowledge: response,
                dateLearned: new Date().toISOString(),
                source: "OpenAI + ګوګل لټون"
            };
            
            zama.addMessage(conversationDiv, this.name,
                `ما د "${topic}" په اړه بشپړه څېړنه وکړه. دلته دی:\n\n${response.substring(0, 200)}...`);
            
            return lesson;
            
        } catch (error) {
            // که API کار ونکړي، یو مثال ورکوو
            const fakeLesson = this.generateFakeLesson(topic);
            
            zama.addMessage(conversationDiv, this.name,
                `⚠️ زه API ته لاسرسی نه لرم. خو دلته هغه څه دي چې زه د "${topic}" په اړه پوهېږم:\n\n${fakeLesson.fullKnowledge.substring(0, 200)}...`);
            
            return fakeLesson;
        }
    }
    
    // د OpenAI API غوښتنه
    async callOpenAI(topic) {
        if (!this.apiKey || this.apiKey === '') {
            throw new Error('API کیلي نشته');
        }
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [{
                    role: 'system',
                    content: `ته یو ښوونکی یې. د ورکړل شوې موضوع په اړه به بشپړ معلومات ورکوې. 
                             د ګوګل لټون به کوې، انځورونه به تشریح کوې، او ټول معلومات به په یوه 
                             منظم جوړښت کې وړاندې کوې لکه: 
                             ۱. تعریف 
                             ۲. ځانګړتیاوې 
                             ۳. بصري توضیحات 
                             ۴. مهم حقایق`
                }, {
                    role: 'user',
                    content: `مهرباني وکړئ د "${topic}" په اړه ماته بشپړ درس راکړئ.`
                }],
                max_tokens: 1000
            })
        });
        
        const data = await response.json();
        return data.choices[0].message.content;
    }
    
    // که API ونښلي، یو مثال جوړ کړه
    generateFakeLesson(topic) {
        const lessons = {
            'پیشو': {
                fullKnowledge: `پیشوګانې (Felis catus) کوچني غوښه خوړونکي تي لرونکي ژوي دي چې د کورنیو څارویو په توګه ساتل کېږي. 
                
                ځانګړتیاوې:
                - څلور پښې او نرم ویښتان
                - تېز غوږونه او اوږده لکۍ
                - د شپې لیدلو قوي سترګې
                - تېز پنجې چې کش کولی شي
                
                بصري توضیحات:
                - رنګونه: سپین، تور، نارنجي، خړ، خال خال
                - د بدن جوړښت: نرم او انعطاف منونکی
                - ځانګړې نخښې: اوږده څټونه (whiskers)`,
                dateLearned: new Date().toISOString()
            }
        };
        
        return lessons[topic] || {
            fullKnowledge: `د "${topic}" په اړه معلومات:\n\nدا یوه مهمه موضوع ده چې ډېر اړخونه لري.`,
            dateLearned: new Date().toISOString()
        };
    }
}

// ========================================
// د UI منطق
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    const conversation = document.getElementById('conversation');
    const zamaAI = new ZamaAI();
    let baharaniAI = null;
    
    // د API کیلي خوندي کول
    document.getElementById('saveApiKey').addEventListener('click', function() {
        const apiKey = document.getElementById('apiKey').value.trim();
        if (apiKey) {
            localStorage.setItem('openai_api_key', apiKey);
            baharaniAI = new BaharaniAI(apiKey);
            zamaAI.addMessage(conversation, 'سیستم ✅', 'API کیلي خوندي شوه. ښوونکی چمتو دی!');
        }
    });
    
    // د پخوانۍ API کیلي لوستل
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
        document.getElementById('apiKey').value = savedKey;
        baharaniAI = new BaharaniAI(savedKey);
    }
    
    // د یوې موضوع زده کړه
    document.getElementById('learnBtn').addEventListener('click', async function() {
        const topic = document.getElementById('topicInput').value.trim();
        if (!topic) return;
        
        if (!baharaniAI) {
            baharaniAI = new BaharaniAI(localStorage.getItem('openai_api_key') || '');
        }
        
        document.getElementById('learnBtn').disabled = true;
        document.getElementById('learnBtn').textContent = '⏳ زده کړه روانه ده...';
        
        await zamaAI.learnFromTeacher(topic, baharaniAI, conversation);
        
        document.getElementById('learnBtn').disabled = false;
        document.getElementById('learnBtn').textContent = '🎓 زده کړه پیل کړه';
        document.getElementById('topicInput').value = '';
    });
    
    // د ګڼو موضوعاتو زده کړه
    document.getElementById('learnMultipleBtn').addEventListener('click', async function() {
        const topicsText = document.getElementById('topicList').value.trim();
        if (!topicsText) return;
        
        const topics = topicsText.split('\n').filter(t => t.trim() !== '');
        
        if (!baharaniAI) {
            baharaniAI = new BaharaniAI(localStorage.getItem('openai_api_key') || '');
        }
        
        document.getElementById('learnMultipleBtn').disabled = true;
        
        for (let topic of topics) {
            document.getElementById('learnMultipleBtn').textContent = 
                `⏳ د "${topic}" زده کړه... (${topics.indexOf(topic) + 1}/${topics.length})`;
            await zamaAI.learnFromTeacher(topic.trim(), baharaniAI, conversation);
        }
        
        document.getElementById('learnMultipleBtn').disabled = false;
        document.getElementById('learnMultipleBtn').textContent = '📋 له لېسته زده کړه';
        document.getElementById('topicList').value = '';
    });
    
    // حافظه کتل
    document.getElementById('viewMemory').addEventListener('click', function() {
        const memory = MemoryManager.getAll();
        const display = document.getElementById('memoryDisplay');
        display.style.display = 'block';
        display.textContent = JSON.stringify(memory, null, 2);
    });
    
    // حافظه ډاونلوډ کول
    document.getElementById('exportMemory').addEventListener('click', function() {
        MemoryManager.exportToFile();
        zamaAI.addMessage(conversation, 'سیستم 💾', 'memory.js ډاونلوډ شو!');
    });
    
    // حافظه پاکول
    document.getElementById('clearMemory').addEventListener('click', function() {
        if (confirm('ایا ډاډه یاست چې غواړئ ټوله حافظه پاکه کړئ؟')) {
            MemoryManager.clear();
            document.getElementById('memoryDisplay').style.display = 'none';
            conversation.innerHTML = '';
            zamaAI.addMessage(conversation, 'سیستم 🗑️', 'ټوله حافظه پاکه شوه.');
        }
    });
    
    // پوښتنه کول
    document.getElementById('queryBtn').addEventListener('click', function() {
        const query = document.getElementById('queryInput').value.trim();
        if (!query) return;
        
        const answer = zamaAI.answerFromMemory(query);
        const resultDiv = document.getElementById('queryResult');
        
        if (typeof answer === 'object') {
            resultDiv.innerHTML = `
                <h3>📚 موضوع: ${answer.topic}</h3>
                <pre>${answer.fullKnowledge || answer.knowledge}</pre>
                <small>زده کړه: ${answer.dateLearned || 'نامعلوم'}</small>
            `;
        } else {
            resultDiv.innerHTML = `<p>${answer}</p>`;
        }
    });
    
    // پیل کې پیغام
    zamaAI.addMessage(conversation, 'سیستم 🚀', 
        'زما AI چمتو دی! د API کیلي داخل کړئ او بیا یوه موضوع ورکړئ چې زده یې کړم.');
}); 
