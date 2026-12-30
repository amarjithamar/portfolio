/* Assistant that answers from Amarjith's resume and public repos.
   It runs entirely in the browser: no API key, no server, nothing is sent anywhere.
   To teach it something new, add an entry to TOPICS. */
(() => {
const GH = 'https://github.com/amarjithamar/';
const PROJECTS = [
  { id: 'energy', name: 'AI Energy Audit System', repo: 'AI-Energy-Audit-System', keys: ['energy', 'electricity', 'bill', 'audit', 'solar', 'subsidy'], uses: ['LangGraph', 'RAG', 'FastAPI', 'Streamlit', 'FAISS', 'OCR', 'OpenCV', 'AI agents'],
    say: 'The AI Energy Audit System turns an electricity bill into a full energy audit. A team of agents reads the bill with OCR, studies usage, finds solar subsidies with RAG, works out cost and payback, and writes a PDF report.' },
  { id: 'fire', name: 'AI Fire Safety Assistant', repo: 'AI-Fire-Safety-Assistant', keys: ['fire', 'smoke', 'safety'], uses: ['YOLO', 'RAG', 'FAISS', 'Streamlit'],
    say: 'The AI Fire Safety Assistant detects fire and smoke in images or a camera feed with YOLO. It also has a chatbot that answers safety and emergency questions from its own document library.' },
  { id: 'ids', name: 'Hybrid Intrusion Detection', repo: 'Hybrid-ML-based-Intrusion-Detection-System', keys: ['intrusion', 'network', 'traffic', 'ids', 'anomaly', 'attack'], uses: ['Scikit-learn', 'Flask', 'Random Forest', 'Isolation Forest', 'SHAP'],
    say: 'Hybrid Intrusion Detection flags suspicious network traffic. Random Forest recognises known attacks, Isolation Forest catches unusual traffic, and SHAP explains each result. It runs as a Flask web app.' },
  { id: 'sentinel', name: 'Sentinel AI', repo: 'Sentinel-AI', keys: ['sentinel', 'phishing', 'spam', 'password', 'cybersecurity', 'security', 'steganography'], uses: ['React', 'Flask', 'Scikit-learn', 'MySQL', 'Tailwind'],
    say: 'Sentinel AI is a personal security toolkit. It checks messages for spam and phishing, scans links, generates passwords, hides images and text inside pictures, and answers security questions in chat.' },
  { id: 'youtube', name: 'YouTube Comment Sentiment', repo: 'AI-Powered-YouTube-Comment-Sentiment-Analysis-Dashboard', keys: ['youtube', 'comment', 'comments', 'sentiment', 'video'], uses: ['Hugging Face', 'Transformers', 'Streamlit'],
    say: 'YouTube Comment Sentiment pulls the comments from a video, sorts each one into positive, neutral or negative with a RoBERTa model, and charts how the audience feels.' },
];
const code = p => ({ text: 'View the code', href: GH + p.repo });
/* skill: words people type for it. A trailing false means it is used in a repo but is not on the resume. */
const SKILLS = {
  'PyTorch': ['pytorch', 'torch'], 'TensorFlow': ['tensorflow'], 'Keras': ['keras'], 'Scikit-learn': ['scikit', 'sklearn', 'scikit-learn'],
  'LangGraph': ['langgraph'], 'RAG': ['rag', 'retrieval'], 'Transformers': ['transformers', 'transformer'], 'Hugging Face': ['huggingface', 'hugging face'],
  'Prompt engineering': ['prompt', 'prompting'], 'AI agents': ['agent', 'agents', 'n8n', 'agentic'], 'ChromaDB': ['chromadb', 'chroma'], 'FAISS': ['faiss'],
  'NLTK': ['nltk'], 'spaCy': ['spacy'], 'YOLO': ['yolo'], 'OpenCV': ['opencv'], 'CNN': ['cnn', 'cnns'], 'OCR': ['ocr'],
  'Python': ['python'], 'SQL': ['sql'], 'Pandas': ['pandas'], 'NumPy': ['numpy'], 'FastAPI': ['fastapi'], 'Streamlit': ['streamlit'], 'Git': ['git'],
  'Matplotlib': ['matplotlib'], 'Seaborn': ['seaborn'], 'Power BI': ['powerbi', 'power bi'], 'Excel': ['excel'], 'C': ['c language', 'c programming'],
  'Flask': ['flask', false], 'React': ['react', 'reactjs', false], 'MySQL': ['mysql', false], 'Tailwind': ['tailwind', false], 'SHAP': ['shap', false],
};
const TOPICS = [
  { keys: ['who', 'about', 'yourself', 'introduce', 'introduction', 'summary', 'background', 'amarjith'], weight: 1,
    say: 'Amarjith is an AI/ML Engineer who trains vision and language models and turns them into working apps. That includes a 3-month internship at Design Direct UK, a master\'s degree with a CGPA of 8.6 frpm APJ Abdul Kalam Technological University, and five public projects.', chips: ['Show me the projects', 'What are the main skills?', 'Tell me about the internship'] },
  { keys: ['project', 'projects', 'portfolio', 'built', 'build', 'repo', 'repos', 'github', 'apps', 'made'],
    say: 'There are five projects on GitHub: an energy audit system, a fire safety assistant, network intrusion detection, Sentinel AI for personal security, and YouTube comment sentiment. Which one would you like to hear about?', links: [{ text: 'Go to Work', href: '#work' }], chips: ['Energy audit', 'Fire safety', 'Intrusion detection', 'Sentinel AI', 'YouTube sentiment'] },
  { keys: ['skill', 'skills', 'stack', 'tech', 'technology', 'technologies', 'tools', 'strengths', 'good at'],
    say: 'The main areas are computer vision (YOLO, OpenCV), generative AI (LangGraph, RAG, Transformers), machine learning (PyTorch, TensorFlow, Scikit-learn), and deployment with FastAPI and Streamlit.', links: [{ text: 'See all skills', href: '#skills' }], chips: ['Any RAG experience?', 'Any YOLO experience?'] },
  { keys: ['experience', 'internship', 'intern', 'job', 'worked', 'company', 'design direct', 'floorplan', 'floorplans', 'kitchen', 'professional'],
    say: 'Amarjith was an AI/ML Engineer Intern at Design Direct UK from June to September 2026. The work was training YOLO models on more than 1000 floorplan images to judge whether a kitchen could become a bedroom, and benchmarking four vision architectures to choose the best.', links: [{ text: 'Go to Experience', href: '#experience' }], chips: ['What are the main skills?', 'How do I get in touch?'] },
  { keys: ['education', 'degree', 'study', 'studied', 'college', 'university', 'mca', 'bca', 'masters', 'cgpa', 'gpa', 'graduate', 'qualification', 'marks'],
    say: 'Amarjith has a Master of Computer Applications from Nehru College of Engineering and Research Centre (APJ Abdul Kalam Technological University), finished in May 2026 with a CGPA of 8.6 out of 10, and a Bachelor of Computer Applications from V V College of Science and Technology (University of Calicut).', links: [{ text: 'Go to Education', href: '#experience' }] },
  { keys: ['contact', 'email', 'mail', 'reach', 'touch', 'linkedin', 'message', 'connect', 'phone', 'call', 'number', 'whatsapp', 'talk'],
    say: 'Email is the best way: amarjithamarr@gmail.com. You can also connect on LinkedIn.', links: [{ text: 'Send an email', href: 'mailto:amarjithamarr@gmail.com' }, { text: 'Open LinkedIn', href: 'https://www.linkedin.com/in/amarjithamar' }] },
  { keys: ['hire', 'hiring', 'available', 'availability', 'open to', 'looking', 'role', 'opportunity', 'vacancy', 'notice', 'join', 'freelance', 'salary', 'relocate', 'remote', 'location', 'located', 'where', 'based', 'live'],
    say: 'Amarjith is looking for an AI Engineer role building production systems. For details such as start date, location or salary, please email directly.', links: [{ text: 'Send an email', href: 'mailto:amarjithamarr@gmail.com' }] },
  { keys: ['resume', 'cv'], say: 'You can ask for the full resume by email. Everything on this page comes from it.', links: [{ text: 'Ask for the resume', href: 'mailto:amarjithamarr@gmail.com?subject=Resume%20request' }] },
  { keys: ['bot', 'robot', 'human', 'real person', 'chatgpt', 'ai or'], say: 'I\'m an automated assistant, not a person. I answer from Amarjith\'s resume and GitHub, so for anything else it\'s best to email.' },
  { keys: ['computer vision', 'vision', 'image', 'images', 'detection'], say: 'Computer vision is a core strength. Amarjith trained YOLO models on floorplans during the internship, and built the AI Fire Safety Assistant, which detects fire and smoke.', chips: ['Fire safety', 'Tell me about the internship'] },
  { keys: ['generative', 'genai', 'llm', 'llms', 'gpt', 'llama', 'chatbot', 'nlp', 'language models'], say: 'On the generative AI side, Amarjith works with LangGraph, RAG, Transformers and vector databases. The AI Energy Audit System is the best example: several agents working together on one report.', chips: ['Energy audit', 'YouTube sentiment'] },
  { keys: ['hi', 'hello', 'hey', 'hai', 'good morning', 'good evening', 'namaste'], weight: 1, say: 'Hello! What would you like to know about Amarjith?', chips: ['Show me the projects', 'What are the main skills?', 'How do I get in touch?'] },
  { keys: ['thanks', 'thank', 'great', 'nice', 'cool', 'awesome', 'ok', 'okay'], weight: 1, say: 'You\'re welcome. Is there anything else you\'d like to know?', chips: ['Show me the projects', 'How do I get in touch?'] },
  { keys: ['bye', 'goodbye'], say: 'Thanks for stopping by!' },
];

/* Words that already mean something are never treated as a typo of another word */
const KNOWN = new Set([...PROJECTS.flatMap(p => p.keys), ...TOPICS.flatMap(t => t.keys), ...Object.values(SKILLS).flat()]);
/* One wrong, missing or extra letter still counts as a match in longer words */
function near(a, b) {
  if (a === b) return true;
  if (KNOWN.has(a) || Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = a.length, k = b.length;
  while (i < j && a[i] === b[i]) i++;
  while (j > i && k > i && a[j - 1] === b[k - 1]) { j--; k--; }
  return Math.max(j, k) - i <= 1 || (j - i === 2 && k - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
function score(keys, text, words) {
  return keys.reduce((n, k) => !k ? n : n + (k.includes(' ') ? (` ${text} `.includes(` ${k} `) ? 2 : 0) : words.some(w => near(w, k)) ? 1 : 0), 0);
}
const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0];
let lastProject = null;
function answer(raw) {
  const text = raw.toLowerCase().replace(/[^a-z0-9+#\s-]/g, ' ').replace(/\s+/g, ' ').trim(), words = text.split(' ');
  const project = PROJECTS.map(p => [score(p.keys, text, words), p]).sort((a, b) => b[0] - a[0])[0];
  if (project[0]) {
    const p = lastProject = project[1];
    return { say: p.say, links: [code(p)], chips: ['What was it built with?', 'Show me the projects'] };
  }
  if (lastProject && /\b(it|that|this|more|code|link|stack|tech)\b/.test(text) && words.length < 9)
    return { say: `${lastProject.name} uses ${list(lastProject.uses)}. The full code is on GitHub.`, links: [code(lastProject)], chips: ['Show me the projects'] };
  const skills = Object.entries(SKILLS).filter(([, keys]) => score(keys, text, words));
  if (skills.length) {
    lastProject = null;
    return { say: skills.slice(0, 3).map(([s, keys]) => {
      const used = PROJECTS.filter(p => p.uses.includes(s)).map(p => p.name);
      if (s === 'YOLO') used.unshift('the Design Direct UK internship');
      const where = used.length ? list(used) : '';
      if (keys.includes(false)) return `${s} isn't listed on the resume, but Amarjith used it in ${where}.`;
      return `Yes, ${s} is one of Amarjith's skills.${where ? ` It was used in ${where}.` : ''}`;
    }).join(' '), links: [{ text: 'See all skills', href: '#skills' }] };
  }
  const topic = TOPICS.map(t => [score(t.keys, text, words) * (t.weight || 2), t]).sort((a, b) => b[0] - a[0])[0];
  if (topic[0]) { lastProject = null; return topic[1]; }
  return { say: 'I couldn\'t find that in Amarjith\'s resume or GitHub. Try one of these, or send your question by email.', links: [{ text: 'Send an email', href: 'mailto:amarjithamarr@gmail.com' }], chips: ['Show me the projects', 'What are the main skills?', 'Tell me about the internship'] };
}

/* ---------- Interface ---------- */
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const face = '<svg viewBox="100 0 400 400" aria-hidden="true"><use href="#head" fill="currentColor"/></svg>';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = el('div', { className: 'chat' });
box.innerHTML = `
  <section class="chat-panel" id="chat" role="dialog" aria-label="Ask about Amarjith" inert>
    <header><span class="face">${face}</span><div><h2>Ask about Amarjith</h2><p>Automated answers from the resume and GitHub</p></div>
      <button class="chat-close" aria-label="Close chat"><span class="plus"></span></button></header>
    <div class="log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div>
    <form><label class="sr" for="ask">Your question</label><input id="ask" autocomplete="off" maxlength="200" placeholder="Type a question"><button aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></button></form>
  </section>
  <button class="chat-open" aria-expanded="false" aria-controls="chat"><span class="face">${face}</span>Ask me</button>`;
document.body.append(box);
const q = s => box.querySelector(s), panel = q('.chat-panel'), opener = q('.chat-open'), log = q('.log'), form = q('form'), input = q('input');

const toEnd = () => log.scrollTo({ top: log.scrollHeight, behavior: calm ? 'instant' : 'smooth' });
function bubble(kind, text) { const b = el('p', { className: `msg ${kind}`, textContent: text }); log.append(b); toEnd(); return b; }
function show(a) {
  bubble('bot', a.say);
  if (a.links) log.append(el('div', { className: 'links' }, ...a.links.map(l => {
    const n = el('a', { href: l.href, textContent: l.text });
    if (l.href.startsWith('http')) { n.target = '_blank'; n.rel = 'noopener'; }
    if (l.href.startsWith('#')) n.addEventListener('click', () => setChat(false, false));
    return n;
  })));
  if (a.chips) log.append(el('div', { className: 'chips' }, ...a.chips.map(c => el('button', { type: 'button', textContent: c, onclick: () => { input.focus({ preventScroll: true }); ask(c); } }))));
  toEnd();
}
let busy = false;
function ask(text) {
  if (busy || !text.trim()) return;
  busy = true;
  log.querySelectorAll('.chips').forEach(c => c.remove());
  bubble('you', text.trim());
  const reply = answer(text), wait = bubble('bot wait', '');
  wait.setAttribute('aria-hidden', 'true');
  wait.append(el('i'), el('i'), el('i'));
  setTimeout(() => { wait.remove(); busy = false; show(reply); }, calm ? 0 : 550);
}
function setChat(open, refocus = true) {
  box.classList.toggle('open', open);
  panel.inert = !open;
  opener.setAttribute('aria-expanded', open);
  if (open) {
    if (!log.childElementCount) show({ say: 'Hi! Ask me anything about Amarjith\'s projects, skills or experience.', chips: ['Show me the projects', 'What are the main skills?', 'Tell me about the internship', 'How do I get in touch?'] });
    if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); else q('.chat-close').focus({ preventScroll: true });
  } else if (refocus) opener.focus({ preventScroll: true });
}
opener.onclick = () => setChat(true);
q('.chat-close').onclick = () => setChat(false);
form.onsubmit = e => { e.preventDefault(); const t = input.value; if (busy || !t.trim()) return; input.value = ''; ask(t); };
box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) { e.stopPropagation(); setChat(false); } });
})();
