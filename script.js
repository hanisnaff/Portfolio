(() => {
 const $=(s,r=document)=>[...r.querySelectorAll(s)];
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const menu=document.querySelector(".menu"),nav=document.querySelector(".site-header nav");
 if(menu&&nav){menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});$("a",nav).forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));}
 const progress=document.createElement("div");progress.className="reading-progress";progress.innerHTML="<span></span>";document.body.append(progress);
 const back=document.createElement("button");back.className="back-top";back.type="button";back.setAttribute("aria-label","Back to top");back.textContent="↑";back.addEventListener("click",()=>scrollTo({top:0,behavior:reduce?"auto":"smooth"}));document.body.append(back);
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.firstElementChild.style.transform="scaleX("+(max>0?scrollY/max:0)+")";document.body.classList.toggle("has-scrolled",scrollY>420);};
 addEventListener("scroll",update,{passive:true});update();
 const gsapOK=!reduce&&window.gsap&&window.ScrollTrigger;
 if(gsapOK){
  gsap.registerPlugin(ScrollTrigger);document.body.classList.add("hero-ready");
  gsap.timeline({defaults:{ease:"power3.out"}})
   .to(".hero-copy .kicker",{opacity:1,y:0,duration:.55},.1)
   .to(".name-line>span",{yPercent:0,duration:1.05,stagger:.14,ease:"power4.out"},.18)
   .to(".portrait-frame",{clipPath:"inset(0 0 0% 0)",duration:1.15,ease:"power4.inOut"},.38)
   .to(".portrait-frame img",{scale:1,duration:1.4,ease:"power3.out"},.38)
   .to(".hero-intro,.hero-actions,.roles",{opacity:1,y:0,duration:.65,stagger:.12},.68);
  const selectors=[
   ".intro-band .band-index",".band-content > *",".band-foot > *",
   ".section-top > *",".feature-project .project-visual",".feature-details > *",
   ".project-card",".all-projects > *",
   ".skills-heading > *",".skills-list > div",".skills-note",
   ".journey-title > *",".timeline article",
   ".contact-top > *",".contact-section h2",".contact-bottom > *",
   ".footer > *"
  ];
  selectors.forEach(sel=>$(sel).forEach((el,i)=>gsap.fromTo(el,{autoAlpha:0,y:26},{autoAlpha:1,y:0,duration:.8,delay:Math.min(i,3)*.06,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}})));
  if(matchMedia("(hover:hover) and (pointer:fine)").matches){
   $(".project-visual,.mini-visual").forEach(el=>{el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;gsap.to(el,{"--mx":x*5+"px","--my":y*5+"px",duration:.25,overwrite:true});});el.addEventListener("pointerleave",()=>gsap.to(el,{"--mx":"0px","--my":"0px",duration:.35}));});
  }
  ScrollTrigger.refresh();
 } else {document.body.classList.add("motion-disabled");}
 if(nav&&"IntersectionObserver"in window){const sections=$("nav a[href^='#']",nav).map(link=>({link,section:document.querySelector(link.getAttribute("href"))})).filter(x=>x.section);const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)sections.forEach(x=>x.link.toggleAttribute("aria-current",x.section===e.target));}),{rootMargin:"-30% 0px -60% 0px"});sections.forEach(x=>io.observe(x.section));}
})();