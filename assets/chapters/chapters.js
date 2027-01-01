(()=>{
 const strip=document.querySelector('.tour-strip');
 if(!strip)return;
 const expiry=Date.parse(strip.dataset.end);
 let timer;
 function sync(){
   clearTimeout(timer);
   const remaining=expiry-Date.now();
   strip.hidden=!(remaining>0);
   document.getElementById('rt-chapters').style.setProperty('--strip-height',strip.offsetHeight+'px');
   if(remaining>0)timer=setTimeout(sync,Math.min(remaining,2147483600));
 }
 sync();
 new ResizeObserver(sync).observe(strip);
 window.addEventListener('pageshow',sync);
 document.addEventListener('visibilitychange',sync);
})();
(()=>{
const host=document.querySelector('#rt-chapters'),root=host.attachShadow({mode:'open'});
const deck=document.createElement('div'),style=document.createElement('style');
deck.className='deck paper'; deck.dataset.fit='B';deck.dataset.homepage='';deck.innerHTML='<div id="app"></div>';
style.textContent="\n.deck{--ink:#25223e;--paper:#f9f6ef;--red:#ae282b;--gold:#ffdfa2;--body:Geo,Avenir,sans-serif;--serif:Book,Georgia,serif;color:var(--ink);background:var(--paper);font:500 15px/1.4 var(--body);-webkit-font-smoothing:antialiased}*{box-sizing:border-box}.deck,.chapter-title,h2,p{margin:0}button,a{cursor:pointer;font:inherit;color:inherit;border:0;background:none;padding:0;text-decoration:none;touch-action:manipulation}a,button{transition:color .25s,background-color .25s,box-shadow .25s}svg{width:1.2em;height:1.2em;flex-shrink:0;vertical-align:middle}button:focus-visible,a:focus-visible{outline:3px solid #ec8342;outline-offset:5px}a:hover{text-decoration:underline;text-underline-offset:.3em}\nheader,.base,footer{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 4.2vw}\nheader{height:clamp(74px,5.85vw,98px);position:relative;z-index:3;background:#fffdf7;box-shadow:0 1px #34244118}\n.brand{display:flex;align-items:center;gap:11px;flex:none;font:normal clamp(23px,2vw,36px)/1 Palatino,Georgia,serif;letter-spacing:-.055em}.brand:hover{text-decoration:none}.brand small{display:block;font:600 .318em var(--body);letter-spacing:.095em;text-transform:uppercase;margin-top:5px}.brand img{width:clamp(42px,3.65vw,68px);border-radius:50%;mix-blend-mode:multiply}\nheader nav{display:flex;gap:clamp(17px,2.45vw,60px);font-size:clamp(14px,1.04vw,20px)}nav a:hover,.paths a:hover{color:var(--red)}.menu{display:none}\n.tour,.forward{display:inline-flex;align-items:center;justify-content:center;gap:1.2em}.tour{color:white;background:var(--red);font-weight:600;line-height:1.1;padding:1em 1.52em;border-radius:3px;font-size:clamp(14px,1vw,19px)}.tour:hover{background:#881a23;text-decoration:none}.menu,.motion,.close,.paging button{width:42px;height:42px;align-items:center;justify-content:center}\n.scene{isolation:isolate;position:relative;overflow:hidden;container-type:inline-size;aspect-ratio:2.01;max-width:100%;background:#091827;color:ivory}\n.land,.veil,.dust,.spheres,.route{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.land{object-fit:cover;object-position:50% 72%;z-index:-4}.veil{z-index:-3;background:linear-gradient(180deg,#010b1c50,transparent 28%,transparent 78%,#060c185c)}.dust{z-index:-1}\n.dust i{background:#ffe5a7;border-radius:100%;box-shadow:0 0 8px 2px #ffc5649c;width:var(--s);aspect-ratio:1;position:absolute;animation:drift 10s ease-in-out infinite;opacity:.6}\n@keyframes drift{0%,100%{opacity:.12;transform:translate(0,5px)}50%{opacity:.88;transform:translate(8px,-24px)}}\n.words{position:absolute;top:4.7%;width:100%;text-align:center;color:#fff7e6;text-shadow:0 2px 14px #0005}\n.eyebrow{display:flex;align-items:center;justify-content:center;gap:1em;color:var(--gold);text-transform:uppercase;font:600 clamp(11px,.89cqw,20px) var(--body);letter-spacing:.27em}\n.eyebrow:before,.eyebrow:after{content:'';height:1px;width:3.4em;background:linear-gradient(90deg,transparent,currentColor)}.eyebrow:after{transform:rotate(180deg)}\n.chapter-title{font:400 5.18cqw/1 var(--serif);margin:.14em 0 .22em;letter-spacing:-.023em}\n.chapter-title i{color:var(--gold)}.words p{font-size:clamp(13px,1.05cqw,28px);letter-spacing:.016em;color:#f8efe0}\n.orb{--light:31%;--size:var(--d);position:absolute;display:block;width:var(--size);height:var(--size);border-radius:100%;left:var(--x);top:var(--y);transform:translate(-50%,-50%);pointer-events:auto;outline-offset:6px}\n.float,.bubble,.glass,.bubble img{position:absolute;inset:0;width:100%;height:100%;border-radius:100%}\n.float{animation:bob var(--period) ease-in-out var(--delay) infinite}\n@keyframes bob{0%,100%{transform:translateY(-2%)}50%{transform:translateY(2%)}}\n.bubble{display:block;overflow:hidden;isolation:isolate;background:#1f182b;transform:scale(1);box-shadow:0 0 0 1px #fff9dfc9,0 0 6px 1px #ffe69aac,0 0 32px #ffd47335,0 16px 34px #0006;transition:transform .58s cubic-bezier(.19,1,.22,1),box-shadow .5s}\n.bubble img{object-fit:cover;filter:saturate(1.1) contrast(1.04)}\n[data-world=\"0\"] img{object-position:60% center}[data-world=\"2\"] img{object-position:34% 50%}[data-world=\"3\"] img{object-position:59% 50%}[data-world=\"5\"] img{object-position:50% center}\n.glass{box-shadow:inset 0 0 .5cqw #fff8e4,inset 0 0 1.2cqw #ffeeb585,inset 0 -.5cqw 1.4cqw #100c26a1; background:radial-gradient(ellipse 39% 21% at var(--light) 9%,#fff9edaa,transparent 70%),radial-gradient(ellipse 35% 8% at 54% 95%,#fff7dda1,transparent),radial-gradient(circle at center,transparent 53%,#160a2e30 61%,#fff4ce44 66%,#fff1cd9f 69%,white 73%);border:1px solid #fff7e3b5}\n.glass:before{content:'';position:absolute;inset:4%;border-radius:50%;border-top:2px solid #fffff0cb;border-left:1px solid #fff9;border-right:1px solid #fff4;transform:rotate(-28deg);mask-image:linear-gradient(black,transparent 60%)}\n.glass:after{content:'';width:22%;height:7%;position:absolute;left:14%;top:14%;transform:rotate(-36deg);border-radius:100%;background:linear-gradient(90deg,#fff6,#fffc,transparent);filter:blur(1px)}\n.glint{position:absolute;top:4%;left:16%;width:13%;aspect-ratio:1;filter:drop-shadow(0 0 5px #fff);color:white;transition:transform .55s}.glint svg{display:block;width:100%;height:100%}.orb:nth-child(even) .glint{top:12%;left:79%;width:9%}\n.caption{position:absolute;top:calc(100% + .85cqw);left:50%;transform:translateX(-50%);color:white;white-space:nowrap;font:normal 1.84cqw/1.16 var(--serif);text-shadow:0 1px 4px #060916,0 0 12px #040d22,0 0 19px #04091c;transition:transform .45s,color .3s}\n.caption:after{content:'\u2726';display:block;font:normal .42em/1 var(--body);color:var(--gold);margin-top:.55em}\n.orb:is(:hover,:focus-visible){z-index:4}.orb:is(:hover,:focus-visible) .bubble{transform:scale(1.125);box-shadow:0 0 0 2px #fff7d8,0 0 28px 3px #ffde9091,0 8px 35px #090d2380}.orb:is(:hover,:focus-visible) .glint{transform:scale(1.45) translate(-26%,-26%)}.orb:is(:hover,:focus-visible) .caption{color:#fff1bf;transform:translate(-50%,.42cqw)}\n.motion{position:absolute;bottom:2.4%;right:2%;display:flex;border-radius:100%;color:#fff;background:#0c17295e;backdrop-filter:blur(5px);border:1px solid #fff6}.motion:hover{background:#19152d}.paging{display:none}.still *{animation-play-state:paused!important;transition-duration:0s!important}\n.base{min-height:clamp(74px,6vw,120px);background:#fffdf7;position:relative;font-size:clamp(14px,1.17vw,21px)}\n.school{font:400 1.1em Palatino,Georgia,serif}.school span{color:var(--red);margin:0 .4em}.paths{display:flex;gap:1.7em;font-size:.9em;font-weight:600}.paths a:last-child{border-left:1px solid #d6cdbb;padding-left:1.7em}.paths svg{width:1em;margin-left:6px;color:var(--red)}\nfooter{background:#202035;min-height:68px;color:#fffbee;font-size:14px}footer div{display:flex;gap:2vw}footer [aria-current]{color:var(--gold);text-decoration:underline;text-underline-offset:5px}footer>span{font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:#cfced9}footer svg{margin-right:.5em}\n.atrium .scene{background:#f9f4e9;color:var(--ink)}.atrium .land{width:83%;left:auto;object-position:center 35%;mask-image:linear-gradient(to right,transparent,#000 36%)}\n.atrium .veil{background:linear-gradient(90deg,#fcf8f1 0%,#fcf8f1eb 23%,#fcf8f19c 38%,transparent 52%)}.atrium .words{top:10%;left:5.2%;width:auto;text-align:left;text-shadow:none;color:var(--ink)}.atrium .eyebrow{justify-content:flex-start;color:var(--red)}.atrium .eyebrow:after{display:none}.atrium .eyebrow:before{width:2em;background:currentColor}\n.atrium .chapter-title{font-size:6.8cqw;line-height:.94;margin:.21em 0 .28em}.atrium .chapter-title i{color:var(--red)}.atrium .words p{color:#464055;font:normal 1.47cqw Palatino,Georgia,serif}\n.atrium .spheres{width:40%;left:4%;display:flex;align-items:center;justify-content:space-around;height:24%;top:53%}\n.atrium .orb{--size:10.5cqw;position:relative;inset:auto;transform:none}.atrium .bubble{box-shadow:0 0 0 1px #a6865266,0 8px 20px #66402328,0 18px 38px #66402320}.atrium .caption{color:var(--ink);font-size:1.75cqw;text-shadow:none}.atrium .caption:after{display:none}\n.atrium .spheres:not(.other) .orb:nth-child(n+4),.atrium .spheres.other .orb:nth-child(-n+3){display:none}\n.atrium .paging{display:flex;position:absolute;bottom:4%;width:40%;left:4%;align-items:center;justify-content:center;gap:1.4em}\n.paging button{display:grid;place-items:center;border:1px solid #28253f45;border-radius:50%}.paging .prev svg{transform:rotate(180deg)}.paging button:hover{border-color:currentColor}.spots{display:flex;gap:6px}.spots b{width:24px;height:2px;background:currentColor;opacity:.25}.paging:not(.other) b:first-child,.paging.other b:last-child{opacity:1;background:var(--red)}\n.overlook .land{object-position:50% 66%}.overlook .veil{background:linear-gradient(180deg,#00173299,transparent 38%,#08163024 55%,transparent 80%,#03102642)}\n.overlook .words{top:4.7%}.overlook .chapter-title{font-size:6.3cqw;margin:.08em 0 .16em}.overlook .chapter-title i{color:#fff0c9}.overlook .eyebrow{color:#ffedba}.compass{position:absolute;top:-.3em;left:4%;width:5.2cqw;height:5.2cqw;opacity:.91}\n.route{color:#fff1c7;z-index:-1;filter:drop-shadow(0 1px 3px #1b183d)}.route path:first-child{stroke:currentColor;stroke-width:1;stroke-dasharray:2.2 4.2;fill:none;opacity:.94}\n.overlook .caption{font:600 1.02cqw/1 var(--body);padding:.53em .93em;background:#0d213dd9;border-radius:30px;border:1px solid #ffeedf8a;box-shadow:0 4px 11px #14233626;text-shadow:none}.overlook .caption:after{display:none}\n.deck:has(dialog[open]){overflow:hidden}\ndialog{width:min(620px,92vw);max-height:92dvh;background:var(--paper);color:var(--ink);border:none;padding:0;overflow:auto;overscroll-behavior:contain;border-radius:8px;box-shadow:0 28px 100px #050C22a8}\ndialog::backdrop{background:#050914af;backdrop-filter:blur(12px)}\ndialog[open]{animation:arrive .45s cubic-bezier(.2,1,.3,1)}@keyframes arrive{from{opacity:0;transform:translateY(12px) scale(.94)}to{opacity:1;transform:none}}\n.close{position:absolute;right:12px;top:12px;display:flex;background:#14132be8;border:1px solid #fff7;color:white;border-radius:50%}.frame{background:var(--ink);aspect-ratio:16/9}.frame video{display:block;width:100%;height:100%;object-fit:cover}.intro{padding:clamp(22px,3vw,36px)}.topic{font:600 12px var(--body);color:var(--red);letter-spacing:.14em;text-transform:uppercase}h2{font:400 clamp(36px,4vw,52px)/1.03 var(--serif);margin:.24em 0}.intro p{font:normal 18px/1.5 Palatino,Georgia,serif}.continue{display:flex;align-items:center;flex-wrap:wrap;gap:20px;justify-content:space-between;margin-top:24px}.forward{font-size:14px;gap:8px}.forward:hover{text-decoration:underline}.nav{max-width:400px;padding:28px}.nav nav{display:grid;gap:20px;font-size:17px;margin-top:22px}\n.bubble img{transform:translateZ(0);backface-visibility:hidden}.bubble{will-change:transform}\n@media(max-width:1040px){\nheader,.base{padding:0 3vw}header nav{font-size:13px;gap:1.6vw}.brand small{font-size:7px}.tour{padding:.95em 1.25em;font-size:13px}\n.paths{gap:1.2em}.paths a:last-child{padding-left:1.2em}.school{font-size:1.03em}\n}\n@media(max-width:910px){\nheader nav{display:none}.menu{display:flex}header .tour{margin-left:auto}.base{flex-direction:column;justify-content:center;gap:10px;min-height:90px}.paths{font-size:14px}\nfooter>span{display:none}footer{font-size:13px;min-height:55px}\n.atrium .paging{bottom:1.5%}.caption{font-size:2.12cqw}.atrium .caption{font-size:2.08cqw}.overlook .caption{font-size:1.34cqw}.words p{font-size:1.38cqw}\n}\n@media(max-width:740px){\nheader{gap:8px;padding:0 3% 0 4%;height:68px}.brand{gap:7px;font-size:21px}.brand img{width:38px}.brand small{font-size:6.6px;margin-top:4px}.menu{width:34px}.menu svg{width:24px;height:24px}header .tour{padding:.9em 1em;gap:.55em;font-size:12px}\n.scene{aspect-ratio:auto;height:clamp(580px,151vw,835px);background:#071628}\n.land{top:auto;height:66%;object-position:center bottom;mask-image:linear-gradient(transparent,black 27%)}\n.veil{background:linear-gradient(#02071024,transparent 63%,#06091816)}\n.words,.atrium .words,.overlook .words{top:5%;text-align:center;width:100%;left:0}\n.chapter-title,.overlook .chapter-title,.atrium .chapter-title{font-size:clamp(48px,12cqw,68px);line-height:.98;margin:.21em auto .27em}.eyebrow,.atrium .eyebrow{font-size:10px;justify-content:center}\n.chapter-title i{display:block}.words p,.atrium .words p{font:500 clamp(13px,3.3cqw,18px) var(--body);letter-spacing:0}\n.scene .spheres{display:flex;align-items:center;justify-content:space-around;height:19%;top:32.5%;width:96%;left:2%}\n.scene .orb{--size:min(24cqw,145px);inset:auto;position:relative;transform:none}\n.scene .spheres:not(.other) .orb:nth-child(n+4),.scene .spheres.other .orb:nth-child(-n+3){display:none}\n.caption,.atrium .caption{font-size:clamp(17px,4.7cqw,26px);top:calc(100% + 9px)}.caption:after{display:none}\n.scene .paging{display:flex;position:absolute;justify-content:center;align-items:center;gap:14px;left:0;width:100%;bottom:auto;top:57.6%;color:white}\n.paging button{border-color:#ffffff66;background:#06112466;width:38px;height:38px}.paging:not(.other) b:first-child,.paging.other b:last-child{background:var(--gold)}\n.motion{width:36px;height:36px;bottom:10px;right:11px}\n.theater .land{height:62%;width:100%;object-fit:cover}\n.theater .veil{background:linear-gradient(to bottom,#05101d00 38%,#05101dab 56%,transparent 69%)}\n.overlook .scene{background:#0a3468}.overlook .land{height:84%;object-position:46% 98%;mask-image:linear-gradient(transparent,black 28%)}\n.overlook .veil{background:linear-gradient(#071a4080,#0a2b5c88 27%,transparent 60%)}\n.overlook .caption{font-size:clamp(11px,2.92cqw,17px);padding:.5em .7em;background:#051938ec;top:calc(100% + 9px)}\n.overlook .paging{top:57.3%;filter:drop-shadow(0 1px 3px #191222)}.overlook .paging button{background:#071833ba}.route,.compass{display:none}\n.atrium .scene{height:clamp(615px,160vw,900px);background:#fcf8f0}\n.atrium .land{top:0;width:100%;height:46%;mask-image:linear-gradient(black 74%,transparent);object-position:96% top}\n.atrium .words{top:43%}.atrium .veil{display:none}.atrium .eyebrow:after{display:block;background:currentColor;width:2em}.atrium .spheres{top:69%}.atrium .chapter-title{font-size:clamp(42px,10.1cqw,62px);margin:.14em 0 .17em}.atrium .chapter-title i{display:inline}.atrium .paging{top:auto;bottom:1.5%;color:var(--ink)}.atrium .paging button{background:transparent;border-color:#26213c66}.atrium .paging .spots b{background:var(--red)}.atrium .motion{top:10px;bottom:auto}\n.base{padding:17px 2.5%;min-height:82px;gap:10px;text-align:center}.school{font-size:clamp(12px,3.55vw,18px)}.school span{margin:0 .12em}.paths{font-size:clamp(11px,3vw,15px);gap:1em}.paths svg{margin-left:1px}.paths a:last-child{padding-left:1em}\nfooter{flex-direction:column-reverse;gap:15px;padding:17px 2%}footer div{gap:4vw;font-size:clamp(11px,3vw,15px)}footer>a{font-size:12px;color:#c5c4d2}\n}\n@media(max-width:360px){header{gap:4px}.brand{font-size:19px}.brand img{width:32px}.brand small{font-size:6px}header .tour{padding:.9em}.caption,.atrium .caption{font-size:16px}.overlook .caption{font-size:10px}.theater .land{height:59%}.overlook .land{height:79%}}\n@media(prefers-reduced-motion:reduce){*{transition-duration:0s!important}}\ndialog[open]:not(.nav){animation:portal .52s cubic-bezier(.2,.8,.19,1) both}\n@keyframes portal{from{opacity:.3;transform:translate(var(--fx,0),var(--fy,0)) scale(.16);clip-path:circle(40%)}to{opacity:1;transform:none;clip-path:circle(76%)}}\n.still dialog[open]{animation:none}\n@media (max-width:1100px) and (min-width:741px){\n.theater .orb:nth-child(3){left:34.65%}.theater .orb:nth-child(4){left:65.35%}\n.theater .words p{font-size:1.31cqw}.atrium .words p{font-size:1.68cqw}\n}\n@media (max-width:740px){.atrium .motion{right:auto;left:10px;background:#2420339f}.orb{touch-action:pan-y}.scene .paging button{width:40px;height:40px}.theater .orb:nth-child(2) .caption{letter-spacing:-.2px}}\n@media (min-width:520px) and (max-width:740px){.atrium .spheres{top:67.3%}.atrium .paging{bottom:1.2%}.overlook .land{height:79%}.scene .orb{--size:min(22cqw,138px)}.scene .caption{top:calc(100% + 7px)}.theater .land{height:60%}}\n@media (prefers-reduced-motion:reduce){dialog[open]:not(.nav){animation:none}}\nheader .tour{white-space:nowrap}\n@media(max-width:365px){header .tour svg{display:none}header .tour{padding:1em .9em}.brand small{letter-spacing:.045em}}\n@media(max-width:910px) and (min-width:741px){.theater .words p{font-size:12px}.theater .orb:nth-child(3),.theater .orb:nth-child(4){top:31.6%}.theater .orb:nth-child(3){left:34%}.theater .orb:nth-child(4){left:66%}}\n@media(max-width:560px){\n.theater .scene{height:clamp(580px,165vw,880px)}.theater .land{height:100%;mask-image:none;object-position:50% 96%}\n.theater .spheres{display:grid;grid-template-columns:repeat(3,1fr);justify-items:center;top:30.2%;height:40%;left:7%;width:86%;align-items:center;row-gap:3%}\n.theater .spheres:not(.other) .orb:nth-child(n),.theater .spheres.other .orb:nth-child(n){display:block;--size:min(21cqw,112px)}\n.theater .orb .caption{top:calc(100% + 6px);font-size:clamp(15px,4.4cqw,22px);text-shadow:0 2px 3px #060a12,0 0 5px #000}\n.theater .paging{display:none}.theater .words{top:5.6%}.theater .veil{background:linear-gradient(180deg,#030f2300 20%,#04091c4d 65%,transparent 78%)}\n}\n.words p{width:fit-content;margin:auto}.atrium .words p{margin-left:0}\n@media(min-width:741px){.theater .orb:nth-child(1){left:12.5%}.theater .orb:nth-child(6){left:87.5%}}\n@media(max-width:360px){.theater .chapter-title{font-size:13cqw}}\n@media(min-width:741px) and (max-width:960px){.theater .words p{font-size:11px}.theater .orb:nth-child(3){left:33%}.theater .orb:nth-child(4){left:67%}.theater .orb:nth-child(3),.theater .orb:nth-child(4){--size:7.7cqw;top:31.8%}.theater .orb:nth-child(2){left:23%}.theater .orb:nth-child(5){left:77%}}\n.deck{--night:#0b0c1c;--inset:5.2vw;--gold:#ffdda3;--gap:1.45vw}\n.board header,.board footer,.board .base{display:none}\n.scene{display:grid;isolation:isolate;aspect-ratio:auto;grid-template-columns:var(--inset) 40% 1fr 22% 3.8%;grid-template-rows:minmax(3.7vw,1fr) auto auto minmax(3.7vw,1fr);background:var(--night);min-height:51.55vw;color:#fffaf3}\n.screen,.veil{position:relative;grid-area:1/1/5/6;align-self:stretch;pointer-events:none;min-width:0;min-height:0}\n.screen{z-index:-3;overflow:hidden;isolation:isolate}\n.screen video{position:absolute;top:0;left:60%;width:86%;height:100%;transform:translateX(-50%);object-fit:cover;object-position:center 40%;opacity:0;transition:opacity .38s ease}\n.screen video.visible{opacity:1}\n.veil{z-index:-2;background:linear-gradient(90deg,#0b0c1c 4%,#0b0c1cf7 19%,#0b0c1cbf 37%,#0b0c1c77 46%,#0b0c1c00 58%,#0b0c1c00 69%,#080919ad 85%,#07091aeb),linear-gradient(0deg,#080818ab,transparent 46%,#07081520)}\n.headline{grid-area:2/2/3/4;max-width:54vw;color:#fff9ee;align-self:end;text-shadow:0 2px 19px #09071680}\n.eyebrow{justify-content:flex-start;font-size:clamp(11px,.94cqw,20px)}\n.eyebrow:after,.orb .caption:after{display:none}\n.eyebrow:before{background:linear-gradient(90deg,#ffe5b655,var(--gold));width:2.85em}\n.scene .chapter-title{font:400 5.42cqw/.96 var(--serif);letter-spacing:-.023em;margin:.21em 0 .32em}\n.scene .chapter-title i{display:block;font-style:italic}\n.spheres{position:relative;grid-area:1/4/5/5;display:flex;flex-direction:column;justify-content:space-between;align-items:end;height:auto;align-self:stretch;padding:2.15vw 0;gap:.65vw;z-index:1}\n.scene .orb{position:relative;inset:auto;transform:none;--size:6.05cqw;display:block;flex-shrink:0}\n.orb .float{animation:none;pointer-events:none}\n.orb .bubble{transform:scale(.91);box-shadow:0 0 0 1px #ffeacb,0 0 5px #ffdea39c,0 0 16px #ffc76a48,0 5px 20px #0007}\n.orb[aria-pressed=true] .bubble{transform:scale(1.055);box-shadow:0 0 0 2px #111222,0 0 0 4px #ffdfa2,0 0 30px #ffa854bf}\n.orb[aria-pressed=true] .caption{color:var(--gold)}\n.scene .orb .caption{font:500 clamp(13px,1.15cqw,23px)/1.3 var(--body);text-shadow:0 1px 4px #040312,0 1px 12px #050211;top:50%;left:auto;right:calc(100% + 1.4cqw);transform:translateY(-50%)}\n.orb[data-index=\"4\"] img{object-position:93% center}\n.orb[data-index=\"1\"] img{object-position:42% center}\n.story{grid-area:3/2/4/3;font-size:clamp(15px,1.31cqw,30px);line-height:1.46;font-weight:450;align-self:start;text-shadow:0 1px 4px #06041b77}\n.story p{text-wrap:pretty}\n.story p+p,.rest:not(:empty){margin-top:.72em}\n.story em{font-style:italic}\n.actions{margin-top:1.42em;display:flex;gap:1.42em;flex-wrap:wrap;align-items:center;font-size:clamp(13px,1.08cqw,22px);font-weight:550}\n.actions a,.actions button{white-space:nowrap;padding:0 0 .25em;border-bottom:1px solid transparent}\n.actions a{color:var(--gold);border-bottom-color:#ffdfa282}\n.actions a:hover,.actions button:hover{border-color:currentColor;text-decoration:none}\n.actions svg{margin-left:.3em;width:.96em}\n.scene .motion{position:relative;grid-area:1/3/5/4;justify-self:end;align-self:end;right:auto;bottom:auto;margin:0 1vw 2.4vw 0;background:#0a0a1944}\n.base{border-top:1px solid #24203d24}\n.paths a+a{border-left:1px solid #d6cdbb;padding-left:1.2em}.paths{gap:1.2em}\nfooter a{white-space:nowrap}\n.paper .scene{min-height:0;grid-template-rows:1fr auto 1fr auto;grid-template-columns:var(--inset) 40% 1fr 22% 3.8%}\n.paper .screen,.paper .veil{grid-row:1/4}\n.paper .screen video{left:55%;width:94%;object-position:center 40%}\n.paper .veil{background:linear-gradient(90deg,#0b0c1c 3%,#0b0c1cf5 9%,#0b0c1c9c 28%,transparent 53%,transparent 69%,#080919b8 85%,#07091aeb),linear-gradient(0deg,#060618bb,transparent 55%)}\n.paper .spheres{grid-row:1/4;min-height:43vw;padding:1.85vw 0}\n.paper .orb{--size:5.38cqw}\n.paper .headline{padding:2em 0}\n.paper .scene .chapter-title{margin-bottom:0}\n.paper .motion{grid-area:1/2/4/3;justify-self:start}\n.paper .story{grid-area:4/1/5/6;display:grid;grid-template-columns:40fr 51fr;align-items:start;column-gap:6vw;row-gap:0;padding:2.6vw var(--inset);background:#faf6ee;color:#29243c;text-shadow:none}\n.paper .story .opening{font:400 clamp(26px,2.32cqw,56px)/1.18 var(--serif);letter-spacing:-.01em;text-wrap:pretty;grid-column:1;grid-row:1}\n.paper .story .rest{margin:0;grid-column:2;grid-row:1/3}\n.paper .story .actions{grid-column:1;grid-row:2;align-self:start}\n.paper .actions a{color:#a82527;border-color:#a8252760}\n.paper .rest:empty + .actions{grid-column:2;grid-row:1;align-self:center;margin:0}\n@media(min-width:741px) and (max-width:1040px){\n.scene{min-height:59vw;grid-template-columns:4vw 43% 1fr 26% 3vw}\n.scene .spheres{gap:1vw;padding:3vw 0}\n.scene .orb{--size:6.65cqw}\n.scene .story{font-size:max(15px,1.8cqw)}\n.scene .actions{font-size:max(13px,1.55cqw);gap:1em}\n.paper .scene{grid-template-columns:4vw 43% 1fr 26% 3vw}\n.paper .story{grid-template-columns:41fr 52fr;column-gap:4vw;padding:3.3vw 4vw}\n.paper .scene .spheres{min-height:53vw}\n.scene .veil{background:linear-gradient(90deg,#0b0c1c 5%,#0b0c1cee 25%,#0b0c1cac 45%,transparent 59%,#06061b18 70%,#0a0a19cf 89%)}\n}\n@media(max-width:740px){\n.deck{--inset:5.5vw}\n.deck .scene,.deck.paper .scene{display:flex;flex-direction:column;justify-content:start;min-height:0;height:auto;--film:min(87vw,475px);--top:min(53vw,305px)}\n.scene .screen,.scene .veil,.paper .scene .screen,.paper .scene .veil{position:absolute;inset:0 0 auto;height:var(--film)}\n.scene .screen video,.paper .screen video{left:0;transform:none;width:100%;object-position:50% 36%}\n.scene .veil,.paper .scene .veil{background:linear-gradient(0deg,#0b0c1c 0%,#0b0c1cec 10%,#0b0c1c88 32%,transparent 58%),linear-gradient(45deg,#0b0c1c88,transparent 63%)}\n.scene .headline,.paper .scene .headline{order:1;max-width:none;width:100%;padding:var(--top) var(--inset) 0}\n.scene .eyebrow{font-size:clamp(11px,2.8vw,15px)}\n.scene .headline .chapter-title,.paper .scene .headline .chapter-title{font-size:clamp(34px,10.5vw,64px);line-height:.98;margin:.23em 0 .46em}\n.scene .motion,.paper .scene .motion{position:absolute;inset:14px 14px auto auto;margin:0}\n.scene .story,.paper .scene .story{order:2;width:100%;display:block;font-size:clamp(16px,3.85vw,24px);padding:0 var(--inset);line-height:1.44}\n.scene .actions{font-size:clamp(13px,3.45cqw,18px);gap:.9em 1.25em}\n.scene .spheres,.paper .scene .spheres{order:3;align-self:center;display:grid;grid-template-columns:repeat(3,1fr);align-items:start;justify-items:center;gap:0;row-gap:clamp(19px,5.5vw,31px);width:100%;height:auto;padding:clamp(24px,6.7vw,36px) 1vw clamp(30px,7.6vw,48px);min-height:0}\n.scene .spheres .orb{--size:clamp(52px,16.7cqw,95px);margin-bottom:calc(1.25em + 9px)}\n.scene .spheres .orb .caption{right:auto;left:50%;top:calc(100% + 9px);transform:translateX(-50%);font-size:clamp(11px,3.29cqw,18px);letter-spacing:-.025em}\n.paper .scene .spheres{order:2;padding-top:2.4vw}\n.paper .scene .story{padding:6vw var(--inset) 7vw;order:3}\n.paper .story .opening{font-size:clamp(24px,6.5vw,36px)}\n.paper .rest:not(:empty),.paper .rest:empty + .actions{margin-top:1em}\n.base .paths{gap:.9em}.base .paths a+a{padding-left:.9em}\nfooter{flex-direction:row;font-size:13px;gap:12px;justify-content:space-between}footer>span{display:none}\n}\n@media(max-width:359px){.scene .spheres .orb .caption{font-size:10.7px;letter-spacing:-.04em}}\n@media(prefers-reduced-motion:reduce){.screen video{transition:none}}\n.scene .spheres:not(.other) .orb:nth-child(n){display:block}\n@media(min-width:741px){\n .scene .veil{background:linear-gradient(90deg,#0b0c1c 4%,#0b0c1cf7 19%,#0b0c1cdb 37%,#0b0c1c91 46%,#0b0c1c00 58%,#0b0c1c00 69%,#080919b9 85%,#07091aeb),linear-gradient(0deg,#080818ab,transparent 46%,#07081520)}\n .deck[data-topic=enterprise] .screen video{left:51%}\n}\n.sheet{padding:40px 7%}.sheet h2{font:400 38px Book;margin:0 0 20px;color:var(--red)}\n.sheet nav{display:grid;gap:1em;font-size:18px}\n.sheet .tour{margin-top:6px}\n\n/* Keep the approved square classroom / market film at its native aspect. */\n@media(min-width:741px){\n .deck.paper[data-hd] .screen video[data-film=\"skills\"]{left:61%;width:auto;aspect-ratio:1;mask-image:linear-gradient(90deg,transparent,#000 26%,#000 80%,transparent)}\n}\n@media(max-width:740px){\n .deck.paper[data-hd] .screen video[data-film=\"skills\"]{object-position:center 30%}\n}\n.deck[data-homepage] footer{display:none}\n@media(min-width:741px){\n .deck.paper[data-topic=technology] .screen video{object-position:center 40%}\n .deck.paper[data-topic=arts] .screen video{object-position:center 15%}\n .deck.paper[data-topic=academics] .screen video{object-position:center 25%}\n .deck.paper[data-topic=adventure] .screen video{left:60%;width:90%;object-position:center 19%}\n}\n@media(min-width:741px){\n .deck.paper[data-fit] .scene{overflow:clip}\n .deck[data-fit] .scene .screen{width:100%}\n .deck[data-fit=A] .scene .story{position:relative}\n .scene .paper-edge{position:absolute;inset:auto 0 0;background:#faf6ee;pointer-events:none}\n .deck[data-fit] .scene .screen video[data-film=\"dan-opening\"]{left:60%;width:min(86%,210cqh)}\n}\n/* Desktop previews only. Leave the portrait phone layout unchanged. */\n@media(min-width:741px){\n .deck[data-fit]{--nav-h:clamp(64px,min(5.85vw,9.4svh),98px);--room:calc(100svh - var(--nav-h) - var(--strip-height,0px))}\n .deck[data-fit] header{height:var(--nav-h)}\n .deck[data-fit] .brand img{width:clamp(38px,min(3.65vw,7svh),68px)}\n .deck[data-fit] header .tour{padding-block:min(.95em,1.65svh)}\n .deck[data-fit] .scene{min-height:min(var(--room),72vw);overflow:visible}\n .deck[data-fit] .scene .spheres{container-type:size;min-height:352px;height:auto;width:100%;gap:0;padding-block:0;inset:auto;align-self:stretch;margin-block:clamp(14px,2.4svh,38px)}\n .deck[data-fit] .scene .spheres .orb{--size:clamp(44px,min(13cqh,6.5vw),122px)}\n .deck[data-fit] .scene .spheres .caption{font-size:clamp(13px,min(1.16vw,2.6svh),23px);right:calc(100% + 1.16vw)}\n .deck[data-fit] .scene .spheres .orb:is(:hover,:focus-visible) .caption{transform:translateY(-50%)}\n .deck[data-fit] .screen{container-type:size}\n .deck[data-fit] .screen video:not([data-film=\"skills\"]){width:min(94%,220cqh);left:57%;mask-image:linear-gradient(90deg,transparent,#000 17%,#000 82%,transparent)}\n .deck[data-fit] .screen video[data-film=\"skills\"]{height:100%;max-width:70vw}\n .deck[data-fit] .scene .headline{padding-block:1em}\n .deck[data-fit] .scene .motion{margin-bottom:2.6svh}\n .deck[data-fit] .scene .chapter-title{font-size:clamp(46px,min(5.42vw,10.6svh),132px)}\n .deck[data-fit] .scene .actions{font-size:clamp(14px,min(1.06vw,2.04svh),22px);gap:1.15em;margin-top:.95em}\n .deck[data-fit] .scene .story{font-size:clamp(16px,min(1.29vw,2.25svh),26px);line-height:1.4}\n .deck[data-fit] .story p+p{margin-top:.53em}\n .deck[data-fit=A] .scene .story{padding-block:clamp(18px,2.85svh,42px);column-gap:4.9vw;grid-template-columns:40fr 52fr;align-content:center}\n .deck[data-fit=A] .story .opening{font-size:clamp(26px,min(2.32vw,4.35svh),52px);line-height:1.14}\n .deck[data-fit=A]:not(.home) .story{min-height:25svh}\n .deck[data-fit=A] .story .rest{align-self:center}\n .deck[data-fit=A] .story .rest:empty + .actions{margin-top:0;justify-self:end}\n .deck[data-fit=A] .spheres{grid-row:1/4}\n .deck[data-fit=B] .scene{grid-template-rows:minmax(20px,1fr) auto auto minmax(20px,1fr);grid-template-columns:var(--inset) 39% 1fr 22% 3.8%}\n .deck[data-fit=B] .screen,.deck[data-fit=B] .veil,.deck[data-fit=B] .spheres{grid-row:1/-1}\n .deck[data-fit=B] .scene .veil{background:linear-gradient(90deg,#0b0c1c 6%,#0b0c1cf7 25%,#0b0c1ce8 36%,#0b0c1cb0 44%,#0b0c1c05 59%,transparent 68%,#080919b9 85%,#07091aeb),linear-gradient(0deg,#08081890,transparent 45%,#07081520)}\n .deck[data-fit=B] .screen video:not([data-film=\"skills\"]){left:60%;width:min(86%,210cqh)}\n .deck[data-fit=B] .scene .motion{grid-area:1/3/-1/4;justify-self:end}\n .deck[data-fit=B] .scene .story{grid-area:3/2/4/3;display:block;padding:0;background:transparent;color:#fffbf5;text-shadow:0 2px 8px #07071680;max-width:65ch;line-height:1.44}\n .deck[data-fit=B] .story .opening{font:inherit;letter-spacing:normal}\n .deck[data-fit=B] .story .rest:not(:empty){margin-top:.58em}\n .deck[data-fit=B] .actions a{color:var(--gold);border-color:#ffdda380}\n .deck[data-fit=B] .actions a:hover{border-color:currentColor}\n .deck[data-fit=B] .headline{padding:0 0 2.6svh}\n .deck[data-fit=B]:not(.home) .scene .chapter-title{font-size:clamp(42px,min(4.65vw,8.3svh),110px)}\n .deck[data-fit=B] .story .actions{margin-top:1.45em}\n .deck[data-fit=B].home .opening{font:400 clamp(24px,min(2vw,3.9svh),50px)/1.19 var(--serif);max-width:36ch}\n}\n@media(min-width:741px) and (max-width:1100px){\n .deck[data-fit] .scene .story{font-size:15px}\n .deck[data-fit] .scene .story .actions{font-size:13px;gap:.75em}\n .deck[data-fit] .scene .spheres .orb{--size:min(7vw,13cqh)}\n .deck[data-fit=A] .story .opening{font-size:24px}\n .deck[data-fit=B] .scene{grid-template-columns:4vw 45% 1fr 24% 4vw}\n}\n@media(min-width:741px){\n .deck[data-fit=A] .scene .story{min-height:clamp(194px,27svh,310px);padding-block:clamp(14px,2.4svh,32px)}\n .deck[data-fit=A]:not(.home) .story .opening{font-size:clamp(23px,min(1.89vw,4svh),46px)}\n .deck[data-fit=A].home .story{grid-template-columns:52fr 29fr}\n .deck[data-fit=A].home .story .opening{font-size:clamp(28px,min(2.55vw,5svh),60px)}\n .deck[data-fit=A].home .story .actions{justify-self:center;align-self:center}\n .deck[data-fit=A].home .story .actions a{display:inline-flex;align-items:center;gap:.5em;font-size:1.1em}\n .deck[data-fit=A].home .story .actions a:before{content:'';width:.54em;height:.67em;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}\n .deck[data-fit=B].home .story .actions{margin-top:1.6em}\n .deck[data-fit=B] .scene .veil{background:linear-gradient(90deg,#0b0c1c 6%,#0b0c1cf7 27%,#0b0c1ceb 39%,#0b0c1cc4 44%,#0b0c1c05 59%,transparent 68%,#080919b9 85%,#07091aeb),linear-gradient(0deg,#08081890,transparent 45%,#07081520)}\n}\n\n.deck{display:block;position:relative}\n.scene .chapter-title{margin:0;font-weight:400}\n.scene .screen video{background:var(--night)}\n.deck .motion:focus-visible, .deck .actions button:focus-visible{outline:3px solid var(--gold)}\n.scene .actions a,.scene .actions button{min-height:36px;display:inline-flex;align-items:center}\n.scene .screen video[hidden]{display:none}\n";
style.textContent+=`
/* Keep the video and its shading behind the text when Safari starts compositing frames. */
.deck .scene .screen{z-index:0}
.deck .scene .veil{z-index:1}
.deck .scene .paper-edge{z-index:2}
.deck .scene .headline,.deck .scene .story{position:relative;z-index:3}
.deck.home .scene .headline,.deck.home .scene .story{transform:translateZ(0)}
.deck .scene .spheres{z-index:4}
.deck .scene .motion{z-index:5}
.deck .scene .motion.offer{width:auto;min-width:44px;padding:0 14px;gap:7px;border-radius:24px;background:#15172beb;white-space:nowrap;font-size:14px;font-weight:600}
/* Keep the full school name together and let the film fill the remaining space. */
.deck[data-fit=B].home .scene .headline{max-width:44vw}
.deck[data-fit=B].home .scene .chapter-title{font-size:clamp(54px,min(5.35vw,10svh),126px);line-height:1.05;letter-spacing:-.025em;margin-top:.12em}
.deck[data-fit=B].home .scene .chapter-title i{font-size:clamp(24px,min(2.62vw,5.3svh),62px);line-height:1.14;letter-spacing:-.01em;margin-top:.18em;text-wrap:balance}
.deck[data-fit=B].home .scene .eyebrow{letter-spacing:.18em}
.deck[data-fit=B].home .story .opening{font:450 clamp(17px,min(1.47vw,2.75svh),34px)/1.42 var(--body);max-width:33ch}
.deck[data-fit=B].home .story .opening p{text-wrap:balance;hyphens:none}
@media(max-width:740px){
 .deck[data-fit=B].home .scene .headline{max-width:none}
 .deck[data-fit=B].home .scene .chapter-title{font-size:clamp(44px,11.2vw,70px);margin:.16em 0 .4em}
 .deck[data-fit=B].home .scene .chapter-title i{font-size:clamp(19px,5.7vw,34px)}
 .deck[data-fit=B].home .scene .eyebrow{letter-spacing:.12em;font-size:clamp(10px,2.62vw,14px)}
 .deck[data-fit=B].home .story .opening{font-size:clamp(17px,4.35vw,25px)}
}
`;
root.append(style,deck);
const subjects=[
 [
  "arts",
  "stage",
  "Performing Arts",
  "The art of",
  "being human.",
  [
   "In an increasingly technological world, we cultivate what makes us uniquely human: creativity, artistry and expression.",
   "Our students put on six performances each year, from musicals and concerts to talent shows. They act, sing and dance in our school auditorium, at the Kroc Center and on outdoor stages.",
   "Behind the curtain, our non-performers learn the art of stagecraft as they build props, run sound and lighting, and assist with costumes and makeup."
  ],
  "Explore Performing Arts",
  "performing-arts.html",
  "sCi_CsAFyVs"
 ],
 [
  "technology",
  "tech",
  "Technology",
  "The power to",
  "shape tomorrow.",
  [
   "Imagine writing a few lines of code and watching a robot come to life. Designing a world in 3D and stepping inside it. Turning an idea into a working invention.",
   "Our students don’t just dabble in technology. From coding and robotics to 3D design and artificial intelligence, they learn to command the tools that will shape tomorrow.",
   "All while staying rooted in the faith, family, community and natural beauty we cherish here in Idaho."
  ],
  "Explore Technology",
  "technology.html",
  "g2M4g9z2XdY"
 ],
 [
  "faith",
  "faith",
  "Faith & Culture",
  "We'll hold the rope.",
  "You do the climbing.",
  [
   "At River Tech, families from many churches find common ground in what C.S. Lewis called *mere Christianity*.",
   "We begin each morning with worship, prayer and a devotional.",
   "Daily drill, calisthenics, and P.E. build discipline. We visit the park weekly and take active field trips about every three weeks.",
   "We count on parents to help us raise young people with grit, an appetite for life and a love of solving difficult problems."
  ],
  "Discover Our Culture",
  "our-culture.html",
  ""
 ],
 [
  "academics",
  "study",
  "Academics",
  "Timeless foundations.",
  "Tomorrow’s skills.",
  [
   "We want our students to write as clearly as they think and to feel as comfortable with numbers as with words.",
   "That’s why we devote nearly two hours each morning to math and English.",
   "Students debate ideas drawn from history and literature. They put physics to work building robots and repairing electronics.",
   "Through Technology and Performing Arts, they master tomorrow’s tools while cultivating the arts that make us human."
  ],
  "Explore Academics",
  "/school/",
  ""
 ],
 [
  "enterprise",
  "skills",
  "Entrepreneurship",
  "From consumer",
  "to creator.",
  [
   "Your child may never start a business. We still want them to think like an entrepreneur.",
   "We don’t know what jobs will look like by the time our youngest students graduate. But we do know there’ll be plenty of problems worth solving.",
   "And when our students come across one, we’d love for their first thought to be, “I bet I could do something about that.”"
  ],
  "See the farmers market",
  "https://www.facebook.com/reel/1388728392846098/",
  ""
 ],
 [
  "adventure",
  "out",
  "Adventure",
  "A love",
  "for life.",
  [
   "We live in beautiful North Idaho. Let’s get out there and enjoy it!",
   "We have P.E. every day and head to the park once a week. About every three weeks, we’re off on a field trip, usually for something active like hiking, climbing, or roller skating.",
   "You don’t have to be an athlete to thrive here. You do have to be willing to lace up those skates and get back up when you fall."
  ],
  "Explore field trips",
  "family-hub.html#calendar/trips",
  ""
 ]
];
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const origin='https://www.rivertechschool.com/',page=origin+'pages/';
const ext=(label,path,cl='')=>'<a class="'+cl+'" href="'+(path.startsWith('https:')?path:path.startsWith('/')?origin.slice(0,-1)+path:page+path)+'" target="_blank" rel="noopener">'+label+'</a>';
const icons={arrow:'M4 12h16m-7-7 7 7-7 7',out:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14M5 19 19 5',pause:'M9 5v14M15 5v14',play:'M7 4l12 8-12 8Z',menu:'M3 8h18M3 16h18',star:'M12 0C12 9 15 12 24 12 15 12 12 15 12 24 12 15 9 12 0 12 9 12 12 9 12 0Z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='star'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.6)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
const links='<a target="_blank" rel="noopener" href="'+origin+'school/#elementary">Full-time school</a>'+ext('Homeschool','a-la-carte.html')+ext('Tuition','family-hub.html#billing/tuition')+ext('Enrollment','enrollment.html')+ext('Family Hub','family-hub.html#home');
const tour=ext('Book a tour '+ico('out'),'enrollment.html#school-tours','tour');

const brand='<a class="brand" href="'+origin+'" target="_blank" rel="noopener"><img src="art/seal.png" alt=""><span>River Tech<small>Performing Arts &amp; Technology</small></span></a>';
let selected=-1,reel,version=0,shown=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chapterMedia='assets/chapters/preview/hd/';
const lightFilm=chapterMedia+'welcome-lite.mp4';
let halted=reduced.matches, blockedPlayback=false;
let advancing=false,attempt=0,watchdog=0,offerPlay=false;
let sampleTimer=0,kickTimer=0,pendingFrame=null,lastTime=-1,kicked=false,needsReload=false;
function openingFilm(){
 const link=navigator.connection;
 if(link?.saveData || (link?.downlink>0 && link.downlink<=1.6))return lightFilm;
 return chapterMedia+(matchMedia('(max-width:740px)').matches?'welcome-mobile.mp4':'welcome-hd.mp4');
}
function eligible(){
 return !halted && shown && !dialog.open && !document.hidden && !document.querySelector('dialog[open]');
}
function controls(){
 const button=$('.motion'),moving=advancing&&!halted;
 const label=moving?'Pause background video':'Play background video';
 deck.classList.toggle('still',halted);
 button.classList.toggle('offer',offerPlay&&!moving);
 button.innerHTML=ico(moving?'pause':'play')+(offerPlay&&!moving?'<span>Play video</span>':'');
 button.setAttribute('aria-label',label);
 button.title=label;
}
function stopWatch(){
 clearTimeout(watchdog);clearTimeout(sampleTimer);clearTimeout(kickTimer);
 watchdog=sampleTimer=kickTimer=0;
 if(pendingFrame){
  pendingFrame.video.cancelVideoFrameCallback(pendingFrame.id);
  pendingFrame=null;
 }
}
function manual(v,failed=false){
 if(v!==reel)return;
 needsReload=failed;
 blockedPlayback=true;offerPlay=true;halted=true;motion();
}
function recover(v){
 if(v!==reel || !eligible())return;
 if(v.dataset.film==='dan-opening' && v.dataset.file!==lightFilm){
  // One bounded retry, using a full-length, lower-bandwidth encode.
  v.poster=chapterMedia+'welcome.jpg';
  v.dataset.file=lightFilm;
  motion(true);
 }else manual(v,true);
}
function progress(v,time){
 if(v!==reel || !watchdog || v.paused || !eligible() || !(time>.03) || time===lastTime)return;
 lastTime=time;
 stopWatch();
 if(!advancing){
  advancing=true;offerPlay=false;blockedPlayback=false;
  v.removeAttribute('poster');
  controls();
 }
 // Sample once a second while visible, without running JS on every frame.
 sampleTimer=setTimeout(()=>{sampleTimer=0;watch(v)},1000);
}
function watch(v){
 if(watchdog || sampleTimer || !eligible() || v!==reel)return;
 watchdog=setTimeout(()=>recover(v),v.dataset.file===lightFilm?5000:2700);
 // Safari can advance the media clock without presenting another frame.
 if(v.requestVideoFrameCallback){
  const next=()=>{
   const request={video:v};
   pendingFrame=request;
   request.id=v.requestVideoFrameCallback((_,frame)=>{
    if(pendingFrame!==request)return;
    pendingFrame=null;
    progress(v,frame.mediaTime);
    if(watchdog && v===reel && eligible())next();
   });
  };
  next();
 }
 if(!kicked && v.dataset.film==='dan-opening'){
  kickTimer=setTimeout(()=>{
   if(v!==reel || !eligible() || v.readyState<2)return;
   // Restart a stuck decoder once, without dropping the buffered video.
   kicked=true;advancing=false;v.pause();motion();
  },1300);
 }
}
function motion(reload=false){
 const v=reel;
 if(!v)return;
 if(!eligible()){
  ++attempt;stopWatch();advancing=false;
  v.autoplay=false;v.pause();controls();return;
 }
 if(reload!==true && advancing && !v.paused)return;
 const id=++attempt;
 if(reload===true){stopWatch();advancing=false;lastTime=-1}
 controls();
 v.muted=true;v.autoplay=true;
 if(reload===true || !v.hasAttribute('src')){
  v.src=v.dataset.file;
  if(reload===true)v.load();
 }
 watch(v);
 v.play().catch(e=>{
  if(id!==attempt || v!==reel || !eligible() || e.name==='AbortError')return;
  if(e.name==='NotAllowedError')manual(v);
  else recover(v);
 });
}
function swap(key){
 if(key==='overview')key='dan-opening';
 const n=++version,previous=$('.screen .visible');
 ++attempt;stopWatch();advancing=false;offerPlay=blockedPlayback;
 lastTime=-1;kicked=false;needsReload=false;
 $$('.screen video').forEach(v=>{v.autoplay=false;v.pause();if(v!==previous)v.remove()});
 const intro=key==='dan-opening';
 const v=document.createElement('video');reel=v;
 v.setAttribute('muted','');v.setAttribute('playsinline','');
 v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.preload='auto';
 v.poster=chapterMedia+(intro?'welcome':key)+'.jpg';
 v.dataset.film=key;
 v.dataset.file=intro?openingFilm():chapterMedia+key+(matchMedia('(max-width:740px)').matches||navigator.connection?.saveData?'-mobile':'')+'.mp4';
 let revealed=false;
 function reveal(){
  if(n!==version||revealed)return;
  revealed=true;v.classList.add('visible');
  if(previous){previous.classList.remove('visible');setTimeout(()=>previous.remove(),450)}
 }
 v.addEventListener('loadeddata',reveal,{once:true});
 v.addEventListener('error',()=>{if(v===reel && v.error){reveal();recover(v)}});
 // Older browsers lack a callback for presented frames.
 if(!v.requestVideoFrameCallback)v.addEventListener('timeupdate',()=>progress(v,v.currentTime));
 v.addEventListener('waiting',()=>{
  if(v!==reel||!eligible())return;
  advancing=false;controls();watch(v);
 });
 v.addEventListener('pause',()=>{
  if(v!==reel||!v.paused||!eligible())return;
  advancing=false;controls();watch(v);
 });
 // Attach the inline player to its visible screen before requesting media.
 $('.screen').append(v);
 if(!previous||halted)reveal();
 motion();
}
const narrow=matchMedia('(max-width:740px)');
const school=['overview','overview','Grades 1–12 · Post Falls, Idaho','River Tech','School of Performing Arts &amp; Technology',['Christian education for artistic and tech-savvy students.'],'','','3gG10NDjFV4'];
const rail=subjects.map(([key,art,topic],i)=>`<button class="orb" data-index="${i}" aria-label="${topic}"><span class="float"><span class="bubble"><img alt="" fetchpriority="low" decoding="async" src="${chapterMedia}${art}-orb.jpg"><span class="glass"></span></span><span class="glint">${ico('star')}</span></span><span class="caption">${topic}</span></button>`).join('');
$('#app').innerHTML=`<header>${brand.replace('art/seal','assets/chapters/preview/art/seal')}<nav>${links}</nav>${tour}<button class="menu" aria-label="Open menu">${ico('menu')}</button></header>
<div class="scene">
<div class="screen" aria-hidden="true"></div><div class="veil"></div>
<div class="headline"><div class="eyebrow"><span></span></div><div class="chapter-title" role="heading" aria-level="2"></div></div>
<nav class="spheres" aria-label="Chapters">${rail}</nav>
<section class="story" aria-live="polite" aria-atomic="true"><div class="opening"></div><div class="rest"></div><div class="actions"></div></section>
<button type="button" class="motion" aria-label="Play background video">${ico('play')}</button></div>
<dialog class="nav" aria-label="School menu"><div class="sheet"><h2>River Tech</h2><nav>${links+tour}</nav></div><button aria-label="Close" class="close">${ico('close')}</button></dialog>`
const dialog=$('dialog');
const pickHash=()=>subjects.findIndex(x=>'#chapter-'+x[0]===location.hash);
function change(id,long=false,fromUser=false){
 if(fromUser&&blockedPlayback&&!reduced.matches){blockedPlayback=false;halted=false}
 const last=selected;selected=id;
 const [slug,art,topic,title,it,paras,cta,path,film]=id<0?school:subjects[id];
 const key=long&&id===3?'academics-full':slug;
 deck.dataset.topic=slug;
 deck.classList.toggle('home',id<0);
 const words=paras;
 const p=t=>'<p>'+t.replace(/\*([^*]+)\*/g,'<em>$1</em>')+'</p>';
 $('.eyebrow span').textContent=topic;
 $('.chapter-title').innerHTML=title+' <i>'+it+'</i>';
 $('.opening').innerHTML=p(words[0]);$('.rest').innerHTML=words.slice(1).map(p).join('');
 $('.actions').innerHTML=(cta?ext(cta+' '+ico('out'),path):'')+(film?ext((id<0?'Watch the school film':'Watch film')+' '+ico('out'),'https://www.youtube.com/watch?v='+film):'')+(id<0?'':'<button class="reset">Overview</button>');
 if(id>=0)$('.reset').onclick=()=>{change(-1,false,true);$$('.orb')[id].focus({preventScroll:true})};
 $$('.orb').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===id)));
 if(fromUser)try{history.replaceState(history.state,'',location.pathname+location.search+(id<0?'':'#chapter-'+slug))}catch{}
 if(!reel||last!==id)swap(art);
 if(fromUser&&$('.scene').getBoundingClientRect().top< -8) $('.scene').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
