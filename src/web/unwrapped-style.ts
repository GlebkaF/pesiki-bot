export const yearStyle = `
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 50% 5%,#364bdb,transparent 70%),#101543;color:#171520;font:17px/1.45 'Courier New',monospace;min-height:100vh}
main,nav{width:min(1080px,92vw);margin:auto}
nav,.bar{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
nav{color:white;padding:24px 0 52px;font-size:14px}
a{color:inherit}
main{padding-bottom:80px}
section,article{position:relative;background:#fff6dd;padding:clamp(18px,4vw,52px);box-shadow:0 10px 28px #08081e55;border-radius:5px;margin-bottom:26px}
section:first-child{background:linear-gradient(117deg,#ffe28c,#ffb63c);border-top:3px solid #ffecad;isolation:isolate}
section:first-child:before{content:"ПЁСИКИ  /  UNWRAPPED";position:absolute;top:-35px;left:0;padding:9px 28px;background:#ffe18a;border-radius:10px 20px 0 0;font:bold 14px monospace;letter-spacing:2px}
.cover{display:grid;grid-template-columns:58% 42%;align-items:center}
.photo{background:#fffcf0;padding:12px;transform:rotate(5deg);box-shadow:3px 6px 12px #411f1244;width:91%;justify-self:center;position:relative}
.photo:after{content:'';width:43%;height:34px;background:#e8efc5bb;position:absolute;top:-10px;left:26%;transform:rotate(-11deg)}
canvas{width:100%;display:block;background:repeating-linear-gradient(#78739c 0 2px,#c5c2e2 2px 38px)}
.caption{text-align:center;background:#151423;color:white;padding:9px;letter-spacing:3px;font-size:14px}
h1,h2,.title,p{margin:0}
h1,h2,.title,strong{font-family:Arial,sans-serif;line-height:.96;font-weight:1000;letter-spacing:-.06em}
h1{font-size:clamp(58px,10vw,125px);margin:24px 0;line-height:.85}
h1 span{color:#c6281c;font-size:.84em}
h2{font-size:clamp(34px,5vw,64px);margin:18px 0}
.title{font-size:26px}
p{margin:16px 0}
.tag{font:bold 14px monospace;text-transform:uppercase;letter-spacing:1px}
.red{color:#b32216}
.stats,.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.stats{border-top:2px solid;padding-top:18px;margin-top:36px}
.stats strong{display:block;font-size:clamp(30px,5vw,60px)}
button,select,.cta{border:0;font:bold 16px Arial;cursor:pointer;text-decoration:none;color:inherit;padding:13px 17px;background:#161527;color:white;display:inline-block;border-radius:3px}
button:hover,.cta:hover{background:#4034db}
button:active{scale:.97}
.cta{margin-top:8px}
.grid{margin-top:24px}
.grid button{text-align:left;padding:18px;min-width:0;background:#e5d9b9;color:#171520}
.prize:nth-child(3n+2) button{background:#d6cbff}
.prize:nth-child(3n) button{background:#ceeb98}
.grid button:hover{transform:rotate(-1deg)}
.grid b{display:block;font:15px/1.3 monospace;min-height:42px;margin:12px 0}
.secret{display:block;background:#151423;color:white;text-align:center;padding:10px 3px;font:700 14px monospace;letter-spacing:1px}
.identity{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin:20px 0}
.identity img{filter:grayscale(1);border:5px solid white;transform:rotate(-5deg);box-shadow:2px 4px 9px #33221144}
.identity h2{min-width:0;margin:0}
select{appearance:none;background:#4335de;padding-right:32px}
.picker{position:relative}
.picker:after{content:"⌄";position:absolute;right:10px;top:4px;color:white;pointer-events:none}
article{background:repeating-linear-gradient(transparent 0 29px,#886b4220 29px 30px),#fffaf0;scroll-margin:18px}
article .stats{margin:18px 0}
.ruling{color:#bf251e;border:5px double;display:inline-block;text-transform:uppercase;transform:rotate(-4deg);padding:9px;font:bold 25px Arial;margin:12px 0}
footer{color:white}
#awards{scroll-margin:16px}
button:focus-visible,a:focus-visible{outline:3px solid #007dfa}
@media(max-width:720px){.cover{grid-template-columns:1fr}
.photo{width:70%;margin-top:28px}
.grid{grid-template-columns:1fr}
.grid button b{min-height:0}
.caption{font-size:11px}
.stats{font-size:13px;gap:4px}
h1{font-size:21vw}
.tag{font-size:12px}
nav{font-size:12px}
.bar{gap:8px}
article .bar button{font-size:14px;padding:12px}
body{font-size:16px}}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
/* Bent wire laid over the top edge of the print. */
.photo::before,
.photo::after {
  content: "";
  position: absolute;
  box-sizing: border-box;
  pointer-events: none;
  background: none;
  left: 8%;
  top: -9px;
  width: 24px;
  height: 71px;
  border: 3px solid #89919f;
  border-color: #f6f9ff #79808e #bec7d2 #dae0ed;
  border-radius: 16px;
  box-shadow: 1px 2px 2px #15132980, inset 1px 1px 2px #17162f88;
  transform-origin: 12px 9px;
  transform: rotate(10deg);
}
.photo::after {
  margin: 6px 0 0 6px;
  width: 12px;
  height: 47px;
  border-bottom-color: transparent;
  transform-origin: 6px 3px;
  box-shadow: 1px 0 1px #15132966;
}

/* Three file dividers fit entirely inside the outer page gutter. */
#file::after {
  content: "";
  position: absolute;
  pointer-events: none;
  top: 32px;
  left: 100%;
  width: min(2.6vw, 22px);
  height: 52px;
  border-radius: 0 6px 6px 0;
  background: linear-gradient(90deg,#ae2a24,#fc563b 34%);
  box-shadow: 0 58px #ffbd36, 0 116px #c9f866;
}
#awards, #file {
  box-shadow: 0 4px #e4d4b0, 0 6px #ad9c85, 0 9px #f9eac6, 0 16px 28px #08081e55;
}
@media (max-width: 720px) {
  .photo::before, .photo::after { transform: rotate(10deg) scale(.72) }
  .caption { letter-spacing: 1px }
}

[hidden]{display:none!important}
.grid button{display:flex;flex:1;width:100%;flex-direction:column;align-items:stretch}
.grid button small{font:14px/1.35 monospace;margin:0 0 16px}
.secret{margin-top:auto;width:100%}
.prize{display:flex;flex-direction:column;min-width:0;overflow-wrap:anywhere}
summary{margin-top:22px;cursor:pointer}
.stats{margin-bottom:14px}


@media(max-width:370px){.stats{font-size:12px}
.stats strong{font-size:25px}}

.grid .winner{background:#b41f18;color:white;text-align:center;min-height:44px;padding:12px;border-radius:3px;font:bold 16px Arial}
.winner:hover{background:#4034db}
.winners{display:grid;gap:6px;margin-top:6px}
.months{display:flex;gap:6px;align-items:end;margin:22px 0;font:bold 14px monospace}
.months div{flex:1;text-align:center}
.months i{display:block;background:#4936d6;margin:6px 0}
.months .peak i{background:#c62918}
.sheet{overflow-wrap:anywhere}
.sheet a{display:inline-block;padding:8px 0}
select{max-width:100%}
.picker{max-width:100%}
@media(max-width:640px){.months{display:grid;grid-template-columns:repeat(6,1fr);row-gap:14px}}
`;
