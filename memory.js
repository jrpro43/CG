// ========================================
// memory.js - ستاسو د AI حافظه
// دا فایل د LocalStorage سره کار کوي
// ========================================

const MemoryManager = {
    // د LocalStorage کیلي
    STORAGE_KEY: 'zama_ai_memory',
    
    // حافظه لوستل
    load: function() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        } else {
            return {
                knowledge: {},
                version: "1.0",
                created: new Date().toISOString(),
                totalTopics: 0,
                lastUpdated: null
            };
        }
    },
    
    // حافظه خوندي کول
    save: function(memory) {
        memory.lastUpdated = new Date().toISOString();
        memory.totalTopics = Object.keys(memory.knowledge).length;
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(memory));
        console.log('✅ memory.js تازه شو!');
    },
    
    // نوی معلومات اضافه کول
    addKnowledge: function(topic, knowledge) {
        const memory = this.load();
        memory.knowledge[topic] = knowledge;
        this.save(memory);
        return memory;
    },
    
    // د یوې موضوع لټون
    search: function(query) {
        const memory = this.load();
        const results = [];
        
        for (let topic in memory.knowledge) {
            if (topic.includes(query) || query.includes(topic)) {
                results.push({
                    topic: topic,
                    knowledge: memory.knowledge[topic]
                });
            }
        }
        
        return results;
    },
    
    // ټوله حافظه
    getAll: function() {
        return this.load();
    },
    
    // حافظه پاکول
    clear: function() {
        localStorage.removeItem(this.STORAGE_KEY);
        console.log('🗑️ حافظه پاکه شوه');
    },
    
    // memory.js فایل ډاونلوډ کول
    exportToFile: function() {
        const memory = this.load();
        const jsonString = JSON.stringify(memory, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'memory.js';
        link.click();
        URL.revokeObjectURL(url);
    }
};

// په سراسري ډول موجود کول
window.MemoryManager = MemoryManager; 
