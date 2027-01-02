const weaveTabs=[...document.querySelectorAll('#fabric-categories [data-weave]')];
const weaveIndicator=document.querySelector('.fabric-nav-underline');
const availabilityPanel=document.querySelector('#fabric-availability');
const showcaseImage=document.querySelector('.fabric-showcase-image');
const showcaseTitle=document.querySelector('.fabric-showcase-title');
document.querySelectorAll('.fabric-category-nav img,.fabric-showcase-media img').forEach(image=>{image.draggable=false});
let activeWeaveTab=null;
const weaveNav=document.querySelector('#fabric-categories');
const weaveSection=document.querySelector('#shop');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const weavePhotos={
  Slub:[
    {src:'slub-0687.jpg',alt:'Slub greige fabric, photo 1'},
    {src:'slub-0685.jpg',alt:'Slub greige fabric, photo 2'}
  ],
  Plain:[
    {src:'plain-0660-cropped.jpg',alt:'Close-up of plain weave greige fabric'},
    {src:'plain-weave-folds.jpeg',alt:'Folded plain weave greige fabric'}
  ],
  'Double cloth':[
    {src:'double-cloth-0694.jpg',alt:'Double cloth greige fabric, photo 1'},
    {src:'double-cloth-0698.jpg',alt:'Double cloth greige fabric, photo 2'}
  ],
  'Plain / Canvas':[
    {src:'canvas-0688.jpg',alt:'Plain / Canvas greige fabric, photo 1'},
    {src:'canvas-0691.jpg',alt:'Plain / Canvas greige fabric, photo 2'}
  ],
  Satin:[
    {src:'satin-0681.jpg',alt:'Satin weave greige fabric, photo 1'},
    {src:'satin-0682.jpg',alt:'Satin weave greige fabric, photo 2'}
  ],
  Twill:[
    {src:'twill-0677.jpg',alt:'Twill weave greige fabric, photo 1'},
    {src:'twill-0680.jpg',alt:'Twill weave greige fabric, photo 2'}
  ],
  Matti:[
    {src:'matti-0674.jpg',alt:'Matti weave greige fabric, photo 1'},
    {src:'matti-0676.jpg',alt:'Matti weave greige fabric, photo 2'}
  ],
  Duck:[
    {src:'duck-0667.jpg',alt:'Duck weave greige fabric, photo 1'},
    {src:'duck-0668.jpg',alt:'Duck weave greige fabric, photo 2'}
  ],
  Drill:[
    {src:'drill-0657.jpg',alt:'Close-up of drill weave greige fabric'},
    {src:'drill-0665.jpg',alt:'Folded drill weave greige fabric'}
  ]
};
const photoControls=document.querySelector('.fabric-photo-controls');
const photoDots=[...document.querySelectorAll('.fabric-photo-dots button')];
let currentPhotos=[],photoIndex=0,photoTimer=null;
let weaveTimer=null,weaveInView=false,weaveHovered=false,weavePinned=false,photoPinned=false,photoHovered=false;
function scheduleWeaveRotation(){
  clearTimeout(weaveTimer);
  if(!weaveInView||weaveHovered||weavePinned||document.hidden||reducedMotion.matches||weaveTabs.length<2)return;
  if(weaveSection.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'))return;
  weaveTimer=setTimeout(()=>{
    const next=(weaveTabs.indexOf(activeWeaveTab)+1)%weaveTabs.length;
    selectWeave(weaveTabs[next]);
    scheduleWeaveRotation();
  },4000);
}
function pauseWeaveForInteraction(){
  weavePinned=true;
  clearTimeout(weaveTimer);
}
function selectPhotoManually(index){
  pauseWeaveForInteraction();
  photoPinned=true;
  clearTimeout(photoTimer);
  showWeavePhoto(index);
}
function showWeavePhoto(index){
  if(!currentPhotos.length)return;
  photoIndex=(index+currentPhotos.length)%currentPhotos.length;
  const photo=currentPhotos[photoIndex];
  showcaseImage.src=photo.src;
  showcaseImage.alt=photo.alt;
  photoDots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===photoIndex)));
}
function scheduleWeavePhoto(){
  clearTimeout(photoTimer);
  if(!currentPhotos.length||photoPinned||photoHovered||!weaveInView||reducedMotion.matches||document.hidden)return;
  photoTimer=setTimeout(()=>{showWeavePhoto(photoIndex+1);scheduleWeavePhoto()},2000);
}
function setWeaveCarousel(weave){
  clearTimeout(photoTimer);
  photoPinned=false;
  currentPhotos=weavePhotos[weave]||[];
  photoControls.hidden=!currentPhotos.length;
  if(!currentPhotos.length)return;
  document.querySelector('.fabric-photo-prev').setAttribute('aria-label','Previous '+weave+' photo');
  document.querySelector('.fabric-photo-next').setAttribute('aria-label','Next '+weave+' photo');
  showWeavePhoto(0);
  scheduleWeavePhoto();
}
document.querySelector('.fabric-photo-prev').addEventListener('click',()=>selectPhotoManually(photoIndex-1));
document.querySelector('.fabric-photo-next').addEventListener('click',()=>selectPhotoManually(photoIndex+1));
photoDots.forEach((dot,i)=>dot.addEventListener('click',()=>selectPhotoManually(i)));
document.addEventListener('visibilitychange',()=>{scheduleWeavePhoto();scheduleWeaveRotation()});
reducedMotion.addEventListener?.('change',()=>{scheduleWeavePhoto();scheduleWeaveRotation()});
function moveWeaveIndicator(button){
  const navRect=weaveNav.getBoundingClientRect();
  const buttonRect=button.getBoundingClientRect();
  const contentLeft=buttonRect.left-navRect.left+weaveNav.scrollLeft-weaveNav.clientLeft;
  weaveIndicator.style.width=`${buttonRect.width}px`;
  weaveIndicator.style.transform=`translateX(${contentLeft}px)`;
}
function revealWeaveTab(button){
  const maxScroll=Math.max(0,weaveNav.scrollWidth-weaveNav.clientWidth);
  if(!maxScroll)return;
  const navRect=weaveNav.getBoundingClientRect();
  const buttonRect=button.getBoundingClientRect();
  const buttonLeft=buttonRect.left-navRect.left+weaveNav.scrollLeft-weaveNav.clientLeft;
  const centeredLeft=buttonLeft+buttonRect.width/2-weaveNav.clientWidth/2;
  weaveNav.scrollTo({left:Math.max(0,Math.min(maxScroll,centeredLeft)),behavior:reducedMotion.matches?'auto':'smooth'});
}
function selectWeave(button,shouldScroll=true){
  weaveTabs.forEach(tab=>{const selected=tab===button;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1});
  activeWeaveTab=button;availabilityPanel.setAttribute('aria-labelledby',button.id);availabilityPanel.setAttribute('aria-hidden','false');
  showcaseImage.src=button.querySelector('.fabric-tab-image').src;
  showcaseImage.alt=`Close-up of ${button.dataset.weave} weave greige fabric`;
  setWeaveCarousel(button.dataset.weave);
  showcaseTitle.textContent=button.dataset.weave;
  availabilityPanel.classList.add('is-visible');moveWeaveIndicator(button);
  if(shouldScroll)revealWeaveTab(button);
}
weaveTabs.forEach((button,index)=>{
  button.tabIndex=index===0?0:-1;
  button.addEventListener('click',()=>{pauseWeaveForInteraction();selectWeave(button)});
  button.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%weaveTabs.length;else if(event.key==='ArrowLeft')next=(index-1+weaveTabs.length)%weaveTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=weaveTabs.length-1;else return;event.preventDefault();pauseWeaveForInteraction();weaveTabs[next].focus();selectWeave(weaveTabs[next])});
});
selectWeave(weaveTabs[0],false);
weaveSection.addEventListener('pointerenter',event=>{
  if(event.pointerType!=='mouse')return;
  weaveHovered=true;
  clearTimeout(weaveTimer);
});
weaveSection.addEventListener('pointerleave',event=>{
  if(event.pointerType!=='mouse')return;
  weaveHovered=false;
  weavePinned=false;
  scheduleWeaveRotation();
});
availabilityPanel.addEventListener('pointerenter',event=>{
  if(event.pointerType!=='mouse')return;
  photoHovered=true;
  clearTimeout(photoTimer);
});
availabilityPanel.addEventListener('pointerleave',event=>{
  if(event.pointerType!=='mouse')return;
  photoHovered=false;
  scheduleWeavePhoto();
});
weaveSection.addEventListener('focusin',event=>{
  if(event.target.matches(':focus-visible'))pauseWeaveForInteraction();
});
weaveSection.addEventListener('focusout',event=>{
  if(!weaveSection.contains(event.relatedTarget)&&!weaveHovered){
    weavePinned=false;
    scheduleWeaveRotation();
  }
});
weaveSection.addEventListener('pointerdown',event=>{
  if(event.target.closest('[data-weave],.fabric-photo-controls,.fabric-showcase-media'))pauseWeaveForInteraction();
});
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    weaveInView=entry.isIntersecting;
    if(!weaveInView){
      weavePinned=false;
      photoPinned=false;
      weaveHovered=false;
      photoHovered=false;
    }
    scheduleWeaveRotation();
    scheduleWeavePhoto();
  },{threshold:0.1}).observe(weaveSection);
}else{
  weaveInView=true;
  scheduleWeaveRotation();
  scheduleWeavePhoto();
}
weaveNav.addEventListener('scroll',()=>{if(activeWeaveTab)moveWeaveIndicator(activeWeaveTab)},{passive:true});
window.addEventListener('resize',()=>{if(activeWeaveTab)moveWeaveIndicator(activeWeaveTab)});
const backdrop=document.querySelector('#quote-modal'), form=document.querySelector('#quote-form'), result=document.querySelector('#form-result');
function keepEnquiryDigits(input){
  const cleaned=input.value.replace(/[^0-9]/g,'');
  if(input.value!==cleaned)input.value=cleaned;
}
form.querySelectorAll('[data-digits-only]').forEach(input=>{
  input.addEventListener('input',()=>keepEnquiryDigits(input));
  input.addEventListener('change',()=>keepEnquiryDigits(input));
});

