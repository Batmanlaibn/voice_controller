'use client';
import { useState, useEffect } from 'react';
import { Mic, Volume2, HelpCircle } from 'lucide-react';
import newsDataJson from '../public/news.json';


export default function GovNewsVoice() {
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [readingList, setReadingList] = useState<any[]>([]);
  const [mode, setMode] = useState<'home' | 'category' | 'reading'>('home');
  const [speed, setSpeed] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const [newsData, setNewsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load news from external JSON
    useEffect(() => {
        const loadNews = async () => {
            try {
            const response = await fetch('/news.json');
            const data = await response.json();
            setNewsData(data);
            setLoading(false);
            } catch (error) {
            console.error('Failed to load news:', error);
            setLoading(false);
            }
        };
        loadNews();
    }, []);
    
    useEffect(() => {
        setNewsData(newsDataJson);
        setLoading(false);
    }, []);


  // 🔊 Load voices
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
      const mn = v.find(vo => vo.lang.includes('mn') || vo.name.toLowerCase().includes('mongolian'));
      if (mn) setSelectedVoice(mn);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const speak = (text: string, rate = speed) => {
    if (!text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'mn-MN';
    u.rate = rate;
    if (selectedVoice) u.voice = selectedVoice;
    window.speechSynthesis.speak(u);
  };

  // 🎤 Start listening
    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
        alert('Chrome ашиглана уу. Voice дэмжигдээгүй байна.');
        return;
        }
        const SR = (window as any).webkitSpeechRecognition;
        const recog = new SR();
        recog.lang = 'mn-MN';
        recog.continuous = true;
        recog.interimResults = false;

        recog.onstart = () => {
        setIsRecording(true);
        speak('Voice систем эхэллээ. Та тусламж авахын тулд "тусламж" гэж хэлнэ үү.');
        };

        recog.onresult = (e: any) => {
        const cmd = e.results[e.results.length - 1][0].transcript.toLowerCase().trim();
        console.log('🎤 Start Listening');
        console.log('🎙️ Command:', cmd);
        handleCommand(cmd);
        };

        recog.onerror = (e: any) => {
        console.error('Recognition error:', e.error);
        };

        recog.onend = () => {
        if (isRecording) recog.start();
        };

        recog.start();
        setRecognition(recog);
    };

  const stopListening = () => {
    recognition?.stop();
    setIsRecording(false);
    window.speechSynthesis.cancel();
    speak('Voice систем зогслоо. Дахиад эхлүүлэх бол товчлуур дарна уу.');
  };

  // 🧠 50+ Commands Handler
  const handleCommand = (cmd: string) => {
    // ==================== 1-10: ТУСЛАМЖ & МЭДЭЭЛЭЛ ====================
    
    // 1. тусламж
if (cmd.includes('тусламж') || cmd.includes('заавар') || cmd.includes('команд')) {
  speak(`би 50 гаруй командыг ойлгоно. 
    үндсэн командууд: хамгийн сүүлийн мэдээ, бүх мэдээ, эдийн засгийн мэдээ, дараагийн, өмнөх, зогсоо, үргэлжлүүл.
    илүү дэлгэрэнгүй мэдэхийн тулд "мэдээллийн команд" эсвэл "удирдлагын команд" гэж хэлнэ үү.`);
  return;
}

// 2. мэдээллийн командууд
if (cmd.includes('мэдээллийн команд')) {
  speak(`мэдээлэл авах командууд: хамгийн сүүлийн мэдээ, хамгийн сүүлийн 3 мэдээ, хамгийн сүүлийн 5 мэдээ, өнөөдрийн мэдээ, 
    өчигдрийн мэдээ, бүх мэдээ, чухал мэдээ, хэдэн мэдээ байна, ангилал хэлж өгөөч`);
  return;
}

// 3. удирдлагын командууд
if (cmd.includes('удирдлагын команд')) {
  speak(`удирдлагын командууд: дараагийн, өмнөх, эхний мэдээ, сүүлийн мэдээ, зогсоо, үргэлжлүүл, дахин унш, 
    буцах, нүүр хуудас, одоогийн мэдээ, автомат тоглуулалт`);
  return;
}

// 4. хурдны командууд
if (cmd.includes('хурдны команд')) {
  speak(`хурдны командууд: хурдан унш, удаан унш, энгийн хурд, хурд нэмэх, хурд бууруулах. 
    мөн та "хурд хэдэн байна" гэж асууж болно.`);
  return;
}

// 5. ангиллын командууд
if (cmd.includes('ангиллын команд') || cmd.includes('ангилал хэлж өгөөч')) {
  speak(`ангиллууд: эдийн засгийн мэдээ, хуулийн мэдээ, нийгмийн мэдээ, боловсролын мэдээ, 
    эрүүл мэндийн мэдээ, технологийн мэдээ. аль нэгийг нь хэлбэл тухайн ангиллын мэдээг сонсоно.`);
  return;
}

// 6. систем мэдээлэл
if (cmd.includes('систем') || cmd.includes('хувилбар') || cmd.includes('мэдээлэл')) {
  speak(`төрийн мэдээ voice систем, хувилбар 2.0. 50 гаруй командтай, харагүй болон бага харалган хүмүүст зориулсан. 
    anthropic ai ашигласан.`);
  return;
}

// 7. хэдэн мэдээ байна
if (cmd.includes('хэдэн мэдээ') || cmd.includes('тоо') || cmd.includes('хэдэн ширхэг')) {
  const categories = ['нийгэм', 'эдийн засаг', 'хууль', 'боловсрол', 'эрүүл мэнд', 'технологи'];
  const counts = categories.map(c => {
    const count = newsData.filter(n => n.category === c).length;
    return `${c}: ${count}`;
  }).join(', ');
  speak(`нийт ${newsData.length} мэдээ байна. ${counts}`);
  return;
}

// 8. ангилал жагсаах
if (cmd.includes('ангилал жагсаа') || cmd.includes('юу юу байна')) {
  speak('ангиллууд: эдийн засаг, хууль, нийгэм, боловсрол, эрүүл мэнд, технологи. аль нэгийг сонгоно уу?');
  return;
}

// 9. хурд хэдэн байна
if (cmd.includes('хурд хэдэн')) {
  const speedNames = ['маш удаан', 'удаан', 'энгийн', 'хурдан', 'маш хурдан'];
  const idx = Math.floor((speed - 0.5) / 0.25);
  speak(`унших хурд ${speedNames[idx] || 'энгийн'} байна.`);
  return;
}

// 10. баярлалаа
if (cmd.includes('баярлалаа') || cmd.includes('баярлаа') || cmd.includes('маш их баярлалаа')) {
  speak('танд туслахад таатай байлаа! дахин ямар нэгэн асуулт байвал би хэзээд бэлэн байна.');
  return;
}

// ==================== 11-20: уншилтын удирдлага ====================

// 11. зогсоо
if (cmd.includes('зогсоо') && !cmd.includes('voice')) {
  window.speechSynthesis.cancel();
  setPaused(true);
  speak('уншихаа зогслоо. үргэлжлүүлэх бол "үргэлжлүүл" гэж хэлнэ үү.');
  return;
}

// 12. үргэлжлүүл
if (cmd.includes('үргэлжлүүл') || cmd.includes('явуул') || cmd.includes('тоглуул')) {
  setPaused(false);
  if (readingList.length > 0 && selectedIndex < readingList.length) {
    speak(readingList[selectedIndex].title);
  } else {
    speak('үргэлжлүүлэх мэдээ байхгүй байна. мэдээ сонгоно уу.');
  }
  return;
}

// 13. дахин унш
if (cmd.includes('дахин') || cmd.includes('давт') || cmd.includes('ахиад')) {
  if (readingList.length > 0 && selectedIndex < readingList.length) {
    speak(`дахин уншиж байна: ${readingList[selectedIndex].title}`);
  } else {
    speak('дахин уншиж өгөх мэдээ байхгүй байна.');
  }
  return;
}

// 14. буцах / нүүр хуудас
if (cmd.includes('буцах') || cmd.includes('нүүр') || cmd.includes('гарах')) {
  setMode('home');
  setSelectedCategory(null);
  setReadingList([]);
  setSelectedIndex(0);
  speak('нүүр хуудас руу буцлаа. та ямар мэдээ сонсох вэ?');
  return;
}

// 15. дараагийн мэдээ
if (cmd.includes('дараагийн') || cmd.includes('урагш') || cmd.includes('next') || cmd.includes('дараах')) {
  if (readingList.length === 0) {
    speak('дараагийн мэдээ байхгүй. эхлээд мэдээ сонгоно уу.');
    return;
  }
  const next = selectedIndex + 1;
  if (next < readingList.length) {
    setSelectedIndex(next);
    speak(`дараагийн мэдээ: ${readingList[next].title}`);
  } else {
    speak('энэ нь сүүлийн мэдээ байлаа. эхлээд буцах уу эсвэл өөр ангилал сонгох уу?');
  }
  return;
}

// 16. өмнөх мэдээ
if (cmd.includes('өмнөх') || cmd.includes('буцаа') || cmd.includes('хойш') || cmd.includes('previous')) {
  if (readingList.length === 0) {
    speak('өмнөх мэдээ байхгүй. эхлээд мэдээ сонгоно уу.');
    return;
  }
  const prev = selectedIndex - 1;
  if (prev >= 0) {
    setSelectedIndex(prev);
    speak(`өмнөх мэдээ: ${readingList[prev].title}`);
  } else {
    speak('энэ нь эхний мэдээ байлаа.');
  }
  return;
}

// 17. одоогийн мэдээ
if (cmd.includes('одоогийн') || cmd.includes('энэ мэдээ') || cmd.includes('юу байна')) {
  if (readingList.length > 0 && selectedIndex < readingList.length) {
    const current = readingList[selectedIndex];
    speak(`одоо: ${current.title}. ангилал: ${current.category}. огноо: ${current.date}`);
  } else {
    speak('одоо идэвхтэй мэдээ байхгүй байна.');
  }
  return;
}

// 18. эхний мэдээ
if (cmd.includes('эхний мэдээ') || cmd.includes('эхлээд') || cmd.includes('анхны')) {
  if (readingList.length > 0) {
    setSelectedIndex(0);
    speak(`эхний мэдээ: ${readingList[0].title}`);
  } else {
    speak('жагсаалт хоосон байна. мэдээ сонгоно уу.');
  }
  return;
}

// 19. сүүлийн мэдээ
if (cmd.includes('сүүлийн мэдээ') && !cmd.includes('хамгийн')) {
  if (readingList.length > 0) {
    const last = readingList.length - 1;
    setSelectedIndex(last);
    speak(`сүүлийн мэдээ: ${readingList[last].title}`);
  } else {
    speak('жагсаалт хоосон байна. мэдээ сонгоно уу.');
  }
  return;
}

// 20. автомат тоглуулалт
if (cmd.includes('автомат') || cmd.includes('бүгдийг унш')) {
  if (readingList.length > 0) {
    setAutoPlay(true);
    speak('автомат тоглуулалт эхэллээ. зогсоохыг хүсвэл "зогсоо" гэж хэлнэ үү.');
    readingList.forEach((n, i) => {
      setTimeout(() => speak(n.title), i * 6000);
    });
  } else {
    speak('автомат тоглуулах мэдээ байхгүй байна.');
  }
  return;
}

    // ==================== 21-30: МЭДЭЭ ХАЙЛТ ====================

    // 21. Хамгийн сүүлийн мэдээ
    if (cmd.includes('хамгийн сүүлийн мэдээ') && !cmd.includes('3') && !cmd.includes('5') && !cmd.includes('10')) {
      const latest = newsData[0];
      setReadingList([latest]);
      setSelectedIndex(0);
      setMode('reading');
      speak(`хамгийн сүүлийн мэдээ: ${latest.title}. ангилал: ${latest.category}`);
      return;
    }

    // 22. Хамгийн сүүлийн 3 мэдээ
    if (cmd.includes('хамгийн сүүлийн 3') || cmd.includes('сүүлийн гурван')) {
      const lastThree = newsData.slice(0, 3);
      setReadingList(lastThree);
      setSelectedIndex(0);
      setMode('reading');
      speak(`хамгийн сүүлийн 3 мэдээ байна. бүгдийг нь сонсох уу?`);
      return;
    }

    // 23. Хамгийн сүүлийн 5 мэдээ
    if (cmd.includes('хамгийн сүүлийн 5') || cmd.includes('сүүлийн таван')) {
      const lastFive = newsData.slice(0, 5);
      setReadingList(lastFive);
      setSelectedIndex(0);
      setMode('reading');
      speak(`хамгийн сүүлийн 5 мэдээ байна. бүгдийг нь сонсох уу?`);
      return;
    }

    // 24. Хамгийн сүүлийн 10 мэдээ
    if (cmd.includes('хамгийн сүүлийн 10') || cmd.includes('сүүлийн арван')) {
      setReadingList(newsData);
      setSelectedIndex(0);
      setMode('reading');
      speak(`хамгийн сүүлийн 10 мэдээ байна. бүгдийг нь сонсох уу?`);
      return;
    }

    // 25. Бүх мэдээ
    if (cmd.includes('бүх мэдээ') || cmd.includes('бүгдийг')) {
      setReadingList(newsData);
      setSelectedIndex(0);
      setMode('reading');
      speak(`нийт ${newsData.length} мэдээ байна. бүгдийг нь сонсох уу?`);
      return;
    }

    // 26. Өнөөдрийн мэдээ
    if (cmd.includes('өнөөдрийн') || cmd.includes('өнөөдөр')) {
      const today = newsData.filter(n => n.date === '2025.11.08');
      if (today.length > 0) {
        setReadingList(today);
        setSelectedIndex(0);
        speak(`өнөөдрийн ${today.length} мэдээ байна. сонсох уу?`);
      } else {
        speak('өнөөдрийн мэдээ хараахан нэмэгдээгүй байна.');
      }
      return;
    }

    // 27. Өчигдрийн мэдээ
    if (cmd.includes('өчигдрийн') || cmd.includes('өчигдөр')) {
      const yesterday = newsData.filter(n => n.date === '2025.11.07');
      if (yesterday.length > 0) {
        setReadingList(yesterday);
        setSelectedIndex(0);
        speak(`өчигдрийн ${yesterday.length} мэдээ байна. сонсох уу?`);
      } else {
        speak('өчигдрийн мэдээ олдсонгүй.');
      }
      return;
    }

    // 28. Чухал мэдээ
    if (cmd.includes('чухал мэдээ') || cmd.includes('онцлох')) {
      const important = newsData.filter(n => n.importance === 'өндөр');
      setReadingList(important);
      setSelectedIndex(0);
      speak(`${important.length} чухал мэдээ байна. Сонсох уу?`);
      return;
    }

    // 29. Шинэ мэдээ
    if (cmd.includes('шинэ мэдээ') || cmd.includes('шинэчлэгдсэн')) {
      const newest = newsData.slice(0, 3);
      setReadingList(newest);
      setSelectedIndex(0);
      speak(`хамгийн шинэ 3 мэдээ байна. сонсох уу?`);
      return;
    }

    // 30. Санамсаргүй мэдээ
    if (cmd.includes('санамсаргүй') || cmd.includes('ямар ч')) {
      const randomIdx = Math.floor(Math.random() * newsData.length);
      const random = newsData[randomIdx];
      setReadingList([random]);
      setSelectedIndex(0);
      speak(`санамсаргүй мэдээ: ${random.title}`);
      return;
    }

    // ==================== 31-40: АНГИЛЛЫН МЭДЭЭ ====================

    // 31-36. Ангиллын мэдээ
    const categories = [
      { names: ['эдийн засаг', 'эдийн засгийн'], category: 'эдийн засаг' },
      { names: ['хууль', 'хуулийн'], category: 'хууль' },
      { names: ['нийгэм', 'нийгмийн'], category: 'нийгэм' },
      { names: ['боловсрол', 'боловсролын'], category: 'боловсрол' },
      { names: ['эрүүл мэнд', 'эрүүл мэндийн'], category: 'эрүүл мэнд' },
      { names: ['технологи', 'технологийн'], category: 'технологи' }
    ];

    for (const cat of categories) {
      if (cat.names.some(name => cmd.includes(name))) {
        const filtered = newsData.filter(n => n.category === cat.category);
        if (filtered.length === 0) {
          speak(`уучлаарай, ${cat.category} ангилалд мэдээ байхгүй байна. өөр ангилал сонирхох уу?`);
          return;
        }
        setSelectedCategory(cat.category);
        setReadingList(filtered);
        setSelectedIndex(0);
        setMode('category');
        speak(`${cat.category} ангилалд ${filtered.length} мэдээ байна. хамгийн сүүлийн мэдээ: ${filtered[0].title}. бүгдийг сонсох уу?`);
        return;
      }
    }

    // ==================== 41-50: ХУРД & ХАРИУЛТ ====================

    // 41. Хурдан унш
    if (cmd.includes('хурдан унш') || cmd.includes('хурдалгаа')) {
      setSpeed(1.5);
      speak('хурдан унших горимд шилжлээ.', 1.5);
      return;
    }

    // 42. Удаан унш
    if (cmd.includes('удаан унш') || cmd.includes('удаанаар')) {
      setSpeed(0.7);
      speak('удаан унших горимд шилжлээ.', 0.7);
      return;
    }

    // 43. Энгийн хурд
    if (cmd.includes('энгийн хурд') || cmd.includes('хэвийн хурд')) {
      setSpeed(1);
      speak('энгийн хурдад шилжлээ.');
      return;
    }

    // 44. Хурд нэмэх
    if (cmd.includes('хурд нэмэх') || cmd.includes('хурдасгаж')) {
      const newSpeed = Math.min(speed + 0.25, 2);
      setSpeed(newSpeed);
      speak('хурд нэмэгдлээ.', newSpeed);
      return;
    }

    // 45. Хурд бууруулах
    if (cmd.includes('хурд бууруулах') || cmd.includes('удаасгаж')) {
      const newSpeed = Math.max(speed - 0.25, 0.5);
      setSpeed(newSpeed);
      speak('хурд буурлаа.', newSpeed);
      return;
    }

    // 46. Тийм / Зөв
    if (cmd.includes('тийм') || cmd.includes('зөв') || cmd.includes('болно') || cmd.includes('уг нь')) {
      if (readingList.length > 0) {
        speak('за, бүгдийг нь уншиж өгье. зогсоохыг хүсвэл "зогсоо" гэж хэлнэ үү.');
        readingList.forEach((n, i) => {
          setTimeout(() => speak(n.title), i * 5000);
        });
      } else {
        speak('уншиж өгөх мэдээ байхгүй байна. мэдээ сонгоно уу.');
      }
      return;
    } 

    // 47. Үгүй / Болохгүй
    if (cmd.includes('үгүй') || cmd.includes('болохгүй') || cmd.includes('хэрэггүй') || cmd.includes('биш')) {
      speak('за ойлголоо. та өөр мэдээ сонсох уу эсвэл ангилал сонгох уу?');
      return;
    }

    // 48. Таалагдахгүй / Өөр мэдээ
    if (cmd.includes('таалагдахгүй') || cmd.includes('өөр мэдээ') || cmd.includes('сонирхолгүй')) {
      speak('за ойлголоо. та эдийн засаг, хууль, нийгэм, боловсрол, эрүүл мэнд, технологийн аль ангиллын мэдээ сонсох вэ?');
      return;
    }

    // 49. Ойлгосонгүй / Тодорхойгүй
    if (cmd.includes('ойлгосонгүй') || cmd.includes('тодорхойгүй') || cmd.includes('ойлгохгүй')) {
      speak('би таныг ойлгосонгүй байна. "тусламж" гэж хэлбэл би 50 гаруй боломжит командуудыг хэлж өгнө.');
      return;
    }

    // 50. Voice зогсоох
    if (cmd.includes('voice зогсоо') || cmd.includes('систем зогсоо') || cmd.includes('гарах')) {
      stopListening();
      return;
    }

    // ==================== НЭМЭЛТ КОМАНДУУД ====================

    // 51. Мэдээний дугаар
    const numMatch = cmd.match(/(\d+)/);
    if (numMatch && (cmd.includes('дугаар') || cmd.includes('мэдээ'))) {
      const num = parseInt(numMatch[1]);
      if (num > 0 && num <= newsData.length) {
        const news = newsData[num - 1];
        setReadingList([news]);
        setSelectedIndex(0);
        speak(`${num} дугаар мэдээ: ${news.title}`);
        return;
      }
    }

    // 52. Хайлт
    if (cmd.includes('хайх') || cmd.includes('олох')) {
      speak('хайлтын функц одоогоор ашиглах боломжгүй байна. та ангиллаар мэдээ сонгоно уу.');
      return;
    }

    // 53. Тайлбар
    if (cmd.includes('тайлбар') || cmd.includes('дэлгэрэнгүй')) {
      if (readingList.length > 0) {
        speak('дэлгэрэнгүй контент одоогоор боломжгүй байна. гэхдээ та мэдээний гарчгийг сонсож байна.');
      } else {
        speak('мэдээ сонгоогүй байна. эхлээд мэдээ сонгоно уу.');
      }
      return;
    }

    // Таниагүй команд
    speak('уучлаарай, би таныг ойлгосонгүй. "тусламж" гэж хэлбэл би 50 гаруй боломжит командуудыг хэлж өгнө.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-8">
      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <p className="text-xl text-gray-700">Мэдээ ачааллаж байна...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-blue-700">Төрийн мэдээ</h1>
          <p className="text-sm text-gray-600 mt-1">Харагүй хүмүүст зориулсан Voice систем</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => speak('50 гаруй командтай. Тусламж авахын тулд "тусламж" гэж хэлнэ үү.')}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-600 text-white hover:bg-green-700 transition shadow-md"
          >
            <HelpCircle size={20} />
            <span className="hidden sm:inline">Заавар</span>
          </button>
          <button
            onClick={isRecording ? stopListening : startListening}
            className={`flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold shadow-lg transition ${
              isRecording ? 'bg-red-600 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Mic size={24} />
            {isRecording ? 'Бичиж байна...' : 'Voice эхлүүлэх'}
          </button>
        </div>
      </header>

      {/* Status Bar */}
      {isRecording && (
        <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-600 rounded-lg">
          <div className="flex items-center gap-3">
            <Volume2 className="text-blue-600 animate-pulse" size={24} />
            <div>
              <p className="font-semibold text-blue-900">Voice систем идэвхтэй</p>
              <p className="text-sm text-blue-700">
                Режим: {mode === 'home' ? 'Нүүр' : mode === 'category' ? `Ангилал: ${selectedCategory}` : 'Уншиж байна'} | 
                Хурд: {speed}x | 
                Мэдээ: {selectedIndex + 1}/{readingList.length || newsData.length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Commands Guide */}
      <div className="mb-6 p-6 bg-white rounded-xl shadow-md">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🎤 Үндсэн командууд</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Мэдээ авах:</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Хамгийн сүүлийн мэдээ</li>
              <li>• Хамгийн сүүлийн 5 мэдээ</li>
              <li>• Бүх мэдээ</li>
              <li>• Чухал мэдээ</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Ангилал:</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Эдийн засгийн мэдээ</li>
              <li>• Хуулийн мэдээ</li>
              <li>• Нийгмийн мэдээ</li>
              <li>• Боловсролын мэдээ</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Удирдлага:</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Дараагийн / Өмнөх</li>
              <li>• Зогсоо / Үргэлжлүүл</li>
              <li>• Дахин унш</li>
              <li>• Буцах / Нүүр</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Хурд:</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Хурдан унш</li>
              <li>• Удаан унш</li>
              <li>• Энгийн хурд</li>
              <li>• Хурд нэмэх/бууруулах</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Тусламж:</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Тусламж</li>
              <li>• Мэдээллийн команд</li>
              <li>• Удирдлагын команд</li>
              <li>• Хурдны команд</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Бусад:</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Хэдэн мэдээ байна</li>
              <li>• Ангилал жагсаах</li>
              <li>• Санамсаргүй мэдээ</li>
              <li>• Voice зогсоо</li>
            </ul>
          </div>
        </div>
        <p className="mt-4 text-xs text-gray-500 italic">
          💡 Нийт 50+ команд ашиглах боломжтой. Тусламж гэж хэлээд дэлгэрэнгүй мэдээлэл авна уу.
        </p>
      </div>

      {/* News Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {newsData.map((n, i) => (
          <div
            key={n.id}
            className={`p-6 rounded-xl shadow-md transition cursor-pointer transform hover:scale-105 ${
              i === selectedIndex && readingList.length > 0
                ? 'bg-blue-100 border-2 border-blue-500 ring-2 ring-blue-300' 
                : 'bg-white hover:shadow-xl'
            }`}
            onClick={() => {
              setReadingList([n]);
              setSelectedIndex(0);
              speak(n.title);
            }}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs sm:text-sm text-blue-600 font-semibold px-2 py-1 bg-blue-50 rounded">
                {n.category}
              </span>
              {n.importance === 'өндөр' && (
                <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded font-semibold">
                  Чухал
                </span>
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-2 leading-snug">
              {n.title}
            </h3>
            <p className="text-sm text-gray-500 mt-2">{n.date}</p>
            {i === selectedIndex && readingList.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-blue-600 text-sm font-semibold">
                <Volume2 size={16} className="animate-pulse" />
                <span>Уншиж байна</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-12 text-center text-sm text-gray-600">
        <p>🎙️ 50+ командтай Voice систем | Харагүй хүмүүст зориулсан | Anthropic AI</p>
        <p className="mt-1 text-xs">Та дуу хоолойгоор бүх функцийг удирдаж болно</p>
      </footer>
        </>
      )}
    </div>
  );
}