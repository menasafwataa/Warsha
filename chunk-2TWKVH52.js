import{Ha as Ml,Ia as Sl,Jb as bl,a as _a,b as Ii,c as wn,d as pr,e as vl,ec as wl,ia as _l,ja as yl,oa as xl,pb as ya,tc as Gh,uc as Vh,vc as El,wc as Tl,xc as Al,yc as Cl}from"./chunk-VTOYSJ4N.js";import"./chunk-WOT6VMZA.js";var xa=r=>{let e=r.reduce((i,s)=>i+s.length,0),t=new Uint8Array(e),n=0;for(let i of r)t.set(i,n),n+=i.length;return t},Rl=r=>{let e=[];do e.unshift(r%256),r=Math.floor(r/256);while(r>0);return Uint8Array.from(e)},$r=r=>new TextEncoder().encode(r),Wh=r=>{let e=new Uint8Array(8);return new DataView(e.buffer).setFloat64(0,r),e},Xh=r=>{let e=1;for(;r>=2**(7*e)-1;)e++;let t=new Uint8Array(e);for(let n=e-1;n>=0;n--)t[n]=r%256,r=Math.floor(r/256);return t[0]|=1<<8-e,t},Xn=(r,e)=>xa([Rl(r),Xh(e.length),e]),Zt=(r,e)=>Xn(r,Rl(e)),Wn=(r,...e)=>Xn(r,xa(e));function jh(r,{width:e,height:t,fps:n,duration:i}){let s=Wn(440786851,Zt(17030,1),Zt(17143,1),Zt(17138,4),Zt(17139,8),Xn(17026,$r("webm")),Zt(17031,4),Zt(17029,2)),a=Wn(357149030,Zt(2807729,1e6),Xn(17545,Wh(i*1e3)),Xn(19840,$r("Warsha")),Xn(22337,$r("Warsha"))),o=Wn(374648427,Wn(174,Zt(215,1),Zt(29637,1),Zt(131,1),Xn(134,$r("V_VP8")),Zt(2352003,Math.round(1e9/n)),Wn(224,Zt(176,e),Zt(186,t)))),c=[],l=0,h=[];for(let d of r){let u=Math.round(d.timestamp/1e3);d.key&&h.length&&(c.push(Wn(524531317,Zt(231,l),...h)),h=[],l=u);let p=u-l;if(p<0||p>32767)throw new Error("video-timestamp");h.push(Xn(163,xa([Uint8Array.of(129,p>>8,p&255,d.key?128:0),d.data])))}return h.length&&c.push(Wn(524531317,Zt(231,l),...h)),new Blob([s,Wn(408125543,a,o,...c)],{type:"video/webm"})}async function Ll(r,{width:e,height:t,fps:n,seconds:i,draw:s,active:a}){if(!globalThis.VideoEncoder||!globalThis.VideoFrame)return null;let o={codec:"vp8",width:e,height:t,bitrate:28e5,framerate:n,latencyMode:"realtime"};try{if(!(await VideoEncoder.isConfigSupported(o)).supported)return null}catch{return null}let c=[],l,h=new VideoEncoder({output(u){let p=new Uint8Array(u.byteLength);u.copyTo(p),c.push({timestamp:u.timestamp,key:u.type==="key",data:p})},error(u){l=u}}),d=1e6/n;try{h.configure(o);for(let u=0;u<Math.round(i*n);u++){if(!a())throw new Error("video-screen-left");if(l)throw l;s(u/n);let p=new VideoFrame(r,{timestamp:Math.round(u*d),duration:Math.round(d)});try{h.encode(p,{keyFrame:u%(n*2)===0})}finally{p.close()}h.encodeQueueSize>3&&await h.flush(),u%2===0&&await new Promise(f=>setTimeout(f,0))}if(await h.flush(),l)throw l;if(c.sort((u,p)=>u.timestamp-p.timestamp),c.length!==Math.round(i*n)||!c[0]?.key)throw new Error("video-frames");return jh(c,{width:e,height:t,fps:n,duration:i})}finally{h.state!=="closed"&&h.close()}}var oh=1,al=2,On=3,ti=0,jt=1,Vr=2;var mi=100;var so=204,ao=205;var lh=0,qh=1,Yh=2,Qn=0,Zh=1,Jh=2,$h=3,ol=4,Kh=5,Qh=6;var ch=300,Ki=301,Qi=302,oo=303,lo=304,sa=306,er=1e3,Bn=1001,co=1002,$t=1003,Pl=1004;var Ma=1005;var yn=1006,eu=1007;var Rs=1008;var _i=1009;var ll=1012,hh=1013,$n=1014,Kn=1015,Tr=1016,uh=1017,dh=1018,yi=1020;var Tn=1023;var xi=1026,tr=1027;var ph=1029;var mh=1031,fh=1033,Sa=33776,ba=33777,wa=33778,Ea=33779,Il=35840,Ul=35841,Dl=35842,Nl=35843,gh=36196,Ol=37492,Fl=37496,Bl=37808,zl=37809,kl=37810,Hl=37811,Gl=37812,Vl=37813,Wl=37814,Xl=37815,jl=37816,ql=37817,Yl=37818,Zl=37819,Jl=37820,$l=37821,Ta=36492,Kl=36494,Ql=36495;var ec=36284,tc=36285,nc=36286;var Ls=2300,Ps=2301,Aa=2302,ic=2400,rc=2401,sc=2402;var vh=3e3,Mi=3001;var An="",Rt="srgb",kn="srgb-linear",cl="display-p3",aa="display-p3-linear",Is="linear",bt="srgb",Us="rec709",Ds="p3";var Ui=7680;var ac=35044;var oc="300 es",ho=1035,nr=2e3,Ns=2001,ni=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let i=n.indexOf(t);i!==-1&&n.splice(i,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let i=0,s=n.length;i<s;i++)n[i].call(this,e);e.target=null}}},Vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Cs=Math.PI/180,uo=180/Math.PI;function cr(){let r=4294967295*Math.random()|0,e=4294967295*Math.random()|0,t=4294967295*Math.random()|0,n=4294967295*Math.random()|0;return(Vt[255&r]+Vt[r>>8&255]+Vt[r>>16&255]+Vt[r>>24&255]+"-"+Vt[255&e]+Vt[e>>8&255]+"-"+Vt[e>>16&15|64]+Vt[e>>24&255]+"-"+Vt[63&t|128]+Vt[t>>8&255]+"-"+Vt[t>>16&255]+Vt[t>>24&255]+Vt[255&n]+Vt[n>>8&255]+Vt[n>>16&255]+Vt[n>>24&255]).toLowerCase()}function kt(r,e,t){return Math.max(e,Math.min(t,r))}function tu(r,e){return(r%e+e)%e}function Ca(r,e,t){return(1-t)*r+t*e}function lc(r){return(r&r-1)==0&&r!==0}function po(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function mr(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function en(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(4294967295*r);case Uint16Array:return Math.round(65535*r);case Uint8Array:return Math.round(255*r);case Int32Array:return Math.round(2147483647*r);case Int16Array:return Math.round(32767*r);case Int8Array:return Math.round(127*r);default:throw new Error("Invalid component type.")}}var ve=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(kt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},mt=class r{constructor(e,t,n,i,s,a,o,c,l){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l)}set(e,t,n,i,s,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],p=n[5],f=n[8],_=i[0],m=i[3],y=i[6],g=i[1],v=i[4],M=i[7],R=i[2],b=i[5],A=i[8];return s[0]=a*_+o*g+c*R,s[3]=a*m+o*v+c*b,s[6]=a*y+o*M+c*A,s[1]=l*_+h*g+d*R,s[4]=l*m+h*v+d*b,s[7]=l*y+h*M+d*A,s[2]=u*_+p*g+f*R,s[5]=u*m+p*v+f*b,s[8]=u*y+p*M+f*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*s*h+n*o*c+i*s*l-i*a*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=h*a-o*l,u=o*c-h*s,p=l*s-a*c,f=t*d+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/f;return e[0]=d*_,e[1]=(i*l-h*n)*_,e[2]=(o*n-i*a)*_,e[3]=u*_,e[4]=(h*t-i*c)*_,e[5]=(i*s-o*t)*_,e[6]=p*_,e[7]=(n*c-l*t)*_,e[8]=(a*t-n*s)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Ra.makeScale(e,t)),this}rotate(e){return this.premultiply(Ra.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ra.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ra=new mt;function _h(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function Os(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function nu(){let r=Os("canvas");return r.style.display="block",r}var cc={};function Mr(r){r in cc||(cc[r]=!0,console.warn(r))}var hc=new mt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),uc=new mt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Kr={[kn]:{transfer:Is,primaries:Us,toReference:r=>r,fromReference:r=>r},[Rt]:{transfer:bt,primaries:Us,toReference:r=>r.convertSRGBToLinear(),fromReference:r=>r.convertLinearToSRGB()},[aa]:{transfer:Is,primaries:Ds,toReference:r=>r.applyMatrix3(uc),fromReference:r=>r.applyMatrix3(hc)},[cl]:{transfer:bt,primaries:Ds,toReference:r=>r.convertSRGBToLinear().applyMatrix3(uc),fromReference:r=>r.applyMatrix3(hc).convertLinearToSRGB()}},iu=new Set([kn,aa]),vt={enabled:!0,_workingColorSpace:kn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(r){if(!iu.has(r))throw new Error(`Unsupported working color space, "${r}".`);this._workingColorSpace=r},convert:function(r,e,t){if(this.enabled===!1||e===t||!e||!t)return r;let n=Kr[e].toReference;return(0,Kr[t].fromReference)(n(r))},fromWorkingColorSpace:function(r,e){return this.convert(r,this._workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this._workingColorSpace)},getPrimaries:function(r){return Kr[r].primaries},getTransfer:function(r){return r===An?Is:Kr[r].transfer}};function Ji(r){return r<.04045?.0773993808*r:Math.pow(.9478672986*r+.0521327014,2.4)}function La(r){return r<.0031308?12.92*r:1.055*Math.pow(r,.41666)-.055}var Di,Fs=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Di===void 0&&(Di=Os("canvas")),Di.width=e.width,Di.height=e.height;let n=Di.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Di}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Os("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=255*Ji(s[a]/255);return n.putImageData(i,0,0),t}if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(255*Ji(t[n]/255)):t[n]=Ji(t[n]);return{data:t,width:e.width,height:e.height}}return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ru=0,Bs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=cr(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(Pa(i[a].image)):s.push(Pa(i[a]))}else s=Pa(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function Pa(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Fs.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var su=0,tn=class r extends ni{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=1001,i=1001,s=1006,a=1008,o=1023,c=1009,l=r.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:su++}),this.uuid=cr(),this.name="",this.source=new Bs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ve(0,0),this.repeat=new ve(1,1),this.center=new ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new mt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Mr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===Mi?Rt:An),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ch)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case er:e.x=e.x-Math.floor(e.x);break;case Bn:e.x=e.x<0?0:1;break;case co:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case er:e.y=e.y-Math.floor(e.y);break;case Bn:e.y=e.y<0?0:1;break;case co:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Mr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Rt?Mi:vh}set encoding(e){Mr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===Mi?Rt:An}};tn.DEFAULT_IMAGE=null,tn.DEFAULT_MAPPING=ch,tn.DEFAULT_ANISOTROPY=1;var xt=class r{constructor(e=0,t=0,n=0,i=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],p=c[5],f=c[9],_=c[2],m=c[6],y=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(f-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(f+m)<.1&&Math.abs(l+p+y-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,M=(p+1)/2,R=(y+1)/2,b=(h+u)/4,A=(d+_)/4,B=(f+m)/4;return v>M&&v>R?v<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(v),i=b/n,s=A/n):M>R?M<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(M),n=b/i,s=B/i):R<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(R),n=A/s,i=B/s),this.set(n,i,s,t),this}let g=Math.sqrt((m-f)*(m-f)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(g)<.001&&(g=1),this.x=(m-f)/g,this.y=(d-_)/g,this.z=(u-h)/g,this.w=Math.acos((l+p+y-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},mo=class extends ni{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new xt(0,0,e,t),this.scissorTest=!1,this.viewport=new xt(0,0,e,t);let i={width:e,height:t,depth:1};n.encoding!==void 0&&(Mr("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===Mi?Rt:An),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:yn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new tn(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){this.width===e&&this.height===t&&this.depth===n||(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Bs(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hn=class extends mo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},zs=class extends tn{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=$t,this.minFilter=$t,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var fo=class extends tn{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=$t,this.minFilter=$t,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Cn=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=s[a+0],p=s[a+1],f=s[a+2],_=s[a+3];if(o===0)return e[t+0]=c,e[t+1]=l,e[t+2]=h,void(e[t+3]=d);if(o===1)return e[t+0]=u,e[t+1]=p,e[t+2]=f,void(e[t+3]=_);if(d!==_||c!==u||l!==p||h!==f){let m=1-o,y=c*u+l*p+h*f+d*_,g=y>=0?1:-1,v=1-y*y;if(v>Number.EPSILON){let R=Math.sqrt(v),b=Math.atan2(R,y*g);m=Math.sin(m*b)/R,o=Math.sin(o*b)/R}let M=o*g;if(c=c*m+u*M,l=l*m+p*M,h=h*m+f*M,d=d*m+_*M,m===1-o){let R=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=R,l*=R,h*=R,d*=R}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,s,a){let o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=s[a],u=s[a+1],p=s[a+2],f=s[a+3];return e[t]=o*f+h*d+c*p-l*u,e[t+1]=c*f+h*u+l*d-o*p,e[t+2]=l*f+h*p+o*u-c*d,e[t+3]=h*f-o*d-c*u-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(s/2),u=c(n/2),p=c(i/2),f=c(s/2);switch(a){case"XYZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"YXZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"ZXY":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"ZYX":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"YZX":this._x=u*h*d+l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d-u*p*f;break;case"XZY":this._x=u*h*d-l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(s-l)*p,this._z=(a-i)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-c)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(s+l)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(s-l)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(a-i)/p,this._x=(s+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(kt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+i*l-s*c,this._y=i*h+a*c+s*o-n*l,this._z=s*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),d=Math.sin((1-t)*h)/l,u=Math.sin(t*h)/l;return this._w=a*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),i=2*Math.PI*Math.random(),s=2*Math.PI*Math.random();return this.set(t*Math.cos(i),n*Math.sin(s),n*Math.cos(s),t*Math.sin(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),h=2*(o*t-s*i),d=2*(s*n-a*t);return this.x=t+c*l+a*d-o*h,this.y=n+c*h+o*l-s*d,this.z=i+c*d+s*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-s*o,this.y=s*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ia.copy(this).projectOnVector(e),this.sub(Ia)}reflect(e){return this.sub(Ia.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(kt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,4*t)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,3*t)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=2*(Math.random()-.5),t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ia=new C,dc=new Cn,nn=class{constructor(e=new C(1/0,1/0,1/0),t=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,gn):gn.fromBufferAttribute(s,a),gn.applyMatrix4(e.matrixWorld),this.expandByPoint(gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Qr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qr.copy(n.boundingBox)),Qr.applyMatrix4(e.matrixWorld),this.union(Qr)}let i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,gn),gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fr),es.subVectors(this.max,fr),Ni.subVectors(e.a,fr),Oi.subVectors(e.b,fr),Fi.subVectors(e.c,fr),jn.subVectors(Oi,Ni),qn.subVectors(Fi,Oi),ci.subVectors(Ni,Fi);let t=[0,-jn.z,jn.y,0,-qn.z,qn.y,0,-ci.z,ci.y,jn.z,0,-jn.x,qn.z,0,-qn.x,ci.z,0,-ci.x,-jn.y,jn.x,0,-qn.y,qn.x,0,-ci.y,ci.x,0];return!!Ua(t,Ni,Oi,Fi,es)&&(t=[1,0,0,0,1,0,0,0,1],!!Ua(t,Ni,Oi,Fi,es)&&(ts.crossVectors(jn,qn),t=[ts.x,ts.y,ts.z],Ua(t,Ni,Oi,Fi,es)))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=.5*this.getSize(gn).length()),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Pn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Pn=[new C,new C,new C,new C,new C,new C,new C,new C],gn=new C,Qr=new nn,Ni=new C,Oi=new C,Fi=new C,jn=new C,qn=new C,ci=new C,fr=new C,es=new C,ts=new C,hi=new C;function Ua(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){hi.fromArray(r,s);let o=i.x*Math.abs(hi.x)+i.y*Math.abs(hi.y)+i.z*Math.abs(hi.z),c=e.dot(hi),l=t.dot(hi),h=n.dot(hi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var au=new nn,gr=new C,Da=new C,Rn=class{constructor(e=new C,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):au.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gr.subVectors(e,this.center);let t=gr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=.5*(n-this.radius);this.center.addScaledVector(gr,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Da.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gr.copy(e.center).add(Da)),this.expandByPoint(gr.copy(e.center).sub(Da))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},In=new C,Na=new C,ns=new C,Yn=new C,Oa=new C,is=new C,Fa=new C,Si=class{constructor(e=new C,t=new C(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,In)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=In.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(In.copy(this.origin).addScaledVector(this.direction,t),In.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Na.copy(e).add(t).multiplyScalar(.5),ns.copy(t).sub(e).normalize(),Yn.copy(this.origin).sub(Na);let s=.5*e.distanceTo(t),a=-this.direction.dot(ns),o=Yn.dot(this.direction),c=-Yn.dot(ns),l=Yn.lengthSq(),h=Math.abs(1-a*a),d,u,p,f;if(h>0)if(d=a*c-o,u=a*o-c,f=s*h,d>=0)if(u>=-f)if(u<=f){let _=1/h;d*=_,u*=_,p=d*(d+a*u+2*o)+u*(a*d+u+2*c)+l}else u=s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;else u=-s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;else u<=-f?(d=Math.max(0,-(-a*s+o)),u=d>0?-s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l):u<=f?(d=0,u=Math.min(Math.max(-s,-c),s),p=u*(u+2*c)+l):(d=Math.max(0,-(a*s+o)),u=d>0?s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l);else u=a>0?-s:s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(Na).addScaledVector(ns,u),p}intersectSphere(e,t){In.subVectors(e.center,this.origin);let n=In.dot(this.direction),i=In.dot(In)-n*n,s=e.radius*e.radius;if(i>s)return null;let a=Math.sqrt(s-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0?!0:e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(s=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||s>i?null:((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),d>=0?(o=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||o>i?null:((o>n||n!=n)&&(n=o),(c<i||i!=i)&&(i=c),i<0?null:this.at(n>=0?n:i,t)))}intersectsBox(e){return this.intersectBox(e,In)!==null}intersectTriangle(e,t,n,i,s){Oa.subVectors(t,e),is.subVectors(n,e),Fa.crossVectors(Oa,is);let a,o=this.direction.dot(Fa);if(o>0){if(i)return null;a=1}else{if(!(o<0))return null;a=-1,o=-o}Yn.subVectors(this.origin,e);let c=a*this.direction.dot(is.crossVectors(Yn,is));if(c<0)return null;let l=a*this.direction.dot(Oa.cross(Yn));if(l<0||c+l>o)return null;let h=-a*Yn.dot(Fa);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},dt=class r{constructor(e,t,n,i,s,a,o,c,l,h,d,u,p,f,_,m){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l,h,d,u,p,f,_,m)}set(e,t,n,i,s,a,o,c,l,h,d,u,p,f,_,m){let y=this.elements;return y[0]=e,y[4]=t,y[8]=n,y[12]=i,y[1]=s,y[5]=a,y[9]=o,y[13]=c,y[2]=l,y[6]=h,y[10]=d,y[14]=u,y[3]=p,y[7]=f,y[11]=_,y[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/Bi.setFromMatrixColumn(e,0).length(),s=1/Bi.setFromMatrixColumn(e,1).length(),a=1/Bi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let u=a*h,p=a*d,f=o*h,_=o*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=p+f*l,t[5]=u-_*l,t[9]=-o*c,t[2]=_-u*l,t[6]=f+p*l,t[10]=a*c}else if(e.order==="YXZ"){let u=c*h,p=c*d,f=l*h,_=l*d;t[0]=u+_*o,t[4]=f*o-p,t[8]=a*l,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=p*o-f,t[6]=_+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*h,p=c*d,f=l*h,_=l*d;t[0]=u-_*o,t[4]=-a*d,t[8]=f+p*o,t[1]=p+f*o,t[5]=a*h,t[9]=_-u*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*h,p=a*d,f=o*h,_=o*d;t[0]=c*h,t[4]=f*l-p,t[8]=u*l+_,t[1]=c*d,t[5]=_*l+u,t[9]=p*l-f,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,p=a*l,f=o*c,_=o*l;t[0]=c*h,t[4]=_-u*d,t[8]=f*d+p,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=p*d+f,t[10]=u-_*d}else if(e.order==="XZY"){let u=a*c,p=a*l,f=o*c,_=o*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+_,t[5]=a*h,t[9]=p*d-f,t[2]=f*d-p,t[6]=o*h,t[10]=_*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ou,e,lu)}lookAt(e,t,n){let i=this.elements;return on.subVectors(e,t),on.lengthSq()===0&&(on.z=1),on.normalize(),Zn.crossVectors(n,on),Zn.lengthSq()===0&&(Math.abs(n.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),Zn.crossVectors(n,on)),Zn.normalize(),rs.crossVectors(on,Zn),i[0]=Zn.x,i[4]=rs.x,i[8]=on.x,i[1]=Zn.y,i[5]=rs.y,i[9]=on.y,i[2]=Zn.z,i[6]=rs.z,i[10]=on.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],p=n[13],f=n[2],_=n[6],m=n[10],y=n[14],g=n[3],v=n[7],M=n[11],R=n[15],b=i[0],A=i[4],B=i[8],O=i[12],H=i[1],ne=i[5],I=i[9],J=i[13],Q=i[2],me=i[6],Te=i[10],ce=i[14],ie=i[3],ae=i[7],Y=i[11],oe=i[15];return s[0]=a*b+o*H+c*Q+l*ie,s[4]=a*A+o*ne+c*me+l*ae,s[8]=a*B+o*I+c*Te+l*Y,s[12]=a*O+o*J+c*ce+l*oe,s[1]=h*b+d*H+u*Q+p*ie,s[5]=h*A+d*ne+u*me+p*ae,s[9]=h*B+d*I+u*Te+p*Y,s[13]=h*O+d*J+u*ce+p*oe,s[2]=f*b+_*H+m*Q+y*ie,s[6]=f*A+_*ne+m*me+y*ae,s[10]=f*B+_*I+m*Te+y*Y,s[14]=f*O+_*J+m*ce+y*oe,s[3]=g*b+v*H+M*Q+R*ie,s[7]=g*A+v*ne+M*me+R*ae,s[11]=g*B+v*I+M*Te+R*Y,s[15]=g*O+v*J+M*ce+R*oe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],p=e[14];return e[3]*(+s*c*d-i*l*d-s*o*u+n*l*u+i*o*p-n*c*p)+e[7]*(+t*c*p-t*l*u+s*a*u-i*a*p+i*l*h-s*c*h)+e[11]*(+t*l*d-t*o*p-s*a*d+n*a*p+s*o*h-n*l*h)+e[15]*(-i*o*h-t*c*d+t*o*u+i*a*d-n*a*u+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],p=e[11],f=e[12],_=e[13],m=e[14],y=e[15],g=d*m*l-_*u*l+_*c*p-o*m*p-d*c*y+o*u*y,v=f*u*l-h*m*l-f*c*p+a*m*p+h*c*y-a*u*y,M=h*_*l-f*d*l+f*o*p-a*_*p-h*o*y+a*d*y,R=f*d*c-h*_*c-f*o*u+a*_*u+h*o*m-a*d*m,b=t*g+n*v+i*M+s*R;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/b;return e[0]=g*A,e[1]=(_*u*s-d*m*s-_*i*p+n*m*p+d*i*y-n*u*y)*A,e[2]=(o*m*s-_*c*s+_*i*l-n*m*l-o*i*y+n*c*y)*A,e[3]=(d*c*s-o*u*s-d*i*l+n*u*l+o*i*p-n*c*p)*A,e[4]=v*A,e[5]=(h*m*s-f*u*s+f*i*p-t*m*p-h*i*y+t*u*y)*A,e[6]=(f*c*s-a*m*s-f*i*l+t*m*l+a*i*y-t*c*y)*A,e[7]=(a*u*s-h*c*s+h*i*l-t*u*l-a*i*p+t*c*p)*A,e[8]=M*A,e[9]=(f*d*s-h*_*s-f*n*p+t*_*p+h*n*y-t*d*y)*A,e[10]=(a*_*s-f*o*s+f*n*l-t*_*l-a*n*y+t*o*y)*A,e[11]=(h*o*s-a*d*s-h*n*l+t*d*l+a*n*p-t*o*p)*A,e[12]=R*A,e[13]=(h*_*i-f*d*i+f*n*u-t*_*u-h*n*m+t*d*m)*A,e[14]=(f*o*i-a*_*i-f*n*c+t*_*c+a*n*m-t*o*m)*A,e[15]=(a*d*i-h*o*i+h*n*c-t*d*c-a*n*u+t*o*u)*A,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,c=e.z,l=s*a,h=s*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,a=t._y,o=t._z,c=t._w,l=s+s,h=a+a,d=o+o,u=s*l,p=s*h,f=s*d,_=a*h,m=a*d,y=o*d,g=c*l,v=c*h,M=c*d,R=n.x,b=n.y,A=n.z;return i[0]=(1-(_+y))*R,i[1]=(p+M)*R,i[2]=(f-v)*R,i[3]=0,i[4]=(p-M)*b,i[5]=(1-(u+y))*b,i[6]=(m+g)*b,i[7]=0,i[8]=(f+v)*A,i[9]=(m-g)*A,i[10]=(1-(u+_))*A,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=Bi.set(i[0],i[1],i[2]).length(),a=Bi.set(i[4],i[5],i[6]).length(),o=Bi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],vn.copy(this);let c=1/s,l=1/a,h=1/o;return vn.elements[0]*=c,vn.elements[1]*=c,vn.elements[2]*=c,vn.elements[4]*=l,vn.elements[5]*=l,vn.elements[6]*=l,vn.elements[8]*=h,vn.elements[9]*=h,vn.elements[10]*=h,t.setFromRotationMatrix(vn),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=2e3){let c=this.elements,l=2*s/(t-e),h=2*s/(n-i),d=(t+e)/(t-e),u=(n+i)/(n-i),p,f;if(o===nr)p=-(a+s)/(a-s),f=-2*a*s/(a-s);else{if(o!==Ns)throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);p=-a/(a-s),f=-a*s/(a-s)}return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=f,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=2e3){let c=this.elements,l=1/(t-e),h=1/(n-i),d=1/(a-s),u=(t+e)*l,p=(n+i)*h,f,_;if(o===nr)f=(a+s)*d,_=-2*d;else{if(o!==Ns)throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);f=s*d,_=-1*d}return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-f,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Bi=new C,vn=new dt,ou=new C(0,0,0),lu=new C(1,1,1),Zn=new C,rs=new C,on=new C,pc=new dt,mc=new Cn,ks=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(kt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-kt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(kt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-kt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(kt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-kt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return pc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(pc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return mc.setFromEuler(this),this.setFromQuaternion(mc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ks.DEFAULT_ORDER="XYZ";var Ar=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!=0}isEnabled(e){return(this.mask&(1<<e|0))!=0}},cu=0,fc=new C,zi=new Cn,Un=new dt,ss=new C,vr=new C,hu=new C,uu=new Cn,gc=new C(1,0,0),vc=new C(0,1,0),_c=new C(0,0,1),du={type:"added"},pu={type:"removed"},qt=class r extends ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=cr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new C,t=new ks,n=new Cn,i=new C(1,1,1);t._onChange((function(){n.setFromEuler(t,!1)})),n._onChange((function(){t.setFromQuaternion(n,void 0,!1)})),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new dt},normalMatrix:{value:new mt}}),this.matrix=new dt,this.matrixWorld=new dt,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return zi.setFromAxisAngle(e,t),this.quaternion.multiply(zi),this}rotateOnWorldAxis(e,t){return zi.setFromAxisAngle(e,t),this.quaternion.premultiply(zi),this}rotateX(e){return this.rotateOnAxis(gc,e)}rotateY(e){return this.rotateOnAxis(vc,e)}rotateZ(e){return this.rotateOnAxis(_c,e)}translateOnAxis(e,t){return fc.copy(e).applyQuaternion(this.quaternion),this.position.add(fc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(gc,e)}translateY(e){return this.translateOnAxis(vc,e)}translateZ(e){return this.translateOnAxis(_c,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ss.copy(e):ss.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),vr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(vr,ss,this.up):Un.lookAt(ss,vr,this.up),this.quaternion.setFromRotationMatrix(Un),i&&(Un.extractRotation(i.matrixWorld),zi.setFromRotationMatrix(Un),this.quaternion.premultiply(zi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(du)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(pu)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Un.multiply(e.parent.matrixWorld)),e.applyMatrix4(Un),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let s=this.children[n].getObjectByProperty(e,t);if(s!==void 0)return s}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vr,e,hu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vr,uu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++){let s=t[n];s.matrixWorldAutoUpdate!==!0&&e!==!0||s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let i=this.children;for(let s=0,a=i.length;s<a;s++){let o=i[s];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map((o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()}))),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()})),this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];s(e.shapes,d)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(s(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),p=a(e.animations),f=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};qt.DEFAULT_UP=new C(0,1,0),qt.DEFAULT_MATRIX_AUTO_UPDATE=!0,qt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _n=new C,Dn=new C,Ba=new C,Nn=new C,ki=new C,Hi=new C,yc=new C,za=new C,ka=new C,Ha=new C,as=!1,vi=class r{constructor(e=new C,t=new C,n=new C){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),_n.subVectors(e,t),i.cross(_n);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){_n.subVectors(i,t),Dn.subVectors(n,t),Ba.subVectors(e,t);let a=_n.dot(_n),o=_n.dot(Dn),c=_n.dot(Ba),l=Dn.dot(Dn),h=Dn.dot(Ba),d=a*l-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,p=(l*c-o*h)*u,f=(a*h-o*c)*u;return s.set(1-p-f,f,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Nn)!==null&&Nn.x>=0&&Nn.y>=0&&Nn.x+Nn.y<=1}static getUV(e,t,n,i,s,a,o,c){return as===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),as=!0),this.getInterpolation(e,t,n,i,s,a,o,c)}static getInterpolation(e,t,n,i,s,a,o,c){return this.getBarycoord(e,t,n,i,Nn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Nn.x),c.addScaledVector(a,Nn.y),c.addScaledVector(o,Nn.z),c)}static isFrontFacing(e,t,n,i){return _n.subVectors(n,t),Dn.subVectors(e,t),_n.cross(Dn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _n.subVectors(this.c,this.b),Dn.subVectors(this.a,this.b),.5*_n.cross(Dn).length()}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,i,s){return as===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),as=!0),r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}getInterpolation(e,t,n,i,s){return r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,a,o;ki.subVectors(i,n),Hi.subVectors(s,n),za.subVectors(e,n);let c=ki.dot(za),l=Hi.dot(za);if(c<=0&&l<=0)return t.copy(n);ka.subVectors(e,i);let h=ki.dot(ka),d=Hi.dot(ka);if(h>=0&&d<=h)return t.copy(i);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(ki,a);Ha.subVectors(e,s);let p=ki.dot(Ha),f=Hi.dot(Ha);if(f>=0&&p<=f)return t.copy(s);let _=p*l-c*f;if(_<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(Hi,o);let m=h*f-p*d;if(m<=0&&d-h>=0&&p-f>=0)return yc.subVectors(s,i),o=(d-h)/(d-h+(p-f)),t.copy(i).addScaledVector(yc,o);let y=1/(m+_+u);return a=_*y,o=u*y,t.copy(n).addScaledVector(ki,a).addScaledVector(Hi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},yh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Jn={h:0,s:0,l:0},os={h:0,s:0,l:0};function Ga(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+6*(e-r)*t:t<.5?e:t<2/3?r+6*(e-r)*(2/3-t):r}var qe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Rt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(255&e)/255,vt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=vt.workingColorSpace){return this.r=e,this.g=t,this.b=n,vt.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=vt.workingColorSpace){if(e=tu(e,1),t=kt(t,0,1),n=kt(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=Ga(a,s,e+1/3),this.g=Ga(a,s,e),this.b=Ga(a,s,e-1/3)}return vt.toWorkingColorSpace(this,i),this}setStyle(e,t=Rt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Rt){let n=yh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ji(e.r),this.g=Ji(e.g),this.b=Ji(e.b),this}copyLinearToSRGB(e){return this.r=La(e.r),this.g=La(e.g),this.b=La(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Rt){return vt.fromWorkingColorSpace(Wt.copy(this),e),65536*Math.round(kt(255*Wt.r,0,255))+256*Math.round(kt(255*Wt.g,0,255))+Math.round(kt(255*Wt.b,0,255))}getHexString(e=Rt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=vt.workingColorSpace){vt.fromWorkingColorSpace(Wt.copy(this),t);let n=Wt.r,i=Wt.g,s=Wt.b,a=Math.max(n,i,s),o=Math.min(n,i,s),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let d=a-o;switch(l=h<=.5?d/(a+o):d/(2-a-o),a){case n:c=(i-s)/d+(i<s?6:0);break;case i:c=(s-n)/d+2;break;case s:c=(n-i)/d+4}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=vt.workingColorSpace){return vt.fromWorkingColorSpace(Wt.copy(this),t),e.r=Wt.r,e.g=Wt.g,e.b=Wt.b,e}getStyle(e=Rt){vt.fromWorkingColorSpace(Wt.copy(this),e);let t=Wt.r,n=Wt.g,i=Wt.b;return e!==Rt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(255*t)},${Math.round(255*n)},${Math.round(255*i)})`}offsetHSL(e,t,n){return this.getHSL(Jn),this.setHSL(Jn.h+e,Jn.s+t,Jn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Jn),e.getHSL(os);let n=Ca(Jn.h,os.h,t),i=Ca(Jn.s,os.s,t),s=Ca(Jn.l,os.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Wt=new qe;qe.NAMES=yh;var mu=0,ii=class extends ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=cr(),this.name="",this.type="Material",this.blending=1,this.side=ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=so,this.blendDst=ao,this.blendEquation=mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ui,this.stencilZFail=Ui,this.stencilZPass=Ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];i!==void 0?i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n:console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`)}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};function i(s){let a=[];for(let o in s){let c=s[o];delete c.metadata,a.push(c)}return a}if(n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==ti&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==so&&(n.blendSrc=this.blendSrc),this.blendDst!==ao&&(n.blendDst=this.blendDst),this.blendEquation!==mi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData),t){let s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Gn=class extends ii{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=lh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Lp=fu();function fu(){let r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[256|c]=32768,i[c]=24,i[256|c]=24):l<-14?(n[c]=1024>>-l-14,n[256|c]=1024>>-l-14|32768,i[c]=-l-1,i[256|c]=-l-1):l<=15?(n[c]=l+15<<10,n[256|c]=l+15<<10|32768,i[c]=13,i[256|c]=13):l<128?(n[c]=31744,n[256|c]=64512,i[c]=24,i[256|c]=24):(n[c]=31744,n[256|c]=64512,i[c]=13,i[256|c]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,h=0;for(;(8388608&l)==0;)l<<=1,h-=8388608;l&=-8388609,h+=947912704,s[c]=l|h}for(let c=1024;c<2048;++c)s[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)a[c]=c<<23;a[31]=1199570944,a[32]=2147483648;for(let c=33;c<63;++c)a[c]=2147483648+(c-32<<23);a[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(o[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:a,offsetTable:o}}var Pt=new C,ls=new ve,cn=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ac,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Kn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ls.fromBufferAttribute(this,t),ls.applyMatrix3(e),this.setXY(t,ls.x,ls.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyMatrix3(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyMatrix4(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyNormalMatrix(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.transformDirection(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=mr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=en(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=mr(t,this.array)),t}setX(e,t){return this.normalized&&(t=en(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=mr(t,this.array)),t}setY(e,t){return this.normalized&&(t=en(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=mr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=en(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=mr(t,this.array)),t}setW(e,t){return this.normalized&&(t=en(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=en(t,this.array),n=en(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=en(t,this.array),n=en(n,this.array),i=en(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=en(t,this.array),n=en(n,this.array),i=en(i,this.array),s=en(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ac&&(e.usage=this.usage),e}};var Hs=class extends cn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Gs=class extends cn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ke=class extends cn{constructor(e,t,n){super(new Float32Array(e),t,n)}};var gu=0,dn=new dt,Va=new qt,Gi=new C,ln=new nn,_r=new nn,zt=new C,Ct=class r extends ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gu++}),this.uuid=cr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(_h(e)?Gs:Hs)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new mt().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return dn.makeRotationFromQuaternion(e),this.applyMatrix4(dn),this}rotateX(e){return dn.makeRotationX(e),this.applyMatrix4(dn),this}rotateY(e){return dn.makeRotationY(e),this.applyMatrix4(dn),this}rotateZ(e){return dn.makeRotationZ(e),this.applyMatrix4(dn),this}translate(e,t,n){return dn.makeTranslation(e,t,n),this.applyMatrix4(dn),this}scale(e,t,n){return dn.makeScale(e,t,n),this.applyMatrix4(dn),this}lookAt(e){return Va.lookAt(e),Va.updateMatrix(),this.applyMatrix4(Va.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gi).negate(),this.translate(Gi.x,Gi.y,Gi.z),this}setFromPoints(e){let t=[];for(let n=0,i=e.length;n<i;n++){let s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new Ke(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new nn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),void this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];ln.setFromBufferAttribute(s),this.morphTargetsRelative?(zt.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(zt),zt.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(zt)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),void this.boundingSphere.set(new C,1/0);if(e){let n=this.boundingSphere.center;if(ln.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];_r.setFromBufferAttribute(o),this.morphTargetsRelative?(zt.addVectors(ln.min,_r.min),ln.expandByPoint(zt),zt.addVectors(ln.max,_r.max),ln.expandByPoint(zt)):(ln.expandByPoint(_r.min),ln.expandByPoint(_r.max))}ln.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)zt.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(zt));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)zt.fromBufferAttribute(o,l),c&&(Gi.fromBufferAttribute(e,l),zt.add(Gi)),i=Math.max(i,n.distanceToSquared(zt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0)return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");let n=e.array,i=t.position.array,s=t.normal.array,a=t.uv.array,o=i.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new cn(new Float32Array(4*o),4));let c=this.getAttribute("tangent").array,l=[],h=[];for(let H=0;H<o;H++)l[H]=new C,h[H]=new C;let d=new C,u=new C,p=new C,f=new ve,_=new ve,m=new ve,y=new C,g=new C;function v(H,ne,I){d.fromArray(i,3*H),u.fromArray(i,3*ne),p.fromArray(i,3*I),f.fromArray(a,2*H),_.fromArray(a,2*ne),m.fromArray(a,2*I),u.sub(d),p.sub(d),_.sub(f),m.sub(f);let J=1/(_.x*m.y-m.x*_.y);isFinite(J)&&(y.copy(u).multiplyScalar(m.y).addScaledVector(p,-_.y).multiplyScalar(J),g.copy(p).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(J),l[H].add(y),l[ne].add(y),l[I].add(y),h[H].add(g),h[ne].add(g),h[I].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:n.length}]);for(let H=0,ne=M.length;H<ne;++H){let I=M[H],J=I.start;for(let Q=J,me=J+I.count;Q<me;Q+=3)v(n[Q+0],n[Q+1],n[Q+2])}let R=new C,b=new C,A=new C,B=new C;function O(H){A.fromArray(s,3*H),B.copy(A);let ne=l[H];R.copy(ne),R.sub(A.multiplyScalar(A.dot(ne))).normalize(),b.crossVectors(B,ne);let I=b.dot(h[H])<0?-1:1;c[4*H]=R.x,c[4*H+1]=R.y,c[4*H+2]=R.z,c[4*H+3]=I}for(let H=0,ne=M.length;H<ne;++H){let I=M[H],J=I.start;for(let Q=J,me=J+I.count;Q<me;Q+=3)O(n[Q+0]),O(n[Q+1]),O(n[Q+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new cn(new Float32Array(3*t.count),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new C,s=new C,a=new C,o=new C,c=new C,l=new C,h=new C,d=new C;if(e)for(let u=0,p=e.count;u<p;u+=3){let f=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,_),a.fromBufferAttribute(t,m),h.subVectors(a,s),d.subVectors(i,s),h.cross(d),o.fromBufferAttribute(n,f),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,p=t.count;u<p;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,s),d.subVectors(i,s),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)zt.fromBufferAttribute(e,t),zt.normalize(),e.setXYZ(t,zt.x,zt.y,zt.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h),p=0,f=0;for(let _=0,m=c.length;_<m;_++){p=o.isInterleavedBufferAttribute?c[_]*o.data.stride+o.offset:c[_]*h;for(let y=0;y<h;y++)u[f++]=l[p++]}return new cn(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,n=this.index.array,i=this.attributes;for(let o in i){let c=e(i[o],n);t.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let h=0,d=l.length;h<d;h++){let u=e(l[h],n);c.push(u)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let p=l[d];h.push(p.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],d=s[l];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},xc=new dt,ui=new Si,cs=new Rn,Mc=new C,Vi=new C,Wi=new C,Xi=new C,Wa=new C,hs=new C,us=new ve,ds=new ve,ps=new ve,Sc=new C,bc=new C,wc=new C,ms=new C,fs=new C,at=class extends qt{constructor(e=new Ct,t=new Gn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,s=n.length;i<s;i++){let a=n[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=i}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){hs.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=o[c],d=s[c];h!==0&&(Wa.fromBufferAttribute(d,e),a?hs.addScaledVector(Wa,h):hs.addScaledVector(Wa.sub(t),h))}t.add(hs)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;if(i!==void 0){if(n.boundingSphere===null&&n.computeBoundingSphere(),cs.copy(n.boundingSphere),cs.applyMatrix4(s),ui.copy(e.ray).recast(e.near),cs.containsPoint(ui.origin)===!1&&(ui.intersectSphere(cs,Mc)===null||ui.origin.distanceToSquared(Mc)>(e.far-e.near)**2))return;xc.copy(s).invert(),ui.copy(e.ray).applyMatrix4(xc),n.boundingBox!==null&&ui.intersectsBox(n.boundingBox)===!1||this._computeIntersections(e,t,ui)}}_computeIntersections(e,t,n){let i,s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let f=0,_=u.length;f<_;f++){let m=u[f],y=a[m.materialIndex];for(let g=Math.max(m.start,p.start),v=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));g<v;g+=3)i=gs(this,y,e,n,l,h,d,o.getX(g),o.getX(g+1),o.getX(g+2)),i&&(i.faceIndex=Math.floor(g/3),i.face.materialIndex=m.materialIndex,t.push(i))}else for(let f=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);f<_;f+=3)i=gs(this,a,e,n,l,h,d,o.getX(f),o.getX(f+1),o.getX(f+2)),i&&(i.faceIndex=Math.floor(f/3),t.push(i));else if(c!==void 0)if(Array.isArray(a))for(let f=0,_=u.length;f<_;f++){let m=u[f],y=a[m.materialIndex];for(let g=Math.max(m.start,p.start),v=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));g<v;g+=3)i=gs(this,y,e,n,l,h,d,g,g+1,g+2),i&&(i.faceIndex=Math.floor(g/3),i.face.materialIndex=m.materialIndex,t.push(i))}else for(let f=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);f<_;f+=3)i=gs(this,a,e,n,l,h,d,f,f+1,f+2),i&&(i.faceIndex=Math.floor(f/3),t.push(i))}};function gs(r,e,t,n,i,s,a,o,c,l){r.getVertexPosition(o,Vi),r.getVertexPosition(c,Wi),r.getVertexPosition(l,Xi);let h=(function(d,u,p,f,_,m,y,g){let v;if(v=u.side===jt?f.intersectTriangle(y,m,_,!0,g):f.intersectTriangle(_,m,y,u.side===ti,g),v===null)return null;fs.copy(g),fs.applyMatrix4(d.matrixWorld);let M=p.ray.origin.distanceTo(fs);return M<p.near||M>p.far?null:{distance:M,point:fs.clone(),object:d}})(r,e,t,n,Vi,Wi,Xi,ms);if(h){i&&(us.fromBufferAttribute(i,o),ds.fromBufferAttribute(i,c),ps.fromBufferAttribute(i,l),h.uv=vi.getInterpolation(ms,Vi,Wi,Xi,us,ds,ps,new ve)),s&&(us.fromBufferAttribute(s,o),ds.fromBufferAttribute(s,c),ps.fromBufferAttribute(s,l),h.uv1=vi.getInterpolation(ms,Vi,Wi,Xi,us,ds,ps,new ve),h.uv2=h.uv1),a&&(Sc.fromBufferAttribute(a,o),bc.fromBufferAttribute(a,c),wc.fromBufferAttribute(a,l),h.normal=vi.getInterpolation(ms,Vi,Wi,Xi,Sc,bc,wc,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new C,materialIndex:0};vi.getNormal(Vi,Wi,Xi,d.normal),h.face=d}return h}var rn=class r extends Ct{constructor(e=1,t=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};let o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);let c=[],l=[],h=[],d=[],u=0,p=0;function f(_,m,y,g,v,M,R,b,A,B,O){let H=M/A,ne=R/B,I=M/2,J=R/2,Q=b/2,me=A+1,Te=B+1,ce=0,ie=0,ae=new C;for(let Y=0;Y<Te;Y++){let oe=Y*ne-J;for(let Ee=0;Ee<me;Ee++){let T=Ee*H-I;ae[_]=T*g,ae[m]=oe*v,ae[y]=Q,l.push(ae.x,ae.y,ae.z),ae[_]=0,ae[m]=0,ae[y]=b>0?1:-1,h.push(ae.x,ae.y,ae.z),d.push(Ee/A),d.push(1-Y/B),ce+=1}}for(let Y=0;Y<B;Y++)for(let oe=0;oe<A;oe++){let Ee=u+oe+me*Y,T=u+oe+me*(Y+1),w=u+(oe+1)+me*(Y+1),W=u+(oe+1)+me*Y;c.push(Ee,T,W),c.push(T,w,W),ie+=6}o.addGroup(p,ie,O),p+=ie,u+=ce}f("z","y","x",-1,-1,n,t,e,a,s,0),f("z","y","x",1,-1,n,t,-e,a,s,1),f("x","z","y",1,1,e,n,t,i,a,2),f("x","z","y",1,-1,e,n,-t,i,a,3),f("x","y","z",1,-1,e,t,n,i,s,4),f("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new Ke(l,3)),this.setAttribute("normal",new Ke(h,3)),this.setAttribute("uv",new Ke(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function ir(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Jt(r){let e={};for(let t=0;t<r.length;t++){let n=ir(r[t]);for(let i in n)e[i]=n[i]}return e}function xh(r){return r.getRenderTarget()===null?r.outputColorSpace:vt.workingColorSpace}var vu={clone:ir,merge:Jt},Vn=class extends ii{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,this.fragmentShader=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ir(e.uniforms),this.uniformsGroups=(function(t){let n=[];for(let i=0;i<t.length;i++)n.push(t[i].clone());return n})(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let s=this.uniforms[i].value;s&&s.isTexture?t.uniforms[i]={type:"t",value:s.toJSON(e).uuid}:s&&s.isColor?t.uniforms[i]={type:"c",value:s.getHex()}:s&&s.isVector2?t.uniforms[i]={type:"v2",value:s.toArray()}:s&&s.isVector3?t.uniforms[i]={type:"v3",value:s.toArray()}:s&&s.isVector4?t.uniforms[i]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?t.uniforms[i]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?t.uniforms[i]={type:"m4",value:s.toArray()}:t.uniforms[i]={value:s}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Cr=class extends qt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new dt,this.projectionMatrix=new dt,this.projectionMatrixInverse=new dt,this.coordinateSystem=nr}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Xt=class extends Cr{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=2*uo*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(.5*Cs*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return 2*uo*Math.atan(Math.tan(.5*Cs*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(.5*Cs*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ji=-90,go=class extends qt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Xt(ji,1,e,t);i.layers=this.layers,this.add(i);let s=new Xt(ji,1,e,t);s.layers=this.layers,this.add(s);let a=new Xt(ji,1,e,t);a.layers=this.layers,this.add(a);let o=new Xt(ji,1,e,t);o.layers=this.layers,this.add(o);let c=new Xt(ji,1,e,t);c.layers=this.layers,this.add(c);let l=new Xt(ji,1,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,s,a,o,c]=t;for(let l of t)this.remove(l);if(e===nr)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else{if(e!==Ns)throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1)}for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,c,l,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,c),e.setRenderTarget(n,4,i),e.render(t,l),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(d,u,p),e.xr.enabled=f,n.texture.needsPMREMUpdate=!0}},Vs=class extends tn{constructor(e,t,n,i,s,a,o,c,l,h){super(e=e!==void 0?e:[],t=t!==void 0?t:Ki,n,i,s,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vo=class extends Hn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];t.encoding!==void 0&&(Mr("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===Mi?Rt:An),this.texture=new Vs(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:yn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new rn(5,5,5),s=new Vn({name:"CubemapFromEquirect",uniforms:ir(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:jt,blending:0});s.uniforms.tEquirect.value=t;let a=new at(i,s),o=t.minFilter;return t.minFilter===Rs&&(t.minFilter=yn),new go(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(s)}},Xa=new C,_u=new C,yu=new mt,Fn=class{constructor(e=new C(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Xa.subVectors(n,t).cross(_u.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Xa),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||yu.getNormalMatrix(e),i=this.coplanarPoint(Xa).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},di=new Rn,vs=new C,rr=class{constructor(e=new Fn,t=new Fn,n=new Fn,i=new Fn,s=new Fn,a=new Fn){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){let n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],p=i[8],f=i[9],_=i[10],m=i[11],y=i[12],g=i[13],v=i[14],M=i[15];if(n[0].setComponents(c-s,u-l,m-p,M-y).normalize(),n[1].setComponents(c+s,u+l,m+p,M+y).normalize(),n[2].setComponents(c+a,u+h,m+f,M+g).normalize(),n[3].setComponents(c-a,u-h,m-f,M-g).normalize(),n[4].setComponents(c-o,u-d,m-_,M-v).normalize(),t===nr)n[5].setComponents(c+o,u+d,m+_,M+v).normalize();else{if(t!==Ns)throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);n[5].setComponents(o,d,_,v).normalize()}return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),di.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),di.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(di)}intersectsSprite(e){return di.center.set(0,0,0),di.radius=.7071067811865476,di.applyMatrix4(e.matrixWorld),this.intersectsSphere(di)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(vs.x=i.normal.x>0?e.max.x:e.min.x,vs.y=i.normal.y>0?e.max.y:e.min.y,vs.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(vs)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Mh(){let r=null,e=!1,t=null,n=null;function i(s,a){t(s,a),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function xu(r,e){let t=e.isWebGL2,n=new WeakMap;return{get:function(i){return i.isInterleavedBufferAttribute&&(i=i.data),n.get(i)},remove:function(i){i.isInterleavedBufferAttribute&&(i=i.data);let s=n.get(i);s&&(r.deleteBuffer(s.buffer),n.delete(i))},update:function(i,s){if(i.isGLBufferAttribute){let o=n.get(i);return void((!o||o.version<i.version)&&n.set(i,{buffer:i.buffer,type:i.type,bytesPerElement:i.elementSize,version:i.version}))}i.isInterleavedBufferAttribute&&(i=i.data);let a=n.get(i);if(a===void 0)n.set(i,(function(o,c){let l=o.array,h=o.usage,d=l.byteLength,u=r.createBuffer(),p;if(r.bindBuffer(c,u),r.bufferData(c,l,h),o.onUploadCallback(),l instanceof Float32Array)p=r.FLOAT;else if(l instanceof Uint16Array)if(o.isFloat16BufferAttribute){if(!t)throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");p=r.HALF_FLOAT}else p=r.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=r.SHORT;else if(l instanceof Uint32Array)p=r.UNSIGNED_INT;else if(l instanceof Int32Array)p=r.INT;else if(l instanceof Int8Array)p=r.BYTE;else if(l instanceof Uint8Array)p=r.UNSIGNED_BYTE;else{if(!(l instanceof Uint8ClampedArray))throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);p=r.UNSIGNED_BYTE}return{buffer:u,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:d}})(i,s));else if(a.version<i.version){if(a.size!==i.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");(function(o,c,l){let h=c.array,d=c._updateRange,u=c.updateRanges;if(r.bindBuffer(l,o),d.count===-1&&u.length===0&&r.bufferSubData(l,0,h),u.length!==0){for(let p=0,f=u.length;p<f;p++){let _=u[p];t?r.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count):r.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h.subarray(_.start,_.start+_.count))}c.clearUpdateRanges()}d.count!==-1&&(t?r.bufferSubData(l,d.offset*h.BYTES_PER_ELEMENT,h,d.offset,d.count):r.bufferSubData(l,d.offset*h.BYTES_PER_ELEMENT,h.subarray(d.offset,d.offset+d.count)),d.count=-1),c.onUploadCallback()})(a.buffer,i,s),a.version=i.version}}}}var bi=class r extends Ct{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,a=t/2,o=Math.floor(n),c=Math.floor(i),l=o+1,h=c+1,d=e/o,u=t/c,p=[],f=[],_=[],m=[];for(let y=0;y<h;y++){let g=y*u-a;for(let v=0;v<l;v++){let M=v*d-s;f.push(M,-g,0),_.push(0,0,1),m.push(v/o),m.push(1-y/c)}}for(let y=0;y<c;y++)for(let g=0;g<o;g++){let v=g+l*y,M=g+l*(y+1),R=g+1+l*(y+1),b=g+1+l*y;p.push(v,M,b),p.push(M,R,b)}this.setIndex(p),this.setAttribute("position",new Ke(f,3)),this.setAttribute("normal",new Ke(_,3)),this.setAttribute("uv",new Ke(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}},ht={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:"gl_FragColor = linearToOutputTexel( gl_FragColor );",colorspace_pars_fragment:`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_fragment:`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Ae={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new mt},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new mt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new mt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new mt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new mt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new mt},normalScale:{value:new ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new mt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new mt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new mt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new mt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0},uvTransform:{value:new mt}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new mt},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0}}},En={basic:{uniforms:Jt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.fog]),vertexShader:ht.meshbasic_vert,fragmentShader:ht.meshbasic_frag},lambert:{uniforms:Jt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,Ae.lights,{emissive:{value:new qe(0)}}]),vertexShader:ht.meshlambert_vert,fragmentShader:ht.meshlambert_frag},phong:{uniforms:Jt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,Ae.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30}}]),vertexShader:ht.meshphong_vert,fragmentShader:ht.meshphong_frag},standard:{uniforms:Jt([Ae.common,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.roughnessmap,Ae.metalnessmap,Ae.fog,Ae.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ht.meshphysical_vert,fragmentShader:ht.meshphysical_frag},toon:{uniforms:Jt([Ae.common,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.gradientmap,Ae.fog,Ae.lights,{emissive:{value:new qe(0)}}]),vertexShader:ht.meshtoon_vert,fragmentShader:ht.meshtoon_frag},matcap:{uniforms:Jt([Ae.common,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,{matcap:{value:null}}]),vertexShader:ht.meshmatcap_vert,fragmentShader:ht.meshmatcap_frag},points:{uniforms:Jt([Ae.points,Ae.fog]),vertexShader:ht.points_vert,fragmentShader:ht.points_frag},dashed:{uniforms:Jt([Ae.common,Ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ht.linedashed_vert,fragmentShader:ht.linedashed_frag},depth:{uniforms:Jt([Ae.common,Ae.displacementmap]),vertexShader:ht.depth_vert,fragmentShader:ht.depth_frag},normal:{uniforms:Jt([Ae.common,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,{opacity:{value:1}}]),vertexShader:ht.meshnormal_vert,fragmentShader:ht.meshnormal_frag},sprite:{uniforms:Jt([Ae.sprite,Ae.fog]),vertexShader:ht.sprite_vert,fragmentShader:ht.sprite_frag},background:{uniforms:{uvTransform:{value:new mt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ht.background_vert,fragmentShader:ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:ht.backgroundCube_vert,fragmentShader:ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ht.cube_vert,fragmentShader:ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ht.equirect_vert,fragmentShader:ht.equirect_frag},distanceRGBA:{uniforms:Jt([Ae.common,Ae.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ht.distanceRGBA_vert,fragmentShader:ht.distanceRGBA_frag},shadow:{uniforms:Jt([Ae.lights,Ae.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:ht.shadow_vert,fragmentShader:ht.shadow_frag}};En.physical={uniforms:Jt([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new mt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new mt},clearcoatNormalScale:{value:new ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new mt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new mt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new mt},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new mt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new mt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new mt},transmissionSamplerSize:{value:new ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new mt},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new mt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new mt},anisotropyVector:{value:new ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new mt}}]),vertexShader:ht.meshphysical_vert,fragmentShader:ht.meshphysical_frag};var _s={r:0,b:0,g:0};function Mu(r,e,t,n,i,s,a){let o=new qe(0),c,l,h=s===!0?0:1,d=null,u=0,p=null;function f(_,m){_.getRGB(_s,xh(r)),n.buffers.color.setClear(_s.r,_s.g,_s.b,m,a)}return{getClearColor:function(){return o},setClearColor:function(_,m=1){o.set(_),h=m,f(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(_){h=_,f(o,h)},render:function(_,m){let y=!1,g=m.isScene===!0?m.background:null;g&&g.isTexture&&(g=(m.backgroundBlurriness>0?t:e).get(g)),g===null?f(o,h):g&&g.isColor&&(f(g,1),y=!0);let v=r.xr.getEnvironmentBlendMode();v==="additive"?n.buffers.color.setClear(0,0,0,1,a):v==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(r.autoClear||y)&&r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil),g&&(g.isCubeTexture||g.mapping===sa)?(l===void 0&&(l=new at(new rn(1,1,1),new Vn({name:"BackgroundCubeMaterial",uniforms:ir(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:jt,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(M,R,b){this.matrixWorld.copyPosition(b.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=g,l.material.uniforms.flipEnvMap.value=g.isCubeTexture&&g.isRenderTargetTexture===!1?-1:1,l.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,l.material.toneMapped=vt.getTransfer(g.colorSpace)!==bt,d===g&&u===g.version&&p===r.toneMapping||(l.material.needsUpdate=!0,d=g,u=g.version,p=r.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null)):g&&g.isTexture&&(c===void 0&&(c=new at(new bi(2,2),new Vn({name:"BackgroundMaterial",uniforms:ir(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:ti,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=g,c.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,c.material.toneMapped=vt.getTransfer(g.colorSpace)!==bt,g.matrixAutoUpdate===!0&&g.updateMatrix(),c.material.uniforms.uvTransform.value.copy(g.matrix),d===g&&u===g.version&&p===r.toneMapping||(c.material.needsUpdate=!0,d=g,u=g.version,p=r.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}}}function Su(r,e,t,n){let i=r.getParameter(r.MAX_VERTEX_ATTRIBS),s=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||s!==null,o={},c=p(null),l=c,h=!1;function d(R){return n.isWebGL2?r.bindVertexArray(R):s.bindVertexArrayOES(R)}function u(R){return n.isWebGL2?r.deleteVertexArray(R):s.deleteVertexArrayOES(R)}function p(R){let b=[],A=[],B=[];for(let O=0;O<i;O++)b[O]=0,A[O]=0,B[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:A,attributeDivisors:B,object:R,attributes:{},index:null}}function f(){let R=l.newAttributes;for(let b=0,A=R.length;b<A;b++)R[b]=0}function _(R){m(R,0)}function m(R,b){let A=l.newAttributes,B=l.enabledAttributes,O=l.attributeDivisors;A[R]=1,B[R]===0&&(r.enableVertexAttribArray(R),B[R]=1),O[R]!==b&&((n.isWebGL2?r:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](R,b),O[R]=b)}function y(){let R=l.newAttributes,b=l.enabledAttributes;for(let A=0,B=b.length;A<B;A++)b[A]!==R[A]&&(r.disableVertexAttribArray(A),b[A]=0)}function g(R,b,A,B,O,H,ne){ne===!0?r.vertexAttribIPointer(R,b,A,O,H):r.vertexAttribPointer(R,b,A,B,O,H)}function v(){M(),h=!0,l!==c&&(l=c,d(l.object))}function M(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:function(R,b,A,B,O){let H=!1;if(a){let ne=(function(I,J,Q){let me=Q.wireframe===!0,Te=o[I.id];Te===void 0&&(Te={},o[I.id]=Te);let ce=Te[J.id];ce===void 0&&(ce={},Te[J.id]=ce);let ie=ce[me];return ie===void 0&&(ie=p(n.isWebGL2?r.createVertexArray():s.createVertexArrayOES()),ce[me]=ie),ie})(B,A,b);l!==ne&&(l=ne,d(l.object)),H=(function(I,J,Q,me){let Te=l.attributes,ce=J.attributes,ie=0,ae=Q.getAttributes();for(let Y in ae)if(ae[Y].location>=0){let oe=Te[Y],Ee=ce[Y];if(Ee===void 0&&(Y==="instanceMatrix"&&I.instanceMatrix&&(Ee=I.instanceMatrix),Y==="instanceColor"&&I.instanceColor&&(Ee=I.instanceColor)),oe===void 0||oe.attribute!==Ee||Ee&&oe.data!==Ee.data)return!0;ie++}return l.attributesNum!==ie||l.index!==me})(R,B,A,O),H&&(function(I,J,Q,me){let Te={},ce=J.attributes,ie=0,ae=Q.getAttributes();for(let Y in ae)if(ae[Y].location>=0){let oe=ce[Y];oe===void 0&&(Y==="instanceMatrix"&&I.instanceMatrix&&(oe=I.instanceMatrix),Y==="instanceColor"&&I.instanceColor&&(oe=I.instanceColor));let Ee={};Ee.attribute=oe,oe&&oe.data&&(Ee.data=oe.data),Te[Y]=Ee,ie++}l.attributes=Te,l.attributesNum=ie,l.index=me})(R,B,A,O)}else{let ne=b.wireframe===!0;l.geometry===B.id&&l.program===A.id&&l.wireframe===ne||(l.geometry=B.id,l.program=A.id,l.wireframe=ne,H=!0)}O!==null&&t.update(O,r.ELEMENT_ARRAY_BUFFER),(H||h)&&(h=!1,(function(ne,I,J,Q){if(n.isWebGL2===!1&&(ne.isInstancedMesh||Q.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;f();let me=Q.attributes,Te=J.getAttributes(),ce=I.defaultAttributeValues;for(let ie in Te){let ae=Te[ie];if(ae.location>=0){let Y=me[ie];if(Y===void 0&&(ie==="instanceMatrix"&&ne.instanceMatrix&&(Y=ne.instanceMatrix),ie==="instanceColor"&&ne.instanceColor&&(Y=ne.instanceColor)),Y!==void 0){let oe=Y.normalized,Ee=Y.itemSize,T=t.get(Y);if(T===void 0)continue;let w=T.buffer,W=T.type,V=T.bytesPerElement,D=n.isWebGL2===!0&&(W===r.INT||W===r.UNSIGNED_INT||Y.gpuType===hh);if(Y.isInterleavedBufferAttribute){let K=Y.data,z=K.stride,k=Y.offset;if(K.isInstancedInterleavedBuffer){for(let X=0;X<ae.locationSize;X++)m(ae.location+X,K.meshPerAttribute);ne.isInstancedMesh!==!0&&Q._maxInstanceCount===void 0&&(Q._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let X=0;X<ae.locationSize;X++)_(ae.location+X);r.bindBuffer(r.ARRAY_BUFFER,w);for(let X=0;X<ae.locationSize;X++)g(ae.location+X,Ee/ae.locationSize,W,oe,z*V,(k+Ee/ae.locationSize*X)*V,D)}else{if(Y.isInstancedBufferAttribute){for(let K=0;K<ae.locationSize;K++)m(ae.location+K,Y.meshPerAttribute);ne.isInstancedMesh!==!0&&Q._maxInstanceCount===void 0&&(Q._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let K=0;K<ae.locationSize;K++)_(ae.location+K);r.bindBuffer(r.ARRAY_BUFFER,w);for(let K=0;K<ae.locationSize;K++)g(ae.location+K,Ee/ae.locationSize,W,oe,Ee*V,Ee/ae.locationSize*K*V,D)}}else if(ce!==void 0){let oe=ce[ie];if(oe!==void 0)switch(oe.length){case 2:r.vertexAttrib2fv(ae.location,oe);break;case 3:r.vertexAttrib3fv(ae.location,oe);break;case 4:r.vertexAttrib4fv(ae.location,oe);break;default:r.vertexAttrib1fv(ae.location,oe)}}}}y()})(R,b,A,B),O!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))},reset:v,resetDefaultState:M,dispose:function(){v();for(let R in o){let b=o[R];for(let A in b){let B=b[A];for(let O in B)u(B[O].object),delete B[O];delete b[A]}delete o[R]}},releaseStatesOfGeometry:function(R){if(o[R.id]===void 0)return;let b=o[R.id];for(let A in b){let B=b[A];for(let O in B)u(B[O].object),delete B[O];delete b[A]}delete o[R.id]},releaseStatesOfProgram:function(R){for(let b in o){let A=o[b];if(A[R.id]===void 0)continue;let B=A[R.id];for(let O in B)u(B[O].object),delete B[O];delete A[R.id]}},initAttributes:f,enableAttribute:_,disableUnusedAttributes:y}}function bu(r,e,t,n){let i=n.isWebGL2,s;this.setMode=function(a){s=a},this.render=function(a,o){r.drawArrays(s,a,o),t.update(o,s,1)},this.renderInstances=function(a,o,c){if(c===0)return;let l,h;if(i)l=r,h="drawArraysInstanced";else if(l=e.get("ANGLE_instanced_arrays"),h="drawArraysInstancedANGLE",l===null)return void console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");l[h](s,a,o,c),t.update(o,s,c)},this.renderMultiDraw=function(a,o,c){if(c===0)return;let l=e.get("WEBGL_multi_draw");if(l===null)for(let h=0;h<c;h++)this.render(a[h],o[h]);else{l.multiDrawArraysWEBGL(s,a,0,o,0,c);let h=0;for(let d=0;d<c;d++)h+=o[d];t.update(h,s,1)}}}function wu(r,e,t){let n;function i(M){if(M==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let s=typeof WebGL2RenderingContext<"u"&&r.constructor.name==="WebGL2RenderingContext",a=t.precision!==void 0?t.precision:"highp",o=i(a);o!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",o,"instead."),a=o);let c=s||e.has("WEBGL_draw_buffers"),l=t.logarithmicDepthBuffer===!0,h=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),d=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),u=r.getParameter(r.MAX_TEXTURE_SIZE),p=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),f=r.getParameter(r.MAX_VERTEX_ATTRIBS),_=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),m=r.getParameter(r.MAX_VARYING_VECTORS),y=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),g=d>0,v=s||e.has("OES_texture_float");return{isWebGL2:s,drawBuffers:c,getMaxAnisotropy:function(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let M=e.get("EXT_texture_filter_anisotropic");n=r.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n},getMaxPrecision:i,precision:a,logarithmicDepthBuffer:l,maxTextures:h,maxVertexTextures:d,maxTextureSize:u,maxCubemapSize:p,maxAttributes:f,maxVertexUniforms:_,maxVaryings:m,maxFragmentUniforms:y,vertexTextures:g,floatFragmentTextures:v,floatVertexTextures:g&&v,maxSamples:s?r.getParameter(r.MAX_SAMPLES):0}}function Eu(r){let e=this,t=null,n=0,i=!1,s=!1,a=new Fn,o=new mt,c={value:null,needsUpdate:!1};function l(h,d,u,p){let f=h!==null?h.length:0,_=null;if(f!==0){if(_=c.value,p!==!0||_===null){let m=u+4*f,y=d.matrixWorldInverse;o.getNormalMatrix(y),(_===null||_.length<m)&&(_=new Float32Array(m));for(let g=0,v=u;g!==f;++g,v+=4)a.copy(h[g]).applyMatrix4(y,o),a.normal.toArray(_,v),_[v+3]=a.constant}c.value=_,c.needsUpdate=!0}return e.numPlanes=f,e.numIntersection=0,_}this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let u=h.length!==0||d||n!==0||i;return i=d,n=h.length,u},this.beginShadows=function(){s=!0,l(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){t=l(h,d,0)},this.setState=function(h,d,u){let p=h.clippingPlanes,f=h.clipIntersection,_=h.clipShadows,m=r.get(h);if(!i||p===null||p.length===0||s&&!_)s?l(null):(function(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0})();else{let y=s?0:n,g=4*y,v=m.clippingState||null;c.value=v,v=l(p,d,g,u);for(let M=0;M!==g;++M)v[M]=t[M];m.clippingState=v,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=y}}}function Tu(r){let e=new WeakMap;function t(i,s){return s===oo?i.mapping=Ki:s===lo&&(i.mapping=Qi),i}function n(i){let s=i.target;s.removeEventListener("dispose",n);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(i){if(i&&i.isTexture){let s=i.mapping;if(s===oo||s===lo){if(e.has(i))return t(e.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new vo(a.height/2);return o.fromEquirectangularTexture(r,i),e.set(i,o),i.addEventListener("dispose",n),t(o.texture,i.mapping)}return null}}}return i},dispose:function(){e=new WeakMap}}}var Ws=class extends Cr{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ec=[.125,.215,.35,.446,.526,.582],yr=20,ja=new Ws,Tc=new qe,qa=null,Ya=0,Za=0,pi=(1+Math.sqrt(5))/2,qi=1/pi,Ac=[new C(1,1,1),new C(-1,1,1),new C(1,1,-1),new C(-1,1,-1),new C(0,pi,qi),new C(0,pi,-qi),new C(qi,0,pi),new C(-qi,0,pi),new C(pi,qi,0),new C(-pi,qi,0)],sr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){qa=this._renderer.getRenderTarget(),Ya=this._renderer.getActiveCubeFace(),Za=this._renderer.getActiveMipmapLevel(),this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Lc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(qa,Ya,Za),e.scissorTest=!1,ys(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ki||e.mapping===Qi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),qa=this._renderer.getRenderTarget(),Ya=this._renderer.getActiveCubeFace(),Za=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:yn,minFilter:yn,generateMipmaps:!1,type:Tr,format:Tn,colorSpace:kn,depthBuffer:!1},i=Cc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Cc(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=(function(a){let o=[],c=[],l=[],h=a,d=a-4+1+Ec.length;for(let u=0;u<d;u++){let p=Math.pow(2,h);c.push(p);let f=1/p;u>a-4?f=Ec[u-a+4-1]:u===0&&(f=0),l.push(f);let _=1/(p-2),m=-_,y=1+_,g=[m,m,y,m,y,y,m,m,y,y,m,y],v=6,M=6,R=3,b=2,A=1,B=new Float32Array(R*M*v),O=new Float32Array(b*M*v),H=new Float32Array(A*M*v);for(let I=0;I<v;I++){let J=I%3*2/3-1,Q=I>2?0:-1,me=[J,Q,0,J+2/3,Q,0,J+2/3,Q+1,0,J,Q,0,J+2/3,Q+1,0,J,Q+1,0];B.set(me,R*M*I),O.set(g,b*M*I);let Te=[I,I,I,I,I,I];H.set(Te,A*M*I)}let ne=new Ct;ne.setAttribute("position",new cn(B,R)),ne.setAttribute("uv",new cn(O,b)),ne.setAttribute("faceIndex",new cn(H,A)),o.push(ne),h>4&&h--}return{lodPlanes:o,sizeLods:c,sigmas:l}})(s)),this._blurMaterial=(function(a,o,c){let l=new Float32Array(yr),h=new C(0,1,0);return new Vn({name:"SphericalGaussianBlur",defines:{n:yr,CUBEUV_TEXEL_WIDTH:1/o,CUBEUV_TEXEL_HEIGHT:1/c,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:l},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:h}},vertexShader:hl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})})(s,e,t)}return i}_compileMaterial(e){let t=new at(this._lodPlanes[0],e);this._renderer.compile(t,ja)}_sceneToCubeUV(e,t,n,i){let s=new Xt(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,h=c.toneMapping;c.getClearColor(Tc),c.toneMapping=Qn,c.autoClear=!1;let d=new Gn({name:"PMREM.Background",side:jt,depthWrite:!1,depthTest:!1}),u=new at(new rn,d),p=!1,f=e.background;f?f.isColor&&(d.color.copy(f),e.background=null,p=!0):(d.color.copy(Tc),p=!0);for(let _=0;_<6;_++){let m=_%3;m===0?(s.up.set(0,a[_],0),s.lookAt(o[_],0,0)):m===1?(s.up.set(0,0,a[_]),s.lookAt(0,o[_],0)):(s.up.set(0,a[_],0),s.lookAt(0,0,o[_]));let y=this._cubeSize;ys(i,m*y,_>2?y:0,y,y),c.setRenderTarget(i),p&&c.render(u,s),c.render(e,s)}u.geometry.dispose(),u.material.dispose(),c.toneMapping=h,c.autoClear=l,e.background=f}_textureToCubeUV(e,t){let n=this._renderer,i=e.mapping===Ki||e.mapping===Qi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Lc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Rc());let s=i?this._cubemapMaterial:this._equirectMaterial,a=new at(this._lodPlanes[0],s);s.uniforms.envMap.value=e;let o=this._cubeSize;ys(t,0,0,3*o,2*o),n.setRenderTarget(t),n.render(a,ja)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let i=1;i<this._lodPlanes.length;i++){let s=Math.sqrt(this._sigmas[i]*this._sigmas[i]-this._sigmas[i-1]*this._sigmas[i-1]),a=Ac[(i-1)%Ac.length];this._blur(e,i-1,i,s,a)}t.autoClear=n}_blur(e,t,n,i,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",s),this._halfBlur(a,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=new at(this._lodPlanes[i],l),d=l.uniforms,u=this._sizeLods[n]-1,p=isFinite(s)?Math.PI/(2*u):2*Math.PI/39,f=s/p,_=isFinite(s)?1+Math.floor(3*f):yr;_>yr&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${_} samples when the maximum is set to 20`);let m=[],y=0;for(let M=0;M<yr;++M){let R=M/f,b=Math.exp(-R*R/2);m.push(b),M===0?y+=b:M<_&&(y+=2*b)}for(let M=0;M<m.length;M++)m[M]=m[M]/y;d.envMap.value=e.texture,d.samples.value=_,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:g}=this;d.dTheta.value=p,d.mipInt.value=g-n;let v=this._sizeLods[i];ys(t,3*v*(i>g-4?i-g+4:0),4*(this._cubeSize-v),3*v,2*v),c.setRenderTarget(t),c.render(h,ja)}};function Cc(r,e,t){let n=new Hn(r,e,t);return n.texture.mapping=sa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ys(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function Rc(){return new Vn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:hl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Lc(){return new Vn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:hl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function hl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Au(r){let e=new WeakMap,t=null;function n(i){let s=i.target;s.removeEventListener("dispose",n);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(i){if(i&&i.isTexture){let s=i.mapping,a=s===oo||s===lo,o=s===Ki||s===Qi;if(a||o){if(i.isRenderTargetTexture&&i.needsPMREMUpdate===!0){i.needsPMREMUpdate=!1;let c=e.get(i);return t===null&&(t=new sr(r)),c=a?t.fromEquirectangular(i,c):t.fromCubemap(i,c),e.set(i,c),c.texture}if(e.has(i))return e.get(i).texture;{let c=i.image;if(a&&c&&c.height>0||o&&c&&(function(l){let h=0,d=6;for(let u=0;u<d;u++)l[u]!==void 0&&h++;return h===d})(c)){t===null&&(t=new sr(r));let l=a?t.fromEquirectangular(i):t.fromCubemap(i);return e.set(i,l),i.addEventListener("dispose",n),l.texture}return null}}}return i},dispose:function(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}}}function Cu(r){let e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){let i=t(n);return i===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Ru(r,e,t,n){let i={},s=new WeakMap;function a(c){let l=c.target;l.index!==null&&e.remove(l.index);for(let d in l.attributes)e.remove(l.attributes[d]);for(let d in l.morphAttributes){let u=l.morphAttributes[d];for(let p=0,f=u.length;p<f;p++)e.remove(u[p])}l.removeEventListener("dispose",a),delete i[l.id];let h=s.get(l);h&&(e.remove(h),s.delete(l)),n.releaseStatesOfGeometry(l),l.isInstancedBufferGeometry===!0&&delete l._maxInstanceCount,t.memory.geometries--}function o(c){let l=[],h=c.index,d=c.attributes.position,u=0;if(h!==null){let _=h.array;u=h.version;for(let m=0,y=_.length;m<y;m+=3){let g=_[m+0],v=_[m+1],M=_[m+2];l.push(g,v,v,M,M,g)}}else{if(d===void 0)return;{let _=d.array;u=d.version;for(let m=0,y=_.length/3-1;m<y;m+=3){let g=m+0,v=m+1,M=m+2;l.push(g,v,v,M,M,g)}}}let p=new(_h(l)?Gs:Hs)(l,1);p.version=u;let f=s.get(c);f&&e.remove(f),s.set(c,p)}return{get:function(c,l){return i[l.id]===!0||(l.addEventListener("dispose",a),i[l.id]=!0,t.memory.geometries++),l},update:function(c){let l=c.attributes;for(let d in l)e.update(l[d],r.ARRAY_BUFFER);let h=c.morphAttributes;for(let d in h){let u=h[d];for(let p=0,f=u.length;p<f;p++)e.update(u[p],r.ARRAY_BUFFER)}},getWireframeAttribute:function(c){let l=s.get(c);if(l){let h=c.index;h!==null&&l.version<h.version&&o(c)}else o(c);return s.get(c)}}}function Lu(r,e,t,n){let i=n.isWebGL2,s,a,o;this.setMode=function(c){s=c},this.setIndex=function(c){a=c.type,o=c.bytesPerElement},this.render=function(c,l){r.drawElements(s,l,a,c*o),t.update(l,s,1)},this.renderInstances=function(c,l,h){if(h===0)return;let d,u;if(i)d=r,u="drawElementsInstanced";else if(d=e.get("ANGLE_instanced_arrays"),u="drawElementsInstancedANGLE",d===null)return void console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");d[u](s,l,a,c*o,h),t.update(l,s,h)},this.renderMultiDraw=function(c,l,h){if(h===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let u=0;u<h;u++)this.render(c[u]/o,l[u]);else{d.multiDrawElementsWEBGL(s,l,0,a,c,0,h);let u=0;for(let p=0;p<h;p++)u+=l[p];t.update(u,s,1)}}}function Pu(r){let e={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:{geometries:0,textures:0},render:e,programs:null,autoReset:!0,reset:function(){e.calls=0,e.triangles=0,e.points=0,e.lines=0},update:function(t,n,i){switch(e.calls++,n){case r.TRIANGLES:e.triangles+=i*(t/3);break;case r.LINES:e.lines+=i*(t/2);break;case r.LINE_STRIP:e.lines+=i*(t-1);break;case r.LINE_LOOP:e.lines+=i*t;break;case r.POINTS:e.points+=i*t;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",n)}}}}function Iu(r,e){return r[0]-e[0]}function Uu(r,e){return Math.abs(e[1])-Math.abs(r[1])}function Du(r,e,t){let n={},i=new Float32Array(8),s=new WeakMap,a=new xt,o=[];for(let c=0;c<8;c++)o[c]=[c,0];return{update:function(c,l,h){let d=c.morphTargetInfluences;if(e.isWebGL2===!0){let u=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,p=u!==void 0?u.length:0,f=s.get(l);if(f===void 0||f.count!==p){let J=function(){ne.dispose(),s.delete(l),l.removeEventListener("dispose",J)};f!==void 0&&f.texture.dispose();let y=l.morphAttributes.position!==void 0,g=l.morphAttributes.normal!==void 0,v=l.morphAttributes.color!==void 0,M=l.morphAttributes.position||[],R=l.morphAttributes.normal||[],b=l.morphAttributes.color||[],A=0;y===!0&&(A=1),g===!0&&(A=2),v===!0&&(A=3);let B=l.attributes.position.count*A,O=1;B>e.maxTextureSize&&(O=Math.ceil(B/e.maxTextureSize),B=e.maxTextureSize);let H=new Float32Array(B*O*4*p),ne=new zs(H,B,O,p);ne.type=Kn,ne.needsUpdate=!0;let I=4*A;for(let Q=0;Q<p;Q++){let me=M[Q],Te=R[Q],ce=b[Q],ie=B*O*4*Q;for(let ae=0;ae<me.count;ae++){let Y=ae*I;y===!0&&(a.fromBufferAttribute(me,ae),H[ie+Y+0]=a.x,H[ie+Y+1]=a.y,H[ie+Y+2]=a.z,H[ie+Y+3]=0),g===!0&&(a.fromBufferAttribute(Te,ae),H[ie+Y+4]=a.x,H[ie+Y+5]=a.y,H[ie+Y+6]=a.z,H[ie+Y+7]=0),v===!0&&(a.fromBufferAttribute(ce,ae),H[ie+Y+8]=a.x,H[ie+Y+9]=a.y,H[ie+Y+10]=a.z,H[ie+Y+11]=ce.itemSize===4?a.w:1)}}f={count:p,texture:ne,size:new ve(B,O)},s.set(l,f),l.addEventListener("dispose",J)}let _=0;for(let y=0;y<d.length;y++)_+=d[y];let m=l.morphTargetsRelative?1:1-_;h.getUniforms().setValue(r,"morphTargetBaseInfluence",m),h.getUniforms().setValue(r,"morphTargetInfluences",d),h.getUniforms().setValue(r,"morphTargetsTexture",f.texture,t),h.getUniforms().setValue(r,"morphTargetsTextureSize",f.size)}else{let u=d===void 0?0:d.length,p=n[l.id];if(p===void 0||p.length!==u){p=[];for(let g=0;g<u;g++)p[g]=[g,0];n[l.id]=p}for(let g=0;g<u;g++){let v=p[g];v[0]=g,v[1]=d[g]}p.sort(Uu);for(let g=0;g<8;g++)g<u&&p[g][1]?(o[g][0]=p[g][0],o[g][1]=p[g][1]):(o[g][0]=Number.MAX_SAFE_INTEGER,o[g][1]=0);o.sort(Iu);let f=l.morphAttributes.position,_=l.morphAttributes.normal,m=0;for(let g=0;g<8;g++){let v=o[g],M=v[0],R=v[1];M!==Number.MAX_SAFE_INTEGER&&R?(f&&l.getAttribute("morphTarget"+g)!==f[M]&&l.setAttribute("morphTarget"+g,f[M]),_&&l.getAttribute("morphNormal"+g)!==_[M]&&l.setAttribute("morphNormal"+g,_[M]),i[g]=R,m+=R):(f&&l.hasAttribute("morphTarget"+g)===!0&&l.deleteAttribute("morphTarget"+g),_&&l.hasAttribute("morphNormal"+g)===!0&&l.deleteAttribute("morphNormal"+g),i[g]=0)}let y=l.morphTargetsRelative?1:1-m;h.getUniforms().setValue(r,"morphTargetBaseInfluence",y),h.getUniforms().setValue(r,"morphTargetInfluences",i)}}}}function Nu(r,e,t,n){let i=new WeakMap;function s(a){let o=a.target;o.removeEventListener("dispose",s),t.remove(o.instanceMatrix),o.instanceColor!==null&&t.remove(o.instanceColor)}return{update:function(a){let o=n.render.frame,c=a.geometry,l=e.get(a,c);if(i.get(l)!==o&&(e.update(l),i.set(l,o)),a.isInstancedMesh&&(a.hasEventListener("dispose",s)===!1&&a.addEventListener("dispose",s),i.get(a)!==o&&(t.update(a.instanceMatrix,r.ARRAY_BUFFER),a.instanceColor!==null&&t.update(a.instanceColor,r.ARRAY_BUFFER),i.set(a,o))),a.isSkinnedMesh){let h=a.skeleton;i.get(h)!==o&&(h.update(),i.set(h,o))}return l},dispose:function(){i=new WeakMap}}}var Xs=class extends tn{constructor(e,t,n,i,s,a,o,c,l,h){if((h=h!==void 0?h:xi)!==xi&&h!==tr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===xi&&(n=$n),n===void 0&&h===tr&&(n=yi),super(null,i,s,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:$t,this.minFilter=c!==void 0?c:$t,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Sh=new tn,bh=new Xs(1,1);bh.compareFunction=515;var wh=new zs,Eh=new fo,Th=new Vs,Pc=[],Ic=[],Uc=new Float32Array(16),Dc=new Float32Array(9),Nc=new Float32Array(4);function hr(r,e,t){let n=r[0];if(n<=0||n>0)return r;let i=e*t,s=Pc[i];if(s===void 0&&(s=new Float32Array(i),Pc[i]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function Ot(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function Ft(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function oa(r,e){let t=Ic[e];t===void 0&&(t=new Int32Array(e),Ic[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Ou(r,e){let t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Fu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;r.uniform2fv(this.addr,e),Ft(t,e)}}function Bu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)t[0]===e.r&&t[1]===e.g&&t[2]===e.b||(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ot(t,e))return;r.uniform3fv(this.addr,e),Ft(t,e)}}function zu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;r.uniform4fv(this.addr,e),Ft(t,e)}}function ku(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),Ft(t,e)}else{if(Ot(t,n))return;Nc.set(n),r.uniformMatrix2fv(this.addr,!1,Nc),Ft(t,n)}}function Hu(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),Ft(t,e)}else{if(Ot(t,n))return;Dc.set(n),r.uniformMatrix3fv(this.addr,!1,Dc),Ft(t,n)}}function Gu(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),Ft(t,e)}else{if(Ot(t,n))return;Uc.set(n),r.uniformMatrix4fv(this.addr,!1,Uc),Ft(t,n)}}function Vu(r,e){let t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function Wu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;r.uniform2iv(this.addr,e),Ft(t,e)}}function Xu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;r.uniform3iv(this.addr,e),Ft(t,e)}}function ju(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;r.uniform4iv(this.addr,e),Ft(t,e)}}function qu(r,e){let t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function Yu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;r.uniform2uiv(this.addr,e),Ft(t,e)}}function Zu(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;r.uniform3uiv(this.addr,e),Ft(t,e)}}function Ju(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;r.uniform4uiv(this.addr,e),Ft(t,e)}}function $u(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s=this.type===r.SAMPLER_2D_SHADOW?bh:Sh;t.setTexture2D(e||s,i)}function Ku(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Eh,i)}function Qu(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||Th,i)}function ed(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||wh,i)}function td(r,e){r.uniform1fv(this.addr,e)}function nd(r,e){let t=hr(e,this.size,2);r.uniform2fv(this.addr,t)}function id(r,e){let t=hr(e,this.size,3);r.uniform3fv(this.addr,t)}function rd(r,e){let t=hr(e,this.size,4);r.uniform4fv(this.addr,t)}function sd(r,e){let t=hr(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function ad(r,e){let t=hr(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function od(r,e){let t=hr(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function ld(r,e){r.uniform1iv(this.addr,e)}function cd(r,e){r.uniform2iv(this.addr,e)}function hd(r,e){r.uniform3iv(this.addr,e)}function ud(r,e){r.uniform4iv(this.addr,e)}function dd(r,e){r.uniform1uiv(this.addr,e)}function pd(r,e){r.uniform2uiv(this.addr,e)}function md(r,e){r.uniform3uiv(this.addr,e)}function fd(r,e){r.uniform4uiv(this.addr,e)}function gd(r,e,t){let n=this.cache,i=e.length,s=oa(t,i);Ot(n,s)||(r.uniform1iv(this.addr,s),Ft(n,s));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||Sh,s[a])}function vd(r,e,t){let n=this.cache,i=e.length,s=oa(t,i);Ot(n,s)||(r.uniform1iv(this.addr,s),Ft(n,s));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||Eh,s[a])}function _d(r,e,t){let n=this.cache,i=e.length,s=oa(t,i);Ot(n,s)||(r.uniform1iv(this.addr,s),Ft(n,s));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||Th,s[a])}function yd(r,e,t){let n=this.cache,i=e.length,s=oa(t,i);Ot(n,s)||(r.uniform1iv(this.addr,s),Ft(n,s));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||wh,s[a])}var _o=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=(function(i){switch(i){case 5126:return Ou;case 35664:return Fu;case 35665:return Bu;case 35666:return zu;case 35674:return ku;case 35675:return Hu;case 35676:return Gu;case 5124:case 35670:return Vu;case 35667:case 35671:return Wu;case 35668:case 35672:return Xu;case 35669:case 35673:return ju;case 5125:return qu;case 36294:return Yu;case 36295:return Zu;case 36296:return Ju;case 35678:case 36198:case 36298:case 36306:case 35682:return $u;case 35679:case 36299:case 36307:return Ku;case 35680:case 36300:case 36308:case 36293:return Qu;case 36289:case 36303:case 36311:case 36292:return ed}})(t.type)}},yo=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=(function(i){switch(i){case 5126:return td;case 35664:return nd;case 35665:return id;case 35666:return rd;case 35674:return sd;case 35675:return ad;case 35676:return od;case 5124:case 35670:return ld;case 35667:case 35671:return cd;case 35668:case 35672:return hd;case 35669:case 35673:return ud;case 5125:return dd;case 36294:return pd;case 36295:return md;case 36296:return fd;case 35678:case 36198:case 36298:case 36306:case 35682:return gd;case 35679:case 36299:case 36307:return vd;case 35680:case 36300:case 36308:case 36293:return _d;case 36289:case 36303:case 36311:case 36292:return yd}})(t.type)}},xo=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let s=0,a=i.length;s!==a;++s){let o=i[s];o.setValue(e,t[o.id],n)}}},Ja=/(\w+)(\])?(\[|\.)?/g;function Oc(r,e){r.seq.push(e),r.map[e.id]=e}function xd(r,e,t){let n=r.name,i=n.length;for(Ja.lastIndex=0;;){let s=Ja.exec(n),a=Ja.lastIndex,o=s[1],c=s[2]==="]",l=s[3];if(c&&(o|=0),l===void 0||l==="["&&a+2===i){Oc(t,l===void 0?new _o(o,r,e):new yo(o,r,e));break}{let h=t.map[o];h===void 0&&(h=new xo(o),Oc(t,h)),t=h}}}var $i=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let s=e.getActiveUniform(t,i);xd(s,e.getUniformLocation(t,s.name),this)}}setValue(e,t,n,i){let s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,a=t.length;s!==a;++s){let o=t[s],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,s=e.length;i!==s;++i){let a=e[i];a.id in t&&n.push(a)}return n}};function Fc(r,e,t){let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}var Md=37297,Sd=0;function Bc(r,e,t){let n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";let s=/ERROR: 0:(\d+)/.exec(i);if(s){let a=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+(function(o,c){let l=o.split(`
`),h=[],d=Math.max(c-6,0),u=Math.min(c+6,l.length);for(let p=d;p<u;p++){let f=p+1;h.push(`${f===c?">":" "} ${f}: ${l[p]}`)}return h.join(`
`)})(r.getShaderSource(e),a)}return i}function bd(r,e){let t=(function(n){let i=vt.getPrimaries(vt.workingColorSpace),s=vt.getPrimaries(n),a;switch(i===s?a="":i===Ds&&s===Us?a="LinearDisplayP3ToLinearSRGB":i===Us&&s===Ds&&(a="LinearSRGBToLinearDisplayP3"),n){case kn:case aa:return[a,"LinearTransferOETF"];case Rt:case cl:return[a,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[a,"LinearTransferOETF"]}})(e);return`vec4 ${r}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function wd(r,e){let t;switch(e){case Zh:t="Linear";break;case Jh:t="Reinhard";break;case $h:t="OptimizedCineon";break;case ol:t="ACESFilmic";break;case Qh:t="AgX";break;case Kh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Yi(r){return r!==""}function zc(r,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function kc(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Ed=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mo(r){return r.replace(Ed,Ad)}var Td=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Ad(r,e){let t=ht[e];if(t===void 0){let n=Td.get(e);if(n===void 0)throw new Error("Can not resolve #include <"+e+">");t=ht[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n)}return Mo(t)}var Cd=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hc(r){return r.replace(Cd,Rd)}function Rd(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function Gc(r){let e="precision "+r.precision+` float;
precision `+r.precision+" int;";return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Ld(r,e,t,n){let i=r.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,c=(function(I){let J="SHADOWMAP_TYPE_BASIC";return I.shadowMapType===oh?J="SHADOWMAP_TYPE_PCF":I.shadowMapType===al?J="SHADOWMAP_TYPE_PCF_SOFT":I.shadowMapType===On&&(J="SHADOWMAP_TYPE_VSM"),J})(t),l=(function(I){let J="ENVMAP_TYPE_CUBE";if(I.envMap)switch(I.envMapMode){case Ki:case Qi:J="ENVMAP_TYPE_CUBE";break;case sa:J="ENVMAP_TYPE_CUBE_UV"}return J})(t),h=(function(I){let J="ENVMAP_MODE_REFLECTION";return I.envMap&&I.envMapMode===Qi&&(J="ENVMAP_MODE_REFRACTION"),J})(t),d=(function(I){let J="ENVMAP_BLENDING_NONE";if(I.envMap)switch(I.combine){case lh:J="ENVMAP_BLENDING_MULTIPLY";break;case qh:J="ENVMAP_BLENDING_MIX";break;case Yh:J="ENVMAP_BLENDING_ADD"}return J})(t),u=(function(I){let J=I.envMapCubeUVHeight;if(J===null)return null;let Q=Math.log2(J)-2,me=1/J;return{texelWidth:1/(3*Math.max(Math.pow(2,Q),112)),texelHeight:me,maxMip:Q}})(t),p=t.isWebGL2?"":(function(I){return[I.extensionDerivatives||I.envMapCubeUVHeight||I.bumpMap||I.normalMapTangentSpace||I.clearcoatNormalMap||I.flatShading||I.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(I.extensionFragDepth||I.logarithmicDepthBuffer)&&I.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",I.extensionDrawBuffers&&I.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(I.extensionShaderTextureLOD||I.envMap||I.transmission)&&I.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Yi).join(`
`)})(t),f=(function(I){return[I.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Yi).join(`
`)})(t),_=(function(I){let J=[];for(let Q in I){let me=I[Q];me!==!1&&J.push("#define "+Q+" "+me)}return J.join(`
`)})(s),m=i.createProgram(),y,g,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(Yi).join(`
`),y.length>0&&(y+=`
`),g=[p,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(Yi).join(`
`),g.length>0&&(g+=`
`)):(y=[Gc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yi).join(`
`),g=[p,Gc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Qn?"#define TONE_MAPPING":"",t.toneMapping!==Qn?ht.tonemapping_pars_fragment:"",t.toneMapping!==Qn?wd("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ht.colorspace_pars_fragment,bd("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Yi).join(`
`)),a=Mo(a),a=zc(a,t),a=kc(a,t),o=Mo(o),o=zc(o,t),o=kc(o,t),a=Hc(a),o=Hc(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,y=[f,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===oc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===oc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=v+y+a,R=v+g+o,b=Fc(i,i.VERTEX_SHADER,M),A=Fc(i,i.FRAGMENT_SHADER,R);function B(I){if(r.debug.checkShaderErrors){let J=i.getProgramInfoLog(m).trim(),Q=i.getShaderInfoLog(b).trim(),me=i.getShaderInfoLog(A).trim(),Te=!0,ce=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(Te=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,m,b,A);else{let ie=Bc(i,b,"vertex"),ae=Bc(i,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Program Info Log: `+J+`
`+ie+`
`+ae)}else J!==""?console.warn("THREE.WebGLProgram: Program Info Log:",J):Q!==""&&me!==""||(ce=!1);ce&&(I.diagnostics={runnable:Te,programLog:J,vertexShader:{log:Q,prefix:y},fragmentShader:{log:me,prefix:g}})}i.deleteShader(b),i.deleteShader(A),O=new $i(i,m),H=(function(J,Q){let me={},Te=J.getProgramParameter(Q,J.ACTIVE_ATTRIBUTES);for(let ce=0;ce<Te;ce++){let ie=J.getActiveAttrib(Q,ce),ae=ie.name,Y=1;ie.type===J.FLOAT_MAT2&&(Y=2),ie.type===J.FLOAT_MAT3&&(Y=3),ie.type===J.FLOAT_MAT4&&(Y=4),me[ae]={type:ie.type,location:J.getAttribLocation(Q,ae),locationSize:Y}}return me})(i,m)}let O,H;i.attachShader(m,b),i.attachShader(m,A),t.index0AttributeName!==void 0?i.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m),this.getUniforms=function(){return O===void 0&&B(this),O},this.getAttributes=function(){return H===void 0&&B(this),H};let ne=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return ne===!1&&(ne=i.getProgramParameter(m,Md)),ne},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Sd++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=A,this}var Pd=0,So=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new bo(e),t.set(e,n)),n}},bo=class{constructor(e){this.id=Pd++,this.code=e,this.usedTimes=0}};function Id(r,e,t,n,i,s,a){let o=new Ar,c=new So,l=[],h=i.isWebGL2,d=i.logarithmicDepthBuffer,u=i.vertexTextures,p=i.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(m){return m===0?"uv":`uv${m}`}return{getParameters:function(m,y,g,v,M){let R=v.fog,b=M.geometry,A=m.isMeshStandardMaterial?v.environment:null,B=(m.isMeshStandardMaterial?t:e).get(m.envMap||A),O=B&&B.mapping===sa?B.image.height:null,H=f[m.type];m.precision!==null&&(p=i.getMaxPrecision(m.precision),p!==m.precision&&console.warn("THREE.WebGLProgram.getParameters:",m.precision,"not supported, using",p,"instead."));let ne=b.morphAttributes.position||b.morphAttributes.normal||b.morphAttributes.color,I=ne!==void 0?ne.length:0,J,Q,me,Te,ce=0;if(b.morphAttributes.position!==void 0&&(ce=1),b.morphAttributes.normal!==void 0&&(ce=2),b.morphAttributes.color!==void 0&&(ce=3),H){let xe=En[H];J=xe.vertexShader,Q=xe.fragmentShader}else J=m.vertexShader,Q=m.fragmentShader,c.update(m),me=c.getVertexShaderID(m),Te=c.getFragmentShaderID(m);let ie=r.getRenderTarget(),ae=M.isInstancedMesh===!0,Y=M.isBatchedMesh===!0,oe=!!m.map,Ee=!!m.matcap,T=!!B,w=!!m.aoMap,W=!!m.lightMap,V=!!m.bumpMap,D=!!m.normalMap,K=!!m.displacementMap,z=!!m.emissiveMap,k=!!m.metalnessMap,X=!!m.roughnessMap,re=m.anisotropy>0,he=m.clearcoat>0,S=m.iridescence>0,pe=m.sheen>0,F=m.transmission>0,j=re&&!!m.anisotropyMap,fe=he&&!!m.clearcoatMap,be=he&&!!m.clearcoatNormalMap,Ce=he&&!!m.clearcoatRoughnessMap,we=S&&!!m.iridescenceMap,Me=S&&!!m.iridescenceThicknessMap,Re=pe&&!!m.sheenColorMap,Ue=pe&&!!m.sheenRoughnessMap,Qe=!!m.specularMap,pt=!!m.specularColorMap,ze=!!m.specularIntensityMap,ut=F&&!!m.transmissionMap,nt=F&&!!m.thicknessMap,Ht=!!m.gradientMap,It=!!m.alphaMap,Qt=m.alphaTest>0,U=!!m.alphaHash,G=!!m.extensions,$=!!b.attributes.uv1,E=!!b.attributes.uv2,ge=!!b.attributes.uv3,ue=Qn;return m.toneMapped&&(ie!==null&&ie.isXRRenderTarget!==!0||(ue=r.toneMapping)),{isWebGL2:h,shaderID:H,shaderType:m.type,shaderName:m.name,vertexShader:J,fragmentShader:Q,defines:m.defines,customVertexShaderID:me,customFragmentShaderID:Te,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:p,batching:Y,instancing:ae,instancingColor:ae&&M.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:ie===null?r.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:kn,map:oe,matcap:Ee,envMap:T,envMapMode:T&&B.mapping,envMapCubeUVHeight:O,aoMap:w,lightMap:W,bumpMap:V,normalMap:D,displacementMap:u&&K,emissiveMap:z,normalMapObjectSpace:D&&m.normalMapType===1,normalMapTangentSpace:D&&m.normalMapType===0,metalnessMap:k,roughnessMap:X,anisotropy:re,anisotropyMap:j,clearcoat:he,clearcoatMap:fe,clearcoatNormalMap:be,clearcoatRoughnessMap:Ce,iridescence:S,iridescenceMap:we,iridescenceThicknessMap:Me,sheen:pe,sheenColorMap:Re,sheenRoughnessMap:Ue,specularMap:Qe,specularColorMap:pt,specularIntensityMap:ze,transmission:F,transmissionMap:ut,thicknessMap:nt,gradientMap:Ht,opaque:m.transparent===!1&&m.blending===1,alphaMap:It,alphaTest:Qt,alphaHash:U,combine:m.combine,mapUv:oe&&_(m.map.channel),aoMapUv:w&&_(m.aoMap.channel),lightMapUv:W&&_(m.lightMap.channel),bumpMapUv:V&&_(m.bumpMap.channel),normalMapUv:D&&_(m.normalMap.channel),displacementMapUv:K&&_(m.displacementMap.channel),emissiveMapUv:z&&_(m.emissiveMap.channel),metalnessMapUv:k&&_(m.metalnessMap.channel),roughnessMapUv:X&&_(m.roughnessMap.channel),anisotropyMapUv:j&&_(m.anisotropyMap.channel),clearcoatMapUv:fe&&_(m.clearcoatMap.channel),clearcoatNormalMapUv:be&&_(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&_(m.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&_(m.iridescenceMap.channel),iridescenceThicknessMapUv:Me&&_(m.iridescenceThicknessMap.channel),sheenColorMapUv:Re&&_(m.sheenColorMap.channel),sheenRoughnessMapUv:Ue&&_(m.sheenRoughnessMap.channel),specularMapUv:Qe&&_(m.specularMap.channel),specularColorMapUv:pt&&_(m.specularColorMap.channel),specularIntensityMapUv:ze&&_(m.specularIntensityMap.channel),transmissionMapUv:ut&&_(m.transmissionMap.channel),thicknessMapUv:nt&&_(m.thicknessMap.channel),alphaMapUv:It&&_(m.alphaMap.channel),vertexTangents:!!b.attributes.tangent&&(D||re),vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!b.attributes.color&&b.attributes.color.itemSize===4,vertexUv1s:$,vertexUv2s:E,vertexUv3s:ge,pointsUvs:M.isPoints===!0&&!!b.attributes.uv&&(oe||It),fog:!!R,useFog:m.fog===!0,fogExp2:R&&R.isFogExp2,flatShading:m.flatShading===!0,sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:M.isSkinnedMesh===!0,morphTargets:b.morphAttributes.position!==void 0,morphNormals:b.morphAttributes.normal!==void 0,morphColors:b.morphAttributes.color!==void 0,morphTargetsCount:I,morphTextureStride:ce,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:m.dithering,shadowMapEnabled:r.shadowMap.enabled&&g.length>0,shadowMapType:r.shadowMap.type,toneMapping:ue,useLegacyLights:r._useLegacyLights,decodeVideoTexture:oe&&m.map.isVideoTexture===!0&&vt.getTransfer(m.map.colorSpace)===bt,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===2,flipSided:m.side===jt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionDerivatives:G&&m.extensions.derivatives===!0,extensionFragDepth:G&&m.extensions.fragDepth===!0,extensionDrawBuffers:G&&m.extensions.drawBuffers===!0,extensionShaderTextureLOD:G&&m.extensions.shaderTextureLOD===!0,extensionClipCullDistance:G&&m.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()}},getProgramCacheKey:function(m){let y=[];if(m.shaderID?y.push(m.shaderID):(y.push(m.customVertexShaderID),y.push(m.customFragmentShaderID)),m.defines!==void 0)for(let g in m.defines)y.push(g),y.push(m.defines[g]);return m.isRawShaderMaterial===!1&&((function(g,v){g.push(v.precision),g.push(v.outputColorSpace),g.push(v.envMapMode),g.push(v.envMapCubeUVHeight),g.push(v.mapUv),g.push(v.alphaMapUv),g.push(v.lightMapUv),g.push(v.aoMapUv),g.push(v.bumpMapUv),g.push(v.normalMapUv),g.push(v.displacementMapUv),g.push(v.emissiveMapUv),g.push(v.metalnessMapUv),g.push(v.roughnessMapUv),g.push(v.anisotropyMapUv),g.push(v.clearcoatMapUv),g.push(v.clearcoatNormalMapUv),g.push(v.clearcoatRoughnessMapUv),g.push(v.iridescenceMapUv),g.push(v.iridescenceThicknessMapUv),g.push(v.sheenColorMapUv),g.push(v.sheenRoughnessMapUv),g.push(v.specularMapUv),g.push(v.specularColorMapUv),g.push(v.specularIntensityMapUv),g.push(v.transmissionMapUv),g.push(v.thicknessMapUv),g.push(v.combine),g.push(v.fogExp2),g.push(v.sizeAttenuation),g.push(v.morphTargetsCount),g.push(v.morphAttributeCount),g.push(v.numDirLights),g.push(v.numPointLights),g.push(v.numSpotLights),g.push(v.numSpotLightMaps),g.push(v.numHemiLights),g.push(v.numRectAreaLights),g.push(v.numDirLightShadows),g.push(v.numPointLightShadows),g.push(v.numSpotLightShadows),g.push(v.numSpotLightShadowsWithMaps),g.push(v.numLightProbes),g.push(v.shadowMapType),g.push(v.toneMapping),g.push(v.numClippingPlanes),g.push(v.numClipIntersection),g.push(v.depthPacking)})(y,m),(function(g,v){o.disableAll(),v.isWebGL2&&o.enable(0),v.supportsVertexTextures&&o.enable(1),v.instancing&&o.enable(2),v.instancingColor&&o.enable(3),v.matcap&&o.enable(4),v.envMap&&o.enable(5),v.normalMapObjectSpace&&o.enable(6),v.normalMapTangentSpace&&o.enable(7),v.clearcoat&&o.enable(8),v.iridescence&&o.enable(9),v.alphaTest&&o.enable(10),v.vertexColors&&o.enable(11),v.vertexAlphas&&o.enable(12),v.vertexUv1s&&o.enable(13),v.vertexUv2s&&o.enable(14),v.vertexUv3s&&o.enable(15),v.vertexTangents&&o.enable(16),v.anisotropy&&o.enable(17),v.alphaHash&&o.enable(18),v.batching&&o.enable(19),g.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.skinning&&o.enable(4),v.morphTargets&&o.enable(5),v.morphNormals&&o.enable(6),v.morphColors&&o.enable(7),v.premultipliedAlpha&&o.enable(8),v.shadowMapEnabled&&o.enable(9),v.useLegacyLights&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),g.push(o.mask)})(y,m),y.push(r.outputColorSpace)),y.push(m.customProgramCacheKey),y.join()},getUniforms:function(m){let y=f[m.type],g;if(y){let v=En[y];g=vu.clone(v.uniforms)}else g=m.uniforms;return g},acquireProgram:function(m,y){let g;for(let v=0,M=l.length;v<M;v++){let R=l[v];if(R.cacheKey===y){g=R,++g.usedTimes;break}}return g===void 0&&(g=new Ld(r,y,m,s),l.push(g)),g},releaseProgram:function(m){if(--m.usedTimes==0){let y=l.indexOf(m);l[y]=l[l.length-1],l.pop(),m.destroy()}},releaseShaderCache:function(m){c.remove(m)},programs:l,dispose:function(){c.dispose()}}}function Ud(){let r=new WeakMap;return{get:function(e){let t=r.get(e);return t===void 0&&(t={},r.set(e,t)),t},remove:function(e){r.delete(e)},update:function(e,t,n){r.get(e)[t]=n},dispose:function(){r=new WeakMap}}}function Dd(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function Vc(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Wc(){let r=[],e=0,t=[],n=[],i=[];function s(a,o,c,l,h,d){let u=r[e];return u===void 0?(u={id:a.id,object:a,geometry:o,material:c,groupOrder:l,renderOrder:a.renderOrder,z:h,group:d},r[e]=u):(u.id=a.id,u.object=a,u.geometry=o,u.material=c,u.groupOrder=l,u.renderOrder=a.renderOrder,u.z=h,u.group=d),e++,u}return{opaque:t,transmissive:n,transparent:i,init:function(){e=0,t.length=0,n.length=0,i.length=0},push:function(a,o,c,l,h,d){let u=s(a,o,c,l,h,d);c.transmission>0?n.push(u):c.transparent===!0?i.push(u):t.push(u)},unshift:function(a,o,c,l,h,d){let u=s(a,o,c,l,h,d);c.transmission>0?n.unshift(u):c.transparent===!0?i.unshift(u):t.unshift(u)},finish:function(){for(let a=e,o=r.length;a<o;a++){let c=r[a];if(c.id===null)break;c.id=null,c.object=null,c.geometry=null,c.material=null,c.group=null}},sort:function(a,o){t.length>1&&t.sort(a||Dd),n.length>1&&n.sort(o||Vc),i.length>1&&i.sort(o||Vc)}}}function Nd(){let r=new WeakMap;return{get:function(e,t){let n=r.get(e),i;return n===void 0?(i=new Wc,r.set(e,[i])):t>=n.length?(i=new Wc,n.push(i)):i=n[t],i},dispose:function(){r=new WeakMap}}}function Od(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new C,color:new qe};break;case"SpotLight":t={position:new C,direction:new C,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new C,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new C,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new C,halfWidth:new C,halfHeight:new C}}return r[e.id]=t,t}}}var Fd=0;function Bd(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function zd(r,e){let t=new Od,n=(function(){let c={};return{get:function(l){if(c[l.id]!==void 0)return c[l.id];let h;switch(l.type){case"DirectionalLight":case"SpotLight":h={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"PointLight":h={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve,shadowCameraNear:1,shadowCameraFar:1e3}}return c[l.id]=h,h}}})(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new C);let s=new C,a=new dt,o=new dt;return{setup:function(c,l){let h=0,d=0,u=0;for(let H=0;H<9;H++)i.probe[H].set(0,0,0);let p=0,f=0,_=0,m=0,y=0,g=0,v=0,M=0,R=0,b=0,A=0;c.sort(Bd);let B=l===!0?Math.PI:1;for(let H=0,ne=c.length;H<ne;H++){let I=c[H],J=I.color,Q=I.intensity,me=I.distance,Te=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=J.r*Q*B,d+=J.g*Q*B,u+=J.b*Q*B;else if(I.isLightProbe){for(let ce=0;ce<9;ce++)i.probe[ce].addScaledVector(I.sh.coefficients[ce],Q);A++}else if(I.isDirectionalLight){let ce=t.get(I);if(ce.color.copy(I.color).multiplyScalar(I.intensity*B),I.castShadow){let ie=I.shadow,ae=n.get(I);ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize=ie.mapSize,i.directionalShadow[p]=ae,i.directionalShadowMap[p]=Te,i.directionalShadowMatrix[p]=I.shadow.matrix,g++}i.directional[p]=ce,p++}else if(I.isSpotLight){let ce=t.get(I);ce.position.setFromMatrixPosition(I.matrixWorld),ce.color.copy(J).multiplyScalar(Q*B),ce.distance=me,ce.coneCos=Math.cos(I.angle),ce.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),ce.decay=I.decay,i.spot[_]=ce;let ie=I.shadow;if(I.map&&(i.spotLightMap[R]=I.map,R++,ie.updateMatrices(I),I.castShadow&&b++),i.spotLightMatrix[_]=ie.matrix,I.castShadow){let ae=n.get(I);ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize=ie.mapSize,i.spotShadow[_]=ae,i.spotShadowMap[_]=Te,M++}_++}else if(I.isRectAreaLight){let ce=t.get(I);ce.color.copy(J).multiplyScalar(Q),ce.halfWidth.set(.5*I.width,0,0),ce.halfHeight.set(0,.5*I.height,0),i.rectArea[m]=ce,m++}else if(I.isPointLight){let ce=t.get(I);if(ce.color.copy(I.color).multiplyScalar(I.intensity*B),ce.distance=I.distance,ce.decay=I.decay,I.castShadow){let ie=I.shadow,ae=n.get(I);ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize=ie.mapSize,ae.shadowCameraNear=ie.camera.near,ae.shadowCameraFar=ie.camera.far,i.pointShadow[f]=ae,i.pointShadowMap[f]=Te,i.pointShadowMatrix[f]=I.shadow.matrix,v++}i.point[f]=ce,f++}else if(I.isHemisphereLight){let ce=t.get(I);ce.skyColor.copy(I.color).multiplyScalar(Q*B),ce.groundColor.copy(I.groundColor).multiplyScalar(Q*B),i.hemi[y]=ce,y++}}m>0&&(e.isWebGL2?r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ae.LTC_FLOAT_1,i.rectAreaLTC2=Ae.LTC_FLOAT_2):(i.rectAreaLTC1=Ae.LTC_HALF_1,i.rectAreaLTC2=Ae.LTC_HALF_2):r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ae.LTC_FLOAT_1,i.rectAreaLTC2=Ae.LTC_FLOAT_2):r.has("OES_texture_half_float_linear")===!0?(i.rectAreaLTC1=Ae.LTC_HALF_1,i.rectAreaLTC2=Ae.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let O=i.hash;O.directionalLength===p&&O.pointLength===f&&O.spotLength===_&&O.rectAreaLength===m&&O.hemiLength===y&&O.numDirectionalShadows===g&&O.numPointShadows===v&&O.numSpotShadows===M&&O.numSpotMaps===R&&O.numLightProbes===A||(i.directional.length=p,i.spot.length=_,i.rectArea.length=m,i.point.length=f,i.hemi.length=y,i.directionalShadow.length=g,i.directionalShadowMap.length=g,i.pointShadow.length=v,i.pointShadowMap.length=v,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=g,i.pointShadowMatrix.length=v,i.spotLightMatrix.length=M+R-b,i.spotLightMap.length=R,i.numSpotLightShadowsWithMaps=b,i.numLightProbes=A,O.directionalLength=p,O.pointLength=f,O.spotLength=_,O.rectAreaLength=m,O.hemiLength=y,O.numDirectionalShadows=g,O.numPointShadows=v,O.numSpotShadows=M,O.numSpotMaps=R,O.numLightProbes=A,i.version=Fd++)},setupView:function(c,l){let h=0,d=0,u=0,p=0,f=0,_=l.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){let g=c[m];if(g.isDirectionalLight){let v=i.directional[h];v.direction.setFromMatrixPosition(g.matrixWorld),s.setFromMatrixPosition(g.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(_),h++}else if(g.isSpotLight){let v=i.spot[u];v.position.setFromMatrixPosition(g.matrixWorld),v.position.applyMatrix4(_),v.direction.setFromMatrixPosition(g.matrixWorld),s.setFromMatrixPosition(g.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(_),u++}else if(g.isRectAreaLight){let v=i.rectArea[p];v.position.setFromMatrixPosition(g.matrixWorld),v.position.applyMatrix4(_),o.identity(),a.copy(g.matrixWorld),a.premultiply(_),o.extractRotation(a),v.halfWidth.set(.5*g.width,0,0),v.halfHeight.set(0,.5*g.height,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),p++}else if(g.isPointLight){let v=i.point[d];v.position.setFromMatrixPosition(g.matrixWorld),v.position.applyMatrix4(_),d++}else if(g.isHemisphereLight){let v=i.hemi[f];v.direction.setFromMatrixPosition(g.matrixWorld),v.direction.transformDirection(_),f++}}},state:i}}function Xc(r,e){let t=new zd(r,e),n=[],i=[];return{init:function(){n.length=0,i.length=0},state:{lightsArray:n,shadowsArray:i,lights:t},setupLights:function(s){t.setup(n,s)},setupLightsView:function(s){t.setupView(n,s)},pushLight:function(s){n.push(s)},pushShadow:function(s){i.push(s)}}}function kd(r,e){let t=new WeakMap;return{get:function(n,i=0){let s=t.get(n),a;return s===void 0?(a=new Xc(r,e),t.set(n,[a])):i>=s.length?(a=new Xc(r,e),s.push(a)):a=s[i],a},dispose:function(){t=new WeakMap}}}var wo=class extends ii{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Eo=class extends ii{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Hd(r,e,t){let n=new rr,i=new ve,s=new ve,a=new xt,o=new wo({depthPacking:3201}),c=new Eo,l={},h=t.maxTextureSize,d={[ti]:jt,[jt]:ti,2:2},u=new Vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ve},radius:{value:4}},vertexShader:`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fragmentShader:`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let f=new Ct;f.setAttribute("position",new cn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new at(f,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=oh;let y=this.type;function g(b,A){let B=e.update(_);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Hn(i.x,i.y)),u.uniforms.shadow_pass.value=b.map.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,r.setRenderTarget(b.mapPass),r.clear(),r.renderBufferDirect(A,null,B,u,_,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value=b.mapSize,p.uniforms.radius.value=b.radius,r.setRenderTarget(b.map),r.clear(),r.renderBufferDirect(A,null,B,p,_,null)}function v(b,A,B,O){let H=null,ne=B.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(ne!==void 0)H=ne;else if(H=B.isPointLight===!0?c:o,r.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let I=H.uuid,J=A.uuid,Q=l[I];Q===void 0&&(Q={},l[I]=Q);let me=Q[J];me===void 0&&(me=H.clone(),Q[J]=me,A.addEventListener("dispose",R)),H=me}return H.visible=A.visible,H.wireframe=A.wireframe,H.side=O===On?A.shadowSide!==null?A.shadowSide:A.side:A.shadowSide!==null?A.shadowSide:d[A.side],H.alphaMap=A.alphaMap,H.alphaTest=A.alphaTest,H.map=A.map,H.clipShadows=A.clipShadows,H.clippingPlanes=A.clippingPlanes,H.clipIntersection=A.clipIntersection,H.displacementMap=A.displacementMap,H.displacementScale=A.displacementScale,H.displacementBias=A.displacementBias,H.wireframeLinewidth=A.wireframeLinewidth,H.linewidth=A.linewidth,B.isPointLight===!0&&H.isMeshDistanceMaterial===!0&&(r.properties.get(H).light=B),H}function M(b,A,B,O,H){if(b.visible===!1)return;if(b.layers.test(A.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&H===On)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,b.matrixWorld);let I=e.update(b),J=b.material;if(Array.isArray(J)){let Q=I.groups;for(let me=0,Te=Q.length;me<Te;me++){let ce=Q[me],ie=J[ce.materialIndex];if(ie&&ie.visible){let ae=v(b,ie,O,H);b.onBeforeShadow(r,b,A,B,I,ae,ce),r.renderBufferDirect(B,null,I,ae,b,ce),b.onAfterShadow(r,b,A,B,I,ae,ce)}}}else if(J.visible){let Q=v(b,J,O,H);b.onBeforeShadow(r,b,A,B,I,Q,null),r.renderBufferDirect(B,null,I,Q,b,null),b.onAfterShadow(r,b,A,B,I,Q,null)}}let ne=b.children;for(let I=0,J=ne.length;I<J;I++)M(ne[I],A,B,O,H)}function R(b){b.target.removeEventListener("dispose",R);for(let A in l){let B=l[A],O=b.target.uuid;O in B&&(B[O].dispose(),delete B[O])}}this.render=function(b,A,B){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;let O=r.getRenderTarget(),H=r.getActiveCubeFace(),ne=r.getActiveMipmapLevel(),I=r.state;I.setBlending(0),I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);let J=y!==On&&this.type===On,Q=y===On&&this.type!==On;for(let me=0,Te=b.length;me<Te;me++){let ce=b[me],ie=ce.shadow;if(ie===void 0){console.warn("THREE.WebGLShadowMap:",ce,"has no shadow.");continue}if(ie.autoUpdate===!1&&ie.needsUpdate===!1)continue;i.copy(ie.mapSize);let ae=ie.getFrameExtents();if(i.multiply(ae),s.copy(ie.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/ae.x),i.x=s.x*ae.x,ie.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/ae.y),i.y=s.y*ae.y,ie.mapSize.y=s.y)),ie.map===null||J===!0||Q===!0){let oe=this.type!==On?{minFilter:$t,magFilter:$t}:{};ie.map!==null&&ie.map.dispose(),ie.map=new Hn(i.x,i.y,oe),ie.map.texture.name=ce.name+".shadowMap",ie.camera.updateProjectionMatrix()}r.setRenderTarget(ie.map),r.clear();let Y=ie.getViewportCount();for(let oe=0;oe<Y;oe++){let Ee=ie.getViewport(oe);a.set(s.x*Ee.x,s.y*Ee.y,s.x*Ee.z,s.y*Ee.w),I.viewport(a),ie.updateMatrices(ce,oe),n=ie.getFrustum(),M(A,B,ie.camera,ce,this.type)}ie.isPointLightShadow!==!0&&this.type===On&&g(ie,B),ie.needsUpdate=!1}y=this.type,m.needsUpdate=!1,r.setRenderTarget(O,H,ne)}}function Gd(r,e,t){let n=t.isWebGL2,i=new function(){let S=!1,pe=new xt,F=null,j=new xt(0,0,0,0);return{setMask:function(fe){F===fe||S||(r.colorMask(fe,fe,fe,fe),F=fe)},setLocked:function(fe){S=fe},setClear:function(fe,be,Ce,we,Me){Me===!0&&(fe*=we,be*=we,Ce*=we),pe.set(fe,be,Ce,we),j.equals(pe)===!1&&(r.clearColor(fe,be,Ce,we),j.copy(pe))},reset:function(){S=!1,F=null,j.set(-1,0,0,0)}}},s=new function(){let S=!1,pe=null,F=null,j=null;return{setTest:function(fe){fe?V(r.DEPTH_TEST):D(r.DEPTH_TEST)},setMask:function(fe){pe===fe||S||(r.depthMask(fe),pe=fe)},setFunc:function(fe){if(F!==fe){switch(fe){case 0:r.depthFunc(r.NEVER);break;case 1:r.depthFunc(r.ALWAYS);break;case 2:r.depthFunc(r.LESS);break;case 3:default:r.depthFunc(r.LEQUAL);break;case 4:r.depthFunc(r.EQUAL);break;case 5:r.depthFunc(r.GEQUAL);break;case 6:r.depthFunc(r.GREATER);break;case 7:r.depthFunc(r.NOTEQUAL)}F=fe}},setLocked:function(fe){S=fe},setClear:function(fe){j!==fe&&(r.clearDepth(fe),j=fe)},reset:function(){S=!1,pe=null,F=null,j=null}}},a=new function(){let S=!1,pe=null,F=null,j=null,fe=null,be=null,Ce=null,we=null,Me=null;return{setTest:function(Re){S||(Re?V(r.STENCIL_TEST):D(r.STENCIL_TEST))},setMask:function(Re){pe===Re||S||(r.stencilMask(Re),pe=Re)},setFunc:function(Re,Ue,Qe){F===Re&&j===Ue&&fe===Qe||(r.stencilFunc(Re,Ue,Qe),F=Re,j=Ue,fe=Qe)},setOp:function(Re,Ue,Qe){be===Re&&Ce===Ue&&we===Qe||(r.stencilOp(Re,Ue,Qe),be=Re,Ce=Ue,we=Qe)},setLocked:function(Re){S=Re},setClear:function(Re){Me!==Re&&(r.clearStencil(Re),Me=Re)},reset:function(){S=!1,pe=null,F=null,j=null,fe=null,be=null,Ce=null,we=null,Me=null}}},o=new WeakMap,c=new WeakMap,l={},h={},d=new WeakMap,u=[],p=null,f=!1,_=null,m=null,y=null,g=null,v=null,M=null,R=null,b=new qe(0,0,0),A=0,B=!1,O=null,H=null,ne=null,I=null,J=null,Q=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),me=!1,Te=0,ce=r.getParameter(r.VERSION);ce.indexOf("WebGL")!==-1?(Te=parseFloat(/^WebGL (\d)/.exec(ce)[1]),me=Te>=1):ce.indexOf("OpenGL ES")!==-1&&(Te=parseFloat(/^OpenGL ES (\d)/.exec(ce)[1]),me=Te>=2);let ie=null,ae={},Y=r.getParameter(r.SCISSOR_BOX),oe=r.getParameter(r.VIEWPORT),Ee=new xt().fromArray(Y),T=new xt().fromArray(oe);function w(S,pe,F,j){let fe=new Uint8Array(4),be=r.createTexture();r.bindTexture(S,be),r.texParameteri(S,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(S,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Ce=0;Ce<F;Ce++)!n||S!==r.TEXTURE_3D&&S!==r.TEXTURE_2D_ARRAY?r.texImage2D(pe+Ce,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,fe):r.texImage3D(pe,0,r.RGBA,1,1,j,0,r.RGBA,r.UNSIGNED_BYTE,fe);return be}let W={};function V(S){l[S]!==!0&&(r.enable(S),l[S]=!0)}function D(S){l[S]!==!1&&(r.disable(S),l[S]=!1)}W[r.TEXTURE_2D]=w(r.TEXTURE_2D,r.TEXTURE_2D,1),W[r.TEXTURE_CUBE_MAP]=w(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(W[r.TEXTURE_2D_ARRAY]=w(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),W[r.TEXTURE_3D]=w(r.TEXTURE_3D,r.TEXTURE_3D,1,1)),i.setClear(0,0,0,1),s.setClear(1),a.setClear(0),V(r.DEPTH_TEST),s.setFunc(3),X(!1),re(1),V(r.CULL_FACE),k(0);let K={[mi]:r.FUNC_ADD,101:r.FUNC_SUBTRACT,102:r.FUNC_REVERSE_SUBTRACT};if(n)K[103]=r.MIN,K[104]=r.MAX;else{let S=e.get("EXT_blend_minmax");S!==null&&(K[103]=S.MIN_EXT,K[104]=S.MAX_EXT)}let z={200:r.ZERO,201:r.ONE,202:r.SRC_COLOR,[so]:r.SRC_ALPHA,210:r.SRC_ALPHA_SATURATE,208:r.DST_COLOR,206:r.DST_ALPHA,203:r.ONE_MINUS_SRC_COLOR,[ao]:r.ONE_MINUS_SRC_ALPHA,209:r.ONE_MINUS_DST_COLOR,207:r.ONE_MINUS_DST_ALPHA,211:r.CONSTANT_COLOR,212:r.ONE_MINUS_CONSTANT_COLOR,213:r.CONSTANT_ALPHA,214:r.ONE_MINUS_CONSTANT_ALPHA};function k(S,pe,F,j,fe,be,Ce,we,Me,Re){if(S!==0){if(f===!1&&(V(r.BLEND),f=!0),S===5)fe=fe||pe,be=be||F,Ce=Ce||j,pe===m&&fe===v||(r.blendEquationSeparate(K[pe],K[fe]),m=pe,v=fe),F===y&&j===g&&be===M&&Ce===R||(r.blendFuncSeparate(z[F],z[j],z[be],z[Ce]),y=F,g=j,M=be,R=Ce),we.equals(b)!==!1&&Me===A||(r.blendColor(we.r,we.g,we.b,Me),b.copy(we),A=Me),_=S,B=!1;else if(S!==_||Re!==B){if(m===mi&&v===mi||(r.blendEquation(r.FUNC_ADD),m=mi,v=mi),Re)switch(S){case 1:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case 2:r.blendFunc(r.ONE,r.ONE);break;case 3:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case 4:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",S)}else switch(S){case 1:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case 2:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case 3:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case 4:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",S)}y=null,g=null,M=null,R=null,b.set(0,0,0),A=0,_=S,B=Re}}else f===!0&&(D(r.BLEND),f=!1)}function X(S){O!==S&&(S?r.frontFace(r.CW):r.frontFace(r.CCW),O=S)}function re(S){S!==0?(V(r.CULL_FACE),S!==H&&(S===1?r.cullFace(r.BACK):S===2?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):D(r.CULL_FACE),H=S}function he(S,pe,F){S?(V(r.POLYGON_OFFSET_FILL),I===pe&&J===F||(r.polygonOffset(pe,F),I=pe,J=F)):D(r.POLYGON_OFFSET_FILL)}return{buffers:{color:i,depth:s,stencil:a},enable:V,disable:D,bindFramebuffer:function(S,pe){return h[S]!==pe&&(r.bindFramebuffer(S,pe),h[S]=pe,n&&(S===r.DRAW_FRAMEBUFFER&&(h[r.FRAMEBUFFER]=pe),S===r.FRAMEBUFFER&&(h[r.DRAW_FRAMEBUFFER]=pe)),!0)},drawBuffers:function(S,pe){let F=u,j=!1;if(S)if(F=d.get(pe),F===void 0&&(F=[],d.set(pe,F)),S.isWebGLMultipleRenderTargets){let fe=S.texture;if(F.length!==fe.length||F[0]!==r.COLOR_ATTACHMENT0){for(let be=0,Ce=fe.length;be<Ce;be++)F[be]=r.COLOR_ATTACHMENT0+be;F.length=fe.length,j=!0}}else F[0]!==r.COLOR_ATTACHMENT0&&(F[0]=r.COLOR_ATTACHMENT0,j=!0);else F[0]!==r.BACK&&(F[0]=r.BACK,j=!0);j&&(t.isWebGL2?r.drawBuffers(F):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(F))},useProgram:function(S){return p!==S&&(r.useProgram(S),p=S,!0)},setBlending:k,setMaterial:function(S,pe){S.side===2?D(r.CULL_FACE):V(r.CULL_FACE);let F=S.side===jt;pe&&(F=!F),X(F),S.blending===1&&S.transparent===!1?k(0):k(S.blending,S.blendEquation,S.blendSrc,S.blendDst,S.blendEquationAlpha,S.blendSrcAlpha,S.blendDstAlpha,S.blendColor,S.blendAlpha,S.premultipliedAlpha),s.setFunc(S.depthFunc),s.setTest(S.depthTest),s.setMask(S.depthWrite),i.setMask(S.colorWrite);let j=S.stencilWrite;a.setTest(j),j&&(a.setMask(S.stencilWriteMask),a.setFunc(S.stencilFunc,S.stencilRef,S.stencilFuncMask),a.setOp(S.stencilFail,S.stencilZFail,S.stencilZPass)),he(S.polygonOffset,S.polygonOffsetFactor,S.polygonOffsetUnits),S.alphaToCoverage===!0?V(r.SAMPLE_ALPHA_TO_COVERAGE):D(r.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:X,setCullFace:re,setLineWidth:function(S){S!==ne&&(me&&r.lineWidth(S),ne=S)},setPolygonOffset:he,setScissorTest:function(S){S?V(r.SCISSOR_TEST):D(r.SCISSOR_TEST)},activeTexture:function(S){S===void 0&&(S=r.TEXTURE0+Q-1),ie!==S&&(r.activeTexture(S),ie=S)},bindTexture:function(S,pe,F){F===void 0&&(F=ie===null?r.TEXTURE0+Q-1:ie);let j=ae[F];j===void 0&&(j={type:void 0,texture:void 0},ae[F]=j),j.type===S&&j.texture===pe||(ie!==F&&(r.activeTexture(F),ie=F),r.bindTexture(S,pe||W[S]),j.type=S,j.texture=pe)},unbindTexture:function(){let S=ae[ie];S!==void 0&&S.type!==void 0&&(r.bindTexture(S.type,null),S.type=void 0,S.texture=void 0)},compressedTexImage2D:function(){try{r.compressedTexImage2D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},compressedTexImage3D:function(){try{r.compressedTexImage3D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},texImage2D:function(){try{r.texImage2D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},texImage3D:function(){try{r.texImage3D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},updateUBOMapping:function(S,pe){let F=c.get(pe);F===void 0&&(F=new WeakMap,c.set(pe,F));let j=F.get(S);j===void 0&&(j=r.getUniformBlockIndex(pe,S.name),F.set(S,j))},uniformBlockBinding:function(S,pe){let F=c.get(pe).get(S);o.get(pe)!==F&&(r.uniformBlockBinding(pe,F,S.__bindingPointIndex),o.set(pe,F))},texStorage2D:function(){try{r.texStorage2D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},texStorage3D:function(){try{r.texStorage3D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},texSubImage2D:function(){try{r.texSubImage2D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},texSubImage3D:function(){try{r.texSubImage3D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},compressedTexSubImage2D:function(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},compressedTexSubImage3D:function(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(S){console.error("THREE.WebGLState:",S)}},scissor:function(S){Ee.equals(S)===!1&&(r.scissor(S.x,S.y,S.z,S.w),Ee.copy(S))},viewport:function(S){T.equals(S)===!1&&(r.viewport(S.x,S.y,S.z,S.w),T.copy(S))},reset:function(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),n===!0&&(r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null)),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),l={},ie=null,ae={},h={},d=new WeakMap,u=[],p=null,f=!1,_=null,m=null,y=null,g=null,v=null,M=null,R=null,b=new qe(0,0,0),A=0,B=!1,O=null,H=null,ne=null,I=null,J=null,Ee.set(0,0,r.canvas.width,r.canvas.height),T.set(0,0,r.canvas.width,r.canvas.height),i.reset(),s.reset(),a.reset()}}}function Vd(r,e,t,n,i,s,a){let o=i.isWebGL2,c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator<"u"&&/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,d,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(T,w){return p?new OffscreenCanvas(T,w):Os("canvas")}function _(T,w,W,V){let D=1;if((T.width>V||T.height>V)&&(D=V/Math.max(T.width,T.height)),D<1||w===!0){if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap){let K=w?po:Math.floor,z=K(D*T.width),k=K(D*T.height);d===void 0&&(d=f(z,k));let X=W?f(z,k):d;return X.width=z,X.height=k,X.getContext("2d").drawImage(T,0,0,z,k),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+T.width+"x"+T.height+") to ("+z+"x"+k+")."),X}return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+T.width+"x"+T.height+")."),T}return T}function m(T){return lc(T.width)&&lc(T.height)}function y(T,w){return T.generateMipmaps&&w&&T.minFilter!==$t&&T.minFilter!==yn}function g(T){r.generateMipmap(T)}function v(T,w,W,V,D=!1){if(o===!1)return w;if(T!==null){if(r[T]!==void 0)return r[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let K=w;if(w===r.RED&&(W===r.FLOAT&&(K=r.R32F),W===r.HALF_FLOAT&&(K=r.R16F),W===r.UNSIGNED_BYTE&&(K=r.R8)),w===r.RED_INTEGER&&(W===r.UNSIGNED_BYTE&&(K=r.R8UI),W===r.UNSIGNED_SHORT&&(K=r.R16UI),W===r.UNSIGNED_INT&&(K=r.R32UI),W===r.BYTE&&(K=r.R8I),W===r.SHORT&&(K=r.R16I),W===r.INT&&(K=r.R32I)),w===r.RG&&(W===r.FLOAT&&(K=r.RG32F),W===r.HALF_FLOAT&&(K=r.RG16F),W===r.UNSIGNED_BYTE&&(K=r.RG8)),w===r.RGBA){let z=D?Is:vt.getTransfer(V);W===r.FLOAT&&(K=r.RGBA32F),W===r.HALF_FLOAT&&(K=r.RGBA16F),W===r.UNSIGNED_BYTE&&(K=z===bt?r.SRGB8_ALPHA8:r.RGBA8),W===r.UNSIGNED_SHORT_4_4_4_4&&(K=r.RGBA4),W===r.UNSIGNED_SHORT_5_5_5_1&&(K=r.RGB5_A1)}return K!==r.R16F&&K!==r.R32F&&K!==r.RG16F&&K!==r.RG32F&&K!==r.RGBA16F&&K!==r.RGBA32F||e.get("EXT_color_buffer_float"),K}function M(T,w,W){return y(T,W)===!0||T.isFramebufferTexture&&T.minFilter!==$t&&T.minFilter!==yn?Math.log2(Math.max(w.width,w.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?w.mipmaps.length:1}function R(T){return T===$t||T===Pl||T===Ma?r.NEAREST:r.LINEAR}function b(T){let w=T.target;w.removeEventListener("dispose",b),(function(W){let V=n.get(W);if(V.__webglInit===void 0)return;let D=W.source,K=u.get(D);if(K){let z=K[V.__cacheKey];z.usedTimes--,z.usedTimes===0&&B(W),Object.keys(K).length===0&&u.delete(D)}n.remove(W)})(w),w.isVideoTexture&&h.delete(w)}function A(T){let w=T.target;w.removeEventListener("dispose",A),(function(W){let V=W.texture,D=n.get(W),K=n.get(V);if(K.__webglTexture!==void 0&&(r.deleteTexture(K.__webglTexture),a.memory.textures--),W.depthTexture&&W.depthTexture.dispose(),W.isWebGLCubeRenderTarget)for(let z=0;z<6;z++){if(Array.isArray(D.__webglFramebuffer[z]))for(let k=0;k<D.__webglFramebuffer[z].length;k++)r.deleteFramebuffer(D.__webglFramebuffer[z][k]);else r.deleteFramebuffer(D.__webglFramebuffer[z]);D.__webglDepthbuffer&&r.deleteRenderbuffer(D.__webglDepthbuffer[z])}else{if(Array.isArray(D.__webglFramebuffer))for(let z=0;z<D.__webglFramebuffer.length;z++)r.deleteFramebuffer(D.__webglFramebuffer[z]);else r.deleteFramebuffer(D.__webglFramebuffer);if(D.__webglDepthbuffer&&r.deleteRenderbuffer(D.__webglDepthbuffer),D.__webglMultisampledFramebuffer&&r.deleteFramebuffer(D.__webglMultisampledFramebuffer),D.__webglColorRenderbuffer)for(let z=0;z<D.__webglColorRenderbuffer.length;z++)D.__webglColorRenderbuffer[z]&&r.deleteRenderbuffer(D.__webglColorRenderbuffer[z]);D.__webglDepthRenderbuffer&&r.deleteRenderbuffer(D.__webglDepthRenderbuffer)}if(W.isWebGLMultipleRenderTargets)for(let z=0,k=V.length;z<k;z++){let X=n.get(V[z]);X.__webglTexture&&(r.deleteTexture(X.__webglTexture),a.memory.textures--),n.remove(V[z])}n.remove(V),n.remove(W)})(w)}function B(T){let w=n.get(T);r.deleteTexture(w.__webglTexture);let W=T.source;delete u.get(W)[w.__cacheKey],a.memory.textures--}let O=0;function H(T,w){let W=n.get(T);if(T.isVideoTexture&&(function(V){let D=a.render.frame;h.get(V)!==D&&(h.set(V,D),V.update())})(T),T.isRenderTargetTexture===!1&&T.version>0&&W.__version!==T.version){let V=T.image;if(V===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else{if(V.complete!==!1)return void Te(W,T,w);console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete")}}t.bindTexture(r.TEXTURE_2D,W.__webglTexture,r.TEXTURE0+w)}let ne={[er]:r.REPEAT,[Bn]:r.CLAMP_TO_EDGE,[co]:r.MIRRORED_REPEAT},I={[$t]:r.NEAREST,[Pl]:r.NEAREST_MIPMAP_NEAREST,[Ma]:r.NEAREST_MIPMAP_LINEAR,[yn]:r.LINEAR,[eu]:r.LINEAR_MIPMAP_NEAREST,[Rs]:r.LINEAR_MIPMAP_LINEAR},J={512:r.NEVER,519:r.ALWAYS,513:r.LESS,515:r.LEQUAL,514:r.EQUAL,518:r.GEQUAL,516:r.GREATER,517:r.NOTEQUAL};function Q(T,w,W){if(W?(r.texParameteri(T,r.TEXTURE_WRAP_S,ne[w.wrapS]),r.texParameteri(T,r.TEXTURE_WRAP_T,ne[w.wrapT]),T!==r.TEXTURE_3D&&T!==r.TEXTURE_2D_ARRAY||r.texParameteri(T,r.TEXTURE_WRAP_R,ne[w.wrapR]),r.texParameteri(T,r.TEXTURE_MAG_FILTER,I[w.magFilter]),r.texParameteri(T,r.TEXTURE_MIN_FILTER,I[w.minFilter])):(r.texParameteri(T,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(T,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),T!==r.TEXTURE_3D&&T!==r.TEXTURE_2D_ARRAY||r.texParameteri(T,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE),w.wrapS===Bn&&w.wrapT===Bn||console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),r.texParameteri(T,r.TEXTURE_MAG_FILTER,R(w.magFilter)),r.texParameteri(T,r.TEXTURE_MIN_FILTER,R(w.minFilter)),w.minFilter!==$t&&w.minFilter!==yn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(r.texParameteri(T,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(T,r.TEXTURE_COMPARE_FUNC,J[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){let V=e.get("EXT_texture_filter_anisotropic");if(w.magFilter===$t||w.minFilter!==Ma&&w.minFilter!==Rs||w.type===Kn&&e.has("OES_texture_float_linear")===!1||o===!1&&w.type===Tr&&e.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||n.get(w).__currentAnisotropy)&&(r.texParameterf(T,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,i.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy)}}function me(T,w){let W=!1;T.__webglInit===void 0&&(T.__webglInit=!0,w.addEventListener("dispose",b));let V=w.source,D=u.get(V);D===void 0&&(D={},u.set(V,D));let K=(function(z){let k=[];return k.push(z.wrapS),k.push(z.wrapT),k.push(z.wrapR||0),k.push(z.magFilter),k.push(z.minFilter),k.push(z.anisotropy),k.push(z.internalFormat),k.push(z.format),k.push(z.type),k.push(z.generateMipmaps),k.push(z.premultiplyAlpha),k.push(z.flipY),k.push(z.unpackAlignment),k.push(z.colorSpace),k.join()})(w);if(K!==T.__cacheKey){D[K]===void 0&&(D[K]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,W=!0),D[K].usedTimes++;let z=D[T.__cacheKey];z!==void 0&&(D[T.__cacheKey].usedTimes--,z.usedTimes===0&&B(w)),T.__cacheKey=K,T.__webglTexture=D[K].texture}return W}function Te(T,w,W){let V=r.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(V=r.TEXTURE_2D_ARRAY),w.isData3DTexture&&(V=r.TEXTURE_3D);let D=me(T,w),K=w.source;t.bindTexture(V,T.__webglTexture,r.TEXTURE0+W);let z=n.get(K);if(K.version!==z.__version||D===!0){t.activeTexture(r.TEXTURE0+W);let k=vt.getPrimaries(vt.workingColorSpace),X=w.colorSpace===An?null:vt.getPrimaries(w.colorSpace),re=w.colorSpace===An||k===X?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,w.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,w.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let he=(function(Ue){return!o&&(Ue.wrapS!==Bn||Ue.wrapT!==Bn||Ue.minFilter!==$t&&Ue.minFilter!==yn)})(w)&&m(w.image)===!1,S=_(w.image,he,!1,i.maxTextureSize);S=Ee(w,S);let pe=m(S)||o,F=s.convert(w.format,w.colorSpace),j,fe=s.convert(w.type),be=v(w.internalFormat,F,fe,w.colorSpace,w.isVideoTexture);Q(V,w,pe);let Ce=w.mipmaps,we=o&&w.isVideoTexture!==!0&&be!==gh,Me=z.__version===void 0||D===!0,Re=M(w,S,pe);if(w.isDepthTexture)be=r.DEPTH_COMPONENT,o?be=w.type===Kn?r.DEPTH_COMPONENT32F:w.type===$n?r.DEPTH_COMPONENT24:w.type===yi?r.DEPTH24_STENCIL8:r.DEPTH_COMPONENT16:w.type===Kn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===xi&&be===r.DEPTH_COMPONENT&&w.type!==ll&&w.type!==$n&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=$n,fe=s.convert(w.type)),w.format===tr&&be===r.DEPTH_COMPONENT&&(be=r.DEPTH_STENCIL,w.type!==yi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=yi,fe=s.convert(w.type))),Me&&(we?t.texStorage2D(r.TEXTURE_2D,1,be,S.width,S.height):t.texImage2D(r.TEXTURE_2D,0,be,S.width,S.height,0,F,fe,null));else if(w.isDataTexture)if(Ce.length>0&&pe){we&&Me&&t.texStorage2D(r.TEXTURE_2D,Re,be,Ce[0].width,Ce[0].height);for(let Ue=0,Qe=Ce.length;Ue<Qe;Ue++)j=Ce[Ue],we?t.texSubImage2D(r.TEXTURE_2D,Ue,0,0,j.width,j.height,F,fe,j.data):t.texImage2D(r.TEXTURE_2D,Ue,be,j.width,j.height,0,F,fe,j.data);w.generateMipmaps=!1}else we?(Me&&t.texStorage2D(r.TEXTURE_2D,Re,be,S.width,S.height),t.texSubImage2D(r.TEXTURE_2D,0,0,0,S.width,S.height,F,fe,S.data)):t.texImage2D(r.TEXTURE_2D,0,be,S.width,S.height,0,F,fe,S.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){we&&Me&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Re,be,Ce[0].width,Ce[0].height,S.depth);for(let Ue=0,Qe=Ce.length;Ue<Qe;Ue++)j=Ce[Ue],w.format!==Tn?F!==null?we?t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,Ue,0,0,0,j.width,j.height,S.depth,F,j.data,0,0):t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,Ue,be,j.width,j.height,S.depth,0,j.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):we?t.texSubImage3D(r.TEXTURE_2D_ARRAY,Ue,0,0,0,j.width,j.height,S.depth,F,fe,j.data):t.texImage3D(r.TEXTURE_2D_ARRAY,Ue,be,j.width,j.height,S.depth,0,F,fe,j.data)}else{we&&Me&&t.texStorage2D(r.TEXTURE_2D,Re,be,Ce[0].width,Ce[0].height);for(let Ue=0,Qe=Ce.length;Ue<Qe;Ue++)j=Ce[Ue],w.format!==Tn?F!==null?we?t.compressedTexSubImage2D(r.TEXTURE_2D,Ue,0,0,j.width,j.height,F,j.data):t.compressedTexImage2D(r.TEXTURE_2D,Ue,be,j.width,j.height,0,j.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):we?t.texSubImage2D(r.TEXTURE_2D,Ue,0,0,j.width,j.height,F,fe,j.data):t.texImage2D(r.TEXTURE_2D,Ue,be,j.width,j.height,0,F,fe,j.data)}else if(w.isDataArrayTexture)we?(Me&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Re,be,S.width,S.height,S.depth),t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,S.width,S.height,S.depth,F,fe,S.data)):t.texImage3D(r.TEXTURE_2D_ARRAY,0,be,S.width,S.height,S.depth,0,F,fe,S.data);else if(w.isData3DTexture)we?(Me&&t.texStorage3D(r.TEXTURE_3D,Re,be,S.width,S.height,S.depth),t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,S.width,S.height,S.depth,F,fe,S.data)):t.texImage3D(r.TEXTURE_3D,0,be,S.width,S.height,S.depth,0,F,fe,S.data);else if(w.isFramebufferTexture){if(Me)if(we)t.texStorage2D(r.TEXTURE_2D,Re,be,S.width,S.height);else{let Ue=S.width,Qe=S.height;for(let pt=0;pt<Re;pt++)t.texImage2D(r.TEXTURE_2D,pt,be,Ue,Qe,0,F,fe,null),Ue>>=1,Qe>>=1}}else if(Ce.length>0&&pe){we&&Me&&t.texStorage2D(r.TEXTURE_2D,Re,be,Ce[0].width,Ce[0].height);for(let Ue=0,Qe=Ce.length;Ue<Qe;Ue++)j=Ce[Ue],we?t.texSubImage2D(r.TEXTURE_2D,Ue,0,0,F,fe,j):t.texImage2D(r.TEXTURE_2D,Ue,be,F,fe,j);w.generateMipmaps=!1}else we?(Me&&t.texStorage2D(r.TEXTURE_2D,Re,be,S.width,S.height),t.texSubImage2D(r.TEXTURE_2D,0,0,0,F,fe,S)):t.texImage2D(r.TEXTURE_2D,0,be,F,fe,S);y(w,pe)&&g(V),z.__version=K.version,w.onUpdate&&w.onUpdate(w)}T.__version=w.version}function ce(T,w,W,V,D,K){let z=s.convert(W.format,W.colorSpace),k=s.convert(W.type),X=v(W.internalFormat,z,k,W.colorSpace);if(!n.get(w).__hasExternalTextures){let re=Math.max(1,w.width>>K),he=Math.max(1,w.height>>K);D===r.TEXTURE_3D||D===r.TEXTURE_2D_ARRAY?t.texImage3D(D,K,X,re,he,w.depth,0,z,k,null):t.texImage2D(D,K,X,re,he,0,z,k,null)}t.bindFramebuffer(r.FRAMEBUFFER,T),oe(w)?c.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,V,D,n.get(W).__webglTexture,0,Y(w)):(D===r.TEXTURE_2D||D>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&D<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,V,D,n.get(W).__webglTexture,K),t.bindFramebuffer(r.FRAMEBUFFER,null)}function ie(T,w,W){if(r.bindRenderbuffer(r.RENDERBUFFER,T),w.depthBuffer&&!w.stencilBuffer){let V=o===!0?r.DEPTH_COMPONENT24:r.DEPTH_COMPONENT16;if(W||oe(w)){let D=w.depthTexture;D&&D.isDepthTexture&&(D.type===Kn?V=r.DEPTH_COMPONENT32F:D.type===$n&&(V=r.DEPTH_COMPONENT24));let K=Y(w);oe(w)?c.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,K,V,w.width,w.height):r.renderbufferStorageMultisample(r.RENDERBUFFER,K,V,w.width,w.height)}else r.renderbufferStorage(r.RENDERBUFFER,V,w.width,w.height);r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,T)}else if(w.depthBuffer&&w.stencilBuffer){let V=Y(w);W&&oe(w)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,V,r.DEPTH24_STENCIL8,w.width,w.height):oe(w)?c.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,V,r.DEPTH24_STENCIL8,w.width,w.height):r.renderbufferStorage(r.RENDERBUFFER,r.DEPTH_STENCIL,w.width,w.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.RENDERBUFFER,T)}else{let V=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let D=0;D<V.length;D++){let K=V[D],z=s.convert(K.format,K.colorSpace),k=s.convert(K.type),X=v(K.internalFormat,z,k,K.colorSpace),re=Y(w);W&&oe(w)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,re,X,w.width,w.height):oe(w)?c.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,re,X,w.width,w.height):r.renderbufferStorage(r.RENDERBUFFER,X,w.width,w.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function ae(T){let w=n.get(T),W=T.isWebGLCubeRenderTarget===!0;if(T.depthTexture&&!w.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");(function(V,D){if(D&&D.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,V),!D.depthTexture||!D.depthTexture.isDepthTexture)throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");n.get(D.depthTexture).__webglTexture&&D.depthTexture.image.width===D.width&&D.depthTexture.image.height===D.height||(D.depthTexture.image.width=D.width,D.depthTexture.image.height=D.height,D.depthTexture.needsUpdate=!0),H(D.depthTexture,0);let K=n.get(D.depthTexture).__webglTexture,z=Y(D);if(D.depthTexture.format===xi)oe(D)?c.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,K,0,z):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,K,0);else{if(D.depthTexture.format!==tr)throw new Error("Unknown depthTexture format");oe(D)?c.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,K,0,z):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,K,0)}})(w.__webglFramebuffer,T)}else if(W){w.__webglDepthbuffer=[];for(let V=0;V<6;V++)t.bindFramebuffer(r.FRAMEBUFFER,w.__webglFramebuffer[V]),w.__webglDepthbuffer[V]=r.createRenderbuffer(),ie(w.__webglDepthbuffer[V],T,!1)}else t.bindFramebuffer(r.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=r.createRenderbuffer(),ie(w.__webglDepthbuffer,T,!1);t.bindFramebuffer(r.FRAMEBUFFER,null)}function Y(T){return Math.min(i.maxSamples,T.samples)}function oe(T){let w=n.get(T);return o&&T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ee(T,w){let W=T.colorSpace,V=T.format,D=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||T.format===ho||W!==kn&&W!==An&&(vt.getTransfer(W)===bt?o===!1?e.has("EXT_sRGB")===!0&&V===Tn?(T.format=ho,T.minFilter=yn,T.generateMipmaps=!1):w=Fs.sRGBToLinear(w):V===Tn&&D===_i||console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),w}this.allocateTextureUnit=function(){let T=O;return T>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+i.maxTextures),O+=1,T},this.resetTextureUnits=function(){O=0},this.setTexture2D=H,this.setTexture2DArray=function(T,w){let W=n.get(T);T.version>0&&W.__version!==T.version?Te(W,T,w):t.bindTexture(r.TEXTURE_2D_ARRAY,W.__webglTexture,r.TEXTURE0+w)},this.setTexture3D=function(T,w){let W=n.get(T);T.version>0&&W.__version!==T.version?Te(W,T,w):t.bindTexture(r.TEXTURE_3D,W.__webglTexture,r.TEXTURE0+w)},this.setTextureCube=function(T,w){let W=n.get(T);T.version>0&&W.__version!==T.version?(function(V,D,K){if(D.image.length!==6)return;let z=me(V,D),k=D.source;t.bindTexture(r.TEXTURE_CUBE_MAP,V.__webglTexture,r.TEXTURE0+K);let X=n.get(k);if(k.version!==X.__version||z===!0){t.activeTexture(r.TEXTURE0+K);let re=vt.getPrimaries(vt.workingColorSpace),he=D.colorSpace===An?null:vt.getPrimaries(D.colorSpace),S=D.colorSpace===An||re===he?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,D.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,D.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,S);let pe=D.isCompressedTexture||D.image[0].isCompressedTexture,F=D.image[0]&&D.image[0].isDataTexture,j=[];for(let ze=0;ze<6;ze++)j[ze]=pe||F?F?D.image[ze].image:D.image[ze]:_(D.image[ze],!1,!0,i.maxCubemapSize),j[ze]=Ee(D,j[ze]);let fe=j[0],be=m(fe)||o,Ce=s.convert(D.format,D.colorSpace),we=s.convert(D.type),Me=v(D.internalFormat,Ce,we,D.colorSpace),Re=o&&D.isVideoTexture!==!0,Ue=X.__version===void 0||z===!0,Qe,pt=M(D,fe,be);if(Q(r.TEXTURE_CUBE_MAP,D,be),pe){Re&&Ue&&t.texStorage2D(r.TEXTURE_CUBE_MAP,pt,Me,fe.width,fe.height);for(let ze=0;ze<6;ze++){Qe=j[ze].mipmaps;for(let ut=0;ut<Qe.length;ut++){let nt=Qe[ut];D.format!==Tn?Ce!==null?Re?t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut,0,0,nt.width,nt.height,Ce,nt.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut,Me,nt.width,nt.height,0,nt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Re?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut,0,0,nt.width,nt.height,Ce,we,nt.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut,Me,nt.width,nt.height,0,Ce,we,nt.data)}}}else{Qe=D.mipmaps,Re&&Ue&&(Qe.length>0&&pt++,t.texStorage2D(r.TEXTURE_CUBE_MAP,pt,Me,j[0].width,j[0].height));for(let ze=0;ze<6;ze++)if(F){Re?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,0,0,0,j[ze].width,j[ze].height,Ce,we,j[ze].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,0,Me,j[ze].width,j[ze].height,0,Ce,we,j[ze].data);for(let ut=0;ut<Qe.length;ut++){let nt=Qe[ut].image[ze].image;Re?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut+1,0,0,nt.width,nt.height,Ce,we,nt.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut+1,Me,nt.width,nt.height,0,Ce,we,nt.data)}}else{Re?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,0,0,0,Ce,we,j[ze]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,0,Me,Ce,we,j[ze]);for(let ut=0;ut<Qe.length;ut++){let nt=Qe[ut];Re?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut+1,0,0,Ce,we,nt.image[ze]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ze,ut+1,Me,Ce,we,nt.image[ze])}}}y(D,be)&&g(r.TEXTURE_CUBE_MAP),X.__version=k.version,D.onUpdate&&D.onUpdate(D)}V.__version=D.version})(W,T,w):t.bindTexture(r.TEXTURE_CUBE_MAP,W.__webglTexture,r.TEXTURE0+w)},this.rebindTextures=function(T,w,W){let V=n.get(T);w!==void 0&&ce(V.__webglFramebuffer,T,T.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),W!==void 0&&ae(T)},this.setupRenderTarget=function(T){let w=T.texture,W=n.get(T),V=n.get(w);T.addEventListener("dispose",A),T.isWebGLMultipleRenderTargets!==!0&&(V.__webglTexture===void 0&&(V.__webglTexture=r.createTexture()),V.__version=w.version,a.memory.textures++);let D=T.isWebGLCubeRenderTarget===!0,K=T.isWebGLMultipleRenderTargets===!0,z=m(T)||o;if(D){W.__webglFramebuffer=[];for(let k=0;k<6;k++)if(o&&w.mipmaps&&w.mipmaps.length>0){W.__webglFramebuffer[k]=[];for(let X=0;X<w.mipmaps.length;X++)W.__webglFramebuffer[k][X]=r.createFramebuffer()}else W.__webglFramebuffer[k]=r.createFramebuffer()}else{if(o&&w.mipmaps&&w.mipmaps.length>0){W.__webglFramebuffer=[];for(let k=0;k<w.mipmaps.length;k++)W.__webglFramebuffer[k]=r.createFramebuffer()}else W.__webglFramebuffer=r.createFramebuffer();if(K)if(i.drawBuffers){let k=T.texture;for(let X=0,re=k.length;X<re;X++){let he=n.get(k[X]);he.__webglTexture===void 0&&(he.__webglTexture=r.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&T.samples>0&&oe(T)===!1){let k=K?w:[w];W.__webglMultisampledFramebuffer=r.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let X=0;X<k.length;X++){let re=k[X];W.__webglColorRenderbuffer[X]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,W.__webglColorRenderbuffer[X]);let he=s.convert(re.format,re.colorSpace),S=s.convert(re.type),pe=v(re.internalFormat,he,S,re.colorSpace,T.isXRRenderTarget===!0),F=Y(T);r.renderbufferStorageMultisample(r.RENDERBUFFER,F,pe,T.width,T.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+X,r.RENDERBUFFER,W.__webglColorRenderbuffer[X])}r.bindRenderbuffer(r.RENDERBUFFER,null),T.depthBuffer&&(W.__webglDepthRenderbuffer=r.createRenderbuffer(),ie(W.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(D){t.bindTexture(r.TEXTURE_CUBE_MAP,V.__webglTexture),Q(r.TEXTURE_CUBE_MAP,w,z);for(let k=0;k<6;k++)if(o&&w.mipmaps&&w.mipmaps.length>0)for(let X=0;X<w.mipmaps.length;X++)ce(W.__webglFramebuffer[k][X],T,w,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+k,X);else ce(W.__webglFramebuffer[k],T,w,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+k,0);y(w,z)&&g(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(K){let k=T.texture;for(let X=0,re=k.length;X<re;X++){let he=k[X],S=n.get(he);t.bindTexture(r.TEXTURE_2D,S.__webglTexture),Q(r.TEXTURE_2D,he,z),ce(W.__webglFramebuffer,T,he,r.COLOR_ATTACHMENT0+X,r.TEXTURE_2D,0),y(he,z)&&g(r.TEXTURE_2D)}t.unbindTexture()}else{let k=r.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(o?k=T.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(k,V.__webglTexture),Q(k,w,z),o&&w.mipmaps&&w.mipmaps.length>0)for(let X=0;X<w.mipmaps.length;X++)ce(W.__webglFramebuffer[X],T,w,r.COLOR_ATTACHMENT0,k,X);else ce(W.__webglFramebuffer,T,w,r.COLOR_ATTACHMENT0,k,0);y(w,z)&&g(k),t.unbindTexture()}T.depthBuffer&&ae(T)},this.updateRenderTargetMipmap=function(T){let w=m(T)||o,W=T.isWebGLMultipleRenderTargets===!0?T.texture:[T.texture];for(let V=0,D=W.length;V<D;V++){let K=W[V];if(y(K,w)){let z=T.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:r.TEXTURE_2D,k=n.get(K).__webglTexture;t.bindTexture(z,k),g(z),t.unbindTexture()}}},this.updateMultisampleRenderTarget=function(T){if(o&&T.samples>0&&oe(T)===!1){let w=T.isWebGLMultipleRenderTargets?T.texture:[T.texture],W=T.width,V=T.height,D=r.COLOR_BUFFER_BIT,K=[],z=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,k=n.get(T),X=T.isWebGLMultipleRenderTargets===!0;if(X)for(let re=0;re<w.length;re++)t.bindFramebuffer(r.FRAMEBUFFER,k.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,k.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,k.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,k.__webglFramebuffer);for(let re=0;re<w.length;re++){K.push(r.COLOR_ATTACHMENT0+re),T.depthBuffer&&K.push(z);let he=k.__ignoreDepthValues!==void 0&&k.__ignoreDepthValues;if(he===!1&&(T.depthBuffer&&(D|=r.DEPTH_BUFFER_BIT),T.stencilBuffer&&(D|=r.STENCIL_BUFFER_BIT)),X&&r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,k.__webglColorRenderbuffer[re]),he===!0&&(r.invalidateFramebuffer(r.READ_FRAMEBUFFER,[z]),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[z])),X){let S=n.get(w[re]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,S,0)}r.blitFramebuffer(0,0,W,V,0,0,W,V,D,r.NEAREST),l&&r.invalidateFramebuffer(r.READ_FRAMEBUFFER,K)}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),X)for(let re=0;re<w.length;re++){t.bindFramebuffer(r.FRAMEBUFFER,k.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.RENDERBUFFER,k.__webglColorRenderbuffer[re]);let he=n.get(w[re]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,k.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.TEXTURE_2D,he,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,k.__webglMultisampledFramebuffer)}},this.setupDepthRenderbuffer=ae,this.setupFrameBufferTexture=ce,this.useMultisampledRTT=oe}function Wd(r,e,t){let n=t.isWebGL2;return{convert:function(i,s=""){let a,o=vt.getTransfer(s);if(i===_i)return r.UNSIGNED_BYTE;if(i===uh)return r.UNSIGNED_SHORT_4_4_4_4;if(i===dh)return r.UNSIGNED_SHORT_5_5_5_1;if(i===1010)return r.BYTE;if(i===1011)return r.SHORT;if(i===ll)return r.UNSIGNED_SHORT;if(i===hh)return r.INT;if(i===$n)return r.UNSIGNED_INT;if(i===Kn)return r.FLOAT;if(i===Tr)return n?r.HALF_FLOAT:(a=e.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(i===1021)return r.ALPHA;if(i===Tn)return r.RGBA;if(i===1024)return r.LUMINANCE;if(i===1025)return r.LUMINANCE_ALPHA;if(i===xi)return r.DEPTH_COMPONENT;if(i===tr)return r.DEPTH_STENCIL;if(i===ho)return a=e.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(i===1028)return r.RED;if(i===ph)return r.RED_INTEGER;if(i===1030)return r.RG;if(i===mh)return r.RG_INTEGER;if(i===fh)return r.RGBA_INTEGER;if(i===Sa||i===ba||i===wa||i===Ea)if(o===bt){if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a===null)return null;if(i===Sa)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ba)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===wa)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ea)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else{if(a=e.get("WEBGL_compressed_texture_s3tc"),a===null)return null;if(i===Sa)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ba)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===wa)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ea)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}if(i===Il||i===Ul||i===Dl||i===Nl){if(a=e.get("WEBGL_compressed_texture_pvrtc"),a===null)return null;if(i===Il)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ul)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Dl)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Nl)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}if(i===gh)return a=e.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(i===Ol||i===Fl){if(a=e.get("WEBGL_compressed_texture_etc"),a===null)return null;if(i===Ol)return o===bt?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===Fl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}if(i===Bl||i===zl||i===kl||i===Hl||i===Gl||i===Vl||i===Wl||i===Xl||i===jl||i===ql||i===Yl||i===Zl||i===Jl||i===$l){if(a=e.get("WEBGL_compressed_texture_astc"),a===null)return null;if(i===Bl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===zl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===kl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Hl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Gl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Vl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Wl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Xl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===jl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ql)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Yl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Zl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Jl)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===$l)return o===bt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}if(i===Ta||i===Kl||i===Ql){if(a=e.get("EXT_texture_compression_bptc"),a===null)return null;if(i===Ta)return o===bt?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Kl)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ql)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}if(i===36283||i===ec||i===tc||i===nc){if(a=e.get("EXT_texture_compression_rgtc"),a===null)return null;if(i===Ta)return a.COMPRESSED_RED_RGTC1_EXT;if(i===ec)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===tc)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===nc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}return i===yi?n?r.UNSIGNED_INT_24_8:(a=e.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):r[i]!==void 0?r[i]:null}}}var To=class extends Xt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},zn=class extends qt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Xd={type:"move"},Sr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),y=this._getHandJoint(l,_);m!==null&&(y.matrix.fromArray(m.transform.matrix),y.matrix.decompose(y.position,y.rotation,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=m.radius),y.visible=m!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,f=.005;l.inputState.pinching&&u>p+f?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=p-f&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Xd)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new zn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ao=class extends ni{constructor(e,t){super();let n=this,i=null,s=1,a=null,o="local-floor",c=1,l=null,h=null,d=null,u=null,p=null,f=null,_=t.getContextAttributes(),m=null,y=null,g=[],v=[],M=new ve,R=null,b=new Xt;b.layers.enable(1),b.viewport=new xt;let A=new Xt;A.layers.enable(2),A.viewport=new xt;let B=[b,A],O=new To;O.layers.enable(1),O.layers.enable(2);let H=null,ne=null;function I(Y){let oe=v.indexOf(Y.inputSource);if(oe===-1)return;let Ee=g[oe];Ee!==void 0&&(Ee.update(Y.inputSource,Y.frame,l||a),Ee.dispatchEvent({type:Y.type,data:Y.inputSource}))}function J(){i.removeEventListener("select",I),i.removeEventListener("selectstart",I),i.removeEventListener("selectend",I),i.removeEventListener("squeeze",I),i.removeEventListener("squeezestart",I),i.removeEventListener("squeezeend",I),i.removeEventListener("end",J),i.removeEventListener("inputsourceschange",Q);for(let Y=0;Y<g.length;Y++){let oe=v[Y];oe!==null&&(v[Y]=null,g[Y].disconnect(oe))}H=null,ne=null,e.setRenderTarget(m),p=null,u=null,d=null,i=null,y=null,ae.stop(),n.isPresenting=!1,e.setPixelRatio(R),e.setSize(M.width,M.height,!1),n.dispatchEvent({type:"sessionend"})}function Q(Y){for(let oe=0;oe<Y.removed.length;oe++){let Ee=Y.removed[oe],T=v.indexOf(Ee);T>=0&&(v[T]=null,g[T].disconnect(Ee))}for(let oe=0;oe<Y.added.length;oe++){let Ee=Y.added[oe],T=v.indexOf(Ee);if(T===-1){for(let W=0;W<g.length;W++){if(W>=v.length){v.push(Ee),T=W;break}if(v[W]===null){v[W]=Ee,T=W;break}}if(T===-1)break}let w=g[T];w&&w.connect(Ee)}}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let oe=g[Y];return oe===void 0&&(oe=new Sr,g[Y]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(Y){let oe=g[Y];return oe===void 0&&(oe=new Sr,g[Y]=oe),oe.getGripSpace()},this.getHand=function(Y){let oe=g[Y];return oe===void 0&&(oe=new Sr,g[Y]=oe),oe.getHandSpace()},this.setFramebufferScaleFactor=function(Y){s=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(m=e.getRenderTarget(),i.addEventListener("select",I),i.addEventListener("selectstart",I),i.addEventListener("selectend",I),i.addEventListener("squeeze",I),i.addEventListener("squeezestart",I),i.addEventListener("squeezeend",I),i.addEventListener("end",J),i.addEventListener("inputsourceschange",Q),_.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(M),i.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let oe={antialias:i.renderState.layers!==void 0||_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(i,t,oe),i.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),y=new Hn(p.framebufferWidth,p.framebufferHeight,{format:Tn,type:_i,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil})}else{let oe=null,Ee=null,T=null;_.depth&&(T=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,oe=_.stencil?tr:xi,Ee=_.stencil?yi:$n);let w={colorFormat:t.RGBA8,depthFormat:T,scaleFactor:s};d=new XRWebGLBinding(i,t),u=d.createProjectionLayer(w),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),y=new Hn(u.textureWidth,u.textureHeight,{format:Tn,type:_i,depthTexture:new Xs(u.textureWidth,u.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,oe),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0}),e.properties.get(y).__ignoreDepthValues=u.ignoreDepthValues}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),ae.setContext(i),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};let me=new C,Te=new C;function ce(Y,oe){oe===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(oe.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;O.near=A.near=b.near=Y.near,O.far=A.far=b.far=Y.far,H===O.near&&ne===O.far||(i.updateRenderState({depthNear:O.near,depthFar:O.far}),H=O.near,ne=O.far);let oe=Y.parent,Ee=O.cameras;ce(O,oe);for(let T=0;T<Ee.length;T++)ce(Ee[T],oe);Ee.length===2?(function(T,w,W){me.setFromMatrixPosition(w.matrixWorld),Te.setFromMatrixPosition(W.matrixWorld);let V=me.distanceTo(Te),D=w.projectionMatrix.elements,K=W.projectionMatrix.elements,z=D[14]/(D[10]-1),k=D[14]/(D[10]+1),X=(D[9]+1)/D[5],re=(D[9]-1)/D[5],he=(D[8]-1)/D[0],S=(K[8]+1)/K[0],pe=z*he,F=z*S,j=V/(-he+S),fe=j*-he;w.matrixWorld.decompose(T.position,T.quaternion,T.scale),T.translateX(fe),T.translateZ(j),T.matrixWorld.compose(T.position,T.quaternion,T.scale),T.matrixWorldInverse.copy(T.matrixWorld).invert();let be=z+j,Ce=k+j,we=pe-fe,Me=F+(V-fe),Re=X*k/Ce*be,Ue=re*k/Ce*be;T.projectionMatrix.makePerspective(we,Me,Re,Ue,be,Ce),T.projectionMatrixInverse.copy(T.projectionMatrix).invert()})(O,b,A):O.projectionMatrix.copy(b.projectionMatrix),(function(T,w,W){W===null?T.matrix.copy(w.matrixWorld):(T.matrix.copy(W.matrixWorld),T.matrix.invert(),T.matrix.multiply(w.matrixWorld)),T.matrix.decompose(T.position,T.quaternion,T.scale),T.updateMatrixWorld(!0),T.projectionMatrix.copy(w.projectionMatrix),T.projectionMatrixInverse.copy(w.projectionMatrixInverse),T.isPerspectiveCamera&&(T.fov=2*uo*Math.atan(1/T.projectionMatrix.elements[5]),T.zoom=1)})(Y,O,oe)},this.getCamera=function(){return O},this.getFoveation=function(){if(u!==null||p!==null)return c},this.setFoveation=function(Y){c=Y,u!==null&&(u.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)};let ie=null,ae=new Mh;ae.setAnimationLoop((function(Y,oe){if(h=oe.getViewerPose(l||a),f=oe,h!==null){let Ee=h.views;p!==null&&(e.setRenderTargetFramebuffer(y,p.framebuffer),e.setRenderTarget(y));let T=!1;Ee.length!==O.cameras.length&&(O.cameras.length=0,T=!0);for(let w=0;w<Ee.length;w++){let W=Ee[w],V=null;if(p!==null)V=p.getViewport(W);else{let K=d.getViewSubImage(u,W);V=K.viewport,w===0&&(e.setRenderTargetTextures(y,K.colorTexture,u.ignoreDepthValues?void 0:K.depthStencilTexture),e.setRenderTarget(y))}let D=B[w];D===void 0&&(D=new Xt,D.layers.enable(w),D.viewport=new xt,B[w]=D),D.matrix.fromArray(W.transform.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale),D.projectionMatrix.fromArray(W.projectionMatrix),D.projectionMatrixInverse.copy(D.projectionMatrix).invert(),D.viewport.set(V.x,V.y,V.width,V.height),w===0&&(O.matrix.copy(D.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),T===!0&&O.cameras.push(D)}}for(let Ee=0;Ee<g.length;Ee++){let T=v[Ee],w=g[Ee];T!==null&&w!==void 0&&w.update(T,oe,l||a)}ie&&ie(Y,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),f=null})),this.setAnimationLoop=function(Y){ie=Y},this.dispose=function(){}}};function jd(r,e){function t(i,s){i.matrixAutoUpdate===!0&&i.updateMatrix(),s.value.copy(i.matrix)}function n(i,s){i.opacity.value=s.opacity,s.color&&i.diffuse.value.copy(s.color),s.emissive&&i.emissive.value.copy(s.emissive).multiplyScalar(s.emissiveIntensity),s.map&&(i.map.value=s.map,t(s.map,i.mapTransform)),s.alphaMap&&(i.alphaMap.value=s.alphaMap,t(s.alphaMap,i.alphaMapTransform)),s.bumpMap&&(i.bumpMap.value=s.bumpMap,t(s.bumpMap,i.bumpMapTransform),i.bumpScale.value=s.bumpScale,s.side===jt&&(i.bumpScale.value*=-1)),s.normalMap&&(i.normalMap.value=s.normalMap,t(s.normalMap,i.normalMapTransform),i.normalScale.value.copy(s.normalScale),s.side===jt&&i.normalScale.value.negate()),s.displacementMap&&(i.displacementMap.value=s.displacementMap,t(s.displacementMap,i.displacementMapTransform),i.displacementScale.value=s.displacementScale,i.displacementBias.value=s.displacementBias),s.emissiveMap&&(i.emissiveMap.value=s.emissiveMap,t(s.emissiveMap,i.emissiveMapTransform)),s.specularMap&&(i.specularMap.value=s.specularMap,t(s.specularMap,i.specularMapTransform)),s.alphaTest>0&&(i.alphaTest.value=s.alphaTest);let a=e.get(s).envMap;if(a&&(i.envMap.value=a,i.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,i.reflectivity.value=s.reflectivity,i.ior.value=s.ior,i.refractionRatio.value=s.refractionRatio),s.lightMap){i.lightMap.value=s.lightMap;let o=r._useLegacyLights===!0?Math.PI:1;i.lightMapIntensity.value=s.lightMapIntensity*o,t(s.lightMap,i.lightMapTransform)}s.aoMap&&(i.aoMap.value=s.aoMap,i.aoMapIntensity.value=s.aoMapIntensity,t(s.aoMap,i.aoMapTransform))}return{refreshFogUniforms:function(i,s){s.color.getRGB(i.fogColor.value,xh(r)),s.isFog?(i.fogNear.value=s.near,i.fogFar.value=s.far):s.isFogExp2&&(i.fogDensity.value=s.density)},refreshMaterialUniforms:function(i,s,a,o,c){s.isMeshBasicMaterial||s.isMeshLambertMaterial?n(i,s):s.isMeshToonMaterial?(n(i,s),(function(l,h){h.gradientMap&&(l.gradientMap.value=h.gradientMap)})(i,s)):s.isMeshPhongMaterial?(n(i,s),(function(l,h){l.specular.value.copy(h.specular),l.shininess.value=Math.max(h.shininess,1e-4)})(i,s)):s.isMeshStandardMaterial?(n(i,s),(function(l,h){l.metalness.value=h.metalness,h.metalnessMap&&(l.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,l.metalnessMapTransform)),l.roughness.value=h.roughness,h.roughnessMap&&(l.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,l.roughnessMapTransform)),e.get(h).envMap&&(l.envMapIntensity.value=h.envMapIntensity)})(i,s),s.isMeshPhysicalMaterial&&(function(l,h,d){l.ior.value=h.ior,h.sheen>0&&(l.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),l.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(l.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,l.sheenColorMapTransform)),h.sheenRoughnessMap&&(l.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,l.sheenRoughnessMapTransform))),h.clearcoat>0&&(l.clearcoat.value=h.clearcoat,l.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(l.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,l.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(l.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,l.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(l.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,l.clearcoatNormalMapTransform),l.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===jt&&l.clearcoatNormalScale.value.negate())),h.iridescence>0&&(l.iridescence.value=h.iridescence,l.iridescenceIOR.value=h.iridescenceIOR,l.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],l.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(l.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,l.iridescenceMapTransform)),h.iridescenceThicknessMap&&(l.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,l.iridescenceThicknessMapTransform))),h.transmission>0&&(l.transmission.value=h.transmission,l.transmissionSamplerMap.value=d.texture,l.transmissionSamplerSize.value.set(d.width,d.height),h.transmissionMap&&(l.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,l.transmissionMapTransform)),l.thickness.value=h.thickness,h.thicknessMap&&(l.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,l.thicknessMapTransform)),l.attenuationDistance.value=h.attenuationDistance,l.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(l.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(l.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,l.anisotropyMapTransform))),l.specularIntensity.value=h.specularIntensity,l.specularColor.value.copy(h.specularColor),h.specularColorMap&&(l.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,l.specularColorMapTransform)),h.specularIntensityMap&&(l.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,l.specularIntensityMapTransform))})(i,s,c)):s.isMeshMatcapMaterial?(n(i,s),(function(l,h){h.matcap&&(l.matcap.value=h.matcap)})(i,s)):s.isMeshDepthMaterial?n(i,s):s.isMeshDistanceMaterial?(n(i,s),(function(l,h){let d=e.get(h).light;l.referencePosition.value.setFromMatrixPosition(d.matrixWorld),l.nearDistance.value=d.shadow.camera.near,l.farDistance.value=d.shadow.camera.far})(i,s)):s.isMeshNormalMaterial?n(i,s):s.isLineBasicMaterial?((function(l,h){l.diffuse.value.copy(h.color),l.opacity.value=h.opacity,h.map&&(l.map.value=h.map,t(h.map,l.mapTransform))})(i,s),s.isLineDashedMaterial&&(function(l,h){l.dashSize.value=h.dashSize,l.totalSize.value=h.dashSize+h.gapSize,l.scale.value=h.scale})(i,s)):s.isPointsMaterial?(function(l,h,d,u){l.diffuse.value.copy(h.color),l.opacity.value=h.opacity,l.size.value=h.size*d,l.scale.value=.5*u,h.map&&(l.map.value=h.map,t(h.map,l.uvTransform)),h.alphaMap&&(l.alphaMap.value=h.alphaMap,t(h.alphaMap,l.alphaMapTransform)),h.alphaTest>0&&(l.alphaTest.value=h.alphaTest)})(i,s,a,o):s.isSpriteMaterial?(function(l,h){l.diffuse.value.copy(h.color),l.opacity.value=h.opacity,l.rotation.value=h.rotation,h.map&&(l.map.value=h.map,t(h.map,l.mapTransform)),h.alphaMap&&(l.alphaMap.value=h.alphaMap,t(h.alphaMap,l.alphaMapTransform)),h.alphaTest>0&&(l.alphaTest.value=h.alphaTest)})(i,s):s.isShadowMaterial?(i.color.value.copy(s.color),i.opacity.value=s.opacity):s.isShaderMaterial&&(s.uniformsNeedUpdate=!1)}}}function qd(r,e,t,n){let i={},s={},a=[],o=t.isWebGL2?r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(d,u,p,f){let _=d.value,m=u+"_"+p;if(f[m]===void 0)return f[m]=typeof _=="number"||typeof _=="boolean"?_:_.clone(),!0;{let y=f[m];if(typeof _=="number"||typeof _=="boolean"){if(y!==_)return f[m]=_,!0}else if(y.equals(_)===!1)return y.copy(_),!0}return!1}function l(d){let u={boundary:0,storage:0};return typeof d=="number"||typeof d=="boolean"?(u.boundary=4,u.storage=4):d.isVector2?(u.boundary=8,u.storage=8):d.isVector3||d.isColor?(u.boundary=16,u.storage=12):d.isVector4?(u.boundary=16,u.storage=16):d.isMatrix3?(u.boundary=48,u.storage=48):d.isMatrix4?(u.boundary=64,u.storage=64):d.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",d),u}function h(d){let u=d.target;u.removeEventListener("dispose",h);let p=a.indexOf(u.__bindingPointIndex);a.splice(p,1),r.deleteBuffer(i[u.id]),delete i[u.id],delete s[u.id]}return{bind:function(d,u){let p=u.program;n.uniformBlockBinding(d,p)},update:function(d,u){let p=i[d.id];p===void 0&&((function(m){let y=m.uniforms,g=0,v=16;for(let R=0,b=y.length;R<b;R++){let A=Array.isArray(y[R])?y[R]:[y[R]];for(let B=0,O=A.length;B<O;B++){let H=A[B],ne=Array.isArray(H.value)?H.value:[H.value];for(let I=0,J=ne.length;I<J;I++){let Q=l(ne[I]),me=g%v;me!==0&&v-me<Q.boundary&&(g+=v-me),H.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),H.__offset=g,g+=Q.storage}}}let M=g%v;M>0&&(g+=v-M),m.__size=g,m.__cache={}})(d),p=(function(m){let y=(function(){for(let R=0;R<o;R++)if(a.indexOf(R)===-1)return a.push(R),R;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0})();m.__bindingPointIndex=y;let g=r.createBuffer(),v=m.__size,M=m.usage;return r.bindBuffer(r.UNIFORM_BUFFER,g),r.bufferData(r.UNIFORM_BUFFER,v,M),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,y,g),g})(d),i[d.id]=p,d.addEventListener("dispose",h));let f=u.program;n.updateUBOMapping(d,f);let _=e.render.frame;s[d.id]!==_&&((function(m){let y=i[m.id],g=m.uniforms,v=m.__cache;r.bindBuffer(r.UNIFORM_BUFFER,y);for(let M=0,R=g.length;M<R;M++){let b=Array.isArray(g[M])?g[M]:[g[M]];for(let A=0,B=b.length;A<B;A++){let O=b[A];if(c(O,M,A,v)===!0){let H=O.__offset,ne=Array.isArray(O.value)?O.value:[O.value],I=0;for(let J=0;J<ne.length;J++){let Q=ne[J],me=l(Q);typeof Q=="number"||typeof Q=="boolean"?(O.__data[0]=Q,r.bufferSubData(r.UNIFORM_BUFFER,H+I,O.__data)):Q.isMatrix3?(O.__data[0]=Q.elements[0],O.__data[1]=Q.elements[1],O.__data[2]=Q.elements[2],O.__data[3]=0,O.__data[4]=Q.elements[3],O.__data[5]=Q.elements[4],O.__data[6]=Q.elements[5],O.__data[7]=0,O.__data[8]=Q.elements[6],O.__data[9]=Q.elements[7],O.__data[10]=Q.elements[8],O.__data[11]=0):(Q.toArray(O.__data,I),I+=me.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,H,O.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)})(d),s[d.id]=_)},dispose:function(){for(let d in i)r.deleteBuffer(i[d]);a=[],i={},s={}}}}var Rr=class{constructor(e={}){let{canvas:t=nu(),context:n=null,depth:i=!0,stencil:s=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=e,u;this.isWebGLRenderer=!0,u=n!==null?n.getContextAttributes().alpha:a;let p=new Uint32Array(4),f=new Int32Array(4),_=null,m=null,y=[],g=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Rt,this._useLegacyLights=!1,this.toneMapping=Qn,this.toneMappingExposure=1;let v=this,M=!1,R=0,b=0,A=null,B=-1,O=null,H=new xt,ne=new xt,I=null,J=new qe(0),Q=0,me=t.width,Te=t.height,ce=1,ie=null,ae=null,Y=new xt(0,0,me,Te),oe=new xt(0,0,me,Te),Ee=!1,T=new rr,w=!1,W=!1,V=null,D=new dt,K=new ve,z=new C,k={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function X(){return A===null?ce:1}let re,he,S,pe,F,j,fe,be,Ce,we,Me,Re,Ue,Qe,pt,ze,ut,nt,Ht,It,Qt,U,G,$,E=n;function ge(x,P){for(let N=0;N<x.length;N++){let q=x[N],se=t.getContext(q,P);if(se!==null)return se}return null}try{let x={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r160"),t.addEventListener("webglcontextlost",Oe,!1),t.addEventListener("webglcontextrestored",ke,!1),t.addEventListener("webglcontextcreationerror",Ve,!1),E===null){let P=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&P.shift(),E=ge(P,x),E===null)throw ge(P)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&E instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),E.getShaderPrecisionFormat===void 0&&(E.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(x){throw console.error("THREE.WebGLRenderer: "+x.message),x}function ue(){re=new Cu(E),he=new wu(E,re,e),re.init(he),U=new Wd(E,re,he),S=new Gd(E,re,he),pe=new Pu(E),F=new Ud,j=new Vd(E,re,S,F,he,U,pe),fe=new Tu(v),be=new Au(v),Ce=new xu(E,he),G=new Su(E,re,Ce,he),we=new Ru(E,Ce,pe,G),Me=new Nu(E,we,Ce,pe),Ht=new Du(E,he,j),ze=new Eu(F),Re=new Id(v,fe,be,re,he,G,ze),Ue=new jd(v,F),Qe=new Nd,pt=new kd(re,he),nt=new Mu(v,fe,be,S,Me,u,c),ut=new Hd(v,Me,he),$=new qd(E,pe,he,S),It=new bu(E,re,pe,he),Qt=new Lu(E,re,pe,he),pe.programs=Re.programs,v.capabilities=he,v.extensions=re,v.properties=F,v.renderLists=Qe,v.shadowMap=ut,v.state=S,v.info=pe}ue();let xe=new Ao(v,E);function Oe(x){x.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function ke(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;let x=pe.autoReset,P=ut.enabled,N=ut.autoUpdate,q=ut.needsUpdate,se=ut.type;ue(),pe.autoReset=x,ut.enabled=P,ut.autoUpdate=N,ut.needsUpdate=q,ut.type=se}function Ve(x){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function te(x){let P=x.target;P.removeEventListener("dispose",te),(function(N){(function(q){let se=F.get(q).programs;se!==void 0&&(se.forEach((function(ye){Re.releaseProgram(ye)})),q.isShaderMaterial&&Re.releaseShaderCache(q))})(N),F.remove(N)})(P)}function Z(x,P,N){x.transparent===!0&&x.side===2&&x.forceSinglePass===!1?(x.side=jt,x.needsUpdate=!0,Be(x,P,N),x.side=ti,x.needsUpdate=!0,Be(x,P,N),x.side=2):Be(x,P,N)}this.xr=xe,this.getContext=function(){return E},this.getContextAttributes=function(){return E.getContextAttributes()},this.forceContextLoss=function(){let x=re.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){let x=re.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(x){x!==void 0&&(ce=x,this.setSize(me,Te,!1))},this.getSize=function(x){return x.set(me,Te)},this.setSize=function(x,P,N=!0){xe.isPresenting?console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting."):(me=x,Te=P,t.width=Math.floor(x*ce),t.height=Math.floor(P*ce),N===!0&&(t.style.width=x+"px",t.style.height=P+"px"),this.setViewport(0,0,x,P))},this.getDrawingBufferSize=function(x){return x.set(me*ce,Te*ce).floor()},this.setDrawingBufferSize=function(x,P,N){me=x,Te=P,ce=N,t.width=Math.floor(x*N),t.height=Math.floor(P*N),this.setViewport(0,0,x,P)},this.getCurrentViewport=function(x){return x.copy(H)},this.getViewport=function(x){return x.copy(Y)},this.setViewport=function(x,P,N,q){x.isVector4?Y.set(x.x,x.y,x.z,x.w):Y.set(x,P,N,q),S.viewport(H.copy(Y).multiplyScalar(ce).floor())},this.getScissor=function(x){return x.copy(oe)},this.setScissor=function(x,P,N,q){x.isVector4?oe.set(x.x,x.y,x.z,x.w):oe.set(x,P,N,q),S.scissor(ne.copy(oe).multiplyScalar(ce).floor())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(x){S.setScissorTest(Ee=x)},this.setOpaqueSort=function(x){ie=x},this.setTransparentSort=function(x){ae=x},this.getClearColor=function(x){return x.copy(nt.getClearColor())},this.setClearColor=function(){nt.setClearColor.apply(nt,arguments)},this.getClearAlpha=function(){return nt.getClearAlpha()},this.setClearAlpha=function(){nt.setClearAlpha.apply(nt,arguments)},this.clear=function(x=!0,P=!0,N=!0){let q=0;if(x){let se=!1;if(A!==null){let ye=A.texture.format;se=ye===fh||ye===mh||ye===ph}if(se){let ye=A.texture.type,He=ye===_i||ye===$n||ye===ll||ye===yi||ye===uh||ye===dh,We=nt.getClearColor(),$e=nt.getClearAlpha(),Ye=We.r,ot=We.g,ct=We.b;He?(p[0]=Ye,p[1]=ot,p[2]=ct,p[3]=$e,E.clearBufferuiv(E.COLOR,0,p)):(f[0]=Ye,f[1]=ot,f[2]=ct,f[3]=$e,E.clearBufferiv(E.COLOR,0,f))}else q|=E.COLOR_BUFFER_BIT}P&&(q|=E.DEPTH_BUFFER_BIT),N&&(q|=E.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),E.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",Ve,!1),Qe.dispose(),pt.dispose(),F.dispose(),fe.dispose(),be.dispose(),Me.dispose(),G.dispose(),$.dispose(),Re.dispose(),xe.dispose(),xe.removeEventListener("sessionstart",de),xe.removeEventListener("sessionend",le),V&&(V.dispose(),V=null),_e.stop()},this.renderBufferDirect=function(x,P,N,q,se,ye){P===null&&(P=k);let He=se.isMesh&&se.matrixWorld.determinant()<0,We=(function(yt,Yt,Fe,lt,ft){Yt.isScene!==!0&&(Yt=k),j.resetTextureUnits();let Ut=Yt.fog,ai=lt.isMeshStandardMaterial?Yt.environment:null,it=A===null?v.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:kn,Xe=(lt.isMeshStandardMaterial?be:fe).get(lt.envMap||ai),Ze=lt.vertexColors===!0&&!!Fe.attributes.color&&Fe.attributes.color.itemSize===4,et=!!Fe.attributes.tangent&&(!!lt.normalMap||lt.anisotropy>0),Ne=!!Fe.morphAttributes.position,Je=!!Fe.morphAttributes.normal,je=!!Fe.morphAttributes.color,gt=Qn;lt.toneMapped&&(A!==null&&A.isXRRenderTarget!==!0||(gt=v.toneMapping));let Bt=Fe.morphAttributes.position||Fe.morphAttributes.normal||Fe.morphAttributes.color,Gt=Bt!==void 0?Bt.length:0,st=F.get(lt),Sn=m.state.lights;if(w===!0&&(W===!0||yt!==O)){let un=yt===O&&lt.id===B;ze.setState(lt,yt,un)}let Dt=!1;lt.version===st.__version?st.needsLights&&st.lightsStateVersion!==Sn.state.version||st.outputColorSpace!==it||ft.isBatchedMesh&&st.batching===!1?Dt=!0:ft.isBatchedMesh||st.batching!==!0?ft.isInstancedMesh&&st.instancing===!1?Dt=!0:ft.isInstancedMesh||st.instancing!==!0?ft.isSkinnedMesh&&st.skinning===!1?Dt=!0:ft.isSkinnedMesh||st.skinning!==!0?ft.isInstancedMesh&&st.instancingColor===!0&&ft.instanceColor===null||ft.isInstancedMesh&&st.instancingColor===!1&&ft.instanceColor!==null||st.envMap!==Xe||lt.fog===!0&&st.fog!==Ut?Dt=!0:st.numClippingPlanes===void 0||st.numClippingPlanes===ze.numPlanes&&st.numIntersection===ze.numIntersection?(st.vertexAlphas!==Ze||st.vertexTangents!==et||st.morphTargets!==Ne||st.morphNormals!==Je||st.morphColors!==je||st.toneMapping!==gt||he.isWebGL2===!0&&st.morphTargetsCount!==Gt)&&(Dt=!0):Dt=!0:Dt=!0:Dt=!0:Dt=!0:(Dt=!0,st.__version=lt.version);let an=st.currentProgram;Dt===!0&&(an=Be(lt,Yt,ft));let Jr=!1,oi=!1,dr=!1,Nt=an.getUniforms(),li=st.uniforms;if(S.useProgram(an.program)&&(Jr=!0,oi=!0,dr=!0),lt.id!==B&&(B=lt.id,oi=!0),Jr||O!==yt){Nt.setValue(E,"projectionMatrix",yt.projectionMatrix),Nt.setValue(E,"viewMatrix",yt.matrixWorldInverse);let un=Nt.map.cameraPosition;un!==void 0&&un.setValue(E,z.setFromMatrixPosition(yt.matrixWorld)),he.logarithmicDepthBuffer&&Nt.setValue(E,"logDepthBufFC",2/(Math.log(yt.far+1)/Math.LN2)),(lt.isMeshPhongMaterial||lt.isMeshToonMaterial||lt.isMeshLambertMaterial||lt.isMeshBasicMaterial||lt.isMeshStandardMaterial||lt.isShaderMaterial)&&Nt.setValue(E,"isOrthographic",yt.isOrthographicCamera===!0),O!==yt&&(O=yt,oi=!0,dr=!0)}if(ft.isSkinnedMesh){Nt.setOptional(E,ft,"bindMatrix"),Nt.setOptional(E,ft,"bindMatrixInverse");let un=ft.skeleton;un&&(he.floatVertexTextures?(un.boneTexture===null&&un.computeBoneTexture(),Nt.setValue(E,"boneTexture",un.boneTexture,j)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}ft.isBatchedMesh&&(Nt.setOptional(E,ft,"batchingTexture"),Nt.setValue(E,"batchingTexture",ft._matricesTexture,j));let ga=Fe.morphAttributes;(ga.position!==void 0||ga.normal!==void 0||ga.color!==void 0&&he.isWebGL2===!0)&&Ht.update(ft,Fe,an),(oi||st.receiveShadow!==ft.receiveShadow)&&(st.receiveShadow=ft.receiveShadow,Nt.setValue(E,"receiveShadow",ft.receiveShadow)),lt.isMeshGouraudMaterial&&lt.envMap!==null&&(li.envMap.value=Xe,li.flipEnvMap.value=Xe.isCubeTexture&&Xe.isRenderTargetTexture===!1?-1:1),oi&&(Nt.setValue(E,"toneMappingExposure",v.toneMappingExposure),st.needsLights&&(fn=dr,(bn=li).ambientLightColor.needsUpdate=fn,bn.lightProbe.needsUpdate=fn,bn.directionalLights.needsUpdate=fn,bn.directionalLightShadows.needsUpdate=fn,bn.pointLights.needsUpdate=fn,bn.pointLightShadows.needsUpdate=fn,bn.spotLights.needsUpdate=fn,bn.spotLightShadows.needsUpdate=fn,bn.rectAreaLights.needsUpdate=fn,bn.hemisphereLights.needsUpdate=fn),Ut&&lt.fog===!0&&Ue.refreshFogUniforms(li,Ut),Ue.refreshMaterialUniforms(li,lt,ce,Te,V),$i.upload(E,rt(st),li,j));var bn,fn;if(lt.isShaderMaterial&&lt.uniformsNeedUpdate===!0&&($i.upload(E,rt(st),li,j),lt.uniformsNeedUpdate=!1),lt.isSpriteMaterial&&Nt.setValue(E,"center",ft.center),Nt.setValue(E,"modelViewMatrix",ft.modelViewMatrix),Nt.setValue(E,"normalMatrix",ft.normalMatrix),Nt.setValue(E,"modelMatrix",ft.matrixWorld),lt.isShaderMaterial||lt.isRawShaderMaterial){let un=lt.uniformsGroups;for(let va=0,Hh=un.length;va<Hh;va++)if(he.isWebGL2){let gl=un[va];$.update(gl,an),$.bind(gl,an)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return an})(x,P,N,q,se);S.setMaterial(q,He);let $e=N.index,Ye=1;if(q.wireframe===!0){if($e=we.getWireframeAttribute(N),$e===void 0)return;Ye=2}let ot=N.drawRange,ct=N.attributes.position,St=ot.start*Ye,sn=(ot.start+ot.count)*Ye;ye!==null&&(St=Math.max(St,ye.start*Ye),sn=Math.min(sn,(ye.start+ye.count)*Ye)),$e!==null?(St=Math.max(St,0),sn=Math.min(sn,$e.count)):ct!=null&&(St=Math.max(St,0),sn=Math.min(sn,ct.count));let mn=sn-St;if(mn<0||mn===1/0)return;let Ln;G.setup(se,q,We,N,$e);let Et=It;if($e!==null&&(Ln=Ce.get($e),Et=Qt,Et.setIndex(Ln)),se.isMesh)q.wireframe===!0?(S.setLineWidth(q.wireframeLinewidth*X()),Et.setMode(E.LINES)):Et.setMode(E.TRIANGLES);else if(se.isLine){let yt=q.linewidth;yt===void 0&&(yt=1),S.setLineWidth(yt*X()),se.isLineSegments?Et.setMode(E.LINES):se.isLineLoop?Et.setMode(E.LINE_LOOP):Et.setMode(E.LINE_STRIP)}else se.isPoints?Et.setMode(E.POINTS):se.isSprite&&Et.setMode(E.TRIANGLES);if(se.isBatchedMesh)Et.renderMultiDraw(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount);else if(se.isInstancedMesh)Et.renderInstances(St,mn,se.count);else if(N.isInstancedBufferGeometry){let yt=N._maxInstanceCount!==void 0?N._maxInstanceCount:1/0,Yt=Math.min(N.instanceCount,yt);Et.renderInstances(St,mn,Yt)}else Et.render(St,mn)},this.compile=function(x,P,N=null){N===null&&(N=x),m=pt.get(N),m.init(),g.push(m),N.traverseVisible((function(se){se.isLight&&se.layers.test(P.layers)&&(m.pushLight(se),se.castShadow&&m.pushShadow(se))})),x!==N&&x.traverseVisible((function(se){se.isLight&&se.layers.test(P.layers)&&(m.pushLight(se),se.castShadow&&m.pushShadow(se))})),m.setupLights(v._useLegacyLights);let q=new Set;return x.traverse((function(se){let ye=se.material;if(ye)if(Array.isArray(ye))for(let He=0;He<ye.length;He++){let We=ye[He];Z(We,N,se),q.add(We)}else Z(ye,N,se),q.add(ye)})),g.pop(),m=null,q},this.compileAsync=function(x,P,N=null){let q=this.compile(x,P,N);return new Promise((se=>{function ye(){q.forEach((function(He){F.get(He).currentProgram.isReady()&&q.delete(He)})),q.size!==0?setTimeout(ye,10):se(x)}re.get("KHR_parallel_shader_compile")!==null?ye():setTimeout(ye,10)}))};let ee=null;function de(){_e.stop()}function le(){_e.start()}let _e=new Mh;function Se(x,P,N,q){if(x.visible===!1)return;if(x.layers.test(P.layers)){if(x.isGroup)N=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(P);else if(x.isLight)m.pushLight(x),x.castShadow&&m.pushShadow(x);else if(x.isSprite){if(!x.frustumCulled||T.intersectsSprite(x)){q&&z.setFromMatrixPosition(x.matrixWorld).applyMatrix4(D);let ye=Me.update(x),He=x.material;He.visible&&_.push(x,ye,He,N,z.z,null)}}else if((x.isMesh||x.isLine||x.isPoints)&&(!x.frustumCulled||T.intersectsObject(x))){let ye=Me.update(x),He=x.material;if(q&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),z.copy(x.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),z.copy(ye.boundingSphere.center)),z.applyMatrix4(x.matrixWorld).applyMatrix4(D)),Array.isArray(He)){let We=ye.groups;for(let $e=0,Ye=We.length;$e<Ye;$e++){let ot=We[$e],ct=He[ot.materialIndex];ct&&ct.visible&&_.push(x,ye,ct,N,z.z,ot)}}else He.visible&&_.push(x,ye,He,N,z.z,null)}}let se=x.children;for(let ye=0,He=se.length;ye<He;ye++)Se(se[ye],P,N,q)}function Le(x,P,N,q){let se=x.opaque,ye=x.transmissive,He=x.transparent;m.setupLightsView(N),w===!0&&ze.setGlobalState(v.clippingPlanes,N),ye.length>0&&(function(We,$e,Ye,ot){if((Ye.isScene===!0?Ye.overrideMaterial:null)!==null)return;let St=he.isWebGL2;V===null&&(V=new Hn(1,1,{generateMipmaps:!0,type:re.has("EXT_color_buffer_half_float")?Tr:_i,minFilter:Rs,samples:St?4:0})),v.getDrawingBufferSize(K),St?V.setSize(K.x,K.y):V.setSize(po(K.x),po(K.y));let sn=v.getRenderTarget();v.setRenderTarget(V),v.getClearColor(J),Q=v.getClearAlpha(),Q<1&&v.setClearColor(16777215,.5),v.clear();let mn=v.toneMapping;v.toneMapping=Qn,Pe(We,Ye,ot),j.updateMultisampleRenderTarget(V),j.updateRenderTargetMipmap(V);let Ln=!1;for(let Et=0,yt=$e.length;Et<yt;Et++){let Yt=$e[Et],Fe=Yt.object,lt=Yt.geometry,ft=Yt.material,Ut=Yt.group;if(ft.side===2&&Fe.layers.test(ot.layers)){let ai=ft.side;ft.side=jt,ft.needsUpdate=!0,Ge(Fe,Ye,ot,lt,ft,Ut),ft.side=ai,ft.needsUpdate=!0,Ln=!0}}Ln===!0&&(j.updateMultisampleRenderTarget(V),j.updateRenderTargetMipmap(V)),v.setRenderTarget(sn),v.setClearColor(J,Q),v.toneMapping=mn})(se,ye,P,N),q&&S.viewport(H.copy(q)),se.length>0&&Pe(se,P,N),ye.length>0&&Pe(ye,P,N),He.length>0&&Pe(He,P,N),S.buffers.depth.setTest(!0),S.buffers.depth.setMask(!0),S.buffers.color.setMask(!0),S.setPolygonOffset(!1)}function Pe(x,P,N){let q=P.isScene===!0?P.overrideMaterial:null;for(let se=0,ye=x.length;se<ye;se++){let He=x[se],We=He.object,$e=He.geometry,Ye=q===null?He.material:q,ot=He.group;We.layers.test(N.layers)&&Ge(We,P,N,$e,Ye,ot)}}function Ge(x,P,N,q,se,ye){x.onBeforeRender(v,P,N,q,se,ye),x.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),se.onBeforeRender(v,P,N,q,x,ye),se.transparent===!0&&se.side===2&&se.forceSinglePass===!1?(se.side=jt,se.needsUpdate=!0,v.renderBufferDirect(N,P,q,se,x,ye),se.side=ti,se.needsUpdate=!0,v.renderBufferDirect(N,P,q,se,x,ye),se.side=2):v.renderBufferDirect(N,P,q,se,x,ye),x.onAfterRender(v,P,N,q,se,ye)}function Be(x,P,N){P.isScene!==!0&&(P=k);let q=F.get(x),se=m.state.lights,ye=m.state.shadowsArray,He=se.state.version,We=Re.getParameters(x,se.state,ye,P,N),$e=Re.getProgramCacheKey(We),Ye=q.programs;q.environment=x.isMeshStandardMaterial?P.environment:null,q.fog=P.fog,q.envMap=(x.isMeshStandardMaterial?be:fe).get(x.envMap||q.environment),Ye===void 0&&(x.addEventListener("dispose",te),Ye=new Map,q.programs=Ye);let ot=Ye.get($e);if(ot!==void 0){if(q.currentProgram===ot&&q.lightsStateVersion===He)return Ie(x,We),ot}else We.uniforms=Re.getUniforms(x),x.onBuild(N,We,v),x.onBeforeCompile(We,v),ot=Re.acquireProgram(We,$e),Ye.set($e,ot),q.uniforms=We.uniforms;let ct=q.uniforms;return(x.isShaderMaterial||x.isRawShaderMaterial)&&x.clipping!==!0||(ct.clippingPlanes=ze.uniform),Ie(x,We),q.needsLights=(function(St){return St.isMeshLambertMaterial||St.isMeshToonMaterial||St.isMeshPhongMaterial||St.isMeshStandardMaterial||St.isShadowMaterial||St.isShaderMaterial&&St.lights===!0})(x),q.lightsStateVersion=He,q.needsLights&&(ct.ambientLightColor.value=se.state.ambient,ct.lightProbe.value=se.state.probe,ct.directionalLights.value=se.state.directional,ct.directionalLightShadows.value=se.state.directionalShadow,ct.spotLights.value=se.state.spot,ct.spotLightShadows.value=se.state.spotShadow,ct.rectAreaLights.value=se.state.rectArea,ct.ltc_1.value=se.state.rectAreaLTC1,ct.ltc_2.value=se.state.rectAreaLTC2,ct.pointLights.value=se.state.point,ct.pointLightShadows.value=se.state.pointShadow,ct.hemisphereLights.value=se.state.hemi,ct.directionalShadowMap.value=se.state.directionalShadowMap,ct.directionalShadowMatrix.value=se.state.directionalShadowMatrix,ct.spotShadowMap.value=se.state.spotShadowMap,ct.spotLightMatrix.value=se.state.spotLightMatrix,ct.spotLightMap.value=se.state.spotLightMap,ct.pointShadowMap.value=se.state.pointShadowMap,ct.pointShadowMatrix.value=se.state.pointShadowMatrix),q.currentProgram=ot,q.uniformsList=null,ot}function rt(x){if(x.uniformsList===null){let P=x.currentProgram.getUniforms();x.uniformsList=$i.seqWithValue(P.seq,x.uniforms)}return x.uniformsList}function Ie(x,P){let N=F.get(x);N.outputColorSpace=P.outputColorSpace,N.batching=P.batching,N.instancing=P.instancing,N.instancingColor=P.instancingColor,N.skinning=P.skinning,N.morphTargets=P.morphTargets,N.morphNormals=P.morphNormals,N.morphColors=P.morphColors,N.morphTargetsCount=P.morphTargetsCount,N.numClippingPlanes=P.numClippingPlanes,N.numIntersection=P.numClipIntersection,N.vertexAlphas=P.vertexAlphas,N.vertexTangents=P.vertexTangents,N.toneMapping=P.toneMapping}_e.setAnimationLoop((function(x){ee&&ee(x)})),typeof self<"u"&&_e.setContext(self),this.setAnimationLoop=function(x){ee=x,xe.setAnimationLoop(x),x===null?_e.stop():_e.start()},xe.addEventListener("sessionstart",de),xe.addEventListener("sessionend",le),this.render=function(x,P){if(P!==void 0&&P.isCamera!==!0)return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");if(M===!0)return;x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),xe.enabled===!0&&xe.isPresenting===!0&&(xe.cameraAutoUpdate===!0&&xe.updateCamera(P),P=xe.getCamera()),x.isScene===!0&&x.onBeforeRender(v,x,P,A),m=pt.get(x,g.length),m.init(),g.push(m),D.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),T.setFromProjectionMatrix(D),W=this.localClippingEnabled,w=ze.init(this.clippingPlanes,W),_=Qe.get(x,y.length),_.init(),y.push(_),Se(x,P,0,v.sortObjects),_.finish(),v.sortObjects===!0&&_.sort(ie,ae),this.info.render.frame++,w===!0&&ze.beginShadows();let N=m.state.shadowsArray;if(ut.render(N,x,P),w===!0&&ze.endShadows(),this.info.autoReset===!0&&this.info.reset(),nt.render(_,x),m.setupLights(v._useLegacyLights),P.isArrayCamera){let q=P.cameras;for(let se=0,ye=q.length;se<ye;se++){let He=q[se];Le(_,x,He,He.viewport)}}else Le(_,x,P);A!==null&&(j.updateMultisampleRenderTarget(A),j.updateRenderTargetMipmap(A)),x.isScene===!0&&x.onAfterRender(v,x,P),G.resetDefaultState(),B=-1,O=null,g.pop(),m=g.length>0?g[g.length-1]:null,y.pop(),_=y.length>0?y[y.length-1]:null},this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(x,P,N){F.get(x.texture).__webglTexture=P,F.get(x.depthTexture).__webglTexture=N;let q=F.get(x);q.__hasExternalTextures=!0,q.__hasExternalTextures&&(q.__autoAllocateDepthBuffer=N===void 0,q.__autoAllocateDepthBuffer||re.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(x,P){let N=F.get(x);N.__webglFramebuffer=P,N.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(x,P=0,N=0){A=x,R=P,b=N;let q=!0,se=null,ye=!1,He=!1;if(x){let We=F.get(x);We.__useDefaultFramebuffer!==void 0?(S.bindFramebuffer(E.FRAMEBUFFER,null),q=!1):We.__webglFramebuffer===void 0?j.setupRenderTarget(x):We.__hasExternalTextures&&j.rebindTextures(x,F.get(x.texture).__webglTexture,F.get(x.depthTexture).__webglTexture);let $e=x.texture;($e.isData3DTexture||$e.isDataArrayTexture||$e.isCompressedArrayTexture)&&(He=!0);let Ye=F.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(se=Array.isArray(Ye[P])?Ye[P][N]:Ye[P],ye=!0):se=he.isWebGL2&&x.samples>0&&j.useMultisampledRTT(x)===!1?F.get(x).__webglMultisampledFramebuffer:Array.isArray(Ye)?Ye[N]:Ye,H.copy(x.viewport),ne.copy(x.scissor),I=x.scissorTest}else H.copy(Y).multiplyScalar(ce).floor(),ne.copy(oe).multiplyScalar(ce).floor(),I=Ee;if(S.bindFramebuffer(E.FRAMEBUFFER,se)&&he.drawBuffers&&q&&S.drawBuffers(x,se),S.viewport(H),S.scissor(ne),S.setScissorTest(I),ye){let We=F.get(x.texture);E.framebufferTexture2D(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_CUBE_MAP_POSITIVE_X+P,We.__webglTexture,N)}else if(He){let We=F.get(x.texture),$e=P||0;E.framebufferTextureLayer(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,We.__webglTexture,N||0,$e)}B=-1},this.readRenderTargetPixels=function(x,P,N,q,se,ye,He){if(!x||!x.isWebGLRenderTarget)return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let We=F.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&He!==void 0&&(We=We[He]),We){S.bindFramebuffer(E.FRAMEBUFFER,We);try{let $e=x.texture,Ye=$e.format,ot=$e.type;if(Ye!==Tn&&U.convert(Ye)!==E.getParameter(E.IMPLEMENTATION_COLOR_READ_FORMAT))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");let ct=ot===Tr&&(re.has("EXT_color_buffer_half_float")||he.isWebGL2&&re.has("EXT_color_buffer_float"));if(!(ot===_i||U.convert(ot)===E.getParameter(E.IMPLEMENTATION_COLOR_READ_TYPE)||ot===Kn&&(he.isWebGL2||re.has("OES_texture_float")||re.has("WEBGL_color_buffer_float"))||ct))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");P>=0&&P<=x.width-q&&N>=0&&N<=x.height-se&&E.readPixels(P,N,q,se,U.convert(Ye),U.convert(ot),ye)}finally{let $e=A!==null?F.get(A).__webglFramebuffer:null;S.bindFramebuffer(E.FRAMEBUFFER,$e)}}},this.copyFramebufferToTexture=function(x,P,N=0){let q=Math.pow(2,-N),se=Math.floor(P.image.width*q),ye=Math.floor(P.image.height*q);j.setTexture2D(P,0),E.copyTexSubImage2D(E.TEXTURE_2D,N,0,0,x.x,x.y,se,ye),S.unbindTexture()},this.copyTextureToTexture=function(x,P,N,q=0){let se=P.image.width,ye=P.image.height,He=U.convert(N.format),We=U.convert(N.type);j.setTexture2D(N,0),E.pixelStorei(E.UNPACK_FLIP_Y_WEBGL,N.flipY),E.pixelStorei(E.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),E.pixelStorei(E.UNPACK_ALIGNMENT,N.unpackAlignment),P.isDataTexture?E.texSubImage2D(E.TEXTURE_2D,q,x.x,x.y,se,ye,He,We,P.image.data):P.isCompressedTexture?E.compressedTexSubImage2D(E.TEXTURE_2D,q,x.x,x.y,P.mipmaps[0].width,P.mipmaps[0].height,He,P.mipmaps[0].data):E.texSubImage2D(E.TEXTURE_2D,q,x.x,x.y,He,We,P.image),q===0&&N.generateMipmaps&&E.generateMipmap(E.TEXTURE_2D),S.unbindTexture()},this.copyTextureToTexture3D=function(x,P,N,q,se=0){if(v.isWebGL1Renderer)return void console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");let ye=x.max.x-x.min.x+1,He=x.max.y-x.min.y+1,We=x.max.z-x.min.z+1,$e=U.convert(q.format),Ye=U.convert(q.type),ot;if(q.isData3DTexture)j.setTexture3D(q,0),ot=E.TEXTURE_3D;else{if(!q.isDataArrayTexture&&!q.isCompressedArrayTexture)return void console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");j.setTexture2DArray(q,0),ot=E.TEXTURE_2D_ARRAY}E.pixelStorei(E.UNPACK_FLIP_Y_WEBGL,q.flipY),E.pixelStorei(E.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),E.pixelStorei(E.UNPACK_ALIGNMENT,q.unpackAlignment);let ct=E.getParameter(E.UNPACK_ROW_LENGTH),St=E.getParameter(E.UNPACK_IMAGE_HEIGHT),sn=E.getParameter(E.UNPACK_SKIP_PIXELS),mn=E.getParameter(E.UNPACK_SKIP_ROWS),Ln=E.getParameter(E.UNPACK_SKIP_IMAGES),Et=N.isCompressedTexture?N.mipmaps[se]:N.image;E.pixelStorei(E.UNPACK_ROW_LENGTH,Et.width),E.pixelStorei(E.UNPACK_IMAGE_HEIGHT,Et.height),E.pixelStorei(E.UNPACK_SKIP_PIXELS,x.min.x),E.pixelStorei(E.UNPACK_SKIP_ROWS,x.min.y),E.pixelStorei(E.UNPACK_SKIP_IMAGES,x.min.z),N.isDataTexture||N.isData3DTexture?E.texSubImage3D(ot,se,P.x,P.y,P.z,ye,He,We,$e,Ye,Et.data):N.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),E.compressedTexSubImage3D(ot,se,P.x,P.y,P.z,ye,He,We,$e,Et.data)):E.texSubImage3D(ot,se,P.x,P.y,P.z,ye,He,We,$e,Ye,Et),E.pixelStorei(E.UNPACK_ROW_LENGTH,ct),E.pixelStorei(E.UNPACK_IMAGE_HEIGHT,St),E.pixelStorei(E.UNPACK_SKIP_PIXELS,sn),E.pixelStorei(E.UNPACK_SKIP_ROWS,mn),E.pixelStorei(E.UNPACK_SKIP_IMAGES,Ln),se===0&&q.generateMipmaps&&E.generateMipmap(ot),S.unbindTexture()},this.initTexture=function(x){x.isCubeTexture?j.setTextureCube(x,0):x.isData3DTexture?j.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?j.setTexture2DArray(x,0):j.setTexture2D(x,0),S.unbindTexture()},this.resetState=function(){R=0,b=0,A=null,S.reset(),G.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return nr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===cl?"display-p3":"srgb",t.unpackColorSpace=vt.workingColorSpace===aa?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Rt?Mi:vh}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===Mi?Rt:kn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}},Co=class extends Rr{};Co.prototype.isWebGL1Renderer=!0;var ar=class extends qt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}};var Pp=new C;var Ip=new C,Up=new C,Dp=new C,Np=new ve,Op=new ve,Fp=new dt,Bp=new C,zp=new C,kp=new C,Hp=new ve,Gp=new ve,Vp=new ve;var Wp=new C,Xp=new C;var jp=new C,qp=new xt,Yp=new xt,Zp=new C,Jp=new dt,$p=new C,Kp=new Rn,Qp=new dt,em=new Si;var tm=new dt,nm=new dt;var im=new dt,rm=new dt;var sm=new nn,am=new dt,om=new at,lm=new Rn;var Ro=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t){let n=this.pool,i=this.list;this.index>=n.length&&n.push({start:-1,count:-1,z:-1});let s=n[this.index];i.push(s),this.index++,s.start=e.start,s.count=e.count,s.z=t}reset(){this.list.length=0,this.index=0}};var cm=new dt,hm=new dt,um=new dt,dm=new dt,pm=new rr,mm=new nn,fm=new Rn,gm=new C,vm=new Ro,_m=new at;var Lr=class extends ii{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new qe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},jc=new C,qc=new C,Yc=new dt,$a=new Si,xs=new Rn,Lo=class extends qt{constructor(e=new Ct,t=new Lr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)jc.fromBufferAttribute(t,i-1),qc.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=jc.distanceTo(qc);e.setAttribute("lineDistance",new Ke(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xs.copy(n.boundingSphere),xs.applyMatrix4(i),xs.radius+=s,e.ray.intersectsSphere(xs)===!1)return;Yc.copy(i).invert(),$a.copy(e.ray).applyMatrix4(Yc);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=new C,h=new C,d=new C,u=new C,p=this.isLineSegments?2:1,f=n.index,_=n.attributes.position;if(f!==null)for(let m=Math.max(0,a.start),y=Math.min(f.count,a.start+a.count)-1;m<y;m+=p){let g=f.getX(m),v=f.getX(m+1);if(l.fromBufferAttribute(_,g),h.fromBufferAttribute(_,v),$a.distanceSqToSegment(l,h,u,d)>c)continue;u.applyMatrix4(this.matrixWorld);let M=e.ray.origin.distanceTo(u);M<e.near||M>e.far||t.push({distance:M,point:d.clone().applyMatrix4(this.matrixWorld),index:m,face:null,faceIndex:null,object:this})}else for(let m=Math.max(0,a.start),y=Math.min(_.count,a.start+a.count)-1;m<y;m+=p){if(l.fromBufferAttribute(_,m),h.fromBufferAttribute(_,m+1),$a.distanceSqToSegment(l,h,u,d)>c)continue;u.applyMatrix4(this.matrixWorld);let g=e.ray.origin.distanceTo(u);g<e.near||g>e.far||t.push({distance:g,point:d.clone().applyMatrix4(this.matrixWorld),index:m,face:null,faceIndex:null,object:this})}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,s=n.length;i<s;i++){let a=n[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=i}}}}},Zc=new C,Jc=new C,Pr=class extends Lo{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)Zc.fromBufferAttribute(t,i),Jc.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Zc.distanceTo(Jc);e.setAttribute("lineDistance",new Ke(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ym=new dt,xm=new Si,Mm=new Rn,Sm=new C;var pn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),i=0,s=n.length,a;a=t||e*n[s-1];let o,c=0,l=s-1;for(;c<=l;)if(i=Math.floor(c+(l-c)/2),o=n[i]-a,o<0)c=i+1;else{if(!(o>0)){l=i;break}l=i-1}if(i=l,n[i]===a)return i/(s-1);let h=n[i];return(i+(a-h)/(n[i+1]-h))/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);let a=this.getPoint(i),o=this.getPoint(s),c=t||(a.isVector2?new ve:new C);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new C,i=[],s=[],a=[],o=new C,c=new dt;for(let p=0;p<=e;p++){let f=p/e;i[p]=this.getTangentAt(f,new C)}s[0]=new C,a[0]=new C;let l=Number.MAX_VALUE,h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),a[0].crossVectors(i[0],s[0]);for(let p=1;p<=e;p++){if(s[p]=s[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(i[p-1],i[p]),o.length()>Number.EPSILON){o.normalize();let f=Math.acos(kt(i[p-1].dot(i[p]),-1,1));s[p].applyMatrix4(c.makeRotationAxis(o,f))}a[p].crossVectors(i[p],s[p])}if(t===!0){let p=Math.acos(kt(s[0].dot(s[e]),-1,1));p/=e,i[0].dot(o.crossVectors(s[0],s[e]))>0&&(p=-p);for(let f=1;f<=e;f++)s[f].applyMatrix4(c.makeRotationAxis(i[f],p*f)),a[f].crossVectors(i[f],s[f])}return{tangents:i,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ir=class extends pn{constructor(e=0,t=0,n=1,i=1,s=0,a=2*Math.PI,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t){let n=t||new ve,i=2*Math.PI,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(s=a?0:i),this.aClockwise!==!0||a||(s===i?s=-i:s-=i);let o=this.aStartAngle+e*s,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=c-this.aX,p=l-this.aY;c=u*h-p*d+this.aX,l=u*d+p*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Po=class extends Ir{constructor(e,t,n,i,s,a){super(e,t,n,n,i,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ul(){let r=0,e=0,t=0,n=0;function i(s,a,o,c){r=s,e=o,t=-3*s+3*a-2*o-c,n=2*s-2*a+o+c}return{initCatmullRom:function(s,a,o,c,l){i(a,o,l*(o-s),l*(c-a))},initNonuniformCatmullRom:function(s,a,o,c,l,h,d){let u=(a-s)/l-(o-s)/(l+h)+(o-a)/h,p=(o-a)/h-(c-a)/(h+d)+(c-o)/d;u*=h,p*=h,i(a,o,u,p)},calc:function(s){let a=s*s;return r+e*s+t*a+n*(a*s)}}}var Ms=new C,Ka=new ul,Qa=new ul,eo=new ul,Io=class extends pn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new C){let n=t,i=this.points,s=i.length,a=(s-(this.closed?0:1))*e,o,c,l=Math.floor(a),h=a-l;this.closed?l+=l>0?0:(Math.floor(Math.abs(l)/s)+1)*s:h===0&&l===s-1&&(l=s-2,h=1),this.closed||l>0?o=i[(l-1)%s]:(Ms.subVectors(i[0],i[1]).add(i[0]),o=Ms);let d=i[l%s],u=i[(l+1)%s];if(this.closed||l+2<s?c=i[(l+2)%s]:(Ms.subVectors(i[s-1],i[s-2]).add(i[s-1]),c=Ms),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,f=Math.pow(o.distanceToSquared(d),p),_=Math.pow(d.distanceToSquared(u),p),m=Math.pow(u.distanceToSquared(c),p);_<1e-4&&(_=1),f<1e-4&&(f=_),m<1e-4&&(m=_),Ka.initNonuniformCatmullRom(o.x,d.x,u.x,c.x,f,_,m),Qa.initNonuniformCatmullRom(o.y,d.y,u.y,c.y,f,_,m),eo.initNonuniformCatmullRom(o.z,d.z,u.z,c.z,f,_,m)}else this.curveType==="catmullrom"&&(Ka.initCatmullRom(o.x,d.x,u.x,c.x,this.tension),Qa.initCatmullRom(o.y,d.y,u.y,c.y,this.tension),eo.initCatmullRom(o.z,d.z,u.z,c.z,this.tension));return n.set(Ka.calc(h),Qa.calc(h),eo.calc(h)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new C().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function $c(r,e,t,n,i){let s=.5*(n-e),a=.5*(i-t),o=r*r;return(2*t-2*n+s+a)*(r*o)+(-3*t+3*n-2*s-a)*o+s*r+t}function br(r,e,t,n){return(function(i,s){let a=1-i;return a*a*s})(r,e)+(function(i,s){return 2*(1-i)*i*s})(r,t)+(function(i,s){return i*i*s})(r,n)}function wr(r,e,t,n,i){return(function(s,a){let o=1-s;return o*o*o*a})(r,e)+(function(s,a){let o=1-s;return 3*o*o*s*a})(r,t)+(function(s,a){return 3*(1-s)*s*s*a})(r,n)+(function(s,a){return s*s*s*a})(r,i)}var js=class extends pn{constructor(e=new ve,t=new ve,n=new ve,i=new ve){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new ve){let n=t,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(wr(e,i.x,s.x,a.x,o.x),wr(e,i.y,s.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Uo=class extends pn{constructor(e=new C,t=new C,n=new C,i=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new C){let n=t,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(wr(e,i.x,s.x,a.x,o.x),wr(e,i.y,s.y,a.y,o.y),wr(e,i.z,s.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qs=class extends pn{constructor(e=new ve,t=new ve){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ve){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ve){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Do=class extends pn{constructor(e=new C,t=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new C){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new C){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ys=class extends pn{constructor(e=new ve,t=new ve,n=new ve){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ve){let n=t,i=this.v0,s=this.v1,a=this.v2;return n.set(br(e,i.x,s.x,a.x),br(e,i.y,s.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zs=class extends pn{constructor(e=new C,t=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new C){let n=t,i=this.v0,s=this.v1,a=this.v2;return n.set(br(e,i.x,s.x,a.x),br(e,i.y,s.y,a.y),br(e,i.z,s.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Js=class extends pn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ve){let n=t,i=this.points,s=(i.length-1)*e,a=Math.floor(s),o=s-a,c=i[a===0?a:a-1],l=i[a],h=i[a>i.length-2?i.length-1:a+1],d=i[a>i.length-3?i.length-1:a+2];return n.set($c(o,c.x,l.x,h.x,d.x),$c(o,c.y,l.y,h.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new ve().fromArray(i))}return this}},$s=Object.freeze({__proto__:null,ArcCurve:Po,CatmullRomCurve3:Io,CubicBezierCurve:js,CubicBezierCurve3:Uo,EllipseCurve:Ir,LineCurve:qs,LineCurve3:Do,QuadraticBezierCurve:Ys,QuadraticBezierCurve3:Zs,SplineCurve:Js}),No=class extends pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new $s[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let a=i[s]-n,o=this.curves[s],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,s=this.curves;i<s.length;i++){let a=s[i],o=a.isEllipseCurve?2*e:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new $s[i.type]().fromJSON(i))}return this}},wi=class extends No{constructor(e){super(),this.type="Path",this.currentPoint=new ve,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new qs(this.currentPoint.clone(),new ve(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let s=new Ys(this.currentPoint.clone(),new ve(e,t),new ve(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,s,a){let o=new js(this.currentPoint.clone(),new ve(e,t),new ve(n,i),new ve(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Js(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,s,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+o,t+c,n,i,s,a),this}absarc(e,t,n,i,s,a){return this.absellipse(e,t,n,n,i,s,a),this}ellipse(e,t,n,i,s,a,o,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,i,s,a,o,c),this}absellipse(e,t,n,i,s,a,o,c){let l=new Ir(e,t,n,i,s,a,o,c);if(this.curves.length>0){let d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ks=class r extends Ct{constructor(e=[new ve(0,-.5),new ve(.5,0),new ve(0,.5)],t=12,n=0,i=2*Math.PI){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=kt(i,0,2*Math.PI);let s=[],a=[],o=[],c=[],l=[],h=1/t,d=new C,u=new ve,p=new C,f=new C,_=new C,m=0,y=0;for(let g=0;g<=e.length-1;g++)switch(g){case 0:m=e[g+1].x-e[g].x,y=e[g+1].y-e[g].y,p.x=1*y,p.y=-m,p.z=0*y,_.copy(p),p.normalize(),c.push(p.x,p.y,p.z);break;case e.length-1:c.push(_.x,_.y,_.z);break;default:m=e[g+1].x-e[g].x,y=e[g+1].y-e[g].y,p.x=1*y,p.y=-m,p.z=0*y,f.copy(p),p.x+=_.x,p.y+=_.y,p.z+=_.z,p.normalize(),c.push(p.x,p.y,p.z),_.copy(f)}for(let g=0;g<=t;g++){let v=n+g*h*i,M=Math.sin(v),R=Math.cos(v);for(let b=0;b<=e.length-1;b++){d.x=e[b].x*M,d.y=e[b].y,d.z=e[b].x*R,a.push(d.x,d.y,d.z),u.x=g/t,u.y=b/(e.length-1),o.push(u.x,u.y);let A=c[3*b+0]*M,B=c[3*b+1],O=c[3*b+0]*R;l.push(A,B,O)}}for(let g=0;g<t;g++)for(let v=0;v<e.length-1;v++){let M=v+g*e.length,R=M,b=M+e.length,A=M+e.length+1,B=M+1;s.push(R,b,B),s.push(A,B,b)}this.setIndex(s),this.setAttribute("position",new Ke(a,3)),this.setAttribute("uv",new Ke(o,2)),this.setAttribute("normal",new Ke(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.points,e.segments,e.phiStart,e.phiLength)}},Oo=class r extends Ks{constructor(e=1,t=1,n=4,i=8){let s=new wi;s.absarc(0,-t/2,e,1.5*Math.PI,0),s.absarc(0,t/2,e,0,.5*Math.PI),super(s.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:i}}static fromJSON(e){return new r(e.radius,e.length,e.capSegments,e.radialSegments)}},Fo=class r extends Ct{constructor(e=1,t=32,n=0,i=2*Math.PI){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let s=[],a=[],o=[],c=[],l=new C,h=new ve;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let d=0,u=3;d<=t;d++,u+=3){let p=n+d/t*i;l.x=e*Math.cos(p),l.y=e*Math.sin(p),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[u]/e+1)/2,h.y=(a[u+1]/e+1)/2,c.push(h.x,h.y)}for(let d=1;d<=t;d++)s.push(d,d+1,0);this.setIndex(s),this.setAttribute("position",new Ke(a,3)),this.setAttribute("normal",new Ke(o,3)),this.setAttribute("uv",new Ke(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ri=class r extends Ct{constructor(e=1,t=1,n=1,i=32,s=1,a=!1,o=0,c=2*Math.PI){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:c};let l=this;i=Math.floor(i),s=Math.floor(s);let h=[],d=[],u=[],p=[],f=0,_=[],m=n/2,y=0;function g(v){let M=f,R=new ve,b=new C,A=0,B=v===!0?e:t,O=v===!0?1:-1;for(let ne=1;ne<=i;ne++)d.push(0,m*O,0),u.push(0,O,0),p.push(.5,.5),f++;let H=f;for(let ne=0;ne<=i;ne++){let I=ne/i*c+o,J=Math.cos(I),Q=Math.sin(I);b.x=B*Q,b.y=m*O,b.z=B*J,d.push(b.x,b.y,b.z),u.push(0,O,0),R.x=.5*J+.5,R.y=.5*Q*O+.5,p.push(R.x,R.y),f++}for(let ne=0;ne<i;ne++){let I=M+ne,J=H+ne;v===!0?h.push(J,J+1,I):h.push(J+1,J,I),A+=3}l.addGroup(y,A,v===!0?1:2),y+=A}(function(){let v=new C,M=new C,R=0,b=(t-e)/n;for(let A=0;A<=s;A++){let B=[],O=A/s,H=O*(t-e)+e;for(let ne=0;ne<=i;ne++){let I=ne/i,J=I*c+o,Q=Math.sin(J),me=Math.cos(J);M.x=H*Q,M.y=-O*n+m,M.z=H*me,d.push(M.x,M.y,M.z),v.set(Q,b,me).normalize(),u.push(v.x,v.y,v.z),p.push(I,1-O),B.push(f++)}_.push(B)}for(let A=0;A<i;A++)for(let B=0;B<s;B++){let O=_[B][A],H=_[B+1][A],ne=_[B+1][A+1],I=_[B][A+1];h.push(O,H,I),h.push(H,ne,I),R+=6}l.addGroup(y,R,0),y+=R})(),a===!1&&(e>0&&g(!0),t>0&&g(!1)),this.setIndex(h),this.setAttribute("position",new Ke(d,3)),this.setAttribute("normal",new Ke(u,3)),this.setAttribute("uv",new Ke(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Bo=class r extends ri{constructor(e=1,t=1,n=32,i=1,s=!1,a=0,o=2*Math.PI){super(0,e,t,n,i,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new r(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Ei=class r extends Ct{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let s=[],a=[];function o(u,p,f,_){let m=_+1,y=[];for(let g=0;g<=m;g++){y[g]=[];let v=u.clone().lerp(f,g/m),M=p.clone().lerp(f,g/m),R=m-g;for(let b=0;b<=R;b++)y[g][b]=b===0&&g===m?v:v.clone().lerp(M,b/R)}for(let g=0;g<m;g++)for(let v=0;v<2*(m-g)-1;v++){let M=Math.floor(v/2);v%2==0?(c(y[g][M+1]),c(y[g+1][M]),c(y[g][M])):(c(y[g][M+1]),c(y[g+1][M+1]),c(y[g+1][M]))}}function c(u){s.push(u.x,u.y,u.z)}function l(u,p){let f=3*u;p.x=e[f+0],p.y=e[f+1],p.z=e[f+2]}function h(u,p,f,_){_<0&&u.x===1&&(a[p]=u.x-1),f.x===0&&f.z===0&&(a[p]=_/2/Math.PI+.5)}function d(u){return Math.atan2(u.z,-u.x)}(function(u){let p=new C,f=new C,_=new C;for(let m=0;m<t.length;m+=3)l(t[m+0],p),l(t[m+1],f),l(t[m+2],_),o(p,f,_,u)})(i),(function(u){let p=new C;for(let f=0;f<s.length;f+=3)p.x=s[f+0],p.y=s[f+1],p.z=s[f+2],p.normalize().multiplyScalar(u),s[f+0]=p.x,s[f+1]=p.y,s[f+2]=p.z})(n),(function(){let u=new C;for(let f=0;f<s.length;f+=3){u.x=s[f+0],u.y=s[f+1],u.z=s[f+2];let _=d(u)/2/Math.PI+.5,m=(p=u,Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z))/Math.PI+.5);a.push(_,1-m)}var p;(function(){let f=new C,_=new C,m=new C,y=new C,g=new ve,v=new ve,M=new ve;for(let R=0,b=0;R<s.length;R+=9,b+=6){f.set(s[R+0],s[R+1],s[R+2]),_.set(s[R+3],s[R+4],s[R+5]),m.set(s[R+6],s[R+7],s[R+8]),g.set(a[b+0],a[b+1]),v.set(a[b+2],a[b+3]),M.set(a[b+4],a[b+5]),y.copy(f).add(_).add(m).divideScalar(3);let A=d(y);h(g,b+0,f,A),h(v,b+2,_,A),h(M,b+4,m,A)}})(),(function(){for(let f=0;f<a.length;f+=6){let _=a[f+0],m=a[f+2],y=a[f+4],g=Math.max(_,m,y),v=Math.min(_,m,y);g>.9&&v<.1&&(_<.2&&(a[f+0]+=1),m<.2&&(a[f+2]+=1),y<.2&&(a[f+4]+=1))}})()})(),this.setAttribute("position",new Ke(s,3)),this.setAttribute("normal",new Ke(s.slice(),3)),this.setAttribute("uv",new Ke(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.vertices,e.indices,e.radius,e.details)}},zo=class r extends Ei{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=1/n;super([-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Ss=new C,bs=new C,to=new C,ws=new vi,Ur=class extends Ct{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let i=Math.pow(10,4),s=Math.cos(Cs*t),a=e.getIndex(),o=e.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],d=new Array(3),u={},p=[];for(let f=0;f<c;f+=3){a?(l[0]=a.getX(f),l[1]=a.getX(f+1),l[2]=a.getX(f+2)):(l[0]=f,l[1]=f+1,l[2]=f+2);let{a:_,b:m,c:y}=ws;if(_.fromBufferAttribute(o,l[0]),m.fromBufferAttribute(o,l[1]),y.fromBufferAttribute(o,l[2]),ws.getNormal(to),d[0]=`${Math.round(_.x*i)},${Math.round(_.y*i)},${Math.round(_.z*i)}`,d[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,d[2]=`${Math.round(y.x*i)},${Math.round(y.y*i)},${Math.round(y.z*i)}`,d[0]!==d[1]&&d[1]!==d[2]&&d[2]!==d[0])for(let g=0;g<3;g++){let v=(g+1)%3,M=d[g],R=d[v],b=ws[h[g]],A=ws[h[v]],B=`${M}_${R}`,O=`${R}_${M}`;O in u&&u[O]?(to.dot(u[O].normal)<=s&&(p.push(b.x,b.y,b.z),p.push(A.x,A.y,A.z)),u[O]=null):B in u||(u[B]={index0:l[g],index1:l[v],normal:to.clone()})}}for(let f in u)if(u[f]){let{index0:_,index1:m}=u[f];Ss.fromBufferAttribute(o,_),bs.fromBufferAttribute(o,m),p.push(Ss.x,Ss.y,Ss.z),p.push(bs.x,bs.y,bs.z)}this.setAttribute("position",new Ke(p,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Ti=class extends wi{constructor(e){super(e),this.uuid=cr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new wi().fromJSON(i))}return this}},Yd=function(r,e,t=2){let n=e&&e.length,i=n?e[0]*t:r.length,s=Kc(r,0,i,t,!0),a=[];if(!s||s.next===s.prev)return a;let o,c,l,h,d,u,p;if(n&&(s=(function(f,_,m,y){let g=[],v,M,R,b,A;for(v=0,M=_.length;v<M;v++)R=_[v]*y,b=v<M-1?_[v+1]*y:f.length,A=Kc(f,R,b,y,!1),A===A.next&&(A.steiner=!0),g.push(np(A));for(g.sort(Qd),v=0;v<g.length;v++)m=ep(g[v],m);return m})(r,e,s,t)),r.length>80*t){o=l=r[0],c=h=r[1];for(let f=t;f<i;f+=t)d=r[f],u=r[f+1],d<o&&(o=d),u<c&&(c=u),d>l&&(l=d),u>h&&(h=u);p=Math.max(l-o,h-c),p=p!==0?32767/p:0}return Dr(s,a,t,o,c,p,0),a};function Kc(r,e,t,n,i){let s,a;if(i===(function(o,c,l,h){let d=0;for(let u=c,p=l-h;u<l;u+=h)d+=(o[p]-o[u])*(o[u+1]+o[p+1]),p=u;return d})(r,e,t,n)>0)for(s=e;s<t;s+=n)a=Qc(s,r[s],r[s+1],a);else for(s=t-n;s>=e;s-=n)a=Qc(s,r[s],r[s+1],a);return a&&la(a,a.next)&&(Or(a),a=a.next),a}function Ai(r,e){if(!r)return r;e||(e=r);let t,n=r;do if(t=!1,n.steiner||!la(n,n.next)&&At(n.prev,n,n.next)!==0)n=n.next;else{if(Or(n),n=e=n.prev,n===n.next)break;t=!0}while(t||n!==e);return e}function Dr(r,e,t,n,i,s,a){if(!r)return;!a&&s&&(function(h,d,u,p){let f=h;do f.z===0&&(f.z=ko(f.x,f.y,d,u,p)),f.prevZ=f.prev,f.nextZ=f.next,f=f.next;while(f!==h);f.prevZ.nextZ=null,f.prevZ=null,(function(_){let m,y,g,v,M,R,b,A,B=1;do{for(y=_,_=null,M=null,R=0;y;){for(R++,g=y,b=0,m=0;m<B&&(b++,g=g.nextZ,g);m++);for(A=B;b>0||A>0&&g;)b!==0&&(A===0||!g||y.z<=g.z)?(v=y,y=y.nextZ,b--):(v=g,g=g.nextZ,A--),M?M.nextZ=v:_=v,v.prevZ=M,M=v;y=g}M.nextZ=null,B*=2}while(R>1)})(f)})(r,n,i,s);let o,c,l=r;for(;r.prev!==r.next;)if(o=r.prev,c=r.next,s?Jd(r,n,i,s):Zd(r))e.push(o.i/t|0),e.push(r.i/t|0),e.push(c.i/t|0),Or(r),r=c.next,l=c.next;else if((r=c)===l){a?a===1?Dr(r=$d(Ai(r),e,t),e,t,n,i,s,2):a===2&&Kd(r,e,t,n,i,s):Dr(Ai(r),e,t,n,i,s,1);break}}function Zd(r){let e=r.prev,t=r,n=r.next;if(At(e,t,n)>=0)return!1;let i=e.x,s=t.x,a=n.x,o=e.y,c=t.y,l=n.y,h=i<s?i<a?i:a:s<a?s:a,d=o<c?o<l?o:l:c<l?c:l,u=i>s?i>a?i:a:s>a?s:a,p=o>c?o>l?o:l:c>l?c:l,f=n.next;for(;f!==e;){if(f.x>=h&&f.x<=u&&f.y>=d&&f.y<=p&&Zi(i,o,s,c,a,l,f.x,f.y)&&At(f.prev,f,f.next)>=0)return!1;f=f.next}return!0}function Jd(r,e,t,n){let i=r.prev,s=r,a=r.next;if(At(i,s,a)>=0)return!1;let o=i.x,c=s.x,l=a.x,h=i.y,d=s.y,u=a.y,p=o<c?o<l?o:l:c<l?c:l,f=h<d?h<u?h:u:d<u?d:u,_=o>c?o>l?o:l:c>l?c:l,m=h>d?h>u?h:u:d>u?d:u,y=ko(p,f,e,t,n),g=ko(_,m,e,t,n),v=r.prevZ,M=r.nextZ;for(;v&&v.z>=y&&M&&M.z<=g;){if(v.x>=p&&v.x<=_&&v.y>=f&&v.y<=m&&v!==i&&v!==a&&Zi(o,h,c,d,l,u,v.x,v.y)&&At(v.prev,v,v.next)>=0||(v=v.prevZ,M.x>=p&&M.x<=_&&M.y>=f&&M.y<=m&&M!==i&&M!==a&&Zi(o,h,c,d,l,u,M.x,M.y)&&At(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;v&&v.z>=y;){if(v.x>=p&&v.x<=_&&v.y>=f&&v.y<=m&&v!==i&&v!==a&&Zi(o,h,c,d,l,u,v.x,v.y)&&At(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;M&&M.z<=g;){if(M.x>=p&&M.x<=_&&M.y>=f&&M.y<=m&&M!==i&&M!==a&&Zi(o,h,c,d,l,u,M.x,M.y)&&At(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function $d(r,e,t){let n=r;do{let i=n.prev,s=n.next.next;!la(i,s)&&Ah(i,n,n.next,s)&&Nr(i,s)&&Nr(s,i)&&(e.push(i.i/t|0),e.push(n.i/t|0),e.push(s.i/t|0),Or(n),Or(n.next),n=r=s),n=n.next}while(n!==r);return Ai(n)}function Kd(r,e,t,n,i,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&ip(a,o)){let c=Ch(a,o);return a=Ai(a,a.next),c=Ai(c,c.next),Dr(a,e,t,n,i,s,0),void Dr(c,e,t,n,i,s,0)}o=o.next}a=a.next}while(a!==r)}function Qd(r,e){return r.x-e.x}function ep(r,e){let t=(function(i,s){let a,o=s,c=-1/0,l=i.x,h=i.y;do{if(h<=o.y&&h>=o.next.y&&o.next.y!==o.y){let m=o.x+(h-o.y)*(o.next.x-o.x)/(o.next.y-o.y);if(m<=l&&m>c&&(c=m,a=o.x<o.next.x?o:o.next,m===l))return a}o=o.next}while(o!==s);if(!a)return null;let d=a,u=a.x,p=a.y,f,_=1/0;o=a;do l>=o.x&&o.x>=u&&l!==o.x&&Zi(h<p?l:c,h,u,p,h<p?c:l,h,o.x,o.y)&&(f=Math.abs(h-o.y)/(l-o.x),Nr(o,i)&&(f<_||f===_&&(o.x>a.x||o.x===a.x&&tp(a,o)))&&(a=o,_=f)),o=o.next;while(o!==d);return a})(r,e);if(!t)return e;let n=Ch(t,r);return Ai(n,n.next),Ai(t,t.next)}function tp(r,e){return At(r.prev,r,e.prev)<0&&At(e.next,r,r.next)<0}function ko(r,e,t,n,i){return(r=1431655765&((r=858993459&((r=252645135&((r=16711935&((r=(r-t)*i|0)|r<<8))|r<<4))|r<<2))|r<<1))|(e=1431655765&((e=858993459&((e=252645135&((e=16711935&((e=(e-n)*i|0)|e<<8))|e<<4))|e<<2))|e<<1))<<1}function np(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function Zi(r,e,t,n,i,s,a,o){return(i-a)*(e-o)>=(r-a)*(s-o)&&(r-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(i-a)*(n-o)}function ip(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!(function(t,n){let i=t;do{if(i.i!==t.i&&i.next.i!==t.i&&i.i!==n.i&&i.next.i!==n.i&&Ah(i,i.next,t,n))return!0;i=i.next}while(i!==t);return!1})(r,e)&&(Nr(r,e)&&Nr(e,r)&&(function(t,n){let i=t,s=!1,a=(t.x+n.x)/2,o=(t.y+n.y)/2;do i.y>o!=i.next.y>o&&i.next.y!==i.y&&a<(i.next.x-i.x)*(o-i.y)/(i.next.y-i.y)+i.x&&(s=!s),i=i.next;while(i!==t);return s})(r,e)&&(At(r.prev,r,e.prev)||At(r,e.prev,e))||la(r,e)&&At(r.prev,r,r.next)>0&&At(e.prev,e,e.next)>0)}function At(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function la(r,e){return r.x===e.x&&r.y===e.y}function Ah(r,e,t,n){let i=Ts(At(r,e,t)),s=Ts(At(r,e,n)),a=Ts(At(t,n,r)),o=Ts(At(t,n,e));return i!==s&&a!==o||!(i!==0||!Es(r,t,e))||!(s!==0||!Es(r,n,e))||!(a!==0||!Es(t,r,n))||!(o!==0||!Es(t,e,n))}function Es(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function Ts(r){return r>0?1:r<0?-1:0}function Nr(r,e){return At(r.prev,r,r.next)<0?At(r,e,r.next)>=0&&At(r,r.prev,e)>=0:At(r,e,r.prev)<0||At(r,r.next,e)<0}function Ch(r,e){let t=new Ho(r.i,r.x,r.y),n=new Ho(e.i,e.x,e.y),i=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=i,i.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Qc(r,e,t,n){let i=new Ho(r,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Or(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function Ho(r,e,t){this.i=r,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}var ei=class r{static area(e){let t=e.length,n=0;for(let i=t-1,s=0;s<t;i=s++)n+=e[i].x*e[s].y-e[s].x*e[i].y;return .5*n}static isClockWise(e){return r.area(e)<0}static triangulateShape(e,t){let n=[],i=[],s=[];eh(e),th(n,e);let a=e.length;t.forEach(eh);for(let c=0;c<t.length;c++)i.push(a),a+=t[c].length,th(n,t[c]);let o=Yd(n,i);for(let c=0;c<o.length;c+=3)s.push(o.slice(c,c+3));return s}};function eh(r){let e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function th(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}var Fr=class r extends Ct{constructor(e=new Ti([new ve(.5,.5),new ve(-.5,.5),new ve(-.5,-.5),new ve(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,i=[],s=[];for(let o=0,c=e.length;o<c;o++)a(e[o]);function a(o){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,u=t.bevelEnabled===void 0||t.bevelEnabled,p=t.bevelThickness!==void 0?t.bevelThickness:.2,f=t.bevelSize!==void 0?t.bevelSize:p-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,y=t.extrudePath,g=t.UVGenerator!==void 0?t.UVGenerator:rp,v,M,R,b,A,B=!1;y&&(v=y.getSpacedPoints(h),B=!0,u=!1,M=y.computeFrenetFrames(h,!1),R=new C,b=new C,A=new C),u||(m=0,p=0,f=0,_=0);let O=o.extractPoints(l),H=O.shape,ne=O.holes;if(!ei.isClockWise(H)){H=H.reverse();for(let z=0,k=ne.length;z<k;z++){let X=ne[z];ei.isClockWise(X)&&(ne[z]=X.reverse())}}let I=ei.triangulateShape(H,ne),J=H;for(let z=0,k=ne.length;z<k;z++){let X=ne[z];H=H.concat(X)}function Q(z,k,X){return k||console.error("THREE.ExtrudeGeometry: vec does not exist"),z.clone().addScaledVector(k,X)}let me=H.length,Te=I.length;function ce(z,k,X){let re,he,S,pe=z.x-k.x,F=z.y-k.y,j=X.x-z.x,fe=X.y-z.y,be=pe*pe+F*F,Ce=pe*fe-F*j;if(Math.abs(Ce)>Number.EPSILON){let we=Math.sqrt(be),Me=Math.sqrt(j*j+fe*fe),Re=k.x-F/we,Ue=k.y+pe/we,Qe=((X.x-fe/Me-Re)*fe-(X.y+j/Me-Ue)*j)/(pe*fe-F*j);re=Re+pe*Qe-z.x,he=Ue+F*Qe-z.y;let pt=re*re+he*he;if(pt<=2)return new ve(re,he);S=Math.sqrt(pt/2)}else{let we=!1;pe>Number.EPSILON?j>Number.EPSILON&&(we=!0):pe<-Number.EPSILON?j<-Number.EPSILON&&(we=!0):Math.sign(F)===Math.sign(fe)&&(we=!0),we?(re=-F,he=pe,S=Math.sqrt(be)):(re=pe,he=F,S=Math.sqrt(be/2))}return new ve(re/S,he/S)}let ie=[];for(let z=0,k=J.length,X=k-1,re=z+1;z<k;z++,X++,re++)X===k&&(X=0),re===k&&(re=0),ie[z]=ce(J[z],J[X],J[re]);let ae=[],Y,oe=ie.concat();for(let z=0,k=ne.length;z<k;z++){let X=ne[z];Y=[];for(let re=0,he=X.length,S=he-1,pe=re+1;re<he;re++,S++,pe++)S===he&&(S=0),pe===he&&(pe=0),Y[re]=ce(X[re],X[S],X[pe]);ae.push(Y),oe=oe.concat(Y)}for(let z=0;z<m;z++){let k=z/m,X=p*Math.cos(k*Math.PI/2),re=f*Math.sin(k*Math.PI/2)+_;for(let he=0,S=J.length;he<S;he++){let pe=Q(J[he],ie[he],re);w(pe.x,pe.y,-X)}for(let he=0,S=ne.length;he<S;he++){let pe=ne[he];Y=ae[he];for(let F=0,j=pe.length;F<j;F++){let fe=Q(pe[F],Y[F],re);w(fe.x,fe.y,-X)}}}let Ee=f+_;for(let z=0;z<me;z++){let k=u?Q(H[z],oe[z],Ee):H[z];B?(b.copy(M.normals[0]).multiplyScalar(k.x),R.copy(M.binormals[0]).multiplyScalar(k.y),A.copy(v[0]).add(b).add(R),w(A.x,A.y,A.z)):w(k.x,k.y,0)}for(let z=1;z<=h;z++)for(let k=0;k<me;k++){let X=u?Q(H[k],oe[k],Ee):H[k];B?(b.copy(M.normals[z]).multiplyScalar(X.x),R.copy(M.binormals[z]).multiplyScalar(X.y),A.copy(v[z]).add(b).add(R),w(A.x,A.y,A.z)):w(X.x,X.y,d/h*z)}for(let z=m-1;z>=0;z--){let k=z/m,X=p*Math.cos(k*Math.PI/2),re=f*Math.sin(k*Math.PI/2)+_;for(let he=0,S=J.length;he<S;he++){let pe=Q(J[he],ie[he],re);w(pe.x,pe.y,d+X)}for(let he=0,S=ne.length;he<S;he++){let pe=ne[he];Y=ae[he];for(let F=0,j=pe.length;F<j;F++){let fe=Q(pe[F],Y[F],re);B?w(fe.x,fe.y+v[h-1].y,v[h-1].x+X):w(fe.x,fe.y,d+X)}}}function T(z,k){let X=z.length;for(;--X>=0;){let re=X,he=X-1;he<0&&(he=z.length-1);for(let S=0,pe=h+2*m;S<pe;S++){let F=me*S,j=me*(S+1);V(k+re+F,k+he+F,k+he+j,k+re+j)}}}function w(z,k,X){c.push(z),c.push(k),c.push(X)}function W(z,k,X){D(z),D(k),D(X);let re=i.length/3,he=g.generateTopUV(n,i,re-3,re-2,re-1);K(he[0]),K(he[1]),K(he[2])}function V(z,k,X,re){D(z),D(k),D(re),D(k),D(X),D(re);let he=i.length/3,S=g.generateSideWallUV(n,i,he-6,he-3,he-2,he-1);K(S[0]),K(S[1]),K(S[3]),K(S[1]),K(S[2]),K(S[3])}function D(z){i.push(c[3*z+0]),i.push(c[3*z+1]),i.push(c[3*z+2])}function K(z){s.push(z.x),s.push(z.y)}(function(){let z=i.length/3;if(u){let k=0,X=me*k;for(let re=0;re<Te;re++){let he=I[re];W(he[2]+X,he[1]+X,he[0]+X)}k=h+2*m,X=me*k;for(let re=0;re<Te;re++){let he=I[re];W(he[0]+X,he[1]+X,he[2]+X)}}else{for(let k=0;k<Te;k++){let X=I[k];W(X[2],X[1],X[0])}for(let k=0;k<Te;k++){let X=I[k];W(X[0]+me*h,X[1]+me*h,X[2]+me*h)}}n.addGroup(z,i.length/3-z,0)})(),(function(){let z=i.length/3,k=0;T(J,k),k+=J.length;for(let X=0,re=ne.length;X<re;X++){let he=ne[X];T(he,k),k+=he.length}n.addGroup(z,i.length/3-z,1)})()}this.setAttribute("position",new Ke(i,3)),this.setAttribute("uv",new Ke(s,2)),this.computeVertexNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return(function(t,n,i){if(i.shapes=[],Array.isArray(t))for(let s=0,a=t.length;s<a;s++){let o=t[s];i.shapes.push(o.uuid)}else i.shapes.push(t.uuid);return i.options=Object.assign({},n),n.extrudePath!==void 0&&(i.options.extrudePath=n.extrudePath.toJSON()),i})(this.parameters.shapes,this.parameters.options,e)}static fromJSON(e,t){let n=[];for(let s=0,a=e.shapes.length;s<a;s++){let o=t[e.shapes[s]];n.push(o)}let i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new $s[i.type]().fromJSON(i)),new r(n,e.options)}},rp={generateTopUV:function(r,e,t,n,i){let s=e[3*t],a=e[3*t+1],o=e[3*n],c=e[3*n+1],l=e[3*i],h=e[3*i+1];return[new ve(s,a),new ve(o,c),new ve(l,h)]},generateSideWallUV:function(r,e,t,n,i,s){let a=e[3*t],o=e[3*t+1],c=e[3*t+2],l=e[3*n],h=e[3*n+1],d=e[3*n+2],u=e[3*i],p=e[3*i+1],f=e[3*i+2],_=e[3*s],m=e[3*s+1],y=e[3*s+2];return Math.abs(o-h)<Math.abs(a-l)?[new ve(a,1-c),new ve(l,1-d),new ve(u,1-f),new ve(_,1-y)]:[new ve(o,1-c),new ve(h,1-d),new ve(p,1-f),new ve(m,1-y)]}},Go=class r extends Ei{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2;super([-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Vo=class r extends Ei{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Br=class r extends Ct{constructor(e=.5,t=1,n=32,i=1,s=0,a=2*Math.PI){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:s,thetaLength:a},n=Math.max(3,n);let o=[],c=[],l=[],h=[],d=e,u=(t-e)/(i=Math.max(1,i)),p=new C,f=new ve;for(let _=0;_<=i;_++){for(let m=0;m<=n;m++){let y=s+m/n*a;p.x=d*Math.cos(y),p.y=d*Math.sin(y),c.push(p.x,p.y,p.z),l.push(0,0,1),f.x=(p.x/t+1)/2,f.y=(p.y/t+1)/2,h.push(f.x,f.y)}d+=u}for(let _=0;_<i;_++){let m=_*(n+1);for(let y=0;y<n;y++){let g=y+m,v=g,M=g+n+1,R=g+n+2,b=g+1;o.push(v,M,b),o.push(M,R,b)}}this.setIndex(o),this.setAttribute("position",new Ke(c,3)),this.setAttribute("normal",new Ke(l,3)),this.setAttribute("uv",new Ke(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},zr=class r extends Ct{constructor(e=new Ti([new ve(0,.5),new ve(-.5,-.5),new ve(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],s=[],a=[],o=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(o,c,h),o+=c,c=0;function l(h){let d=i.length/3,u=h.extractPoints(t),p=u.shape,f=u.holes;ei.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,y=f.length;m<y;m++){let g=f[m];ei.isClockWise(g)===!0&&(f[m]=g.reverse())}let _=ei.triangulateShape(p,f);for(let m=0,y=f.length;m<y;m++){let g=f[m];p=p.concat(g)}for(let m=0,y=p.length;m<y;m++){let g=p[m];i.push(g.x,g.y,0),s.push(0,0,1),a.push(g.x,g.y)}for(let m=0,y=_.length;m<y;m++){let g=_[m],v=g[0]+d,M=g[1]+d,R=g[2]+d;n.push(v,M,R),c+=3}}this.setIndex(n),this.setAttribute("position",new Ke(i,3)),this.setAttribute("normal",new Ke(s,3)),this.setAttribute("uv",new Ke(a,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return(function(t,n){if(n.shapes=[],Array.isArray(t))for(let i=0,s=t.length;i<s;i++){let a=t[i];n.shapes.push(a.uuid)}else n.shapes.push(t.uuid);return n})(this.parameters.shapes,e)}static fromJSON(e,t){let n=[];for(let i=0,s=e.shapes.length;i<s;i++){let a=t[e.shapes[i]];n.push(a)}return new r(n,e.curveSegments)}},kr=class r extends Ct{constructor(e=1,t=32,n=16,i=0,s=2*Math.PI,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],d=new C,u=new C,p=[],f=[],_=[],m=[];for(let y=0;y<=n;y++){let g=[],v=y/n,M=0;y===0&&a===0?M=.5/t:y===n&&c===Math.PI&&(M=-.5/t);for(let R=0;R<=t;R++){let b=R/t;d.x=-e*Math.cos(i+b*s)*Math.sin(a+v*o),d.y=e*Math.cos(a+v*o),d.z=e*Math.sin(i+b*s)*Math.sin(a+v*o),f.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),m.push(b+M,1-v),g.push(l++)}h.push(g)}for(let y=0;y<n;y++)for(let g=0;g<t;g++){let v=h[y][g+1],M=h[y][g],R=h[y+1][g],b=h[y+1][g+1];(y!==0||a>0)&&p.push(v,M,b),(y!==n-1||c<Math.PI)&&p.push(M,R,b)}this.setIndex(p),this.setAttribute("position",new Ke(f,3)),this.setAttribute("normal",new Ke(_,3)),this.setAttribute("uv",new Ke(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},Wo=class r extends Ei{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Hr=class r extends Ct{constructor(e=1,t=.4,n=12,i=48,s=2*Math.PI){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);let a=[],o=[],c=[],l=[],h=new C,d=new C,u=new C;for(let p=0;p<=n;p++)for(let f=0;f<=i;f++){let _=f/i*s,m=p/n*Math.PI*2;d.x=(e+t*Math.cos(m))*Math.cos(_),d.y=(e+t*Math.cos(m))*Math.sin(_),d.z=t*Math.sin(m),o.push(d.x,d.y,d.z),h.x=e*Math.cos(_),h.y=e*Math.sin(_),u.subVectors(d,h).normalize(),c.push(u.x,u.y,u.z),l.push(f/i),l.push(p/n)}for(let p=1;p<=n;p++)for(let f=1;f<=i;f++){let _=(i+1)*p+f-1,m=(i+1)*(p-1)+f-1,y=(i+1)*(p-1)+f,g=(i+1)*p+f;a.push(_,m,g),a.push(m,y,g)}this.setIndex(a),this.setAttribute("position",new Ke(o,3)),this.setAttribute("normal",new Ke(c,3)),this.setAttribute("uv",new Ke(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}},Xo=class r extends Ct{constructor(e=1,t=.4,n=64,i=8,s=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:e,tube:t,tubularSegments:n,radialSegments:i,p:s,q:a},n=Math.floor(n),i=Math.floor(i);let o=[],c=[],l=[],h=[],d=new C,u=new C,p=new C,f=new C,_=new C,m=new C,y=new C;for(let v=0;v<=n;++v){let M=v/n*s*Math.PI*2;g(M,s,a,e,p),g(M+.01,s,a,e,f),m.subVectors(f,p),y.addVectors(f,p),_.crossVectors(m,y),y.crossVectors(_,m),_.normalize(),y.normalize();for(let R=0;R<=i;++R){let b=R/i*Math.PI*2,A=-t*Math.cos(b),B=t*Math.sin(b);d.x=p.x+(A*y.x+B*_.x),d.y=p.y+(A*y.y+B*_.y),d.z=p.z+(A*y.z+B*_.z),c.push(d.x,d.y,d.z),u.subVectors(d,p).normalize(),l.push(u.x,u.y,u.z),h.push(v/n),h.push(R/i)}}for(let v=1;v<=n;v++)for(let M=1;M<=i;M++){let R=(i+1)*(v-1)+(M-1),b=(i+1)*v+(M-1),A=(i+1)*v+M,B=(i+1)*(v-1)+M;o.push(R,b,B),o.push(b,A,B)}function g(v,M,R,b,A){let B=Math.cos(v),O=Math.sin(v),H=R/M*v,ne=Math.cos(H);A.x=b*(2+ne)*.5*B,A.y=b*(2+ne)*O*.5,A.z=b*Math.sin(H)*.5}this.setIndex(o),this.setAttribute("position",new Ke(c,3)),this.setAttribute("normal",new Ke(l,3)),this.setAttribute("uv",new Ke(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.tubularSegments,e.radialSegments,e.p,e.q)}},jo=class r extends Ct{constructor(e=new Zs(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),t=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};let a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new C,c=new C,l=new ve,h=new C,d=[],u=[],p=[],f=[];function _(m){h=e.getPointAt(m/t,h);let y=a.normals[m],g=a.binormals[m];for(let v=0;v<=i;v++){let M=v/i*Math.PI*2,R=Math.sin(M),b=-Math.cos(M);c.x=b*y.x+R*g.x,c.y=b*y.y+R*g.y,c.z=b*y.z+R*g.z,c.normalize(),u.push(c.x,c.y,c.z),o.x=h.x+n*c.x,o.y=h.y+n*c.y,o.z=h.z+n*c.z,d.push(o.x,o.y,o.z)}}(function(){for(let m=0;m<t;m++)_(m);_(s===!1?t:0),(function(){for(let m=0;m<=t;m++)for(let y=0;y<=i;y++)l.x=m/t,l.y=y/i,p.push(l.x,l.y)})(),(function(){for(let m=1;m<=t;m++)for(let y=1;y<=i;y++){let g=(i+1)*(m-1)+(y-1),v=(i+1)*m+(y-1),M=(i+1)*m+y,R=(i+1)*(m-1)+y;f.push(g,v,R),f.push(v,M,R)}})()})(),this.setIndex(f),this.setAttribute("position",new Ke(d,3)),this.setAttribute("normal",new Ke(u,3)),this.setAttribute("uv",new Ke(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new r(new $s[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},qo=class extends Ct{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,i=new C,s=new C;if(e.index!==null){let a=e.attributes.position,o=e.index,c=e.groups;c.length===0&&(c=[{start:0,count:o.count,materialIndex:0}]);for(let l=0,h=c.length;l<h;++l){let d=c[l],u=d.start;for(let p=u,f=u+d.count;p<f;p+=3)for(let _=0;_<3;_++){let m=o.getX(p+_),y=o.getX(p+(_+1)%3);i.fromBufferAttribute(a,m),s.fromBufferAttribute(a,y),nh(i,s,n)===!0&&(t.push(i.x,i.y,i.z),t.push(s.x,s.y,s.z))}}}else{let a=e.attributes.position;for(let o=0,c=a.count/3;o<c;o++)for(let l=0;l<3;l++){let h=3*o+l,d=3*o+(l+1)%3;i.fromBufferAttribute(a,h),s.fromBufferAttribute(a,d),nh(i,s,n)===!0&&(t.push(i.x,i.y,i.z),t.push(s.x,s.y,s.z))}}this.setAttribute("position",new Ke(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function nh(r,e,t){let n=`${r.x},${r.y},${r.z}-${e.x},${e.y},${e.z}`,i=`${e.x},${e.y},${e.z}-${r.x},${r.y},${r.z}`;return t.has(n)!==!0&&t.has(i)!==!0&&(t.add(n),t.add(i),!0)}var bm=Object.freeze({__proto__:null,BoxGeometry:rn,CapsuleGeometry:Oo,CircleGeometry:Fo,ConeGeometry:Bo,CylinderGeometry:ri,DodecahedronGeometry:zo,EdgesGeometry:Ur,ExtrudeGeometry:Fr,IcosahedronGeometry:Go,LatheGeometry:Ks,OctahedronGeometry:Vo,PlaneGeometry:bi,PolyhedronGeometry:Ei,RingGeometry:Br,ShapeGeometry:zr,SphereGeometry:kr,TetrahedronGeometry:Wo,TorusGeometry:Hr,TorusKnotGeometry:Xo,TubeGeometry:jo,WireframeGeometry:qo});var hn=class extends ii{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new qe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Gr=class extends hn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ve(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return kt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new qe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new qe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new qe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Qs=class extends Lr{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function As(r,e,t){return!r||!t&&r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function sp(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var or=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];t:{e:{let a;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break e}a=t.length;break n}if(e>=s)break t;{let o=t[1];e<o&&(n=2,s=o);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break e}a=n,n=0}}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let a=0;a!==i;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Yo=class extends or{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ic,endingEnd:ic}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,a=e+1,o=i[s],c=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case rc:s=e,o=2*t-n;break;case sc:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case rc:a=e,c=2*n-t;break;case sc:a=1,c=n+i[1]-i[0];break;default:a=e-1,c=t}let l=.5*(n-t),h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-t)/(i-t),_=f*f,m=_*f,y=-u*m+2*u*_-u*f,g=(1+u)*m+(-1.5-2*u)*_+(-.5+u)*f+1,v=(-1-p)*m+(1.5+p)*_+.5*f,M=p*m-p*_;for(let R=0;R!==o;++R)s[R]=y*a[h+R]+g*a[l+R]+v*a[c+R]+M*a[d+R];return s}},Zo=class extends or{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==o;++u)s[u]=a[l+u]*d+a[c+u]*h;return s}},Jo=class extends or{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},xn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=As(t,this.TimeBufferType),this.values=As(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:As(e.times,Array),values:As(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Jo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Zo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Yo(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ls:t=this.InterpolantFactoryMethodDiscrete;break;case Ps:t=this.InterpolantFactoryMethodLinear;break;case Aa:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0){if(e===this.DefaultInterpolation)throw new Error(n);this.setInterpolation(this.DefaultInterpolation)}return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ls;case this.InterpolantFactoryMethodLinear:return Ps;case this.InterpolantFactoryMethodSmooth:return Aa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!=0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(i!==void 0&&sp(i))for(let o=0,c=i.length;o!==c;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Aa,s=e.length-1,a=1;for(let o=1;o<s;++o){let c=!1,l=e[o];if(l!==e[o+1]&&(o!==1||l!==e[0]))if(i)c=!0;else{let h=o*n,d=h-n,u=h+n;for(let p=0;p!==n;++p){let f=t[h+p];if(f!==t[d+p]||f!==t[u+p]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*n,d=a*n;for(let u=0;u!==n;++u)t[d+u]=t[h+u]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};xn.prototype.TimeBufferType=Float32Array,xn.prototype.ValueBufferType=Float32Array,xn.prototype.DefaultInterpolation=Ps;var fi=class extends xn{};fi.prototype.ValueTypeName="bool",fi.prototype.ValueBufferType=Array,fi.prototype.DefaultInterpolation=Ls,fi.prototype.InterpolantFactoryMethodLinear=void 0,fi.prototype.InterpolantFactoryMethodSmooth=void 0;var $o=class extends xn{};$o.prototype.ValueTypeName="color";var Ko=class extends xn{};Ko.prototype.ValueTypeName="number";var Qo=class extends or{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(i-t),l=e*o;for(let h=l+o;l!==h;l+=4)Cn.slerpFlat(s,0,a,l-o,a,l,c);return s}},Er=class extends xn{InterpolantFactoryMethodLinear(e){return new Qo(this.times,this.values,this.getValueSize(),e)}};Er.prototype.ValueTypeName="quaternion",Er.prototype.DefaultInterpolation=Ps,Er.prototype.InterpolantFactoryMethodSmooth=void 0;var gi=class extends xn{};gi.prototype.ValueTypeName="string",gi.prototype.ValueBufferType=Array,gi.prototype.DefaultInterpolation=Ls,gi.prototype.InterpolantFactoryMethodLinear=void 0,gi.prototype.InterpolantFactoryMethodSmooth=void 0;var el=class extends xn{};el.prototype.ValueTypeName="vector";var tl=class{constructor(e,t,n){let i=this,s,a=!1,o=0,c=0,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){c++,a===!1&&i.onStart!==void 0&&i.onStart(h,o,c),a=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,c),o===c&&(a=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return s?s(h):h},this.setURLModifier=function(h){return s=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let p=l[d],f=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null}}},ap=new tl,nl=class{constructor(e){this.manager=e!==void 0?e:ap,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise((function(i,s){n.load(e,i,t,s)}))}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};nl.DEFAULT_MATERIAL_NAME="__DEFAULT";var lr=class extends qt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new qe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},ea=class extends lr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},no=new dt,ih=new C,rh=new C,ta=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ve(512,512),this.map=null,this.mapPass=null,this.matrix=new dt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rr,this._frameExtents=new ve(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;ih.setFromMatrixPosition(e.matrixWorld),t.position.copy(ih),rh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(rh),t.updateMatrixWorld(),no.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(no),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(no)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),this.mapSize.x===512&&this.mapSize.y===512||(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var sh=new dt,xr=new C,io=new C,il=class extends ta{constructor(){super(new Xt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ve(4,2),this._viewportCount=6,this._viewports=[new xt(2,1,1,1),new xt(0,1,1,1),new xt(3,1,1,1),new xt(1,1,1,1),new xt(3,0,1,1),new xt(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),xr.setFromMatrixPosition(e.matrixWorld),n.position.copy(xr),io.copy(n.position),io.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(io),n.updateMatrixWorld(),i.makeTranslation(-xr.x,-xr.y,-xr.z),sh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(sh)}},Ci=class extends lr{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new il}get power(){return 4*this.intensity*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},rl=class extends ta{constructor(){super(new Ws(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ri=class extends lr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qt.DEFAULT_UP),this.updateMatrix(),this.target=new qt,this.shadow=new rl}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},na=class extends lr{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var wm=new dt,Em=new dt,Tm=new dt;var Am=new C,Cm=new Cn,Rm=new C,Lm=new C;var Pm=new C,Im=new Cn,Um=new C,Dm=new C;var dl="\\[\\]\\.:\\/",op=new RegExp("["+dl+"]","g"),ro="[^"+dl+"]",lp="[^"+dl.replace("\\.","")+"]",cp=new RegExp("^"+/((?:WC+[\/:])*)/.source.replace("WC",ro)+/(WCOD+)?/.source.replace("WCOD",lp)+/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ro)+/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ro)+"$"),hp=["material","materials","bones","map"],Tt=class r{constructor(e,t,n){this.path=t,this.parsedPath=n||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,n):new r(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(op,"")}static parseTrackName(e){let t=cp.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);hp.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e)return void console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.materials)return void console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);e=e.material.materials;break;case"bones":if(!e.skeleton)return void console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.map)return void console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);e=e.material.map;break;default:if(e[n]===void 0)return void console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);e=e[n]}if(l!==void 0){if(e[l]===void 0)return void console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);e=e[l]}}let a=e[i];if(a===void 0){let l=t.nodeName;return void console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e)}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);if(!e.geometry.morphAttributes)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Tt.Composite=class{constructor(r,e,t){let n=t||Tt.parseTrackName(e);this._targetGroup=r,this._bindings=r.subscribe_(e,n)}getValue(r,e){this.bind();let t=this._targetGroup.nCachedObjects_,n=this._bindings[t];n!==void 0&&n.getValue(r,e)}setValue(r,e){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=t.length;n!==i;++n)t[n].setValue(r,e)}bind(){let r=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=r.length;e!==t;++e)r[e].bind()}unbind(){let r=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=r.length;e!==t;++e)r[e].unbind()}},Tt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Tt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Tt.prototype.GetterByBindingType=[Tt.prototype._getValue_direct,Tt.prototype._getValue_array,Tt.prototype._getValue_arrayElement,Tt.prototype._getValue_toArray],Tt.prototype.SetterByBindingTypeAndVersioning=[[Tt.prototype._setValue_direct,Tt.prototype._setValue_direct_setNeedsUpdate,Tt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Tt.prototype._setValue_array,Tt.prototype._setValue_array_setNeedsUpdate,Tt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Tt.prototype._setValue_arrayElement,Tt.prototype._setValue_arrayElement_setNeedsUpdate,Tt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Tt.prototype._setValue_fromArray,Tt.prototype._setValue_fromArray_setNeedsUpdate,Tt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Nm=new Float32Array(1);var ia=class{constructor(e,t,n=0,i=1/0){this.ray=new Si(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Ar,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,n=[]){return sl(e,this,n,t),n.sort(ah),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)sl(e[i],this,n,t);return n.sort(ah),n}};function ah(r,e){return r.distance-e.distance}function sl(r,e,t,n){if(r.layers.test(e.layers)&&r.raycast(e,t),n===!0){let i=r.children;for(let s=0,a=i.length;s<a;s++)sl(i[s],e,t,!0)}}var Om=new ve;var Fm=new C,Bm=new C;var zm=new C;var km=new C,Hm=new dt,Gm=new dt;var Vm=new C,Wm=new qe,Xm=new qe;var jm=new C,qm=new C,Ym=new C;var Zm=new C,Jm=new Cr;var $m=new nn;var ra=class extends Pr{constructor(e,t=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=new Ct;i.setIndex(new cn(n,1)),i.setAttribute("position",new Ke([1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],3)),super(i,new Lr({color:t,toneMapped:!1})),this.box=e,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(e){let t=this.box;t.isEmpty()||(t.getCenter(this.position),t.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(e))}dispose(){this.geometry.dispose(),this.material.dispose()}};var Km=new C;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"160"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="160");var ca=class extends ar{constructor(e=null){super();let t=new rn;t.deleteAttribute("uv");let n=new hn({side:jt}),i=new hn,s=5;e!==null&&e._useLegacyLights===!1&&(s=900);let a=new Ci(16777215,s,28,2);a.position.set(.418,16.199,.3),this.add(a);let o=new at(t,n);o.position.set(-.757,13.219,.717),o.scale.set(31.713,28.305,28.591),this.add(o);let c=new at(t,i);c.position.set(-10.906,2.009,1.846),c.rotation.set(0,-.195,0),c.scale.set(2.328,7.905,4.651),this.add(c);let l=new at(t,i);l.position.set(-5.607,-.754,-.758),l.rotation.set(0,.994,0),l.scale.set(1.97,1.534,3.955),this.add(l);let h=new at(t,i);h.position.set(6.167,.857,7.803),h.rotation.set(0,.561,0),h.scale.set(3.927,6.285,3.687),this.add(h);let d=new at(t,i);d.position.set(-2.017,.018,6.124),d.rotation.set(0,.333,0),d.scale.set(2.002,4.566,2.064),this.add(d);let u=new at(t,i);u.position.set(2.291,-.756,-2.621),u.rotation.set(0,-.286,0),u.scale.set(1.546,1.552,1.496),this.add(u);let p=new at(t,i);p.position.set(-2.193,-.369,-5.547),p.rotation.set(0,.516,0),p.scale.set(3.875,3.487,2.986),this.add(p);let f=new at(t,ur(50));f.position.set(-16.116,14.37,8.208),f.scale.set(.1,2.428,2.739),this.add(f);let _=new at(t,ur(50));_.position.set(-16.109,18.021,-8.207),_.scale.set(.1,2.425,2.751),this.add(_);let m=new at(t,ur(17));m.position.set(14.904,12.198,-1.832),m.scale.set(.15,4.265,6.331),this.add(m);let y=new at(t,ur(43));y.position.set(-.462,8.89,14.52),y.scale.set(4.38,5.441,.088),this.add(y);let g=new at(t,ur(20));g.position.set(3.235,11.486,-12.541),g.scale.set(2.5,2,.1),this.add(g);let v=new at(t,ur(100));v.position.set(0,20,0),v.scale.set(1,.1,1),this.add(v)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function ur(r){let e=new Gn;return e.color.setScalar(r),e}var si={base:{key:"base",name:"\u0623\u0631\u0636\u064A\u0629",y0:10,h:72,d:56,plinth:!0},wall_low:{key:"wall_low",name:"\u0645\u0639\u0644\u0642\u0629 \u062A\u062D\u062A",y0:131,h:80,d:35},wall_high:{key:"wall_high",name:"\u0645\u0639\u0644\u0642\u0629 \u0641\u0648\u0642",y0:226,h:70,d:35},tall:{key:"tall",name:"\u062F\u0648\u0644\u0627\u0628",y0:10,h:220,d:60,plinth:!0}},ha=["\u0627\u0644\u0634\u0645\u0627\u0644","\u0627\u0644\u0634\u0631\u0642","\u0627\u0644\u062C\u0646\u0648\u0628","\u0627\u0644\u063A\u0631\u0628"],Lt=r=>{let e=typeof r=="string"?Number(r.trim()):r;return Number.isFinite(e)?e:0},Rh={north:0,\u0634\u0645\u0627\u0644:0,\u0627\u0644\u0634\u0645\u0627\u0644:0,east:1,\u0634\u0631\u0642:1,\u0627\u0644\u0634\u0631\u0642:1,south:2,\u062C\u0646\u0648\u0628:2,\u0627\u0644\u062C\u0646\u0648\u0628:2,west:3,\u063A\u0631\u0628:3,\u0627\u0644\u063A\u0631\u0628:3};function Mn(r){let e=r&&(r.wall!==void 0&&r.wall!==null?r.wall:r.wallIndex);if(typeof e=="string"&&Rh[e.trim()]!==void 0)return Rh[e.trim()];let t=Lt(e);return t>=1&&t<=4?t-1:t>=0&&t<=3&&String(e).trim()!==""?Math.round(t):0}function Xr(r){let e=String(r&&r.tier||"").trim();if(si[e])return e;let t=Lt(r&&r.heightCm);return t>=150?"tall":t>95?"wall_low":"base"}var dp=/شباك|شبّاك|باب|فتحة|سحّاب|سحاب|window|door|pass|opening/i;function Li(r){if(!r||wn(r))return!1;let e=String(r.system||"").toLowerCase().trim();if(e==="kitchen"||e==="wardrobe")return!1;if(e)return!0;let t=String(r.kind||r.type||"").toLowerCase();return/^(door|window|pass|opening)$/.test(t)?!0:/ثلاج|غسال|مايكرو|حوض|مطبق|رفوف|ادراج|أدراج|درج|بوتاجاز|مسطح|شفاط|فرن|زاوي|دولاب|دريسنج|نيش|ترول|cupboard|fridge|washer|micro|sink|rack|shelf|drawer|hob|hood|oven|corner|dressing|niche|trolley/i.test(t)?!1:dp.test(`${r.kind||""} ${r.type||""} ${r.name||""}`)}function Wr(r,e){let t=Lt(r&&r.depthCm);return t>0?t:Li(r)?10:(si[e||Xr(r)]||si.base).d}function Ph(r){let e=Lt(r&&r.sillCm);if(e>0)return e;let t=String(r&&(r.kind||r.type||r.name)||"").toLowerCase();return/باب|door|pass|فتحة/.test(t)?0:90}function pp(r,e,t,n,i){let s=Lt(i.widthCm)||400,a=Lt(i.depthCm)||350;return r===1?{xCm:s-n,yCm:e,w:n,d:t}:r===2?{xCm:s-e-t,yCm:a-n,w:t,d:n}:r===3?{xCm:0,yCm:a-e-t,w:n,d:t}:{xCm:e,yCm:0,w:t,d:n}}var ua=(r,e)=>r===1||r===3?Lt(e.depthCm)||350:Lt(e.widthCm)||400;function Lh(r,e,t){let n=r,i=!0;for(;i;){i=!1;for(let s of t)n<s.end&&n+e>s.start&&(n=s.end,i=!0)}return n}function Pi(r=[],e={}){let t=Lt(e.widthCm)||400,n=Lt(e.depthCm)||350,i=[],s=[],a=[[],[],[],[]],o=[[],[],[],[]],c=[{floor:0,wall:0},{floor:0,wall:0},{floor:0,wall:0},{floor:0,wall:0}],l=[[0,0],[0,0],[0,0],[0,0]];for(let u of r){if(!Li(u))continue;let p=Mn(u),f=Math.max(1,Lt(u.widthCm)||120),_=c[p].floor;c[p].floor=_+f;let m={start:_,end:_+f};a[p].push(m),l[p][0]=Math.max(l[p][0],m.end),i.push({unit:u,wallIndex:p,opening:!0,tier:"wall_low",along:_,width:f,depth:Wr(u,"wall_low"),sillCm:Ph(u),heightCm:Math.max(20,Lt(u.heightCm)||120)})}for(let u of r){if(Li(u))continue;let p=Xr(u);if(p==="wall_low"||p==="wall_high")continue;let f=Mn(u),_=Math.max(1,Lt(u.widthCm)||60),m=Lh(c[f].floor,_,a[f].concat(o[f]));c[f].floor=m+_,p==="tall"&&o[f].push({start:m,end:m+_}),l[f][0]=Math.max(l[f][0],m+_),i.push({unit:u,wallIndex:f,opening:!1,tier:p,along:m,width:_,depth:Wr(u,p)})}let h=new Set,d=[[],[],[],[]];for(let u of r.filter(p=>wn(p)&&pr(p))){let p=Mn(u),f=i.filter(v=>v.wallIndex===p&&v.unit.kind==="hob");if(!f.length)continue;let _=f.find(v=>v.unit.id===u.applianceAnchorId)||f.reduce((v,M)=>Math.abs(v.along-(u.anchorCm||0))<=Math.abs(M.along-(u.anchorCm||0))?v:M),m=Math.max(1,Lt(u.widthCm)),y=Math.max(0,_.along+(_.width-m)/2),g=Xr(u);d[p].push({start:y,end:y+m}),l[p][1]=Math.max(l[p][1],y+m),h.add(u.id),i.push({unit:u,wallIndex:p,opening:!1,tier:g,along:y,width:m,depth:Wr(u,g)})}for(let u of r){if(Li(u))continue;let p=Xr(u);if(h.has(u.id)||p!=="wall_low"&&p!=="wall_high")continue;let f=Mn(u),_=Math.max(1,Lt(u.widthCm)||60),m=Lh(c[f].wall,_,a[f].concat(o[f],d[f]));c[f].wall=m+_,l[f][1]=Math.max(l[f][1],m+_),i.push({unit:u,wallIndex:f,opening:!1,tier:p,along:m,width:_,depth:Wr(u,p)})}for(let u=0;u<4;u++){let p=ua(u,e),f=Math.round(l[u][0]-p),_=Math.round(l[u][1]-p);f>1&&s.push(`\u062D\u064A\u0637\u0629 ${ha[u]}: \u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0627\u0644\u0623\u0631\u0636\u064A\u0629 ${Math.round(l[u][0])} \u0633\u0645 \u0648\u0627\u0644\u062D\u064A\u0637\u0629 ${p} \u0633\u0645 \u2014 \u0632\u064A\u0627\u062F\u0629 ${f} \u0633\u0645`),_>1&&s.push(`\u062D\u064A\u0637\u0629 ${ha[u]}: \u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0627\u0644\u0645\u0639\u0644\u0642\u0629 ${Math.round(l[u][1])} \u0633\u0645 \u0648\u0627\u0644\u062D\u064A\u0637\u0629 ${p} \u0633\u0645 \u2014 \u0632\u064A\u0627\u062F\u0629 ${_} \u0633\u0645`)}for(let u of i){let p=pp(u.wallIndex,u.along,u.width,u.depth,{widthCm:t,depthCm:n});Object.assign(u,p)}return{items:i,warnings:s}}function Ih(r=[],e={}){let t=new Map(r.map(i=>[i.id,i])),n=[];for(let i of e.placements||[]){let s=t.get(i.unitId);if(!s)continue;let a=i.tier||Xr(s),o=i.opening!==void 0?!!i.opening:Li(s),c=Lt(i.planW)||Math.max(1,Lt(s.widthCm)||60),l=Lt(i.planD)||Wr(s,a),h=i.wallIndex!==void 0?Lt(i.wallIndex):Mn(s);n.push({unit:s,wallIndex:h,opening:o,tier:a,width:c,depth:l,along:Lt(i.along),sillCm:o?Ph(s):0,heightCm:Lt(s.heightCm)||(si[a]||si.base).h})}return n}var L=.01,mp={\u0623\u0628\u064A\u0636:"#efefef",\u0627\u0633\u0648\u062F:"#33383a",\u0623\u0633\u0648\u062F:"#33383a",\u0627\u0633\u0645\u0631:"#4a3a2a",\u0631\u0645\u0627\u062F\u064A:"#9aa0a3",\u062C\u0631\u0627\u064A:"#9aa0a3",\u0628\u064A\u062C:"#dfd0b2",\u0628\u0646\u064A:"#6b4a2f",\u062E\u0634\u0628\u064A:"#8a5a2b",\u0630\u0647\u0628\u064A:"#c9a227",\u0627\u062E\u0636\u0631:"#3d6b4f",\u0623\u062E\u0636\u0631:"#3d6b4f",\u0627\u0632\u0631\u0642:"#2f5d8a",\u0623\u0632\u0631\u0642:"#2f5d8a",\u0646\u062D\u0627\u0633\u064A:"#a4673a"},jr=(r,e="#c9ced4")=>mp[String(r||"").trim()]||(/^#[0-9a-f]{6}$/i.test(String(r||""))?r:e),tt=r=>{let e=typeof r=="string"?Number(r.trim()):r;return Number.isFinite(e)?e:0},pl={base:{label:"\u0623\u0631\u0636\u064A\u0629",y0:10,h:72,d:56,plinth:!0},wall_low:{label:"\u0645\u0639\u0644\u0642\u0629 \u062A\u062D\u062A",y0:131,h:80,d:35},wall_high:{label:"\u0645\u0639\u0644\u0642\u0629 \u0641\u0648\u0642",y0:226,h:70,d:35},tall:{label:"\u062F\u0648\u0644\u0627\u0628",y0:10,h:220,d:60,plinth:!0}};function fp(){try{let r=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(r.getContext("webgl2")||r.getContext("webgl")))}catch{return!1}}var gp=[{x:0,y:0},{x:100,y:0},{x:100,y:60},{x:50,y:100},{x:0,y:60}];function Uh(r){let e=r&&r.shape||{},t=e.type==="arch"||e.type==="round"||e.type==="poly"?e.type:"rect",i=(Array.isArray(e.points)?e.points:[]).map(s=>Array.isArray(s)?{x:tt(s[0]),y:tt(s[1])}:{x:tt(s&&s.x),y:tt(s&&s.y)}).filter(s=>Number.isFinite(s.x)&&Number.isFinite(s.y));return{type:t,rise:Math.max(0,tt(e.rise)),points:i.length>=3?i:gp.slice()}}var vp=(r,e,t,n)=>{let i=e*L,s=t*L,a=new Ti;if(r.type==="arch"){let o=Math.max(.02,Math.min((r.rise||e/2)*L,i/2,s*.85));a.moveTo(0,0),a.lineTo(i,0),a.lineTo(i,s-o),a.absellipse(i/2,s-o,i/2,o,0,Math.PI,!1),a.lineTo(0,0)}else if(r.type==="round")a.absellipse(i/2,s/2,i/2,s/2,0,Math.PI*2,!1);else if(r.type==="poly"&&r.points.length>=3)r.points.forEach((o,c)=>{let l=o.x/100*i,h=o.y/100*s;c?a.lineTo(l,h):a.moveTo(l,h)}),a.lineTo(r.points[0].x/100*i,r.points[0].y/100*s);else return null;return new Fr(a,{depth:Math.max(2,n)*L,bevelEnabled:!1,curveSegments:26})};function _p(r){let e=String(r||"").toLowerCase();return/alum|ألوم|الوم/.test(e)?{metalness:.8,roughness:.28}:/melam|ميلام/.test(e)?{metalness:.04,roughness:.72}:/wood|خشب/.test(e)?{metalness:.06,roughness:.52}:{metalness:.35,roughness:.5}}var Dh=[0,-Math.PI/2,Math.PI,Math.PI/2],_t=(r,e={})=>new hn({color:new qe(r),metalness:e.metalness??.15,roughness:e.roughness??.55,...e.extra});function Nh(r,{units:e=[],settings:t={},order:n={},room:i=null,photos:s={},roomPhoto:a=null}={}){if(!fp())return{supported:!1};let o=String(t.kitchen&&t.kitchen.lightMode||"studio"),c=new Rr({canvas:r,antialias:!0,alpha:!1,preserveDrawingBuffer:!0});c.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),c.shadowMap.enabled=!0,c.shadowMap.type=al,c.toneMapping=ol,c.toneMappingExposure=o==="night"?1:1.18,c.outputColorSpace=Rt;let l=new ar,h=new qe(o==="night"?"#22252a":"#f4f1ea");l.background=h;let d=a?new tn(a):null;d&&(d.colorSpace=Rt,d.needsUpdate=!0);let u=new sr(c),p=u.fromScene(new ca,.04).texture,f=t.kitchen||{},_=_l(t,n.material||"aluminium"),m=(te,Z)=>{if(!te?.color)return Z;let ee=Ii(_,"profile",te.profileFinishId)||(te.system!=="kitchen"?Ii(_,"cladding",te.claddingId):null);if(/^#[0-9a-f]{6}$/i.test(ee?.hex||""))return ee.hex;let de=xl(_,te.profileSystem),le=(de.length?de:yl).find(_e=>_e.name===te.color);return/^#[0-9a-f]{6}$/i.test(le?.hex||"")?le.hex:jr(te.color,Z)},y=tt(((t||{}).kitchen||{}).plinthCm,0)||10,g={...pl,base:{...pl.base,y0:y},tall:{...pl.tall,y0:y},...f.tiers||{}},v=f.profileColor||f.frameColor||null,M=f.panelColor||"#e8e3d9",R=f.topColor||"#26282b",b=(e||[]).map(te=>te&&te.marble).find(te=>te)||"",A=b&&(((t||{}).marble||{})[b]||{}).hex||"",B=/^#[0-9a-f]{6}$/i.test(A)?A:R,O=f.glassColor||"#cfe3ea",H=f.panelColor||null,ne=f.wallColor||null,I=new Map,J=new Map,Q=te=>{let Z=String(te||"").trim(),ee=s[Z];if(!ee)return null;if(I.has(Z))return I.get(Z);let de=new tn(ee);return de.colorSpace=Rt,de.wrapS=er,de.wrapT=er,de.needsUpdate=!0,I.set(Z,de),de},me=(te,Z,ee={})=>{let de=Q(te);if(!de)return _t(Z,ee);let le="tex|"+String(te||"").trim()+"|"+JSON.stringify(ee);if(J.has(le))return J.get(le);let _e=new hn({map:de,metalness:(ee.metalness??.35)*.45,roughness:ee.roughness??.45});return J.set(le,_e),_e},Te=_t(M,{roughness:.36,metalness:.04,extra:{envMapIntensity:1.1}}),ce=_t(B,{metalness:.2,roughness:.16,extra:{envMapIntensity:1.1}}),ie=_t("#1d1e20",{roughness:.8}),ae=_t("#c9ced3",{metalness:1,roughness:.14}),Y=_t("#b7bcc1",{metalness:.85,roughness:.32}),oe=_t("#aab1b6",{metalness:.9,roughness:.25}),Ee=new Gr({color:new qe(O),metalness:0,roughness:.04,transparent:!0,opacity:.18,envMapIntensity:1.5,clearcoat:1,clearcoatRoughness:.02,side:Vr}),T=new zn;l.add(T);let w=(te,Z,ee,de,le,_e,Se)=>{let Le=new at(new rn(te,Z,ee),de);Le.position.set(le,_e,Se);let Pe=Math.min(te,Z,ee)<.05;return Le.castShadow=!Pe,Le.receiveShadow=!0,T.add(Le),Le},W=(te,Z,ee,de,le,_e,Se,Le,Pe,Ge)=>{let Be=Math.min(.045,de/4,le/4),rt=Pe||jr(_e,M),Ie=me(_e,rt,{metalness:.7,roughness:.35}),x=($e,Ye,ot,ct)=>Le?w(.02,ct,ot,Ie,te,Z+Ye,ee+$e):w(ot,ct,.02,Ie,te+$e,Z+Ye,ee);x(0,le/2-Be/2,de,Be),x(0,-le/2+Be/2,de,Be),x(-de/2+Be/2,0,Be,le-2*Be),x(de/2-Be/2,0,Be,le-2*Be);let P=Math.max(.004,de-2*Be),N=Math.max(.004,le-2*Be),q=Ii(_,"panel",Ge?.panelId)||Ii(_,"cladding",Ge?.claddingId),se=q?_t(jr(q.hex,M),{metalness:.12,roughness:.55}):Se?Ee:Ie;if(Le?w(.008,N,P,se,te,Z,ee+.006):w(P,N,.008,se,te,Z,ee+.006),Ge?.handleChoice===_a)return;let ye=Ii(_,"handle",Ge?.handleChoice),He=ye?_t(jr(ye.hex,"#c9ced3"),{metalness:.65,roughness:.35}):ae,We=Math.min(.26,de*.55);if(ye?.look==="round"){let $e=new at(new kr(.017,16,10),He);$e.position.set(te+(Le?.028:0),Z+le/2-.06,ee+(Le?0:.028)),T.add($e);return}Le?w(.026,.014,We,He,te+.028,Z+le/2-.06,ee):w(We,.014,.026,He,te,Z+le/2-.06,ee+.028)},V=i||n&&n.design&&n.design.room||{widthCm:400,depthCm:350,heightCm:300},D=tt(V.widthCm)||400,K=tt(V.depthCm)||350,z=tt(V.heightCm)||300,k=[{o:{x:0,z:0},d:{x:1,z:0},n:{x:0,z:1}},{o:{x:D,z:0},d:{x:0,z:1},n:{x:-1,z:0}},{o:{x:D,z:K},d:{x:-1,z:0},n:{x:0,z:-1}},{o:{x:0,z:K},d:{x:0,z:-1},n:{x:1,z:0}}],X=V.placements&&V.placements.length?Ih(e,V):Pi(e,V).items,re=new Map;for(let te of X){if(te.opening)continue;let Z=te.unit,ee=T.children.length,de=k[te.wallIndex]||k[0],le=de.o,_e=de.d.x,Se=de.d.z,Le=de.n.x,Pe=de.n.z,Ge=(Be,rt,Ie,x,P,N,q)=>{let se=le.x+_e*Be+Le*rt,ye=le.z+Se*Be+Pe*rt;return _e!==0?w(x*L,P*L,N*L,q,se*L,Ie*L,ye*L):w(N*L,P*L,x*L,q,se*L,Ie*L,ye*L)};try{let Be=te.tier,rt=g[Be]||g.base,Ie=tt(te.along),x=Math.max(10,tt(te.width)),P=Math.min(tt(Z.heightCm)||rt.h,rt.h*1.4),N=rt.d,q=String(Z.kind||Z.type||"").trim(),se=/ثلاج|غسال|مايكرو|fridge|washer|micro/i.test(q),ye=/مطبق|رفوف|رف مكشوف|rack|shelf/i.test(q),He=/دريسنج|dressing|مراي|mirror/i.test(q),We=/نيش|niche/i.test(q),$e=/ادراج|أدراج|drawer/i.test(q),Ye=/ترول|trolley|cart/i.test(q),ot=/بوتاجاز|مسطح|hob|cooktop/i.test(q),ct=/شفاط|hood/i.test(q),St=/فرن|oven/i.test(q),sn=/زاوي|corner/i.test(q),mn=/دولاب|cupboard|wardrobe/i.test(q),Ln=/حوض|sink/i.test(q),yt=(Z.tier==="wall_low"||Z.tier==="wall_high")&&ne?ne:m(Z,M),Yt=se?Y:me(Z.color,yt,_p(Z.material)),Fe=rt.y0;if(wn(Z)){let it=tt(Z.heightCm)||rt.h,Xe=Z.kind==="hood_regular",Ze=Xe?6:N,et=Ge(Ie+x/2,Ze/2,Fe+it/2,x,it,Ze,new Gn({color:"#28a9af",transparent:!0,opacity:.14,depthWrite:!1}));et.castShadow=!0;let Ne=new Pr(new Ur(et.geometry),new Qs({color:"#12676e",dashSize:.07,gapSize:.04}));if(Ne.computeLineDistances(),et.add(Ne),Xe){let Je=new at(new Br(x*.0032,x*.0035,32),new Gn({color:"#12676e",side:Vr}));Je.rotation.y=Dh[te.wallIndex]||0,Je.position.set((le.x+_e*(Ie+x/2)+Le*(Ze+1))*L,(Fe+it/2)*L,(le.z+Se*(Ie+x/2)+Pe*(Ze+1))*L),T.add(Je)}continue}let lt=Uh(Z);if(lt.type!=="rect"){let it=vp(lt,x,P,N);if(it){let Xe=new at(it,lt.type==="round"&&Z.glass?Ee:Yt);Xe.rotation.y=Dh[te.wallIndex]||0,Xe.position.set((le.x+_e*Ie)*L,Fe*L,(le.z+Se*Ie)*L),Xe.castShadow=!0,Xe.receiveShadow=!0,T.add(Xe);let Ze=(et,Ne,Je,je,gt,Bt,Gt)=>{let st=(le.x+_e*(Ie+et)+Le*(N+Je))*L,Sn=(le.z+Se*(Ie+et)+Pe*(N+Je))*L;return Se!==0?w(Bt*L,gt*L,je*L,Gt,st,Ne*L,Sn):w(je*L,gt*L,Bt*L,Gt,st,Ne*L,Sn)};if(lt.type==="round")Ze(x/2,Fe+P/2,.8,x*.9,1.6,1.2,ae),Ze(x/2,Fe+P/2,.8,1.6,P*.9,1.2,ae);else if(Z.handleChoice!==_a){let et=Math.min(22,Math.max(8,(P-Math.min(lt.rise,x/2))*.35));Ze(x-7,Fe+(P-et)/2-2,.9,1.8,et,2.2,ae)}}continue}let ft=Ye?7:0;Ge(Ie+x/2,N/2,Fe+P/2+ft,x-.3,P,N,Yt),rt.plinth&&Ge(Ie+x/2,N/2-3,Fe/2,x-.3,Fe,N-6,ie);let Ut=(it,Xe,Ze,et,Ne,Je,je)=>{let gt=(le.x+_e*(Ie+it)+Le*(N+Ze))*L,Bt=(le.z+Se*(Ie+it)+Pe*(N+Ze))*L;return Se!==0?w(Je*L,Ne*L,et*L,je,gt,Xe*L,Bt):w(et*L,Ne*L,Je*L,je,gt,Xe*L,Bt)},ai=(it,Xe,Ze,et,Ne,Je,je)=>{let gt=(le.x+_e*(Ie+it)+Le*(N+Ze))*L,Bt=(le.z+Se*(Ie+it)+Pe*(N+Ze))*L,Gt=new at(new ri(et,et,Ne,20),Je);return je==="z"?Gt.rotation.x=Math.PI/2:je==="x"&&(Gt.rotation.z=Math.PI/2),Gt.position.set(gt,Xe*L,Bt),Gt.castShadow=!1,Gt.receiveShadow=!0,T.add(Gt),Gt};if(se){let it=/ثلاج|fridge/i.test(q),Xe=/غسال|washer/i.test(q),Ze=/مايكرو|micro/i.test(q),et=_t("#c2c8cc",{metalness:.85,roughness:.3}),Ne=_t("#15181a",{metalness:.4,roughness:.15}),Je=1.2;if(it){let je=P*.62,gt=P-je-Je;Ut(x/2,Fe+je/2+Je,1.4,x-3,je-1,1.6,et),Ut(x/2,Fe+gt/2,1.4,x-3,gt-1,1.6,et),Ut(x/2,Fe+je+Je/2,1.2,x-3,Je,1.2,_t("#2b2f31",{roughness:.7})),Ut(x-7,Fe+je*.75,3.4,1.6,je*.55,2.2,ae),Ut(x-7,Fe+gt*.62,3.4,1.6,gt*.5,2.2,ae)}else if(Xe){Ut(x/2,Fe+P/2,1.4,x-3,P-3,1.6,et);let je=Fe+P*.42,gt=Math.min(x,P)*.3*L;ai(x/2,je,2.6,gt,.012,et,"z"),ai(x/2,je,3.3,gt*.72,.008,Ne,"z"),Ut(x/2,Fe+P-5,2.2,x-8,5,1.2,_t("#2b2f31",{roughness:.6}))}else Ze?(Ut(x/2,Fe+P/2,1.4,x-3,P-3,1.6,et),Ut(x*.42,Fe+P/2,2.4,x*.62,P-10,1,Ne),Ut(x*.85,Fe+P/2,2.4,x*.16,P-10,1,_t("#2b2f31",{roughness:.6})),Ut(x*.42,Fe+P*.5,3.2,2,P-14,1.4,ae)):(Ut(x/2,Fe+P/2,1.4,x-3,P-3,1.6,et),Ut(x/2,Fe+P*.66,3.2,x-12,2,2.2,ae))}else if(ct){let it=N*.55,Xe=le.x+_e*(Ie+x/2)+Le*it,Ze=le.z+Se*(Ie+x/2)+Pe*it,et=_t("#c2c7cb",{metalness:.85,roughness:.3}),Ne=Fe+P-12;Se!==0?(w((x-4)*L,10*L,N*.7*L,et,Xe*L,Ne*L,Ze*L),w(x*.55*L,34*L,N*.42*L,et,Xe*L,(Ne+22)*L,(Ze-Pe*6)*L)):(w((x-4)*L,10*L,N*.7*L,et,Xe*L,Ne*L,Ze*L),w(x*.55*L,34*L,N*.42*L,et,Xe*L,(Ne+22)*L,(Ze-6)*L))}else if(St){let it=N+.8,Xe=le.x+_e*(Ie+x/2)+Le*it,Ze=le.z+Se*(Ie+x/2)+Pe*it,et=_t("#1b1d1f",{metalness:.5,roughness:.18}),Ne=Math.min(P*.55,60);w((x-4)*L,Ne*L,.02,et,Xe*L,(Fe+Ne/2+6)*L,Ze*L),w((x-10)*L,.03,.03,ae,Xe*L,(Fe+Ne-4)*L,(Ze+3)*L)}else if(sn){let it=N+.6,Xe=le.x+_e*(Ie+x/2)+Le*it,Ze=le.z+Se*(Ie+x/2)+Pe*it;W(Xe*L,(Fe+P/2)*L,Ze*L,(x-2)*L,(P-1)*L,H||Z.color,!1,Se!==0,yt,Z)}else if(mn){let it=Math.max(1,Math.min(4,tt(Z.leaves)||2)),Xe=(x-.3*(it+1))/it;for(let Ze=0;Ze<it;Ze++){let et=Ie+.3+Xe/2+Ze*(Xe+.3),Ne=le.x+_e*et+Le*(N+.6),Je=le.z+Se*et+Pe*(N+.6);W(Ne*L,(Fe+P/2)*L,Je*L,Xe*L,(P-.6)*L,H||Z.color,!1,Se!==0,yt,Z)}}else if(Ye){let it=_t("#26282a",{roughness:.7});for(let je of[-1,1])for(let gt of[-1,1]){let Bt=le.x+_e*(Ie+x/2+je*(x/2-5))+Le*(N/2+gt*(N/2-5)),Gt=le.z+Se*(Ie+x/2+je*(x/2-5))+Pe*(N/2+gt*(N/2-5)),st=new at(new ri(.035,.035,.02,12),it);st.rotation.z=Math.PI/2,st.position.set(Bt*L,.035,Gt*L),st.castShadow=!0,T.add(st)}let Xe=Math.max(2,Math.min(4,tt(Z.drawers)||3)),Ze=N+.6,et=le.x+_e*(Ie+x/2)+Le*Ze,Ne=le.z+Se*(Ie+x/2)+Pe*Ze,Je=(P-.6*(Xe+1))/Xe;for(let je=0;je<Xe;je++){let gt=Fe+8+.3+Je/2+je*(Je+.3);W(et*L,gt*L,Ne*L,(x-2)*L,Je*L,H||Z.color,!1,Se!==0,yt,Z)}}else if(We){Ge(Ie+x/2,N/2,Fe+P/2,x-.3,P,N,Te);let Xe=N+.5,Ze=le.x+_e*(Ie+x/2)+Le*Xe,et=le.z+Se*(Ie+x/2)+Pe*Xe,Ne=_t("#3a3f42",{roughness:.8});Se!==0?w(.02,(P-2*.06*100)*L,(x-2*.06*100)*L,Ne,Ze*L,(Fe+P/2)*L,et*L):w((x-2*.06*100)*L,(P-2*.06*100)*L,.02,Ne,Ze*L,(Fe+P/2)*L,et*L);let Je=Math.max(0,Math.min(4,tt(Z.shelves)||(P>60?2:1)));for(let je=1;je<=Je;je++)Ge(Ie+x/2,N/2+1,Fe+P*je/(Je+1),x-6,1.4,N-6,Te)}else if(He){let it=N+.6,Xe=le.x+_e*(Ie+x/2)+Le*it,Ze=le.z+Se*(Ie+x/2)+Pe*it,et=_t("#cfd8dc",{metalness:.95,roughness:.08});Se!==0?w(.02,P*.42*L,(x-4)*L,et,Xe*L,(Fe+P*.72)*L,Ze*L):w((x-4)*L,P*.42*L,.02,et,Xe*L,(Fe+P*.72)*L,Ze*L);for(let Ne=0;Ne<2;Ne++){let Je=Fe+P*(.12+Ne*.14),je=P*.11;W(Xe*L,Je*L,Ze*L,(x-2)*L,je*L,H||Z.color,!1,Se!==0,yt,Z)}for(let Ne=0;Ne<2;Ne++)Ge(Ie+x/2,N/2+1,Fe+P*(.34+Ne*.1),x-1,1.6,N-2,Te)}else if(ye){for(let it=1;it<=3;it++)Ge(Ie+x/2,N/2+1,Fe+P*it/4,x-1,1.6,N-2,Te);Ge(Ie+x/2,.4,Fe+P/2,x-.3,P,.8,Te)}else{let it=Math.max(1,Math.min(4,tt(Z.leaves)||1)),Xe=Math.max(0,Math.min(5,tt(Z.drawers)||($e?4:0))),Ze=N+.6,et=Z.glass===!0||String(Z.glass||"").includes("\u0632\u062C\u0627\u062C");if(Xe&&(Be==="base"||Be==="tall")){let Ne=(P-.6*(Xe+1))/Xe;for(let Je=0;Je<Xe;Je++){let je=Fe+.3+Ne/2+Je*(Ne+.3),gt=le.x+_e*(Ie+x/2)+Le*Ze,Bt=le.z+Se*(Ie+x/2)+Pe*Ze;W(gt*L,je*L,Bt*L,(x-.6)*L,Ne*L,H||Z.color,!1,Se!==0,yt,Z)}}else{let Ne=(x-.3*(it+1))/it;for(let Je=0;Je<it;Je++){let je=Ie+.3+Ne/2+Je*(Ne+.3),gt=le.x+_e*je+Le*Ze,Bt=le.z+Se*je+Pe*Ze;W(gt*L,(Fe+P/2)*L,Bt*L,Ne*L,(P-.6)*L,H||Z.color,et,Se!==0,yt,Z)}}if(ot){let Ne=le.x+_e*(Ie+x/2)+Le*(N*.45),Je=le.z+Se*(Ie+x/2)+Pe*(N*.45),je=Fe+P+4.5,gt=_t("#111315",{metalness:.3,roughness:.15});w(x*.86*L,.012,N*.62*L,gt,Ne*L,(je+.4)*L,Je*L);let Bt=_t("#3a3d40",{metalness:.6,roughness:.35});for(let[Sn,Dt]of[[-.12,-.07],[.12,-.07],[-.12,.09],[.12,.09]]){let an=new at(new Hr(.075,.004,8,32),Bt);an.rotation.x=-Math.PI/2,an.position.set((Ne+Sn*100)*L,(je+1)*L,(Je+Dt*100)*L),T.add(an)}let Gt=_t("#1b1d1f",{metalness:.5,roughness:.5});for(let[Sn,Dt]of[[-.12,-.07],[.12,-.07],[-.12,.09],[.12,.09]]){let an=(Ne+Sn*100)*L,Jr=(Je+Dt*100)*L;for(let[oi,dr]of[[.17,.014],[.014,.17]]){let Nt=new at(new rn(oi,.008,dr),Gt);Nt.position.set(an,(je+1.7)*L,Jr),T.add(Nt)}}let st=_t("#2b2f31",{metalness:.4,roughness:.5});for(let Sn of[-.28,-.14,.14,.28]){let Dt=new at(new ri(.018,.018,.022,16),st);Dt.rotation.x=Math.PI/2,Dt.position.set((Ne+Sn*100)*L,(je+2.4)*L,(Je+Pe*N*.3)*L),T.add(Dt)}}if(Ln){let Ne=le.x+_e*(Ie+x/2)+Le*(N*.45),Je=le.z+Se*(Ie+x/2)+Pe*(N*.45),je=Fe+P+4.5;w(x*.62*L,.02,N*.5*L,oe,Ne*L,je*L,Je*L),w(x*.5*L,.012,N*.38*L,_t("#2a2d30",{metalness:.6,roughness:.4}),Ne*L,(je+.3)*L,Je*L),w(x*.52*L,14*L,N*.4*L,oe,Ne*L,(je-7.2)*L,Je*L),w(x*.44*L,.012,N*.32*L,_t("#3b4044",{metalness:.6,roughness:.35}),Ne*L,(je-13.4)*L,Je*L),ai(x/2,je-13.6,N*.45-N*.45,.02,.006,_t("#8d9499",{metalness:.9,roughness:.2}),"y");let gt=Ne+Le*(N*.16);w(.036,.26,.036,oe,gt*L,(je+13)*L,(Je+Pe*(N*.16))*L),w(.03,.03,.16,oe,gt*L,(je+26)*L,(Je+Pe*(N*.16)-Pe*6)*L)}}}finally{re.set(Z.id,T.children.slice(ee))}}for(let te=0;te<4;te++){let Z=X.filter(_e=>!_e.opening&&!wn(_e.unit)&&_e.wallIndex===te&&_e.tier==="base"&&Uh(_e.unit).type==="rect").sort((_e,Se)=>tt(_e.along)-tt(Se.along));if(!Z.length)continue;let ee=k[te],de=g.base,le=[];for(let _e of Z){let Se=tt(_e.along),Le=Se+tt(_e.width),Pe=le[le.length-1];Pe&&Se-Pe.end<3?Pe.end=Math.max(Pe.end,Le):le.push({start:Se,end:Le})}for(let _e of le){let Se=(_e.start+_e.end)/2,Le=ee.o.x+ee.d.x*Se+ee.n.x*(de.d+4)/2,Pe=ee.o.z+ee.d.z*Se+ee.n.z*(de.d+4)/2,Ge=Math.max(4,_e.end-_e.start+2);ee.d.x!==0?w(Ge*L,4*L,(de.d+4)*L,ce,Le*L,(de.y0+de.h+2)*L,Pe*L):w((de.d+4)*L,4*L,Ge*L,ce,Le*L,(de.y0+de.h+2)*L,Pe*L)}}if(o==="night"){let te=new hn({color:new qe("#ffd9a0"),emissive:new qe("#ffca85"),emissiveIntensity:2.4,roughness:.5});for(let Z of X){if(Z.opening||Z.tier!=="wall_low"&&Z.tier!=="wall_high")continue;let ee=k[Z.wallIndex];if(!ee)continue;let de=g[Z.tier]||g.wall_low,le=tt(Z.along),_e=tt(Z.width),Se=tt(Z.depth)||de.d,Le=(ee.o.x+ee.d.x*(le+_e/2)+ee.n.x*(Se*.55))*L,Pe=(ee.o.z+ee.d.z*(le+_e/2)+ee.n.z*(Se*.55))*L,Ge=(tt(de.y0)-1.2)*L,Be=new at(new rn((ee.d.x!==0?_e-4:2)*L,.008,(ee.d.x!==0?2:_e-4)*L),te);Be.position.set(Le,Ge,Pe),T.add(Be);let rt=new Ci(16765601,6,2.2,2);rt.position.set(Le,(tt(de.y0)-6)*L,Pe),T.add(rt)}}if(o==="night"){let te=new hn({color:new qe("#ffd9a0"),emissive:new qe("#ffca85"),emissiveIntensity:2.4,roughness:.5});for(let Z of X){if(Z.opening||Z.tier!=="wall_low"&&Z.tier!=="wall_high")continue;let ee=k[Z.wallIndex];if(!ee)continue;let de=g[Z.tier]||g.wall_low,le=tt(Z.along),_e=tt(Z.width),Se=tt(Z.depth)||de.d,Le=(ee.o.x+ee.d.x*(le+_e/2)+ee.n.x*(Se*.55))*L,Pe=(ee.o.z+ee.d.z*(le+_e/2)+ee.n.z*(Se*.55))*L,Ge=(tt(de.y0)-1.2)*L,Be=new at(new rn((ee.d.x!==0?_e-4:2)*L,.008,(ee.d.x!==0?2:_e-4)*L),te);Be.position.set(Le,Ge,Pe),T.add(Be);let rt=new Ci(16765601,6,2.2,2);rt.position.set(Le,(tt(de.y0)-6)*L,Pe),T.add(rt)}}let he=new hn({color:new qe(o==="night"?"#3a3b3d":"#c7c0b5"),roughness:o==="night"?.35:.42,metalness:o==="night"?.25:.12,envMapIntensity:o==="night"?.9:.55}),S=new at(new bi(D*L,K*L),he);S.rotation.x=-Math.PI/2,S.position.set(D/2*L,0,K/2*L),S.receiveShadow=!0,l.add(S);let pe=[S],F=[[],[],[],[]];for(let te of X)te.opening&&F[te.wallIndex].push({along:tt(te.along),width:tt(te.width),heightCm:tt(te.heightCm)||120,sillCm:tt(te.sillCm)||0,unit:te.unit});let j={north:0,east:1,south:2,west:3};for(let te of V.openings||[]){let Z=j[te.wall]!==void 0?j[te.wall]:0;F[Z].push({along:tt(te.offsetCm),width:tt(te.widthCm),heightCm:tt(te.heightCm)||120,sillCm:tt(te.sillCm)||(te.kind==="door"?0:90),unit:null})}let fe=new hn({color:new qe(V.wallColor||"#e4dfd6"),roughness:.95,side:Vr}),be=[0,-Math.PI/2,Math.PI,Math.PI/2],Ce=[[0,0],[D*L,0],[D*L,K*L],[0,K*L]],we=[];for(let te=0;te<4;te++){let Z=te===0||te===2?D:K,ee=X.some(_e=>_e.wallIndex===te)||F[te].length;if(te>1&&!ee)continue;let de=new Ti;de.moveTo(0,0),de.lineTo(Z*L,0),de.lineTo(Z*L,z*L),de.lineTo(0,z*L),de.lineTo(0,0);for(let _e of F[te]){let Se=Math.max(0,_e.along)*L,Le=Math.min(Z,_e.along+_e.width)*L,Pe=Math.max(0,_e.sillCm)*L,Ge=Math.min(z,_e.sillCm+_e.heightCm)*L;if(Le-Se<.05||Ge-Pe<.05)continue;let Be=new wi;Be.moveTo(Se,Pe),Be.lineTo(Se,Ge),Be.lineTo(Le,Ge),Be.lineTo(Le,Pe),Be.lineTo(Se,Pe),de.holes.push(Be)}let le=new at(new zr(de),fe);le.rotation.y=be[te],le.position.set(Ce[te][0],0,Ce[te][1]),le.receiveShadow=!0,l.add(le),we.push(te),le.userData.wallIndex=te,pe.push(le)}let Me=jr(v,"#6f7377"),Re=_t(Me,{metalness:.7,roughness:.35}),Ue=new Gr({color:new qe(O),metalness:0,roughness:.05,transparent:!0,opacity:.26,envMapIntensity:1.1,side:Vr});for(let te=0;te<4;te++)if(we.includes(te))for(let Z of F[te]){let ee=k[te],de=tt(Z.width),le=tt(Z.heightCm)||120,_e=tt(Z.sillCm)||0;if(de<5||le<5)continue;let Se=new zn;Se.position.set((ee.o.x+ee.d.x*(Z.along+de/2))*L,(_e+le/2)*L,(ee.o.z+ee.d.z*(Z.along+de/2))*L),Se.rotation.y=be[te];let Le=Z.unit?.color?me(Z.unit.color,m(Z.unit,Me),{metalness:.5,roughness:.42}):Re,Pe=(N,q,se,ye,He,We,$e)=>{let Ye=new at(new rn(N,q,se),$e||Le);return Ye.position.set(ye,He,We),Ye.castShadow=!1,Ye.receiveShadow=!0,Se.add(Ye),Ye},Ge=.055,Be=.09,rt=de*L/2,Ie=le*L/2;Pe(de*L,Ge,Be,0,Ie-Ge/2,0),Pe(de*L,Ge,Be,0,-Ie+Ge/2,0),Pe(Ge,le*L,Be,-rt+Ge/2,0,0),Pe(Ge,le*L,Be,rt-Ge/2,0,0);let x=Math.max(1,Math.min(3,tt(Z.unit&&Z.unit.leaves)||2));for(let N=1;N<x;N++)Pe(Ge*.8,le*L,Be*.9,-rt+de*L*(N/x),0,0);let P=new at(new bi(Math.max(.02,de*L-Ge*2),Math.max(.02,le*L-Ge*2)),Ue);P.position.set(0,0,0),Se.add(P),_e>0&&Pe(de*L+.06,.03,Be+.05,0,-Ie-.015,.02,_t("#d9d4ca",{roughness:.8})),T.add(Se),Z.unit&&re.set(Z.unit.id,[Se])}let Qe=new ea(o==="night"?2765120:16119802,o==="night"?1316378:10261640,o==="night"?.22:1.02);l.add(Qe);let pt=new Ri(o==="night"?16769720:16774112,o==="night"?.55:1.9);pt.position.set(o==="night"?-6:6,4.2,o==="night"?-.6:.6),pt.castShadow=!0,pt.shadow.mapSize.set(2048,2048),pt.shadow.camera.left=-10,pt.shadow.camera.right=10,pt.shadow.camera.top=10,pt.shadow.camera.bottom=-10,pt.shadow.camera.updateProjectionMatrix(),pt.shadow.bias=-6e-4,pt.shadow.normalBias=.03,pt.shadow.radius=3,pt.target.position.set(D*L/2,0,K*L/2),pt.target.updateMatrixWorld(),l.add(pt.target),l.add(pt);let ze=new Ri(o==="night"?7308984:14477559,o==="night"?.25:.6);ze.position.set(-4.5,2.2,3),l.add(ze);let ut=new Ri(16774890,o==="night"?.18:.6);ut.position.set(.6,1.9,5.5),l.add(ut);let nt=new Ri(15986146,o==="night"?.12:.4);nt.position.set(-3.4,2.1,4.4),l.add(nt),l.add(new na(16774374,o==="night"?.1:.2)),T.traverse(te=>{te.isMesh&&te.material&&"envMap"in te.material&&(te.material.envMap=p,te.material.envMapIntensity=.8)});let Ht=new nn().setFromObject(T),It=new C;Ht.getSize(It);let Qt=new C;Ht.getCenter(Qt),Qt.y=Qt.y;let U=new ia,G=[];for(let[te,Z]of re)for(let ee of Z)ee.traverse(de=>{de.isMesh&&(de.userData.unitId=te,G.push(de))});let $=new nn,E=new ra($,"#08c6aa");E.material.depthTest=!1,E.renderOrder=20,E.visible=!1,l.add(E);let ge=null;function ue(te,Z){let ee=r.getBoundingClientRect();if(!ge||!ee.width||!ee.height)return null;let de=(x,P)=>{let N=(te+x-ee.left)/ee.width,q=(Z+P-ee.top)/ee.height;return N<0||N>1||q<0||q>1?[]:(U.setFromCamera(new ve(N*2-1,1-q*2),ge),U.intersectObjects([...G,...pe],!1))},le=ke(te,Z);if(le)return le;let _e=x=>x.find(P=>P.object.userData.unitId),Se=_e(de(0,0));if(Se)return{id:Se.object.userData.unitId};for(let x of[4,8,14,22])for(let[P,N]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){let q=_e(de(P*x,N*x));if(q)return{id:q.object.userData.unitId}}let Le=de(0,0)[0];if(!Le)return{};let{x:Pe,z:Ge}=Le.point,Be=Pe/L,rt=Ge/L,Ie=Le.object.userData.wallIndex??[rt,D-Be,K-rt,Be].indexOf(Math.min(rt,D-Be,K-rt,Be));return{wall:Ie,along:Math.max(0,[Be,rt,D-Be,K-rt][Ie])}}function xe(te=-60,Z={}){let ee=r.getBoundingClientRect(),de=Math.max(160,Math.round(Z.w||ee.width)||r.clientWidth||360),le=Math.max(120,Math.round(Z.h||ee.height)||r.clientHeight||260);c.setSize(de,le,!1);let _e=44,Se=de/le,Le=new Xt(_e,Se,.05,80),Pe=2*Math.atan(Math.tan(_e*Math.PI/180/2)*Se),Ge=Math.max(It.x,Math.min(D*L,2.4)),Be=Math.max(It.y,Math.min(z*L,2.2)),rt=Z.fit>0?Z.fit:1.45,Ie=Math.max(Ge*rt/2/Math.tan(Pe/2),Be*rt/2/Math.tan(_e*Math.PI/180/2))+It.z/2,x=te*Math.PI/180,P=(Z.pitch??10)*Math.PI/180;Le.position.set(Qt.x+Math.sin(x)*Ie*Math.cos(P),Qt.y+Math.sin(P)*Ie,Qt.z+Math.cos(x)*Ie*Math.cos(P)),Le.lookAt(Qt),ge=Le,$.makeEmpty();for(let q of re.get(Z.selectedId)||[])$.expandByObject(q);E.visible=!$.isEmpty(),E.visible&&$.expandByScalar(.012),window.__k3dLogged||(window.__k3dLogged=1,console.log("K3D size",JSON.stringify(It.toArray()),"dist",Ie.toFixed(2),"canvas",de,le));let N=!!(Z.showRoomPhoto&&d);l.background=N?d:h;for(let q of pe)q.visible=!N;if(N){let q=a.naturalWidth/a.naturalHeight,se=Math.min(1,Se/q),ye=Math.min(1,q/Se);d.repeat.set(se,ye),d.offset.set((1-se)/2,(1-ye)/2),d.updateMatrix()}c.render(l,Le);for(let q of pe)q.visible=!0;return Ie}function Oe(){if(!ge)return[];let te=r.getBoundingClientRect();if(!te.width||!te.height)return[];let Z=[];for(let[ee,de]of re){let le=new nn;for(let rt of de)rt&&le.expandByObject(rt);if(le.isEmpty())continue;let _e=1/0,Se=1/0,Le=-1/0,Pe=-1/0,Ge=0,Be=0;for(let rt of[le.min.x,le.max.x])for(let Ie of[le.min.y,le.max.y])for(let x of[le.min.z,le.max.z]){let P=new C(rt,Ie,x).project(ge),N=te.left+(P.x+1)/2*te.width,q=te.top+(1-P.y)/2*te.height;N<_e&&(_e=N),N>Le&&(Le=N),q<Se&&(Se=q),q>Pe&&(Pe=q),Ge+=P.z,Be++}Z.push({id:ee,x:_e,y:Se,w:Le-_e,h:Pe-Se,depth:Ge/Math.max(1,Be)})}return Z}function ke(te,Z){let ee=Oe(),de=null;for(let le of ee)te<le.x-6||te>le.x+le.w+6||Z<le.y-6||Z>le.y+le.h+6||(!de||le.depth<de.depth)&&(de=le);return de?{id:de.id}:null}function Ve(te,Z,ee){if(!ge)return null;let de=r.getBoundingClientRect();if(!de.width||!de.height)return null;let le=new C(te*L,Z*L,ee*L).project(ge);return{x:de.left+(le.x+1)/2*de.width,y:de.top+(1-le.y)/2*de.height,z:le.z}}return{supported:!0,render:xe,pick:ue,pickRect:ke,screenRects:Oe,project:Ve,scene:l,camera:()=>ge,dispose(){let te=new Set,Z=new Set;l.traverse(ee=>{if(ee.geometry&&te.add(ee.geometry),ee.material)for(let de of[].concat(ee.material))Z.add(de)});for(let ee of te)ee.dispose();for(let ee of Z)ee.dispose();d?.dispose(),p.dispose(),c.dispose(),u.dispose();for(let ee of I.values())ee.dispose();I.clear(),J.clear()},size:It.toArray()}}var wt=r=>{let e=typeof r=="string"?Number(r.trim()):r;return Number.isFinite(e)?e:0},da=[{key:"door",name:"\u0648\u062D\u062F\u0629 \u0628\u0636\u0644\u0641",kind:"door",widthCm:60,heightCm:85,tier:"base"},{key:"drawers",name:"\u0623\u062F\u0631\u0627\u062C",kind:"drawers",widthCm:60,heightCm:85,tier:"base"},{key:"sink",name:"\u062D\u0648\u0636",kind:"sink",widthCm:80,heightCm:85,tier:"base"},{key:"hob",name:"\u0628\u0648\u062A\u0627\u062C\u0627\u0632",kind:"hob",widthCm:60,heightCm:85,tier:"base"},{key:"washer",name:"\u063A\u0633\u0627\u0644\u0629",kind:"washer",widthCm:60,heightCm:85,tier:"base"},{key:"corner",name:"\u0648\u062D\u062F\u0629 \u0632\u0627\u0648\u064A\u0629",kind:"corner",widthCm:90,heightCm:85,tier:"base"}],pa=[{key:"wall",name:"\u0645\u0639\u0644\u0642\u0629 \u0628\u0636\u0644\u0641",kind:"door",widthCm:60,heightCm:70,tier:"wall_low"},{key:"rack",name:"\u0645\u0637\u0628\u0642\u064A\u0629",kind:"rack",widthCm:60,heightCm:70,tier:"wall_low"},{key:"hood",name:"\u0634\u0641\u0627\u0637",kind:"hood",widthCm:60,heightCm:70,tier:"wall_low"}],ma=[{key:"fridge",name:"\u062B\u0644\u0627\u062C\u0629",kind:"fridge",widthCm:70,heightCm:180,tier:"tall"},{key:"cupboard",name:"\u062F\u0648\u0644\u0627\u0628",kind:"cupboard",widthCm:60,heightCm:200,tier:"tall"},{key:"oven",name:"\u0641\u0631\u0646 \u0645\u0628\u0646\u064A",kind:"oven",widthCm:60,heightCm:200,tier:"tall"}],Yr=(r={})=>({room:{widthCm:wt(r.widthCm)||400,depthCm:wt(r.depthCm)||350,heightCm:wt(r.heightCm)||300},sides:1,tiers:2,gapCm:15,topTiers:1,walls:[{lengthCm:wt(r.widthCm)||400,heightCm:wt(r.heightCm)||300},{lengthCm:wt(r.depthCm)||350,heightCm:wt(r.heightCm)||300},{lengthCm:wt(r.widthCm)||400,heightCm:wt(r.heightCm)||300},{lengthCm:wt(r.depthCm)||350,heightCm:wt(r.heightCm)||300}],lower:[],upper:[],tall:[]}),ml=(r,e)=>r.find(t=>t.key===e)||r[0];function Oh(r){let e=r||Yr(),t=Math.max(1,Math.min(4,wt(e.sides)||1)),n=[],i=[];for(let a=0;a<t;a++)i.push(0);let s=(a,o)=>{let c=0;for(let l=0;l<t;l++){let h=wt((e.walls[l]||{}).lengthCm)||400;if(i[l]+o.widthCm<=h+.01){c=l;break}c=l}return i[c]+=o.widthCm,{id:`wz_${a.id||Math.random().toString(36).slice(2,8)}`,system:"kitchen",kind:o.kind,tier:o.tier,widthCm:o.widthCm,heightCm:o.heightCm,wall:c+1,leaves:(o.tier==="base"||o.tier==="tall",2),drawers:o.kind==="drawers"?3:0,color:"",opensFrom:"right"}};for(let a of e.lower||[])n.push(s(a,ml(da,a.key)));for(let a of e.upper||[])n.push(s(a,ml(pa,a.key)));for(let a of e.tall||[])n.push(s(a,ml(ma,a.key)));return n}var qr=["\u0645\u0642\u0627\u0633 \u0627\u0644\u063A\u0631\u0641\u0629","\u0639\u062F\u062F \u062C\u0648\u0627\u0646\u0628 \u0627\u0644\u0645\u0637\u0628\u062E","\u0639\u062F\u062F \u0627\u0644\u0623\u062F\u0648\u0627\u0631 \u0648\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0628\u064A\u0646\u0647\u0627","\u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u0639\u0644\u0648\u064A","\u0637\u0648\u0644 \u0648\u0627\u0631\u062A\u0641\u0627\u0639 \u0643\u0644 \u062D\u064A\u0637\u0629","\u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0627\u0644\u0633\u0641\u0644\u064A\u0629","\u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0627\u0644\u0639\u0644\u0648\u064A\u0629","\u0627\u0644\u062F\u0648\u0627\u0644\u064A\u0628"];function Fh({plan:r,onPreview:e,onFinish:t,onClose:n}){let i={step:0,plan:JSON.parse(JSON.stringify(r||Yr()))},s=i.plan;(!s.walls||s.walls.length<4)&&(s.walls=Yr(s.room).walls),s.lower||(s.lower=[]),s.upper||(s.upper=[]),s.tall||(s.tall=[]);let a=document.createElement("div");a.style.cssText="position:fixed;inset:0;background:rgba(10,30,30,.45);z-index:60;display:flex;align-items:flex-end;justify-content:center";let o=document.createElement("div");o.style.cssText="background:#fff;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px 14px 18px;direction:rtl",a.appendChild(o),document.body.appendChild(a),a.addEventListener("click",g=>{g.target===a&&c()});let c=()=>{a.remove(),n&&n()},l=(g,v)=>`<div style="flex:1;min-width:120px"><label style="display:block;font-size:12px;color:#5b6b6b;margin-bottom:4px">${g}</label>${v}</div>`,h=(g,v,M=1)=>`<input id="${g}" type="text" inputmode="decimal" step="${M}" value="${v}" style="width:100%;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:8px;font-size:15px">`,d=(g,v,M)=>`<button id="${g}" class="btn${M?" primary":""}" style="flex:1;min-height:46px">${v}</button>`;function u(g,v,M){let R=s[g]||(s[g]=[]);return`<div>
      <p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">${M}</p>
      ${R.map((b,A)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px">
        <select data-unit="${g}" data-i="${A}" data-f="key" style="flex:1;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:6px">
          ${v.map(B=>`<option value="${B.key}"${B.key===b.key?" selected":""}>${B.name}</option>`).join("")}
        </select>
        <input data-unit="${g}" data-i="${A}" data-f="widthCm" type="text" inputmode="decimal" value="${b.widthCm}" style="width:82px;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:6px;text-align:center">
        <span style="font-size:12px;color:#5b6b6b">\xD7</span>
        <input data-unit="${g}" data-i="${A}" data-f="heightCm" type="text" inputmode="decimal" value="${b.heightCm}" style="width:82px;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:6px;text-align:center">
        <button data-del="${g}" data-i="${A}" style="border:none;background:#fbeaea;color:#9b1c1c;border-radius:10px;width:38px;height:44px;font-size:16px">\xD7</button>
      </div>`).join("")}
      <button id="addUnit" class="btn" style="width:100%;min-height:44px">+ \u0632\u0648\u0651\u062F \u0648\u062D\u062F\u0629</button>
    </div>`}function p(){let g=i.step;if(g===0)return`<div style="display:flex;gap:8px;flex-wrap:wrap">
        ${l("\u0627\u0644\u0637\u0648\u0644 \u0633\u0645",h("wCm",s.room.widthCm))}
        ${l("\u0627\u0644\u0639\u0631\u0636 \u0633\u0645",h("dCm",s.room.depthCm))}
        ${l("\u0627\u0644\u0627\u0631\u062A\u0641\u0627\u0639 \u0633\u0645",h("hCm",s.room.heightCm))}
      </div>`;if(g===1)return`<p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">\u0627\u0644\u0645\u0637\u0628\u062E \u0639\u0644\u0649 \u0643\u0627\u0645 \u062D\u064A\u0637\u0629\u061F</p>
        <div style="display:flex;gap:8px">${[1,2,3,4].map(v=>`<button data-sides="${v}" class="btn" aria-pressed="${wt(s.sides)===v}" style="flex:1;min-height:52px;font-size:18px">${v}</button>`).join("")}</div>`;if(g===2)return`<div style="display:flex;gap:8px;flex-wrap:wrap">
        ${l("\u0639\u062F\u062F \u0627\u0644\u0623\u062F\u0648\u0627\u0631",h("tiers",s.tiers))}
        ${l("\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0628\u064A\u0646 \u0627\u0644\u062F\u0648\u0631 \u0648\u0627\u0644\u0644\u064A \u0628\u0639\u062F\u0647 \u0633\u0645",h("gapCm",s.gapCm))}
      </div>`;if(g===3)return`<p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">\u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u0639\u0644\u0648\u064A (\u0627\u0644\u0645\u0639\u0644\u0651\u0642) \u0643\u0627\u0645 \u062F\u0648\u0631\u061F</p>
        <div style="display:flex;gap:8px">${[1,2].map(v=>`<button data-top="${v}" class="btn" aria-pressed="${wt(s.topTiers)===v}" style="flex:1;min-height:52px;font-size:16px">${v===1?"\u062F\u0648\u0631 \u0648\u0627\u062D\u062F":"\u062F\u0648\u0631\u064A\u0646"}</button>`).join("")}</div>`;if(g===4){let v=Math.max(1,Math.min(4,wt(s.sides)||1)),M=["\u0627\u0644\u0634\u0645\u0627\u0644","\u0627\u0644\u0634\u0631\u0642","\u0627\u0644\u062C\u0646\u0648\u0628","\u0627\u0644\u063A\u0631\u0628"];return`<p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">\u0637\u0648\u0644 \u0648\u0627\u0631\u062A\u0641\u0627\u0639 \u0643\u0644 \u062D\u064A\u0637\u0629</p>
        ${Array.from({length:v}).map((R,b)=>`<div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-end">
          <div style="flex:0 0 62px;font-size:13px;padding-bottom:12px">${M[b]}</div>
          ${l("\u0627\u0644\u0637\u0648\u0644 \u0633\u0645",`<input data-wall="${b}" data-f="lengthCm" type="text" inputmode="decimal" value="${wt((s.walls[b]||{}).lengthCm)||400}" style="width:100%;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:8px;font-size:15px">`)}
          ${l("\u0627\u0644\u0627\u0631\u062A\u0641\u0627\u0639 \u0633\u0645",`<input data-wall="${b}" data-f="heightCm" type="text" inputmode="decimal" value="${wt((s.walls[b]||{}).heightCm)||300}" style="width:100%;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:8px;font-size:15px">`)}
        </div>`).join("")}`}return g===5?u("lower",da,"\u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0627\u0644\u0623\u0631\u0636\u064A\u0629 \u2014 \u0627\u0644\u0646\u0648\u0639 \u0648\u0627\u0644\u0645\u0642\u0627\u0633"):g===6?u("upper",pa,"\u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0627\u0644\u0639\u0644\u0648\u064A\u0629 \u2014 \u0627\u0644\u0646\u0648\u0639 \u0648\u0627\u0644\u0645\u0642\u0627\u0633"):u("tall",ma,"\u0627\u0644\u062F\u0648\u0627\u0644\u064A\u0628 \u2014 \u0627\u0644\u0646\u0648\u0639 \u0648\u0627\u0644\u0645\u0642\u0627\u0633")}function f(){o.innerHTML=`
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
        <b style="font-size:15px">${qr[i.step]}</b>
        <span style="margin-inline-start:auto;font-size:12px;color:#5b6b6b">\u062E\u0637\u0648\u0629 ${i.step+1} \u0645\u0646 ${qr.length}</span>
        <button id="wzClose" style="border:none;background:#eef2f0;border-radius:10px;width:34px;height:34px;font-size:16px">\xD7</button>
      </div>
      <div style="height:4px;background:#eef2f0;border-radius:99px;margin-bottom:12px"><div style="height:4px;width:${Math.round((i.step+1)/qr.length*100)}%;background:#0f3d3e;border-radius:99px"></div></div>
      <div id="wzBody">${p()}</div>
      <div style="display:flex;gap:8px;margin-top:14px">
        ${i.step>0?d("wzPrev","\u0631\u062C\u0648\u0639",!1):""}
        ${i.step<qr.length-1?d("wzNext","\u0627\u0644\u062A\u0627\u0644\u064A",!0):d("wzDone","\u0627\u0639\u0645\u0644 \u0627\u0644\u062A\u0635\u0645\u064A\u0645",!0)}
      </div>`,y()}function _(){let g=o.querySelector("#wCm"),v=o.querySelector("#dCm"),M=o.querySelector("#hCm");g&&(s.room.widthCm=wt(g.value)||s.room.widthCm),v&&(s.room.depthCm=wt(v.value)||s.room.depthCm),M&&(s.room.heightCm=wt(M.value)||s.room.heightCm);let R=o.querySelector("#tiers"),b=o.querySelector("#gapCm");R&&(s.tiers=Math.max(1,Math.min(4,wt(R.value)||s.tiers))),b&&(s.gapCm=Math.max(0,wt(b.value))),o.querySelectorAll("[data-wall]").forEach(A=>{let B=Number(A.dataset.wall);s.walls[B]=s.walls[B]||{},s.walls[B][A.dataset.f]=wt(A.value)||s.walls[B][A.dataset.f]||0}),o.querySelectorAll("[data-unit]").forEach(A=>{let B=s[A.dataset.unit],O=B&&B[Number(A.dataset.i)];if(O)if(A.dataset.f==="key"){let H=A.dataset.unit==="lower"?da:A.dataset.unit==="upper"?pa:ma,ne=H.find(I=>I.key===A.value)||H[0];O.key=ne.key,O.widthCm=ne.widthCm,O.heightCm=ne.heightCm}else O[A.dataset.f]=Math.max(10,wt(A.value)||O[A.dataset.f])})}function m(){_(),e&&e(JSON.parse(JSON.stringify(s)))}function y(){let g=M=>o.querySelector(M);g("#wzClose")&&(g("#wzClose").onclick=c),g("#wzPrev")&&(g("#wzPrev").onclick=()=>{m(),i.step=Math.max(0,i.step-1),f()}),g("#wzNext")&&(g("#wzNext").onclick=()=>{m(),i.step=Math.min(qr.length-1,i.step+1),f()}),g("#wzDone")&&(g("#wzDone").onclick=()=>{m(),a.remove(),t&&t(JSON.parse(JSON.stringify(s)))}),o.querySelectorAll("[data-sides]").forEach(M=>{M.onclick=()=>{s.sides=Number(M.dataset.sides),m(),f()}}),o.querySelectorAll("[data-top]").forEach(M=>{M.onclick=()=>{s.topTiers=Number(M.dataset.top),m(),f()}}),o.querySelectorAll("[data-unit]").forEach(M=>{M.onchange=()=>{m(),f()}}),o.querySelectorAll("[data-wall]").forEach(M=>{M.onchange=m});let v=g("#addUnit");v&&(v.onclick=()=>{let M=i.step===5?"lower":i.step===6?"upper":"tall",b=(M==="lower"?da:M==="upper"?pa:ma)[0];s[M]=s[M]||[],s[M].push({id:Math.random().toString(36).slice(2,7),key:b.key,widthCm:b.widthCm,heightCm:b.heightCm}),m(),f()}),o.querySelectorAll("[data-del]").forEach(M=>{M.onclick=()=>{s[M.dataset.del].splice(Number(M.dataset.i),1),m(),f()}})}return f(),{close:c,get plan(){return i.plan}}}var De=r=>{let e=typeof r=="string"?Number(r.trim()):r;return Number.isFinite(e)?e:0},Kt={floor:"#efece5",wall:"#0f3d3e",wallFill:"#f7f5f0",unit:"#3f7d6e",unitFill:"rgba(63,125,110,0.18)",selected:"#b45309",opening:"#d97706",text:"#2a2a2a",measure:"#9b1c1c"};function yp(r,e,t){let i=r.clientWidth||360,s=t&&Number.isFinite(t.wallIndex)?t.wallIndex:0,a=Math.max(80,De(t&&t.depthCm)||90);if(s===0||s===2){let d=(i-52)/Math.max(60,e.widthCm),u=Math.max(190,Math.min(430,a*d+52+26)),p=s===0?26:u-26-e.depthCm*d;return{w:i,h:u,s:d,ox:26,oy:p,wallIndex:s}}let c=(i-52)/a,l=Math.max(220,Math.min(470,e.depthCm*c+52)),h=s===1?i-26-e.widthCm*c:26;return{w:i,h:l,s:c,ox:h,oy:26,wallIndex:s}}function fa(r,e,t,n){let i=r.placements||[];if(t){let o=i.find(c=>c.unitId===t.unitId);if(o)return o.wallIndex}let s=[0,0,0,0];for(let o of i)o.opening||(s[o.wallIndex]=(s[o.wallIndex]||0)+1);let a=0;for(let o=1;o<4;o++)s[o]>s[a]&&(a=o);return!s[a]&&Number.isFinite(n)?n:a}function xp(r,e){let t=0;for(let n of r.placements||[])n.wallIndex===e&&(t=Math.max(t,De(n.planD)));return t+34}var Mt=(r,e,t)=>[r.ox+e*r.s,r.oy+t*r.s],Mp={sliding:"\u0633\u062D\u0651\u0627\u0628",casement:"\u0645\u0641\u0635\u0644\u064A",door:"\u0628\u0627\u0628",fixed:"\u062B\u0627\u0628\u062A",protection:"\u062D\u0645\u0627\u064A\u0629",kitchen:"\u0645\u0637\u0628\u062E",shutter:"\u0636\u0644\u0641\u0629",window:"\u0634\u0628\u0627\u0643",mesh:"\u0633\u0644\u0643",screen:"\u062D\u0645\u0627\u064A\u0629"},zh=(r,e)=>{let t=String(r||"");return t&&!/^[a-z][a-z\s_-]*$/i.test(t)?t:Mp[String(e||t).toLowerCase()]||t||"\u0648\u062D\u062F\u0629"};function kh(r,e){let t=De(e.along),n=De(e.planW),i=De(e.planD)/2,s=d=>e.wallIndex===1?Mt(r,e.xCm+De(e.planD)/2,e.yCm+(d-De(e.yCm))):e.wallIndex===2?Mt(r,e.xCm+(De(e.xCm)+n-d)-De(e.xCm),e.yCm+i):e.wallIndex===3?Mt(r,e.xCm+i,e.yCm+(De(e.yCm)+n-d)):Mt(r,e.xCm+(d-De(e.xCm)),e.yCm+i),[a,o]=Mt(r,e.xCm,e.yCm),[c,l]=Mt(r,e.xCm+De(e.planW),e.yCm+De(e.planD));return e.wallIndex===0||e.wallIndex===2?[{x:a,y:(o+l)/2,side:"start"},{x:c,y:(o+l)/2,side:"end"}]:[{x:(a+c)/2,y:o,side:"end"},{x:(a+c)/2,y:l,side:"start"}]}function Sp(r,e){let t=String(r.kind||r.type||"").toLowerCase(),n={fridge:"\u062B\u0644\u0627\u062C\u0629",washer:"\u063A\u0633\u0627\u0644\u0629",hob:"\u0628\u0648\u062A\u0627\u062C\u0627\u0632",sink:"\u062D\u0648\u0636",rack:"\u0645\u0637\u0628\u0642\u064A\u0629",shelves:"\u0631\u0641\u0648\u0641",hood:"\u0634\u0641\u0627\u0637",oven:"\u0641\u0631\u0646",corner:"\u0632\u0627\u0648\u064A\u0629",cupboard:"\u062F\u0648\u0644\u0627\u0628",dressing:"\u062F\u0631\u064A\u0633\u0646\u062C",niche:"\u0646\u064A\u0634",trolley:"\u062A\u0631\u0648\u0644\u064A",door:"\u0648\u062D\u062F\u0629",drawers:"\u0623\u062F\u0631\u0627\u062C"};return n[t]?r.tier==="wall_low"||r.tier==="wall_high"?"\u0645\u0639\u0644\u0642\u0629":n[t]:r.system==="kitchen"?"\u0648\u062D\u062F\u0629":wn(r)?vl[r.kind]||"\u0645\u0643\u0627\u0646 \u062C\u0647\u0627\u0632":zh(e?e(r):r.name||r.system,r.system)}function fl(r,e){let t=e&&e.planW!==void 0?e:r&&r.placement||{};if(De(t.planW)>0&&De(t.planD)>0)return{w:De(t.planW),d:De(t.planD)};let n=De(r.widthCm)||60,i=Li(r)?10:si[r.tier]?si[r.tier].d:56;return{w:n,d:i}}var bp=[{x:0,y:0},{x:100,y:0},{x:100,y:60},{x:50,y:100},{x:0,y:60}];function Zr(r){let e=r&&r.shape||{},t=e.type==="arch"||e.type==="round"||e.type==="poly"?e.type:"rect",i=(Array.isArray(e.points)?e.points:[]).map(s=>Array.isArray(s)?{x:De(s[0]),y:De(s[1])}:{x:De(s&&s.x),y:De(s&&s.y)}).filter(s=>Number.isFinite(s.x)&&Number.isFinite(s.y));return{type:t,rise:Math.max(0,De(e.rise)),points:i.length>=3?i:bp.slice()}}function wf(r){let e=Zr(r),t=De(r&&r.widthCm)||60,n=De(r&&r.heightCm)||85;if(e.type==="arch"){let i=Math.max(2,Math.min(e.rise||t/2,t/2,n*.9));return t*(n-i)+Math.PI*(t/2)*i/2}if(e.type==="round")return Math.PI*(t/2)*(n/2);if(e.type==="poly"){let i=0,s=e.points;for(let a=0;a<s.length;a++){let o=s[a],c=s[(a+1)%s.length];i+=o.x/100*(c.y/100)-c.x/100*(o.y/100)}return Math.abs(i/2)*t*n}return t*n}var wp=[0,Math.PI/2,Math.PI,-Math.PI/2];function Ep(r,{ax:e,ay:t,bx:n,by:i,item:s,shape:a}){let o=s&&s.placement&&De(s.placement.wallIndex)||0,c=o===0||o===2,l=Math.max(4,c?n-e:i-t),h=Math.max(4,c?i-t:n-e),d=l*.78,u=Math.min(h*.62,l*.42);if(r.save(),r.translate((e+n)/2,(t+i)/2),r.rotate(wp[o]||0),r.lineWidth=1.6,r.strokeStyle="rgba(20,60,60,.75)",r.setLineDash([]),r.beginPath(),a.type==="arch"){let p=Math.min(d/2,u*.55);r.moveTo(-d/2,u/2),r.lineTo(-d/2,-u/2+p),r.quadraticCurveTo(-d/2,-u/2,-d/2+p,-u/2),r.lineTo(d/2-p,-u/2),r.quadraticCurveTo(d/2,-u/2,d/2,-u/2+p),r.lineTo(d/2,u/2),r.closePath()}else a.type==="round"?r.ellipse(0,0,d/2,u/2,0,0,Math.PI*2):(a.points.forEach((p,f)=>{let _=(p.x/100-.5)*d,m=(.5-p.y/100)*u;f?r.lineTo(_,m):r.moveTo(_,m)}),r.closePath());r.stroke(),r.restore()}function Tp(r,e){let t=e||{},n=(t.profileSystems||{})[r.profileSystem||(t.defaultProfileSystemByType||{})[r.system]]||{},i=n.visual&&n.visual.frameMm||55;return Number(i)/10}function Ap(r,{ax:e,ay:t,bx:n,by:i,item:s,scale:a=1,settings:o=null}){let c=n-e,l=i-t,h=`${s.system||""} ${s.kind||""} ${s.type||""}`.toLowerCase(),d=(e+n)/2,u=(t+i)/2;r.save(),r.strokeStyle="rgba(20,60,60,.55)",r.lineWidth=1.2,r.setLineDash([]);let p=Zr(s);if(p.type!=="rect"){Ep(r,{ax:e,ay:t,bx:n,by:i,item:s,shape:p}),r.restore();return}let f=Tp(s,o)*(a||1);if(!(s.tier!=null||/kitchen|مطبخ/.test(String(s.system||"")))&&f>1.5&&c>2.4*f&&l>2.4*f&&(r.strokeRect(e+f,t+f,c-2*f,l-2*f),r.setLineDash([3,2]),r.strokeRect(e+f*1.15,t+f*1.15,c-2.3*f,l-2.3*f),r.setLineDash([])),s.tier&&s.tier!=="base")return r.setLineDash([4,3]),r.strokeRect(e+3,t+3,c-6,l-6),r.setLineDash([]),r.restore();let y=Math.max(1,Number(s.leaves)||1),g=l>c;if(r.save(),r.beginPath(),r.rect(e+1,t+1,Math.max(1,c-2),Math.max(1,l-2)),r.clip(),/سحّاب|sliding|slide/.test(h)){let v=(g?l:c)/2;for(let M=0;M<Math.min(2,Math.max(2,y));M++){let R=M===0?-2:2;r.beginPath(),g?(r.moveTo(d+R,t+M*v),r.lineTo(d+R,t+(M+1)*v)):(r.moveTo(e+M*v,u+R),r.lineTo(e+(M+1)*v,u+R)),r.stroke()}}else if(/مفصلي|casement|door|باب|شباك|window|ضلفة/.test(h)){let v=String(s.opensFrom||"right")!=="right",M=v?e+4:n-4,R=Math.max(6,Math.min(Math.min(c,l)*.45,v?n-M-5:M-e-5,l-10));r.beginPath(),v?r.arc(M,i-4,R,-Math.PI/2,0):r.arc(M,i-4,R,Math.PI,Math.PI*1.5,!0),r.stroke(),r.beginPath(),r.moveTo(M,i-4),r.lineTo(v?M+R:M-R,i-4),r.stroke()}else if(/ثابت|fixed/.test(h))r.beginPath(),r.moveTo(e+4,t+4),r.lineTo(n-4,t+4),r.moveTo(e+4,t+7),r.lineTo(n-4,t+7),r.stroke();else if(/حماي|protection|screen|سلك/.test(h))r.setLineDash([2,2]),r.strokeRect(e+4,t+4,c-8,l-8),r.setLineDash([]);else if(/ثلاج|غسال|فرن|مايكرو|fridge|washer|oven|micro/.test(h))r.beginPath(),r.moveTo(e+3,t+3),r.lineTo(n-3,i-3),r.moveTo(n-3,t+3),r.lineTo(e+3,i-3),r.stroke();else if(/حوض|sink/.test(h))r.beginPath(),r.ellipse(d,u,Math.min(c*.3,26),Math.min(l*.26,18),0,0,Math.PI*2),r.stroke();else if(/ادراج|أدراج|drawer/.test(h))for(let v=1;v<=2;v++)r.beginPath(),g?(r.moveTo(e+3,t+l*v/3),r.lineTo(n-3,t+l*v/3)):(r.moveTo(e+c*v/3,t+3),r.lineTo(e+c*v/3,i-3)),r.stroke();else/دريسنج|dressing|مراي/.test(h)&&(r.beginPath(),r.moveTo(e+4,t+4),r.lineTo(e+4,i-4),r.stroke(),r.beginPath(),r.moveTo(n-4,t+4),r.lineTo(n-4,i-4),r.stroke());r.restore(),r.restore()}function Cp(r,e,t,n,i,s,a,o){let{w:c,h:l}=e;r.clearRect(0,0,c,l),r.fillStyle="#fff",r.fillRect(0,0,c,l);let[h,d]=Mt(e,0,0),[u,p]=Mt(e,t.widthCm,t.depthCm);r.fillStyle=Kt.floor,r.fillRect(h,d,u-h,p-d),r.strokeStyle=Kt.wall,r.lineWidth=5,r.strokeRect(h,d,u-h,p-d);for(let f of t.openings||[]){if(r.strokeStyle=Kt.opening,r.lineWidth=7,r.beginPath(),f.wall==="north"){let[_]=Mt(e,f.offsetCm,0),[m]=Mt(e,f.offsetCm+f.widthCm,0);r.moveTo(_,d),r.lineTo(m,d)}else if(f.wall==="south"){let[_]=Mt(e,f.offsetCm,0),[m]=Mt(e,f.offsetCm+f.widthCm,0);r.moveTo(_,p),r.lineTo(m,p)}else if(f.wall==="west"){let[,_]=Mt(e,0,f.offsetCm),[,m]=Mt(e,0,f.offsetCm+f.widthCm);r.moveTo(h,_),r.lineTo(h,m)}else{let[,_]=Mt(e,0,f.offsetCm),[,m]=Mt(e,0,f.offsetCm+f.widthCm);r.moveTo(u,_),r.lineTo(u,m)}r.stroke()}r.save(),r.beginPath(),r.rect(h,d,u-h,p-d),r.clip();for(let f of n){let _=f.placement;if(!_||!_.opening)continue;let m=i&&i.unitId===f.id,[y,g]=Mt(e,_.xCm,_.yCm),[v,M]=Mt(e,_.xCm+De(_.planW),_.yCm+De(_.planD)),R=y,b=g,A=v,B=M;_.wallIndex===0?(b=g,B=g,R=y,A=v):_.wallIndex===2?(b=M,B=M,R=v,A=y):_.wallIndex===1?(R=v,A=v,b=g,B=M):(R=y,A=y,b=g,B=M),r.save(),r.strokeStyle=m?Kt.selected:Kt.opening,r.lineWidth=m?9:7,r.beginPath(),r.moveTo(R,b),r.lineTo(A,B),r.stroke(),r.strokeStyle="rgba(255,255,255,.9)",r.lineWidth=2,r.beginPath(),r.moveTo(R,b),r.lineTo(A,B),r.stroke(),r.restore();let O=zh(a?a(f):f.name||f.kind||f.system,f.system);r.font="11px system-ui, sans-serif",r.textAlign="center";let H=r.measureText(O).width,ne=(y+v)/2,I=_.wallIndex===0?g+15:_.wallIndex===2?M-7:(g+M)/2;Math.hypot(v-y,M-g)>=H+6&&(r.fillStyle=Kt.text,_.wallIndex===1?(r.save(),r.translate(ne-15,I),r.rotate(-Math.PI/2),r.fillText(O,0,0),r.restore()):_.wallIndex===3?(r.save(),r.translate(ne+15,I),r.rotate(-Math.PI/2),r.fillText(O,0,0),r.restore()):r.fillText(O,ne,I))}for(let f of n){let _=f.placement;if(!_||_.opening)continue;let m=fl(f,_),y=_.wallIndex===0||_.wallIndex===2,g=De(_.planW)||m.w,v=De(_.planD)||m.d,M=ua(_.wallIndex,t),R=Math.max(0,De(_.along)),b=Math.min(M,De(_.along)+g),A=De(_.along)+g>M+.5||De(_.along)<-.5,B=Math.max(1,b-R),O=De(_.xCm),H=De(_.yCm),ne=g,I=v;y?(O=R,ne=B,H=_.wallIndex===0?0:De(t.depthCm)-v):(H=R,I=B,O=_.wallIndex===1?De(t.widthCm)-v:0);let[J,Q]=Mt(e,O,H),[me,Te]=Mt(e,O+ne,H+I),ce=i&&i.unitId===f.id,ie=_.tier==="wall_low"||_.tier==="wall_high";r.save(),r.setLineDash(ie?[6,4]:[]),A?(r.fillStyle="rgba(155,28,28,0.16)",r.strokeStyle=Kt.measure,r.lineWidth=ce?3:2):(r.fillStyle=ce?"rgba(180,83,9,0.22)":ie?"rgba(63,125,110,0.10)":Kt.unitFill,r.strokeStyle=ce?Kt.selected:Kt.unit,r.lineWidth=ce?3:2),r.fillRect(J,Q,me-J,Te-Q),r.strokeRect(J,Q,me-J,Te-Q),Ap(r,{ax:J,ay:Q,bx:me,by:Te,item:f,scale:e.s,settings:o}),r.restore();let ae=Sp(f,a);r.font="10px system-ui, sans-serif",r.textAlign="center";let Y=r.measureText(ae).width;if(me-J>=Y+10&&me-J>=62&&(r.fillStyle=Kt.text,r.fillText(ae,(J+me)/2,Te+12)),ce){r.save(),r.setLineDash([]),r.fillStyle=Kt.selected;for(let Ee of kh(e,_))r.fillRect(Ee.x-7,Ee.y-7,14,14);r.restore()}}if(r.restore(),s){let[f,_]=s,[m,y]=Mt(e,f.xCm,f.yCm),[g,v]=Mt(e,_.xCm,_.yCm);r.strokeStyle=Kt.measure,r.lineWidth=2,r.setLineDash([5,4]),r.beginPath(),r.moveTo(m,y),r.lineTo(g,v),r.stroke(),r.setLineDash([]),r.fillStyle=Kt.measure,r.font="bold 12px system-ui, sans-serif",r.fillText(`${Math.round(Cl(f,_))} \u0633\u0645`,(m+g)/2,(y+v)/2-6)}r.fillStyle=Kt.text,r.font="12px system-ui, sans-serif",r.textAlign="center",r.fillText(`${t.widthCm} \u0633\u0645`,(h+u)/2,d-10),r.save(),r.translate(h-12,(d+p)/2),r.rotate(-Math.PI/2),r.fillText(`${t.depthCm} \u0633\u0645`,0,0),r.restore()}function Bh(r,e,t,n,i,s){return ya(r,{room:t,units:n,settings:s||{},selectedId:i&&i.unitId},{w:e.w,h:e.h,shadow:!0})}function Ef(r,e){let{order:t,onChange:n,labelOf:i}=e,s=typeof e.cutList=="function"?e.cutList:null,a=t.design&&t.design.room?t.design:null,o=a?a.room:El({name:"\u0627\u0644\u063A\u0631\u0641\u0629",widthCm:400,depthCm:350,heightCm:300});o.placements||(o.placements=[]);let c=[];function l(){let{items:U,warnings:G}=Pi(t.units||[],o),$=E=>Math.max(0,...U.filter(ge=>ge.wallIndex===E&&ge.tier==="base").map(ge=>Number(ge.unit.heightCm)||85))||85;o.placements=U.map(E=>({unitId:E.unit.id,wall:E.wallIndex+1,wallIndex:E.wallIndex,along:Math.round(E.along*10)/10,tier:E.tier,opening:E.opening,planW:Math.round(E.width*10)/10,planD:Math.round(E.depth*10)/10,xCm:Math.round(E.xCm*10)/10,yCm:Math.round(E.yCm*10)/10,rotationDeg:E.wallIndex===1||E.wallIndex===3?90:0,zCm:E.tier==="wall_low"||E.tier==="wall_high"?$(E.wallIndex)+4+55:0,mount:E.opening||E.tier==="wall_low"||E.tier==="wall_high"?"wall":"floor"})),c=G,t.design&&t.design.room&&(t.design.room=o)}l();let h=r.querySelector("#designCanvas"),d=h.getContext("2d"),u=document.createElement("div");u.id="designWarn",u.style.cssText="display:none;margin:0 0 8px;padding:10px 12px;border-radius:10px;background:#fff4e5;border:1px solid #e8c9a0;color:#7a4a10;font-size:13px;line-height:1.8",h.insertAdjacentElement("beforebegin",u);let p=()=>{if(!c.length){u.style.display="none",u.textContent="";return}u.style.display="block",u.innerHTML=`<b>\u26A0 \u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0645\u0634 \u062F\u0627\u062E\u0644\u0629 \u0639\u0644\u0649 \u0627\u0644\u062D\u064A\u0637\u0629</b><br>${c.map(U=>`<span>${U}</span>`).join("<br>")}`},f=[{key:"fridge",name:"\u062B\u0644\u0627\u062C\u0629",kind:"fridge",widthCm:70,heightCm:180,tier:"tall"},{key:"washer",name:"\u063A\u0633\u0627\u0644\u0629",kind:"washer",widthCm:60,heightCm:85,tier:"base"},{key:"hob",name:"\u0628\u0648\u062A\u0627\u062C\u0627\u0632",kind:"hob",widthCm:60,heightCm:85,tier:"base"},{key:"sink",name:"\u062D\u0648\u0636",kind:"sink",widthCm:80,heightCm:85,tier:"base"},{key:"oven",name:"\u0641\u0631\u0646",kind:"oven",widthCm:60,heightCm:85,tier:"base"},{key:"hood",name:"\u0634\u0641\u0627\u0637",kind:"hood",widthCm:60,heightCm:70,tier:"wall_low"},{key:"micro",name:"\u0645\u0627\u064A\u0643\u0631\u0648\u0648\u064A\u0641",kind:"microwave",widthCm:60,heightCm:45,tier:"wall_low"},{key:"base_dispenser",name:"\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u062F\u064A\u0633\u0628\u0646\u0633\u0631",kind:"base_dispenser",widthCm:30,heightCm:85,tier:"base",depthCm:60},{key:"base_fridge",name:"\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u062B\u0644\u0627\u062C\u0629",kind:"base_fridge",widthCm:70,heightCm:85,tier:"base",depthCm:65},{key:"base_washer",name:"\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u063A\u0633\u0627\u0644\u0629",kind:"base_washer",widthCm:60,heightCm:85,tier:"base",depthCm:60},{key:"base_stove",name:"\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u0648\u062A\u0627\u062C\u0627\u0632",kind:"base_stove",widthCm:60,heightCm:85,tier:"base",depthCm:60},{key:"unit60",name:"\u0648\u062D\u062F\u0629 \u0666\u0660",kind:"door",widthCm:60,heightCm:85,tier:"base"},{key:"chalkboard",name:"\u0627\u0644\u0633\u0628\u0648\u0631\u0629",kind:"chalkboard",widthCm:60,heightCm:60,tier:"wall_low",depthCm:8},{key:"shoe_rack",name:"\u0627\u0644\u062C\u0632\u0627\u0645\u0629",kind:"shoe_rack",widthCm:80,heightCm:85,tier:"base",depthCm:35},{key:"unit90",name:"\u0648\u062D\u062F\u0629 \u0669\u0660",kind:"door",widthCm:90,heightCm:85,tier:"base"},{key:"unit120",name:"\u0648\u062D\u062F\u0629 \u0661\u0662\u0660",kind:"door",widthCm:120,heightCm:85,tier:"base"},{key:"drawers",name:"\u0623\u062F\u0631\u0627\u062C",kind:"drawers",widthCm:60,heightCm:85,tier:"base"},{key:"corner",name:"\u0632\u0627\u0648\u064A\u0629",kind:"corner",widthCm:90,heightCm:85,tier:"base"},{key:"trolley",name:"\u062A\u0631\u0648\u0644\u064A",kind:"trolley",widthCm:60,heightCm:85,tier:"base"},{key:"wall60",name:"\u0645\u0639\u0644\u0642\u0629 \u0666\u0660",kind:"door",widthCm:60,heightCm:70,tier:"wall_low"},{key:"wall90",name:"\u0645\u0639\u0644\u0642\u0629 \u0669\u0660",kind:"door",widthCm:90,heightCm:70,tier:"wall_low"},{key:"rack",name:"\u0645\u0637\u0628\u0642\u064A\u0629",kind:"rack",widthCm:60,heightCm:70,tier:"wall_low"},{key:"shelves",name:"\u0631\u0641\u0648\u0641",kind:"shelves",widthCm:90,heightCm:70,tier:"wall_low"},{key:"niche",name:"\u0646\u064A\u0634",kind:"niche",widthCm:60,heightCm:60,tier:"wall_high"},{key:"tall60",name:"\u062F\u0648\u0644\u0627\u0628 \u0666\u0660",kind:"cupboard",widthCm:60,heightCm:200,tier:"tall"},{key:"tall90",name:"\u062F\u0648\u0644\u0627\u0628 \u0669\u0660",kind:"cupboard",widthCm:90,heightCm:200,tier:"tall"}],_=e.settings&&e.settings.kitchen||{},m=()=>{let U=Array.isArray(_.unitTypes)?_.unitTypes:[];return f.map(G=>{let $=U.find(E=>E&&E.key===G.key);return $?{...G,widthCm:De($.widthCm)||G.widthCm,heightCm:De($.heightCm)||G.heightCm}:G})},y=U=>{e.settings&&(e.settings.kitchen={...e.settings.kitchen||{},unitTypes:U},e.onSettings&&e.onSettings(U))},g=0,v=null,M=null,b=e.typeBar!==!1?document.createElement("div"):null;b&&(b.className="card",b.style.cssText="margin-top:10px;padding:10px",b.innerHTML=`
    <div id="typeRow" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch"></div>
    <div style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap">
      <span class="muted" style="font-size:12px">\u0627\u0644\u062D\u064A\u0637\u0629:</span>
      <span id="wallRow" style="display:flex;gap:6px"></span>
      <button class="btn" id="fillWall" style="font-size:12px">\u0645\u0644\u0621 \u0627\u0644\u062D\u064A\u0637\u0629</button>
      <button class="btn primary" id="wizBtn" style="margin-inline-start:auto;font-size:12px">\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u062A\u0635\u0645\u064A\u0645</button>
      <button class="btn" id="typeCfg" style="font-size:12px">\u2699 \u0627\u0644\u0645\u0642\u0627\u0633\u0627\u062A</button>
    </div>
    <div id="selTools" style="margin-top:8px;display:none;gap:8px;align-items:center">
      <span class="muted" id="selToolsName" style="font-size:12px"></span>
      <button class="btn" id="wMinus" style="min-width:44px">\u2212</button>
      <b id="wVal" style="min-width:56px;text-align:center"></b>
      <button class="btn" id="wPlus" style="min-width:44px">+</button>
      <button class="btn danger" id="delSel" style="margin-inline-start:auto">\u0634\u064A\u0644</button>
    </div>
    <div id="shapeBox" style="margin-top:8px;display:none;gap:6px;align-items:center;flex-wrap:wrap">
      <span class="muted" style="font-size:12px">\u0627\u0644\u0634\u0643\u0644:</span>
      <span id="shapeRow" style="display:flex;gap:6px"></span>
      <span id="shapeOpts" style="display:flex;gap:6px;align-items:center"></span>
    </div>
    <div id="typeCfgBox" hidden style="margin-top:8px"></div>`,(h.closest(".card")||h).insertAdjacentElement("afterend",b));let A=b&&b.querySelector("#typeRow"),B=b&&b.querySelector("#wallRow"),O=b&&b.querySelector("#selTools"),H=b&&b.querySelector("#typeCfgBox"),ne=b&&b.querySelector("#shapeBox"),I=b&&b.querySelector("#shapeRow"),J=b&&b.querySelector("#shapeOpts"),Q=[["rect","\u0645\u0633\u062A\u0637\u064A\u0644"],["arch","\u0642\u0648\u0633"],["round","\u062F\u0627\u0626\u0631\u064A"],["poly","\u062D\u0631"]];function me(U){if(!ne)return;if(!U){ne.style.display="none";return}ne.style.display="flex";let G=Zr(U);I.innerHTML=Q.map(([$,E])=>`<button class="btn" data-shape-type="${$}" aria-pressed="${G.type===$}" style="min-width:auto;padding:6px 10px;font-size:12px">${E}</button>`).join(""),J.innerHTML=G.type==="arch"?`<span class="muted" style="font-size:12px">\u0627\u0631\u062A\u0641\u0627\u0639 \u0627\u0644\u0642\u0648\u0633</span><input data-shape-opt="rise" type="text" inputmode="decimal" value="${Math.round(G.rise||(De(U.widthCm)||60)/2)}" style="width:72px;min-height:36px">`:G.type==="poly"?`<input data-shape-opt="points" value="${G.points.map($=>`${Math.round($.x)},${Math.round($.y)}`).join(" ")}" style="min-width:190px;min-height:36px;font-size:12px" placeholder="0,0 100,0 100,60 50,100 0,60">`:""}function Te(U,G){let $=(t.units||[]).find(ge=>ge.id===U);if(!$)return;let E=Zr($);G==="rect"?delete $.shape:$.shape={type:G,rise:E.rise||Math.round((De($.widthCm)||60)/2),points:E.points},k(),w(),Me(),ie(),e.onSelect&&e.onSelect($.id)}function ce(){!A||!B||(A.innerHTML=m().map(U=>`<button class="btn" data-type="${U.key}" draggable="true" style="flex:0 0 auto;white-space:nowrap">${U.name}<span class="muted" style="font-size:11px"> ${U.widthCm}${U.heightCm?"\xD7"+U.heightCm:" \u0633\u0645 \u0639\u0631\u0636"}</span></button>`).join(""),B.innerHTML=ha.map((U,G)=>`<button class="btn" data-wall="${G}" aria-pressed="${G===g}" style="min-width:auto;padding:6px 10px;font-size:12px">${U}</button>`).join(""))}ce();let ie=()=>{Ht(),e.onUnitsChange&&e.onUnitsChange(t.units||[])};function ae(U,G){let $=m().find(ge=>ge.key===U);if(!$)return;let E={id:`k_${Date.now().toString(36)}${Math.floor(Math.random()*900+100)}`,system:"kitchen",kind:$.kind,...$.source?{sizeSource:$.source}:{},widthCm:$.widthCm,heightCm:$.heightCm,...$.depthCm?{depthCm:$.depthCm}:{},tier:$.tier,wall:g+1,leaves:bl($.widthCm),drawers:0,color:"",opensFrom:"right",createdAt:new Date().toISOString()};if(!wn(E)&&!pr(E)){let ge=e.settings||{},ue=Object.entries(ge.profileSystems||{}),xe=String(E.leaves||1),Oe=ee=>!!(ee&&ee.rules&&ee.rules[E.system]&&ee.rules[E.system][xe]),ke=ee=>{let de=Array.isArray(ee&&ee.suits)?ee.suits:[];return!de.length||de.includes(E.system)},Ve=ue.find(([,ee])=>ke(ee)&&Oe(ee)),te=(t.units||[]).map(ee=>ee&&ee.profileSystem).find(Boolean),Z=(Ve?Ve[0]:te||(ue[0]?ue[0][0]:""))||"";if(Z){E.profileSystem=Z;let ee=((ge.profileSystems||{})[Z]||{}).finishes;E.color=Array.isArray(ee)&&ee[0]&&ee[0].name||"\u0623\u0628\u064A\u0636"}}if(t.units=t.units||[],wn(E)&&(E.applianceGap=!0),pr(E)){let ge=Pi(t.units,o).items.filter(Ve=>Ve.unit.kind==="hob"),ue=ge.filter(Ve=>Ve.wallIndex===g),xe=ue.length?ue:ge.length===1?ge:[],Oe=Number.isFinite(G)?G:0,ke=xe.sort((Ve,te)=>Math.abs(Ve.along+Ve.width/2-Oe)-Math.abs(te.along+te.width/2-Oe))[0];ke&&(g=ke.wallIndex,E.wall=g+1,E.applianceAnchorId=ke.unit.id),Number.isFinite(G)&&(E.anchorCm=G)}if(t.units.push(E),Number.isFinite(G)){E.wall=g+1;let ge=g,xe=t.units.filter(ee=>Mn(ee)===ge).filter(ee=>ee.id!==E.id),Oe=Pi(t.units,o).items,ke=ee=>{let de=Oe.find(le=>le.unit.id===ee.id);return de?de.along+de.width/2:0},Ve=0;for(let ee of xe)ke(ee)<G&&Ve++;let te=xe.slice();te.splice(Ve,0,E);let Z=0;for(let ee=0;ee<t.units.length;ee++)Mn(t.units[ee])===ge&&(t.units[ee]=te[Z++])}l(),F={unitId:E.id},Me(),ie(),e.onSelect&&e.onSelect(E.id)}function Y(U){t.design=t.design||{},t.design.kitchenPlan=U;let G=(t.units||[]).filter($=>!String($.id||"").startsWith("wz_"));t.units=G.concat(Oh(U)),l(),Me()}function oe(){let U=t.design&&t.design.kitchenPlan||Yr(o);Fh({plan:U,onPreview:Y,onFinish:G=>{Y(G),ie(),e.onSelect&&e.onSelect(null)}})}function Ee(){let U=g,G=ua(U,o),$=0;for(let ge of o.placements||[])ge.wallIndex===U&&($=Math.max($,De(ge.along)+De(ge.planW)));let E=0;for(;G-$>=60&&E<20;){let ge=(t.units||[]).length;if(ae("unit60"),(t.units||[]).length===ge)break;$+=60,E+=1}}function T(U){if(!F)return;let G=(t.units||[]).find(ge=>ge.id===F.unitId);if(!G)return;let $=o.placements.find(ge=>ge.unitId===G.id),E=Math.max(20,Math.min(400,Math.round((De(G.widthCm)||60)+U)));G.widthCm=E,$&&($.manualWidth=!0),l(),Me(),ie(),e.onSelect&&e.onSelect(G.id)}function w(){if(!M)return;let U=F&&(t.units||[]).find(E=>E.id===F.unitId);if(!U){M.style.display="none",me(null);return}M.style.display="flex";let G=b&&b.querySelector("#delSel");G&&(G.style.display=S==="3d"&&re().supported?"none":"");let $=U.kind==="fridge"?"\u062B\u0644\u0627\u062C\u0629":U.kind==="washer"?"\u063A\u0633\u0627\u0644\u0629":U.kind==="hob"?"\u0628\u0648\u062A\u0627\u062C\u0627\u0632":U.kind==="sink"?"\u062D\u0648\u0636":U.kind==="rack"?"\u0645\u0637\u0628\u0642\u064A\u0629":U.tier==="wall_low"||U.tier==="wall_high"?"\u0645\u0639\u0644\u0642\u0629":"\u0648\u062D\u062F\u0629";M.querySelector("#selToolsName").textContent=`${$} \xB7 ${U.tier==="tall"?"\u062F\u0648\u0644\u0627\u0628":U.tier==="base"?"\u0623\u0631\u0636\u064A\u0629":"\u0645\u0639\u0644\u0642\u0629"}`,M.querySelector("#wVal").textContent=`${Math.round(De(U.widthCm))} \u0633\u0645`,me(U)}M=O,A&&A.addEventListener("dragstart",U=>{let G=U.target.closest("[data-type]");if(G){v=G.dataset.type;try{U.dataTransfer.setData("text/plain",v)}catch($){}}}),h.addEventListener("dragover",U=>{U.preventDefault()}),h.addEventListener("drop",U=>{U.preventDefault();let G=v||U.dataTransfer&&U.dataTransfer.getData("text/plain");if(!G)return;let[$,E]=pt(U),ge=h._vp,ue=ze(ge,fa(o,we(),F,g),$,E);g=fa(o,we(),F,g),ae(G,Math.max(0,ue))}),b&&b.addEventListener("click",U=>{let G=U.target.closest("[data-type]");if(G){ae(G.dataset.type);return}let $=U.target.closest("[data-shape-type]");if($&&F){Te(F.unitId,$.dataset.shapeType);return}let E=U.target.closest("[data-wall]");if(E){g=Number(E.dataset.wall)||0,ce();return}if(U.target.closest("#wizBtn")){oe();return}if(U.target.closest("#fillWall")){Ee();return}if(U.target.closest("#wMinus")){T(-5);return}if(U.target.closest("#wPlus")){T(5);return}if(U.target.closest("#delSel")){W();return}U.target.closest("#typeCfg")&&(H.hidden=!H.hidden,H.hidden||(H.innerHTML=`<p class="muted" style="font-size:12px;margin:0 0 6px">\u0645\u0642\u0627\u0633\u0627\u062A \u0627\u0641\u062A\u0631\u0627\u0636\u064A\u0629 \u0644\u0643\u0644 \u0646\u0648\u0639 (\u0633\u0645) \u2014 \u0628\u062A\u062A\u063A\u064A\u0631 \u0641\u064A \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A</p>
          ${m().map(ge=>`<div class="row" style="align-items:center;margin-bottom:6px">
            <div style="flex:0 0 80px;font-size:13px">${ge.name}</div>
            <div style="flex:1"><input type="text" inputmode="decimal" data-tkey="${ge.key}" data-dim="w" value="${ge.widthCm}" style="min-height:40px"></div>
            <div style="flex:1"><input type="text" inputmode="decimal" data-tkey="${ge.key}" data-dim="h" value="${ge.heightCm}" style="min-height:40px"></div>
          </div>`).join("")}`))}),H&&H.addEventListener("change",U=>{let G=U.target.closest("[data-tkey]");if(!G)return;let $=m().map(E=>E.key===G.dataset.tkey?{...E,[G.dataset.dim==="w"?"widthCm":"heightCm"]:Math.max(10,De(G.value)||(G.dataset.dim==="w"?E.widthCm:E.heightCm))}:E);y($),ce()}),b&&b.addEventListener("change",U=>{let G=U.target.closest("[data-shape-opt]");if(!G||!F)return;let $=(t.units||[]).find(ge=>ge.id===F.unitId);if(!$)return;let E=Zr($);if(G.dataset.shapeOpt==="rise")$.shape={...E,rise:Math.max(5,Math.min(400,De(G.value)||Math.round((De($.widthCm)||60)/2)))};else{let ge=String(G.value||"").trim().split(/\s+/).map(ue=>ue.split(",").map(xe=>Number(xe))).filter(ue=>ue.length===2&&ue.every(Number.isFinite)).map(ue=>({x:Math.max(0,Math.min(100,ue[0])),y:Math.max(0,Math.min(100,ue[1]))}));if(ge.length<3){me($);return}$.shape={...E,points:ge}}k(),Me(),ie()});function W(){if(!F)return;let U=(t.units||[]).findIndex(G=>G.id===F.unitId);U>=0&&t.units.splice(U,1),F=null,l(),Me(),ie(),e.onSelect&&e.onSelect(null)}let V=document.createElement("canvas");V.id="design3dCanvas",V.style.cssText="width:100%;display:none;border-radius:12px;touch-action:none",h.insertAdjacentElement("afterend",V);let D=null,K=null,z=null;function k(){try{D&&D.dispose&&D.dispose()}catch(U){}D=null}let X=-48,re=()=>{let U=JSON.stringify([t.units||[],o,e.settings?.kitchen]);if(D&&z===U)return D;D&&k(),z=U;try{D=Nh(V,{units:t.units||[],settings:e.settings||{},order:t,room:o,photos:pe,roomPhoto:K})}catch{D={supported:!1}}return D},he=()=>{let U=V.parentElement,G=Math.round(U.clientHeight||0),$=Math.max(240,Math.min(700,G>260?G:Math.round((U.clientWidth||360)*.95))),E=re();if(!E.supported)return h.style.display="",V.style.display="none",!1;h.style.display="none",V.style.display="block",V.style.height=$+"px",E.render(X,{pitch:4,selectedId:F?.unitId,showRoomPhoto:!0,fit:1.15});try{let ge=V.getBoundingClientRect();window.__rects={canvas:{x:Math.round(ge.left),y:Math.round(ge.top),w:Math.round(ge.width),h:Math.round(ge.height)},units:(E.screenRects?E.screenRects():[]).map(ue=>({id:ue.id,x:Math.round(ue.x),y:Math.round(ue.y),w:Math.round(ue.w),h:Math.round(ue.h)}))}}catch{}return!0},S="2d",pe={},F=null,j=null,fe=!1,be=null,Ce=null,we=()=>(t.units||[]).map(U=>({...U,placement:o.placements.find(G=>G.unitId===U.id)})).filter(U=>U.placement);function Me(){let U=yp(h,o,{wallIndex:fa(o,we(),F,g),depthCm:xp(o,fa(o,we(),F,g))}),G=Math.round(h.parentElement&&h.parentElement.clientHeight||0),$={...U,w:Number.isFinite(U.w)&&U.w>0?U.w:h.clientWidth||320,h:Number.isFinite(U.h)&&U.h>0?U.h:G>0?G:320};S==="3d"&&($.h=Math.max(300,Math.min(620,G>0?G:460))),p(),w();let E=window.devicePixelRatio||1;if(h.width=$.w*E,h.height=$.h*E,h.style.height=$.h+"px",d.setTransform(E,0,0,E,0,0),S==="3d"){h.style.display="",V.style.display="";let ge=Bh(d,$,o,we(),F,e.settings),ue=ge&&ge.h>0?Math.round(ge.h):0;ue&&Math.abs(ue-$.h)>6&&($.h=ue,h.width=$.w*E,h.height=$.h*E,h.style.height=$.h+"px",h.parentElement&&(h.parentElement.style.height=$.h+"px",h.parentElement.style.minHeight="0"),d.setTransform(E,0,0,E,0,0),ge=Bh(d,$,o,we(),F,e.settings))}else h.style.display="",V.style.display="none",Cp(d,$,o,we(),F,Ce,i,e.settings);h._vp=$}let Re=null;V.addEventListener("pointerdown",U=>{if(!U.isPrimary||U.button!==0){Re=null;return}Re={id:U.pointerId,x:U.clientX,y:U.clientY}}),V.addEventListener("pointercancel",()=>{Re=null}),V.addEventListener("pointermove",U=>{Re&&Math.hypot(U.clientX-Re.x,U.clientY-Re.y)>12&&(Re=null)}),V.addEventListener("pointerup",U=>{let G=Re;if(Re=null,S!=="3d"||!G||U.pointerId!==G.id||Math.hypot(U.clientX-G.x,U.clientY-G.y)>12)return;let E=re().pick(U.clientX,U.clientY);if(!E||!E.id){let ge=Ue(U.clientX,U.clientY);ge&&(E={id:ge})}E&&(F=E.id?{unitId:E.id}:null,Me(),e.onSelect?.(E.id||null),e.onSceneTap?.(E,U))});function Ue(U,G){let $=re();if(!$||!$.project||S!=="3d")return null;let E=null;for(let ge of we()){let ue=ge.placement||{},xe=(Number(ue.xCm)||0)+(Number(ge.widthCm)||0)/2,Oe=(Number(ue.yCm)||0)+(Number(ge.heightCm)||0)/2,ke=(Number(ue.zCm)||0)+2,Ve=$.project(xe,Oe,ke);if(!Ve)continue;let te=Math.hypot(Ve.x-U,Ve.y-G);(!E||te<E.d)&&(E={id:ge.id,d:te})}return E&&E.d<140?E.id:null}let Qe=(U,G)=>{let $=h._vp,E=we();for(let ge=E.length-1;ge>=0;ge--){let ue=E[ge],xe=fl(ue,ue.placement),[Oe,ke]=Mt($,ue.placement.xCm,ue.placement.yCm),[Ve,te]=Mt($,ue.placement.xCm+xe.w,ue.placement.yCm+xe.d);if(U>=Oe&&U<=Ve&&G>=ke&&G<=te)return ue}return null},pt=U=>{let G=h.getBoundingClientRect();return[U.clientX-G.left,U.clientY-G.top]},ze=(U,G,$,E)=>{let ge=$/U.s,ue=E/U.s;return G===1?ue:G===2?o.widthCm-ge:G===3?o.depthCm-ue:ge};h.onpointerdown=U=>{if(S==="3d")return;let[G,$]=pt(U),E=Qe(G,$);if(fe){if(!E)return;let ue={xCm:E.placement.xCm,yCm:E.placement.yCm};be?(Ce=[be,ue],be=null,fe=!1):be=ue,Me();return}let ge=null;if(F&&S!=="3d"){let ue=o.placements.find(xe=>xe.unitId===F.unitId);if(ue)for(let xe of kh(h._vp,ue))Math.abs(G-xe.x)<=14&&Math.abs($-xe.y)<=14&&(ge={placement:ue,side:xe.side})}if(ge){j={unitId:F.unitId,mode:"resize",side:ge.side,startAlong:De(ge.placement.along),startWidth:De(ge.placement.planW)};try{h.setPointerCapture(U.pointerId)}catch(ue){}Me();return}if(F=E?{unitId:E.id}:null,E){try{h.setPointerCapture(U.pointerId)}catch(Oe){}let ue=h._vp,xe=E.placement;j={unitId:E.id,mode:"move",side:"end",startAlong:De(xe.along),startWidth:De(xe.planW)}}Me(),e.onSelect&&e.onSelect(F?F.unitId:null)};function ut(U,G){let $=Mn(U),E=t.units||[],ue=E.filter(Z=>Mn(Z)===$).filter(Z=>Z.id!==U.id),xe=Pi(E,o).items,Oe=Z=>{let ee=xe.find(de=>de.unit.id===Z.id);return ee?ee.along+ee.width/2:0},ke=0;for(let Z of ue)Oe(Z)<G&&ke++;let Ve=ue.slice();Ve.splice(ke,0,U);let te=0;for(let Z=0;Z<E.length;Z++)Mn(E[Z])===$&&(E[Z]=Ve[te++]);l()}h.onpointermove=U=>{if(!j||S==="3d")return;let[G,$]=pt(U),E=h._vp,ge=o.placements.find(ke=>ke.unitId===j.unitId),ue=(t.units||[]).find(ke=>ke.id===j.unitId);if(!ge||!ue)return;let xe=ze(E,ge.wallIndex,G,$);if(j.mode==="resize"){let ke=j.side==="end"?xe-j.startAlong:j.startAlong+j.startWidth-xe,Ve=Math.max(20,Math.min(400,Math.round(ke)));Math.abs(Ve-De(ue.widthCm))>=1&&(ue.widthCm=Ve,j.moved=!0,l(),Me());return}let Oe=xe-De(ge.planW)/2;j.lastTarget!==void 0&&Math.abs(j.lastTarget-Oe)<12||(j.lastTarget=Oe,ut(ue,Oe),j.moved=!0,Me())};let nt=()=>{if(j){let U=j.moved;j=null,U?ie():Ht()}};h.onpointerup=nt,h.onpointercancel=nt,h.onpointerleave=U=>{U.buttons===0&&nt()};function Ht(){n({room:o,savedAt:new Date().toISOString()})}Me(),window.addEventListener("resize",Me);let It=null;function Qt(U,G,$,E,ge){let ue=Math.min(1,Math.max(0,(ge-E)/.6));U.save(),U.globalAlpha=.82*ue,U.fillStyle="#0f3d3e";let xe=Math.round(G*.44);U.fillRect(0,0,xe,$),U.globalAlpha=ue,U.fillStyle="#f5f2ec",U.textAlign="right",U.direction="rtl";let Oe=Math.round(G*.03),ke=(ee,de,le)=>U.fillText(Sl(Ml(ee)),de,le,xe-Oe*2),Ve=Math.round($*.16);U.font=`bold ${Math.round(G*.026)}px system-ui, sans-serif`,ke("\u0623\u0645\u0631 \u0634\u063A\u0644 \u2014 "+(t.customerName||t.customer&&t.customer.name||"\u0639\u0645\u064A\u0644"),xe-Oe,Ve),Ve+=Math.round($*.075),U.font=`${Math.round(G*.02)}px system-ui, sans-serif`;let te=t.units||[];ke(`${te.length} \u0648\u062D\u062F\u0629 \xB7 ${Math.round(o.widthCm)}\xD7${Math.round(o.depthCm)} \u0633\u0645`,xe-Oe,Ve),Ve+=Math.round($*.065);let Z=It;if(Z&&Z.pieces&&Z.pieces.length){U.font=`bold ${Math.round(G*.019)}px system-ui, sans-serif`,ke("\u0642\u0627\u064A\u0645\u0629 \u0627\u0644\u0642\u0635",xe-Oe,Ve),Ve+=Math.round($*.05),U.font=`${Math.round(G*.017)}px system-ui, sans-serif`;let ee=Z.pieces.slice(0,6);for(let de=0;de<ee.length&&!(E<1.2+de*.7);de++){let le=ee[de],_e=le.cutMm||le.netMm||le.lengthMm||"";ke(`${le.role?wl(le.role):""} ${_e?Math.round(_e)+" \u0645\u0645":""}`.trim(),xe-Oe,Ve),Ve+=Math.round($*.042)}}else{U.font=`${Math.round(G*.017)}px system-ui, sans-serif`;for(let ee=0;ee<te.length&&ee<6&&!(E<1.2+ee*.7);ee++){let de=te[ee];ke(`${de.widthCm} \xD7 ${de.heightCm} \u0633\u0645`,xe-Oe,Ve),Ve+=Math.round($*.042)}}U.restore()}return{room:o,units:we,render:Me,persist:Ht,get selection(){return F},selectAt(U,G){let $=re(),E=null,ge=()=>{try{let ue=h.getBoundingClientRect(),xe=Qe(U-ue.left,G-ue.top);return xe?xe.id:null}catch{return null}};if($&&$.supported){try{$.render(X,{pitch:4,selectedId:F&&F.unitId,showRoomPhoto:!0,fit:1.15})}catch{}try{let ue=V.getBoundingClientRect();window.__rects={canvas:{x:Math.round(ue.left),y:Math.round(ue.top),w:Math.round(ue.width),h:Math.round(ue.height),bufW:V.width,bufH:V.height,dpr:window.devicePixelRatio||1},units:($.screenRects?$.screenRects():[]).map(xe=>({id:xe.id,x:Math.round(xe.x),y:Math.round(xe.y),w:Math.round(xe.w),h:Math.round(xe.h)}))}}catch(ue){window.__rects=String(ue).slice(0,100)}try{let ue=$.pick?$.pick(U,G):null;E=ue&&ue.id?ue.id:null}catch{E=null}E||(E=Ue(U,G)),E||(E=ge())}else{let ue=h.getBoundingClientRect(),xe=Qe(U-ue.left,G-ue.top);E=xe?xe.id:null;try{window.__rects=$&&$.screenRects?$.screenRects().map(Oe=>({id:Oe.id,x:Math.round(Oe.x),y:Math.round(Oe.y),w:Math.round(Oe.w),h:Math.round(Oe.h),d:Math.round(Oe.depth*100)/100})):"no screenRects"}catch(Oe){window.__rects=String(Oe).slice(0,80)}try{let Oe=h._vp||{};window.__pick2d={vp:Oe,canvasRect:{x:Math.round(ue.left),y:Math.round(ue.top),w:Math.round(ue.width),h:Math.round(ue.height)},local:{x:Math.round(U-ue.left),y:Math.round(G-ue.top)},sample:we().slice(0,3).map(ke=>{let Ve=fl(ke,ke.placement),te=Mt(Oe,ke.placement.xCm,ke.placement.yCm),Z=Mt(Oe,ke.placement.xCm+Ve.w,ke.placement.yCm+Ve.d);return{id:ke.id,a:te.map(ee=>Math.round(ee)),b:Z.map(ee=>Math.round(ee))}})}}catch(Oe){window.__pick2d={err:String(Oe).slice(0,100)}}}try{let ue=re();window.__pickDbg={mode:S,hasProject:!!(ue&&ue.project),supported:!!(ue&&ue.supported),units:we().length,sample:we().slice(0,2).map(xe=>({id:xe.id,w:xe.widthCm,h:xe.heightCm,p:xe.placement})),proj:we().slice(0,2).map(xe=>{let Oe=xe.placement||{},ke=ue&&ue.project?ue.project((Number(Oe.xCm)||0)+(Number(xe.widthCm)||0)/2,(Number(Oe.yCm)||0)+(Number(xe.heightCm)||0)/2,(Number(Oe.zCm)||0)+2):null;return ke?{x:Math.round(ke.x),y:Math.round(ke.y)}:null}),tap:{x:Math.round(U),y:Math.round(G)},id:E}}catch(ue){window.__pickDbg={err:String(ue).slice(0,120)}}return F=E?{unitId:E}:null,Me(),e.onSelect?.(E),E},setMode(U){S=U,Me()},unitTypes:m,types:()=>m(),addAt(U,G={}){Number.isInteger(G.wall)&&G.wall>=0&&G.wall<4&&(g=G.wall,ce()),ae(U,G.along)},orbit(U){return X=U,S!=="3d"&&(S="3d"),Me(),re().supported},get scene3dCanvas(){return re().supported?V:null},async recordVideo(U=15){let G=typeof U=="number"?{seconds:U}:U||{},$=Math.max(2,Math.min(60,Number(G.seconds)||15)),E=Math.max(0,Math.round(Number(G.width)||0)),ge=Math.max(0,Math.round(Number(G.height)||0)),ue=re();if(!ue.supported||(S!=="3d"&&(S="3d",Me()),typeof MediaRecorder>"u"))return null;let xe=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp8","video/webm"].find(P=>MediaRecorder.isTypeSupported(P));if(!xe)return null;let Oe=G.title?Math.max(0,Math.min($,Number(G.titleSeconds)||10)):0,ke=E||V.width||1080,Ve=ge||V.height||720,te=document.createElement("canvas");te.width=ke,te.height=Ve;let Z=te.getContext("2d",{alpha:!1}),ee=X,de=8,le=1e3/de,_e=Math.min(1,480/Math.max(ke,Ve));if(Oe)try{It=s?.()||null}catch{It=null}let Se=P=>{let N=Math.min(1,P/$);ue.render(-84+168*(N*N*(3-2*N)),{pitch:4,w:Math.round(ke*_e),h:Math.round(Ve*_e),showRoomPhoto:!1}),Z.drawImage(V,0,0,ke,Ve),P<Oe&&Qt(Z,ke,Ve,P,Oe)};try{let P=await Ll(te,{width:ke,height:Ve,fps:de,seconds:$,draw:Se,active:()=>V.isConnected});if(P)return It=null,X=ee,V.isConnected&&Me(),P}catch(P){if(!V.isConnected)throw P}Se(0);let Le=te.captureStream(0),Pe=Le.getVideoTracks()[0],Ge=new MediaRecorder(Le,{mimeType:xe,videoBitsPerSecond:32e5}),Be=[],rt,Ie=new Promise((P,N)=>{rt=N,Ge.ondataavailable=q=>{q.data?.size&&Be.push(q.data)},Ge.onstop=()=>P(new Blob(Be,{type:Ge.mimeType||xe})),Ge.onerror=q=>N(q.error||new Error("video-recording"))});Ie.catch(()=>{});let x;try{Ge.start(1e3),await new Promise(N=>setTimeout(N,120)),Se(0),Pe.requestFrame?.();let P=performance.now();return await new Promise((N,q)=>{let se=()=>{if(!V.isConnected||Ge.state!=="recording"){q(new Error("video-screen-left"));return}let ye=(performance.now()-P)/1e3;try{Se(Math.min($,ye)),Pe.requestFrame?.()}catch(He){q(He);return}if(ye>=$+.25){x=setTimeout(N,le);return}x=setTimeout(se,le)};x=setTimeout(se,le)}),Ge.stop(),await Ie}finally{if(clearTimeout(x),Ge.state!=="inactive"){rt(new Error("video-interrupted"));try{Ge.stop()}catch{}}Le.getTracks().forEach(P=>P.stop()),It=null,X=ee,V.isConnected&&Me()}},async snapshot(U=1200,G=800){let $=re();if(!$.supported||!(t.units||[]).length)return null;S!=="3d"&&(S="3d",Me()),$.render(X,{pitch:4,w:U,h:G}),await new Promise(ge=>requestAnimationFrame(()=>requestAnimationFrame(ge))),$.render(X,{pitch:4,w:U,h:G});let E=document.createElement("canvas");return E.width=U,E.height=G,E.getContext("2d").drawImage(V,0,0,U,G),Me(),E},coverImage(U=1280){let G=re();if(!G.supported)return null;let $=.62;G.render(X,{pitch:4,w:U,h:Math.round(U*$)});let E=document.createElement("canvas");return E.width=U,E.height=Math.round(U*$),E.getContext("2d").drawImage(V,0,0,E.width,E.height),Me(),E},setPhotos(U){pe=U||{};let G=D;if(D=null,G&&G.dispose)try{G.dispose()}catch($){}return S==="3d"&&Me(),Object.keys(pe).length},setRoomPhoto(U){K=U||null,k(),Me()},get webgl3d(){return re().supported},get mode(){return S},rotate(){if(!F)return null;let U=o.placements.find(G=>G.unitId===F.unitId);return U.rotationDeg=(De(U.rotationDeg)+90)%360,Me(),Ht(),U.rotationDeg},resize(U,G){if(!F)return null;let $=(t.units||[]).find(E=>E.id===F.unitId);return $?(U>0&&($.widthCm=U),G>0&&($.heightCm=G),l(),Me(),Ht(),{widthCm:$.widthCm,heightCm:$.heightCm}):null},remove(){if(!F)return;Al(o,F.unitId);let U=(t.units||[]).findIndex(G=>G.id===F.unitId);U>=0&&t.units.splice(U,1),F=null,l(),Me(),Ht()},measureStart(){fe=!0,be=null,Ce=null,Me()},addOpening(U){let G=Tl(o,U);return Me(),Ht(),G},setRoom(U){U.widthCm>0&&(o.widthCm=U.widthCm),U.depthCm>0&&(o.depthCm=U.depthCm),U.heightCm>0&&(o.heightCm=U.heightCm),U.name&&(o.name=U.name),l(),Me(),Ht()},relayout(){return l(),Me(),Ht(),c.slice()},get warnings(){return c.slice()},image(U=1400){let G=document.createElement("canvas"),$=.72;G.width=U,G.height=Math.round(U*$);let E=G.getContext("2d");if(S==="2d")return E.fillStyle="#fff",E.fillRect(0,0,G.width,G.height),E.drawImage(h,0,0,G.width,G.height),G;if(D&&D.supported){D.render(X,{pitch:4});let xe=V,Oe=Math.min(U,1600),ke=document.createElement("canvas"),Ve=xe.width/xe.height;return ke.width=Oe,ke.height=Math.round(Oe/(Ve||1)),ke.getContext("2d").drawImage(xe,0,0,ke.width,ke.height),Me(),ke}let ge=[`${Math.round(o.widthCm)}\xD7${Math.round(o.depthCm)}\xD7${Math.round(o.heightCm)} \u0633\u0645`],ue=we().slice().sort((xe,Oe)=>De(Oe.widthCm)*De(Oe.heightCm)-De(xe.widthCm)*De(xe.heightCm))[0];return ue&&ge.push(`${i?i(ue):""} ${Math.round(De(ue.widthCm))}\xD7${Math.round(De(ue.heightCm))}`.trim()),ya(E,{room:o,units:we(),settings:e.settings||{},selectedId:null},{w:G.width,h:G.height,shadow:!0,caption:ge.join(" \xB7 "),el:17,yaw:32,fov:38}),G},destroy(){window.removeEventListener("resize",Me),D&&D.dispose&&D.dispose(),V.remove()}}}export{Vh as OPENING_KINDS,Gh as WALLS,Ef as mountDesign,wf as unitShapeAreaCm2,Zr as unitShapeOf};
