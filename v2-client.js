// Room chat for both the lobby and an active game. Text is never inserted as HTML.
let chatEntries=[],chatUnreadCount=0,chatIsOpen=false;
function setChatVisible(open){
 chatIsOpen=!!open&&!!state;
 $('chatPane').classList.toggle('hidden',!chatIsOpen);
 $('chatBackdrop').classList.toggle('hidden',!chatIsOpen);
 $('chatOpen').setAttribute('aria-expanded',chatIsOpen?'true':'false');
 if(chatIsOpen){
   chatUnreadCount=0;updateChatBadge();renderChatEntries();
   setTimeout(()=>{$('chatInput').focus({preventScroll:true});},120);
 }
}
function updateChatBadge(){
 const badge=$('chatUnread');
 badge.textContent=chatUnreadCount>9?'9+':String(chatUnreadCount);
 badge.classList.toggle('hidden',!chatUnreadCount);
}
function renderChatEntries(){
 const list=$('chatList'),nearBottom=list.scrollHeight-list.scrollTop-list.clientHeight<80;
 list.replaceChildren();
 if(!chatEntries.length){
   const empty=document.createElement('p');empty.className='chat-empty';
   empty.textContent='Пока сообщений нет. Напишите первым!';list.append(empty);
 }
 for(const m of chatEntries){
   if(!m || typeof m.text!=='string')continue;
   const node=document.createElement('div');
   node.className='chat-message'+(m.senderId===state?.you?' own':'');
   const head=document.createElement('div');head.className='chat-message-head';
   const dot=document.createElement('span');dot.className='chat-player-dot';
   dot.style.backgroundColor=/^#[0-9a-f]{6}$/i.test(m.color)?m.color:'#637c74';
   const sender=document.createElement('strong');sender.textContent=String(m.name||'Игрок');
   const stamp=document.createElement('time');
   stamp.textContent=new Date(m.time).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
   head.append(dot,sender,stamp);
   const body=document.createElement('div');body.className='chat-message-body';body.textContent=m.text;
   node.append(head,body);list.append(node);
 }
 if(nearBottom||chatIsOpen)list.scrollTop=list.scrollHeight;
}
function chatSync(items){
 const arr=Array.isArray(items)?items.slice(-60):[];
 if(arr.length===chatEntries.length && arr.every((x,i)=>x.id===chatEntries[i]?.id))return;
 chatEntries=arr;renderChatEntries();
}
function onChatMessage(msg){
 if(!state||msg.room!==state.room||!msg.entry)return;
 if(chatEntries.some(x=>x.id===msg.entry.id))return;
 chatEntries.push(msg.entry);chatEntries=chatEntries.slice(-60);
 if(!chatIsOpen&&msg.entry.senderId!==state.you){chatUnreadCount=Math.min(99,chatUnreadCount+1);updateChatBadge();}
 renderChatEntries();
}
$('chatOpen').addEventListener('click',()=>setChatVisible(!chatIsOpen));
$('chatClose').addEventListener('click',()=>setChatVisible(false));
$('chatBackdrop').addEventListener('click',()=>setChatVisible(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&chatIsOpen)setChatVisible(false);});
$('chatForm').addEventListener('submit',e=>{
 e.preventDefault();
 const input=$('chatInput'),text=input.value.trim();
 if(!text)return;
 send({type:'chat',text});
 input.value='';
 input.focus({preventScroll:true});
});