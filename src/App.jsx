import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDownToLine, ArrowRight, Check, ChevronDown, CircleHelp, Code2, Copy,
  Download, Globe, Instagram, Link2, Mail, Menu, MessageCircle, Moon, QrCode,
  ShieldCheck, Smartphone, Sparkles, Sun, Wifi, X
} from 'lucide-react';

const categories = [
  ['Website URL','url','Paste any website address','↗'], ['Plain Text','text','Share a message or note','T'], ['Wi-Fi','wifi','Let people join your network','⌁'],
  ['Email','email','Open a pre-filled email','✉'], ['Phone','phone','Make calling one tap away','☎'], ['WhatsApp','whatsapp','Start a WhatsApp conversation','◉'],
  ['SMS','sms','Open a pre-filled text message','▤'], ['Contact Card','vcard','Share contact details','▣'], ['Google Maps','maps','Share a location','⌖'],
  ['YouTube','youtube','Share a video or channel','▶'], ['Facebook','facebook','Share a Facebook page','f'], ['Instagram','instagram','Share an Instagram profile','◎'],
  ['TikTok','tiktok','Share a TikTok profile','♪'], ['LinkedIn','linkedin','Share a professional profile','in'], ['X / Twitter','x','Share a post or profile','𝕏'],
  ['PDF','pdf','Link to a PDF document','PDF'], ['Image','image','Share an image URL','▧'], ['App Download','app','Share an app store link','⬇'],
  ['Event','event','Share event information','▦'], ['Business','business','Share your business details','⌂']
];
const defaults = { url:'https://example.com', text:'Hello from QRNova!', wifiName:'My Wi-Fi', wifiPassword:'', wifiSecurity:'WPA', email:'hello@example.com', subject:'Hello', body:'', phone:'+1234567890', whatsapp:'+1234567890', message:'Hello!', sms:'+1234567890', smsMessage:'Hello!', fullName:'Alex Morgan', contactPhone:'+1234567890', contactEmail:'alex@example.com', contactOrg:'', address:'', maps:'https://maps.google.com', youtube:'https://youtube.com', facebook:'https://facebook.com', instagram:'https://instagram.com', tiktok:'https://tiktok.com', linkedin:'https://linkedin.com', x:'https://x.com', pdf:'https://example.com/document.pdf', image:'https://example.com/image.jpg', app:'https://example.com/app', eventTitle:'My Event', eventLocation:'', eventStart:'2026-12-31T18:00', eventEnd:'2026-12-31T20:00', businessName:'My Business', businessUrl:'https://example.com', businessPhone:'+1234567890' };
function payload(type, v) {
  switch(type) {
    case 'url': return v.url;
    case 'text': return v.text;
    case 'wifi': return `WIFI:T:${v.wifiSecurity};S:${v.wifiName};P:${v.wifiPassword};;`;
    case 'email': return `mailto:${v.email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(v.body)}`;
    case 'phone': return `tel:${v.phone}`;
    case 'whatsapp': return `https://wa.me/${v.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(v.message)}`;
    case 'sms': return `SMSTO:${v.sms}:${v.smsMessage}`;
    case 'vcard': return `BEGIN:VCARD\nVERSION:3.0\nFN:${v.fullName}\nORG:${v.contactOrg}\nTEL:${v.contactPhone}\nEMAIL:${v.contactEmail}\nADR:${v.address}\nEND:VCARD`;
    case 'maps': return v.maps;
    case 'youtube': case 'facebook': case 'instagram': case 'tiktok': case 'linkedin': case 'x': case 'pdf': case 'image': case 'app': return v[type];
    case 'event': return `BEGIN:VEVENT\nSUMMARY:${v.eventTitle}\nLOCATION:${v.eventLocation}\nDTSTART:${(v.eventStart||'').replace(/[-:]/g,'')}\nDTEND:${(v.eventEnd||'').replace(/[-:]/g,'')}\nEND:VEVENT`;
    case 'business': return `${v.businessName}\n${v.businessUrl}\n${v.businessPhone}`;
    default: return v.url;
  }
}
function Field({label, name, value, onChange, placeholder, type='text', ...props}) {
  return <label className="field"><span>{label}</span><input type={type} value={value ?? ''} onChange={e=>onChange(name,e.target.value)} placeholder={placeholder} {...props}/></label>;
}
function App() {
  const [kind,setKind] = useState('url');
  const [values,setValues] = useState(defaults);
  const [fg,setFg] = useState('#27234a');
  const [bg,setBg] = useState('#ffffff');
  const [size,setSize] = useState(900);
  const [level,setLevel] = useState('H');
  const [logo,setLogo] = useState('');
  const [qr,setQr] = useState('');
  const [error,setError] = useState('');
  const [dark,setDark] = useState(false);
  const [menu,setMenu] = useState(false);
  const canvasRef = useRef(null);
  const data = useMemo(()=>payload(kind,values),[kind,values]);
  const set = (key,val)=>setValues(old=>({...old,[key]:val}));
  const valid = data && data.trim().length > 0;
  const generate = async () => {
    setError('');
    if(!valid) { setError('Please enter the information needed to create your QR code.'); return; }
    try {
      const canvas = document.createElement('canvas');
      await QRCode.toCanvas(canvas, data, {width:Number(size), margin:3, errorCorrectionLevel:level, color:{dark:fg, light:bg}});
      if(logo) {
        const img = new Image(); img.src=logo;
        await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});
        const ctx=canvas.getContext('2d'), w=canvas.width*.18, x=(canvas.width-w)/2, y=(canvas.height-w)/2;
        ctx.fillStyle=bg; ctx.fillRect(x-8,y-8,w+16,w+16); ctx.drawImage(img,x,y,w,w);
      }
      canvasRef.current=canvas;
      setQr(canvas.toDataURL('image/png'));
    } catch(e) { setError('Could not generate this QR code. Check your input and try again.'); }
  };
  useEffect(()=>{generate();},[kind,values,fg,bg,size,level,logo]);
  const download = (format) => {
    if(!canvasRef.current) return;
    const c=canvasRef.current;
    const a=document.createElement('a');
    a.download=`qrnova-${kind}.${format}`;
    a.href=format==='jpg'?c.toDataURL('image/jpeg',.95):c.toDataURL('image/png');
    a.click();
  };
  const copy = async()=>{ if(canvasRef.current){canvasRef.current.toBlob(async b=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);}catch{setError('Image copy is not supported in this browser.');}});} };
  const updateField = (name,val)=>set(name,val);
  const input = (label,name,placeholder,type='text')=><Field key={name} label={label} name={name} value={values[name]} onChange={updateField} placeholder={placeholder} type={type}/>;
  const fields = {
    url:<>{input('Website URL','url','https://yourwebsite.com','url')}</>,
    text:<label className="field"><span>Your text</span><textarea value={values.text} onChange={e=>set('text',e.target.value)} placeholder="Type your message..."/></label>,
    wifi:<>{input('Network name (SSID)','wifiName','Your Wi-Fi name')}{input('Password','wifiPassword','Wi-Fi password')}<label className="field"><span>Security</span><select value={values.wifiSecurity} onChange={e=>set('wifiSecurity',e.target.value)}><option>WPA</option><option>WEP</option><option>nopass</option></select></label></>,
    email:<>{input('Email address','email','name@example.com','email')}{input('Subject','subject','Email subject')}<label className="field"><span>Message</span><textarea value={values.body} onChange={e=>set('body',e.target.value)}/></label></>,
    phone:<>{input('Phone number','phone','+1234567890','tel')}</>,
    whatsapp:<>{input('WhatsApp number','whatsapp','Country code + number')}{input('Pre-filled message','message','Hello!')}</>,
    sms:<>{input('Phone number','sms','+1234567890','tel')}{input('Message','smsMessage','Your message')}</>,
    vcard:<>{input('Full name','fullName','Full name')}{input('Organization','contactOrg','Company or organization')}{input('Phone','contactPhone','Phone number','tel')}{input('Email','contactEmail','name@example.com','email')}{input('Address','address','Street, city')}</>,
    maps:<>{input('Google Maps URL','maps','Paste a Google Maps link','url')}</>,
    youtube:<>{input('YouTube URL','youtube','https://youtube.com/...','url')}</>, facebook:<>{input('Facebook URL','facebook','https://facebook.com/...','url')}</>,
    instagram:<>{input('Instagram URL','instagram','https://instagram.com/...','url')}</>, tiktok:<>{input('TikTok URL','tiktok','https://tiktok.com/@...','url')}</>,
    linkedin:<>{input('LinkedIn URL','linkedin','https://linkedin.com/in/...','url')}</>, x:<>{input('X profile or post URL','x','https://x.com/...','url')}</>,
    pdf:<>{input('Public PDF URL','pdf','https://example.com/file.pdf','url')}</>, image:<>{input('Public image URL','image','https://example.com/image.jpg','url')}</>,
    app:<>{input('App Store / Play Store URL','app','Paste your app link','url')}</>,
    event:<>{input('Event title','eventTitle','Event name')}{input('Location','eventLocation','Event venue')}{input('Start date and time','eventStart','','datetime-local')}{input('End date and time','eventEnd','','datetime-local')}</>,
    business:<>{input('Business name','businessName','Your business')}{input('Website','businessUrl','https://example.com','url')}{input('Phone','businessPhone','Phone number','tel')}</>
  };
  const current=categories.find(c=>c[1]===kind);
  return <div className={dark?'app dark':'app'}>
    <header className="nav"><a className="brand" href="#"><span className="brand-icon"><QrCode size={22}/></span>qr<span>nova</span></a><nav className={menu?'nav-links open':'nav-links'}><a href="#generator">Generator</a><a href="#features">Features</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav><div className="nav-actions"><button className="icon-btn" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button><a className="nav-cta" href="#generator">Create QR <ArrowRight size={16}/></a><button className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button></div></header>
    <main>
      <section className="hero"><div className="hero-glow glow-one"></div><div className="hero-glow glow-two"></div><div className="hero-content"><div className="eyebrow"><Sparkles size={14}/> YOUR FREE QR TOOLKIT</div><h1>Make your world<br/> <span>scannable.</span></h1><p className="hero-copy">Create beautiful, custom QR codes in seconds. Simple tools, endless possibilities — and always free.</p><div className="hero-points"><span><Check size={15}/> No sign-up</span><span><Check size={15}/> No watermark</span><span><Check size={15}/> Instant downloads</span></div><a href="#generator" className="primary-btn">Create your QR code <ArrowDownToLine size={17}/></a></div><div className="hero-art"><div className="float-chip chip-top"><Sparkles size={15}/> Made for sharing</div><div className="hero-qr-card"><div className="qr-mark"><QrCode size={180} strokeWidth={1.6}/></div><div className="scan-label"><span></span> READY TO SCAN</div></div><div className="float-chip chip-bottom"><ShieldCheck size={16}/> Private by design</div></div></section>
      <section className="trust-row"><div><strong>20</strong><span>QR categories</span></div><i></i><div><strong>100%</strong><span>Free to use</span></div><i></i><div><strong>0</strong><span>Sign-ups required</span></div><i></i><div><strong>1 click</strong><span>To download</span></div></section>
      <section className="generator-section section" id="generator"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-dot"></span> THE QR STUDIO</div><h2>Your QR code, <span>your style.</span></h2><p>Choose a type, add your details, and make it yours.</p></div>
        <div className="studio"><aside className="category-panel"><div className="panel-title">Choose QR type <span>20 TOOLS</span></div><div className="category-list">{categories.map(([name,id,desc,icon])=><button key={id} onClick={()=>{setKind(id);setError('')}} className={kind===id?'category active':'category'}><span className="cat-icon">{icon}</span><span className="cat-text"><b>{name}</b><small>{desc}</small></span>{kind===id&&<Check size={16} className="cat-check"/>}</button>)}</div></aside>
        <div className="editor-panel"><div className="editor-top"><div><div className="editor-kicker">STEP 01 · CONTENT</div><h3>{current[0]} QR Code</h3><p>Enter the details you want to share.</p></div><span className="live-pill"><i></i> LIVE PREVIEW</span></div><div className="form-fields">{fields[kind]}</div>
          <div className="editor-kicker customize-title">STEP 02 · CUSTOMIZE</div><div className="custom-grid"><label className="color-field"><span>QR color</span><div><input type="color" value={fg} onChange={e=>setFg(e.target.value)}/><code>{fg}</code></div></label><label className="color-field"><span>Background</span><div><input type="color" value={bg} onChange={e=>setBg(e.target.value)}/><code>{bg}</code></div></label><label className="field"><span>Export size</span><select value={size} onChange={e=>setSize(e.target.value)}><option value="600">600 × 600 px</option><option value="900">900 × 900 px</option><option value="1200">1200 × 1200 px</option><option value="1600">1600 × 1600 px</option></select></label><label className="field"><span>Error correction</span><select value={level} onChange={e=>setLevel(e.target.value)}><option value="M">Medium</option><option value="Q">Quartile</option><option value="H">High (recommended for logos)</option></select></label></div>
          <label className="upload-logo"><span className="upload-symbol">＋</span><span><b>Add your logo (optional)</b><small>PNG, JPG or SVG image · stored in your browser</small></span><input type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=()=>setLogo(r.result);r.readAsDataURL(f)}}}/>{logo&&<button className="remove-logo" onClick={e=>{e.preventDefault();setLogo('')}}>Remove</button>}</label>
          {error&&<p className="error">{error}</p>}
        </div>
        <aside className="preview-panel"><div className="preview-head"><span>YOUR QR CODE</span><span className="preview-status"><i></i> READY</span></div><div className="qr-preview"><div className="qr-paper">{qr?<img src={qr} alt="Generated QR code preview"/>:<QrCode size={160}/>}</div><div className="preview-caption">Scan to open your content</div></div><div className="download-title">DOWNLOAD YOUR QR</div><div className="download-actions"><button onClick={()=>download('png')} disabled={!qr}><Download size={16}/> PNG</button><button onClick={()=>download('jpg')} disabled={!qr}><Download size={16}/> JPG</button></div><button className="copy-btn" onClick={copy} disabled={!qr}><Copy size={15}/> Copy QR image</button><p className="privacy-note"><ShieldCheck size={14}/> Generated locally in your browser. Your content stays on your device.</p></aside></div>
      </section>
      <section className="section seo-tools" id="qr-tools"><div className="section-heading"><div className="eyebrow">EXPLORE QR GUIDES</div><h2>Find the right <span>QR code tool.</span></h2><p>Quick guides for creating and using popular QR code types.</p></div><div className="seo-tool-grid">{[['Free QR Code Generator','/qr-code-generator/'],['URL QR Code','/url-qr-code/'],['Wi-Fi QR Code','/wifi-qr-code/'],['WhatsApp QR Code','/whatsapp-qr-code/'],['Contact / vCard QR Code','/vcard-qr-code/'],['Email QR Code','/email-qr-code/'],['SMS QR Code','/sms-qr-code/'],['Phone QR Code','/phone-qr-code/'],['Google Maps QR Code','/google-maps-qr-code/'],['Instagram QR Code','/instagram-qr-code/'],['YouTube QR Code','/youtube-qr-code/'],['PDF QR Code','/pdf-qr-code/'],['Image QR Code','/image-qr-code/'],['Event QR Code','/event-qr-code/'],['Social Media QR Code','/social-media-qr-code/']].map(([label,url])=><a href={url} key={url}>{label}<ArrowRight size={15}/></a>)}</div></section>
      <section className="features section" id="features"><div className="section-heading"><div className="eyebrow">MADE TO MAKE IT EASY</div><h2>Everything you need.<br/><span>Nothing you don't.</span></h2><p>Powerful QR tools without the complicated stuff.</p></div><div className="feature-grid"><article><div className="feature-icon lavender"><Sparkles/></div><h3>Make it yours</h3><p>Choose your colors, add a logo, and create a QR code that feels like your brand.</p></article><article><div className="feature-icon blue"><Download/></div><h3>Download in a snap</h3><p>Export crisp PNG and JPG files in multiple sizes, ready for screens or print.</p></article><article><div className="feature-icon peach"><ShieldCheck/></div><h3>Private by design</h3><p>Your QR codes are generated right in your browser. No account or upload needed.</p></article><article><div className="feature-icon mint"><Globe/></div><h3>20 ways to connect</h3><p>From websites and Wi-Fi to contact cards, social profiles, and events.</p></article></div></section>
      <section className="how section" id="how"><div className="section-heading"><div className="eyebrow">THREE SIMPLE STEPS</div><h2>From idea to <span>QR in seconds.</span></h2></div><div className="steps"><div><span>01</span><h3>Pick your QR type</h3><p>Choose the kind of information you want to share.</p></div><div><span>02</span><h3>Make it yours</h3><p>Add your details and personalize the look.</p></div><div><span>03</span><h3>Download & share</h3><p>Save your QR code and let the world scan it.</p></div></div></section>
      <section className="faq section" id="faq"><div className="section-heading"><div className="eyebrow">GOOD TO KNOW</div><h2>Questions? <span>Answered.</span></h2></div><div className="faq-list">{[['Is QRNova really free?','Yes. This starter version generates static QR codes for free, with no registration or watermark.'],['Do QR codes expire?','Static QR codes do not have an expiry date. They keep working as long as the encoded destination or content remains available.'],['Can I use my own logo?','Yes. Upload a PNG, JPG, or SVG logo in the customization panel. Keep the logo small and test-scan the result before printing.'],['Can I download JPG and PNG?','Yes. Choose either format and your QR image will be downloaded to your device.'],['Are my details uploaded?','QR content is generated locally in your browser. The optional logo is also read locally.'],['Can I change a link after printing?','No. These are static QR codes, so their content cannot be edited after creation. To change a destination, generate and distribute a new QR code.']].map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}</div></section>
      <section className="bottom-cta"><div className="cta-spark"><Sparkles/></div><h2>Ready to make something<br/><span>worth scanning?</span></h2><p>Your next QR code is just a few clicks away.</p><a className="primary-btn" href="#generator">Create a free QR code <ArrowRight size={17}/></a></section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-icon"><QrCode size={20}/></span>qr<span>nova</span></a><p>Make your world scannable.</p><div className="footer-links"><a href="#generator">Generator</a><a href="#features">Features</a><a href="#faq">FAQ</a><a href="mailto:hello@qrnova-website.netlify.app">Contact</a></div><small>© {new Date().getFullYear()} QRNova. Free QR tools for everyone.</small></footer>
  </div>;
}
export default App;