const otherBackdrop=document.querySelector('#other-enquiry-modal'),otherForm=document.querySelector('#other-enquiry-form'),otherResult=document.querySelector('#other-enquiry-result');
function openQuote(){backdrop.classList.add('open');backdrop.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>form.elements.company.focus(),50)}
function closeQuote(){backdrop.classList.remove('open');backdrop.setAttribute('aria-hidden','true');document.body.style.overflow='';result.classList.remove('show')}
function openOtherEnquiry(){otherBackdrop.classList.add('open');otherBackdrop.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>otherForm.elements.name.focus(),50)}
function closeOtherEnquiry(){otherBackdrop.classList.remove('open');otherBackdrop.setAttribute('aria-hidden','true');document.body.style.overflow='';otherResult.classList.remove('show')}
document.querySelectorAll('.quote-open').forEach(b=>b.addEventListener('click',()=>openQuote()));document.querySelector('#quote-modal .modal-close').addEventListener('click',closeQuote);backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeQuote()});document.querySelector('.general-enquiry-open')?.addEventListener('click',openOtherEnquiry);otherBackdrop.querySelector('.modal-close').addEventListener('click',closeOtherEnquiry);otherBackdrop.addEventListener('click',e=>{if(e.target===otherBackdrop)closeOtherEnquiry()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeQuote();closeOtherEnquiry();document.querySelector('.detail-modal')?.parentElement.remove()}});
let toastTimer;function toast(s){const t=document.querySelector('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function openPreparedEmail(subject,summary,output){
  const isSmallDevice=window.matchMedia('(max-width: 768px)').matches||navigator.userAgentData?.mobile===true;
  const mailto='mailto:srialagunachiammantextile@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(summary);
  const url=isSmallDevice?mailto:'https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent('srialagunachiammantextile@gmail.com')+'&su='+encodeURIComponent(subject)+'&body='+encodeURIComponent(summary);
  output.replaceChildren(document.createTextNode(isSmallDevice?'Your email app will open with the details ready. Review them and press Send.':'Gmail will open in a new tab with the details ready. Review them and press Send.'));
  const link=document.createElement('a');link.href=url;link.textContent=isSmallDevice?'Open the email':'Open Gmail';link.className='text-link';
  output.append(document.createElement('br'),link);output.classList.add('show');
  if(isSmallDevice){window.location.href=url}else{const emailWindow=window.open(url,'_blank','noopener,noreferrer');if(!emailWindow)window.location.href=url}
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  const values=Object.fromEntries(new FormData(form));
  const labels={company:'Company',weave:'Weave',width:'Width',count:'Count',construction:'Construction',quantity:'Quantity',contact:'Contact'};
  const summary=Object.entries(labels).map(([key,label])=>label+': '+(values[key]||'Not provided')).join('\n');
  openPreparedEmail('Fabric enquiry',summary,result);
});
otherForm.addEventListener('submit',e=>{
  e.preventDefault();
  const values=Object.fromEntries(new FormData(otherForm));
  const summary=['Buyer name: '+values.name,'Company: '+(values.company||'Not provided'),'Contact: '+values.contact,'Question: '+values.message].join('\n');
  openPreparedEmail('General enquiry',summary,otherResult);
});
document.querySelectorAll('.search-trigger').forEach(searchButton=>searchButton.addEventListener('click',()=>{const q=prompt('Search weave name:');if(q===null)return;const match=weaveTabs.find(tab=>tab.dataset.weave.toLowerCase().includes(q.trim().toLowerCase()));if(match){pauseWeaveForInteraction();selectWeave(match);document.querySelector('#shop').scrollIntoView({behavior:'smooth',block:'start'})}else toast(q?'No matching weave found':'Search closed')}));
const menu=document.querySelector('.menu-toggle'),menuIcon=menu.querySelector('path'),nav=document.querySelector('.main-nav');function setMenuOpen(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');menuIcon.setAttribute('d',open?'M8 8l8 8M16 8 8 16':'M5 8.5h14M5 15.5h9')}menu.addEventListener('click',()=>{const open=!nav.classList.contains('open');setMenuOpen(open);if(open)setSupportPanel(false)});document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{setMenuOpen(false);setSupportPanel(false)}));const supportButton=document.querySelector('.support-button'),supportPanel=document.querySelector('#support-panel');function setSupportPanel(open){supportPanel.classList.toggle('open',open);supportPanel.setAttribute('aria-hidden',String(!open));supportButton.setAttribute('aria-expanded',String(open));supportButton.setAttribute('aria-label',open?'Close support contacts':'Open support contacts')}supportButton.addEventListener('click',()=>{const open=!supportPanel.classList.contains('open');setSupportPanel(open);if(open)setMenuOpen(false)});supportPanel.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setSupportPanel(false)));document.addEventListener('click',e=>{const inSupport=supportButton.contains(e.target)||supportPanel.contains(e.target),inNav=menu.contains(e.target)||nav.contains(e.target);if(!inSupport)setSupportPanel(false);if(!inNav)setMenuOpen(false)});window.addEventListener('scroll',()=>{setSupportPanel(false);setMenuOpen(false)},{passive:true});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&supportPanel.classList.contains('open')){setSupportPanel(false);supportButton.focus()}});document.querySelector('#year').textContent=new Date().getFullYear();
const bciNote=document.querySelector('.cert-card.cert-bci .cert-note');
if(bciNote){const bciLogo=bciNote.parentElement.querySelector('img'),bciText=bciNote.querySelector('span');const fitBciNote=()=>{const logoWidth=bciLogo.getBoundingClientRect().width,natural=bciText.scrollWidth;if(logoWidth&&natural)bciText.style.setProperty('--bci-note-scale',(logoWidth*0.92/natural).toFixed(3))};bciLogo.addEventListener('load',fitBciNote);window.addEventListener('resize',fitBciNote);document.fonts?.ready.then(fitBciNote);fitBciNote()}

// Simple certification glide with manual swipe support for touchscreens.
const certStage=document.querySelector('#certifications .cert-grid');
if(certStage){
  const certCards=[...certStage.querySelectorAll(':scope > .cert-card')];
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const transitionMs=680, enterDelayMs=320, centerHoldMs=900;
  let activeIndex=0, slideTimer=null, isChanging=false, pointerStartX=null;
  let hoverPaused=false, focusPaused=false;
  const paused=()=>hoverPaused||focusPaused;
  const clearSlideTimer=()=>{if(slideTimer!==null){clearTimeout(slideTimer);slideTimer=null}};
  const scheduleNext=(delay=centerHoldMs)=>{
    clearSlideTimer();
    if(reduceMotion.matches||paused()||isChanging)return;
    slideTimer=setTimeout(()=>moveCertificate(1),delay);
  };
  certCards.forEach((card,index)=>{
    card.classList.toggle('is-active',index===0);
    card.setAttribute('aria-hidden',String(index!==0));
  });
  function moveCertificate(direction){
    clearSlideTimer();
    if(isChanging||certCards.length<2)return;
    isChanging=true;
    const previous=certCards[activeIndex];
    const nextIndex=(activeIndex+direction+certCards.length)%certCards.length;
    const next=certCards[nextIndex];
    const exitClass=direction>0?'is-exiting-left':'is-exiting-right';
    const enterClass=direction>0?'is-entering-right':'is-entering-left';
    previous.classList.remove('is-active');
    previous.classList.add(exitClass);
    previous.setAttribute('aria-hidden','true');
    next.classList.add(enterClass);
    next.setAttribute('aria-hidden','false');
    void next.offsetWidth;
    setTimeout(()=>{next.classList.remove(enterClass);next.classList.add('is-active')},enterDelayMs);
    activeIndex=nextIndex;
    setTimeout(()=>previous.classList.remove(exitClass),transitionMs+60);
    setTimeout(()=>{isChanging=false;scheduleNext()},enterDelayMs+transitionMs+60);
  }
  certStage.addEventListener('mouseenter',()=>{hoverPaused=true;clearSlideTimer()});
  certStage.addEventListener('mouseleave',()=>{hoverPaused=false;scheduleNext()});
  certStage.addEventListener('focusin',()=>{focusPaused=true;clearSlideTimer()});
  certStage.addEventListener('focusout',event=>{if(!certStage.contains(event.relatedTarget)){focusPaused=false;scheduleNext()}});
  certStage.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'){event.preventDefault();moveCertificate(1)}
    else if(event.key==='ArrowLeft'){event.preventDefault();moveCertificate(-1)}
  });
  certStage.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch'&&event.pointerType!=='pen')return;
    pointerStartX=event.clientX;clearSlideTimer();certStage.classList.add('is-dragging');
    try{certStage.setPointerCapture(event.pointerId)}catch{}
  });
  certStage.addEventListener('pointerup',event=>{
    if(pointerStartX===null)return;
    const delta=event.clientX-pointerStartX;pointerStartX=null;certStage.classList.remove('is-dragging');
    if(Math.abs(delta)>42)moveCertificate(delta<0?1:-1);else scheduleNext();
  });
  certStage.addEventListener('pointercancel',()=>{pointerStartX=null;certStage.classList.remove('is-dragging');scheduleNext()});
  if(!reduceMotion.matches)scheduleNext();
  reduceMotion.addEventListener?.('change',()=>{clearSlideTimer();if(!reduceMotion.matches)scheduleNext()});
}

