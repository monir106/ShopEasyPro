
(function(){
'use strict';
const defaults={websiteEmail:'support@shopeasy.com',websitePhone:'9876543210',supportWhatsapp:'9876543210',supportHours:'9:00 AM - 7:00 PM, Monday - Saturday',supportMessage:'Need help with an order, payment, return or product? Our support team is ready to assist you.'};
function getSettings(){try{return {...defaults,...JSON.parse(localStorage.getItem('adminSettings')||'{}')}}catch(_){return {...defaults}}}
function digits(v){return String(v||'').replace(/\D/g,'')}
function render(){const s=getSettings(); const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};set('helpMessage',s.supportMessage);set('helpHours',s.supportHours);set('helpEmailText',s.websiteEmail);set('helpPhoneText',s.websitePhone);set('helpWhatsappText',s.supportWhatsapp||s.websitePhone);
const email=document.getElementById('helpEmail'); if(email)email.href='mailto:'+encodeURIComponent(s.websiteEmail);
const phone=document.getElementById('helpPhone'); if(phone)phone.href='tel:+91'+digits(s.websitePhone);
const wa=document.getElementById('helpWhatsapp'); if(wa){const n=digits(s.supportWhatsapp||s.websitePhone);wa.href='https://wa.me/91'+n+'?text='+encodeURIComponent('Hello ShopEasy Support, I need help with my account/order.');}
}
document.addEventListener('DOMContentLoaded',render);document.addEventListener('shopeasy:cloud-state-ready',render);window.addEventListener('storage',e=>{if(e.key==='adminSettings')render()});
})();
