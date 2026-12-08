// Content script: preenche OTP automaticamente em páginas cuja URL bate com a
// URL associada de uma conta cadastrada (suporta curingas, ex: seguranca-web.des*)

function decodeBase32(s){s=s.toUpperCase().replace(/[\s-]/g,'').replace(/=+$/,'');if(!s||/[^A-Z2-7]/.test(s))throw Error('Segredo Base32 inválido');let buffer=0,bits=0,out=[];for(const ch of s){buffer=(buffer<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(ch);bits+=5;if(bits>=8){bits-=8;out.push((buffer>>bits)&255)}}if(out.length<1)throw Error('Segredo inválido');return new Uint8Array(out)}

async function totp(a){const bytes=decodeBase32(a.secret),counter=Math.floor(Date.now()/1000/a.period),buf=new ArrayBuffer(8);new DataView(buf).setBigUint64(0,BigInt(counter));const key=await crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-1'},false,['sign']);const mac=new Uint8Array(await crypto.subtle.sign('HMAC',key,buf));const i=mac[mac.length-1]&15;const n=(((mac[i]&127)<<24)|(mac[i+1]<<16)|(mac[i+2]<<8)|mac[i+3])>>>0;return String(n%(10**a.digits)).padStart(a.digits,'0')}

function globToRegex(pattern){let escaped=pattern.replace(/[.+^${}()|[\]\\]/g,'\\$&');escaped=escaped.replace(/\*/g,'.*');return new RegExp('^'+escaped+'$','i')}

function matchesUrl(hostname,pattern){if(!pattern)return false;const p=pattern.trim();if(p.includes('*')){try{return globToRegex(p).test(hostname)}catch{return false}}if(hostname===p)return true;return hostname.endsWith('.'+p)}

const OTP_SELECTORS=['input#otp','input[formcontrolname="otp"]','input[name="otp"]','input[autocomplete="one-time-code"]','input[type="password"][maxlength="6"]','input[inputmode="numeric"]'];

function findOtpInputInNode(node){if(!node)return null;if(node.querySelector){for(const sel of OTP_SELECTORS){const el=node.querySelector(sel);if(el)return el}}if(node.shadowRoot){const found=findOtpInputInNode(node.shadowRoot);if(found)return found}if(node.children){for(const child of node.children){const found=findOtpInputInNode(child);if(found)return found}}return null}

function findOtpInput(){return findOtpInputInNode(document)}

let currentAccount=null;
let observer=null;

async function fillOtp(){try{const data=await chrome.storage.local.get('accounts');const accounts=Array.isArray(data.accounts)?data.accounts:[];const hostname=window.location.hostname;let target=null;for(const a of accounts){if(a.url&&matchesUrl(hostname,a.url)){target=a;break}}if(!target){currentAccount=null;return}currentAccount=target;const code=await totp(target);const input=findOtpInput();if(input&&input.value!==code){input.value=code;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}}catch{}}

function observeNode(node){if(!node)return;if(node.shadowRoot){observer.observe(node.shadowRoot,{childList:true,subtree:true});observeNode(node.shadowRoot)}if(node.children){for(const child of node.children){observeNode(child)}}}

function startObserver(){if(observer)return;observer=new MutationObserver(()=>{fillOtp();observeNode(document.body);});observer.observe(document.body,{childList:true,subtree:true});observeNode(document.body);fillOtp()}

function stopObserver(){if(observer){observer.disconnect();observer=null}}

chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.accounts){fillOtp();}});

startObserver();

setInterval(async()=>{if(currentAccount){const code=await totp(currentAccount);const input=findOtpInput();if(input&&input.value!==code){input.value=code;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}}},1000);