// Count up the two shipment figures once the stats row enters the viewport.
(() => {
  const stats = document.querySelector('.service-stats');
  const counters = [...document.querySelectorAll('.service-stats .stat-count')];
  if (!stats || counters.length === 0) return;

  const formatter = new Intl.NumberFormat('en-IN');
  const renderCount = (counter, amount) => {
    const decimals = Number(counter.dataset.decimals || 0);
    const value = decimals
      ? amount.toFixed(decimals)
      : counter.dataset.format === 'indian' ? formatter.format(Math.round(amount)) : String(Math.round(amount));
    counter.textContent = `${value}${counter.dataset.suffix || ''}`;
  };
  const finish = () => counters.forEach((counter) => {
    renderCount(counter, Number(counter.dataset.count));
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    finish();
    return;
  }

  let hasAnimated = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || hasAnimated) return;
    hasAnimated = true;
    observer.disconnect();
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counters.forEach((counter) => {
        renderCount(counter, Number(counter.dataset.count) * eased);
      });
      if (progress < 1) requestAnimationFrame(tick);
      else finish();
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.35 });
  observer.observe(stats);
})();

// Reveal important page content softly as each section enters the viewport.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const sequences = [
    document.querySelectorAll('#home .hero-copy > .eyebrow, #home .hero-copy > h1, #home .hero-copy > .hero-lede, #home .hero-copy > .hero-actions, #home .hero-image'),
    document.querySelectorAll('.intro-strip > *'),
    document.querySelectorAll('.section-heading:not(.cert-heading) > *'),
    document.querySelectorAll('.manifesto-copy > *'),
    document.querySelectorAll('.service-grid > .service-card'),
    document.querySelectorAll('.service-stats > *'),
    document.querySelectorAll('.process-top > *, .steps > article'),
    document.querySelectorAll('#about .values-heading > *, #about .values-list > *'),
    document.querySelectorAll('.faq-section .faq-list > details'),
    document.querySelectorAll('#contact > *'),
    document.querySelectorAll('.weaving-banner, .footer-main > *, .footer-bottom > *')
  ];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  sequences.forEach((sequence) => {
    [...sequence].forEach((element, index) => {
      element.classList.add('scroll-reveal');
      element.style.setProperty('--reveal-delay', `${Math.min(index * 75, 300)}ms`);
      observer.observe(element);
    });
  });
})();



document.addEventListener('copy',event=>{
  if(event.target instanceof Element&&event.target.closest('input,textarea,[contenteditable="true"]'))return;
  event.preventDefault();
});