function pick(i){change(i===selected?-1:i,false,true)}
$$('.orb').forEach((el,i)=>{el.onclick=()=>pick(i);el.onpointermove=e=>{let b=el.getBoundingClientRect();el.style.setProperty('--light', Math.round(25+24*(e.clientX-b.left)/b.width)+'%')}});
$('.menu').onclick=()=>{dialog.showModal();motion()};
$('.close').onclick=()=>dialog.close();dialog.onclose=motion;dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('.motion').onclick=()=>{
 const play=!advancing||halted, retry=needsReload||Boolean(reel.error);
 needsReload=false;
 blockedPlayback=false;offerPlay=false;halted=!play;
 motion(play && retry);
};
root.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&selected>=0){$('.reset').click();return}
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();const next=e.key==='ArrowRight'?(selected+1)%6:(selected<0?5:(selected+5)%6);
 change(next,false,true);$$('.orb')[next].focus({preventScroll:true})
});
window.addEventListener('hashchange',()=>{if(pickHash()>=0)change(pickHash())});
reduced.addEventListener('change',()=>{blockedPlayback=false;halted=reduced.matches;motion()});
document.addEventListener('visibilitychange',motion);
window.addEventListener('pageshow',motion);
window.addEventListener('focus',()=>{if(reel && !advancing && eligible())motion()});
new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;host.toggleAttribute('data-visible',shown);motion()}).observe($('.screen'));
new MutationObserver(motion).observe(document.querySelector('#search-dialog, #site-search'),{attributes:true,attributeFilter:['open']});
change(pickHash());
// Use the two existing compositions, not a third copy of the chapter content.
(()=>{
  const render=change, scene=$('.scene'), story=$('.story'), headline=$('.headline');
  const screen=$('.screen'), veil=$('.veil'), rail=$('.spheres'), pause=$('.motion');
  const layout=id=>deck.dataset.fit=id<0?'B':'A';
  layout(selected);
  const duration=540, ease='cubic-bezier(.26,.76,.24,1)';
  const running=new Set();
  function animate(node,frames,ms=duration,delay=0){
    const a=node.animate(frames,{duration:ms,delay,easing:ease,fill:'backwards'});
    running.add(a);
    a.oncancel=a.onfinish=()=>running.delete(a);
    return a;
  }
  function clear(){
    for(const a of running)a.cancel();
    running.clear();
    scene.querySelector('.paper-edge')?.remove();
  }
  function reveal(node,delay){
    animate(node,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],320,delay);
  }
  change=function(id,...args){
    if(id===selected)return render(id,...args);
    const fromHome=selected<0, toHome=id<0;
    const before=[screen,veil,rail].map(n=>n.getBoundingClientRect().height);
    clear();
    layout(id);
    render(id,...args);
    if(narrow.matches||reduced.matches||!scene.animate)return;
    const after=[screen,veil,rail].map(n=>n.getBoundingClientRect().height);
    if(fromHome!==toHome || Math.abs(before[0]-after[0])>1){
      // Let the film keep playing as its frame and the six control positions change.
      [screen,veil,rail].forEach((node,i)=>{
        animate(node,[{height:before[i]+'px',position:'absolute',top:'0px'},{height:after[i]+'px',position:'absolute',top:'0px'}]);
      });
      animate(pause,[{opacity:0},{opacity:1}],250,220);
      if(toHome){
        const panel=document.createElement('div');
        panel.className='paper-edge';panel.setAttribute('aria-hidden','true');
        panel.style.height=Math.max(0,after[0]-before[0])+'px';
        scene.append(panel);
        animate(panel,[{bottom:'0px'},{bottom:'-'+panel.style.height}]).finished.then(()=>panel.remove(),()=>panel.remove());
        reveal(story,125);
      }else{
        animate(story,[{top:Math.max(0,before[0]-after[0])+'px'},{top:'0px'}]);
        for(const child of story.children)reveal(child,135);
      }
      reveal(headline,70);
    }else{
      reveal(headline,0);
      for(const child of story.children)reveal(child,30);
    }
  };
  addEventListener('resize',clear);
  reduced.addEventListener('change',clear);
})();

})();
