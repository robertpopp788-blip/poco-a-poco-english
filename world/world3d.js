var Ep=0,Su=1,Cp=2;var Ea=1,dc=2,oo=3,Ni=0,In=1,fn=2,cr=0,ao=1,wu=2,Tu=3,Au=4,Rp=5;var hr=100,Ip=101,Pp=102,Lp=103,Np=104,Dp=200,Op=201,Up=202,Fp=203,Eu=204,Cu=205,Bp=206,kp=207,zp=208,Hp=209,Gp=210,Vp=211,Wp=212,Xp=213,qp=214,Ul=0,Fl=1,Bl=2,Vr=3,kl=4,zl=5,Hl=6,Gl=7,fc=0,Yp=1,$p=2,ri=0,Ru=1,Iu=2,Pu=3,Lu=4,Nu=5,Du=6,Ou=7,ou="attached",Zp="detached",Uu=300,ur=301,lo=302,pc=303,mc=304,Ns=1e3,ti=1001,Wr=1002,Yt=1003,gc=1004;var dr=1005;var rn=1006,co=1007;var oi=1008;var kn=1009,Fu=1010,Bu=1011,ho=1012,xc=1013,ai=1014,Cn=1015,_i=1016,_c=1017,yc=1018,fr=1020,ku=35902,zu=35899,Hu=1021,Gu=1022,Un=1023,rs=1026,ms=1027,vc=1028,Ca=1029,Fs=1030,Mc=1031;var bc=1033,Ra=33776,Ia=33777,Pa=33778,La=33779,Sc=35840,wc=35841,Tc=35842,Ac=35843,Ec=36196,Cc=37492,Rc=37496,Ic=37488,Pc=37489,Na=37490,Lc=37491,Nc=37808,Dc=37809,Oc=37810,Uc=37811,Fc=37812,Bc=37813,kc=37814,zc=37815,Hc=37816,Gc=37817,Vc=37818,Wc=37819,Xc=37820,qc=37821,Yc=36492,$c=36494,Zc=36495,jc=36283,Kc=36284,Da=36285,Jc=36286;var Js=2300,Qs=2301,Dl=2302,au=2303,lu=2400,cu=2401,hu=2402,jp=2500;var Vu=0,Oa=1,uo=2,Kp=3200;var Ua=0,Jp=1,gs="",It="srgb",mn="srgb-linear",Wo="linear",Ct="srgb";var Ol=7680;var Qp=519,em=512,tm=513,nm=514,Wu=515,im=516,sm=517,Xu=518,qu=519,Yu=35044;var $u="300 es",ni=2e3,Xr=2001;function yg(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function vg(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function qr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function rm(){let s=qr("canvas");return s.style.display="block",s}var Cf={},Yr=null;function Xo(...s){let e="THREE."+s.shift();Yr?Yr("log",e,...s):console.log(e,...s)}function om(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Xe(...s){s=om(s);let e="THREE."+s.shift();if(Yr)Yr("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function tt(...s){s=om(s);let e="THREE."+s.shift();if(Yr)Yr("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function Ks(...s){let e=s.join(" ");e in Cf||(Cf[e]=!0,Xe(...s))}function am(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var lm={[Ul]:Ul,[Bl]:Hl,[kl]:kl,[Vr]:zl,[Fl]:Fl,[Hl]:Bl,[Gl]:Gl,[zl]:Vr},Ci=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}},yn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rf=1234567,zo=Math.PI/180,er=180/Math.PI;function yi(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(yn[s&255]+yn[s>>8&255]+yn[s>>16&255]+yn[s>>24&255]+"-"+yn[e&255]+yn[e>>8&255]+"-"+yn[e>>16&15|64]+yn[e>>24&255]+"-"+yn[t&63|128]+yn[t>>8&255]+"-"+yn[t>>16&255]+yn[t>>24&255]+yn[n&255]+yn[n>>8&255]+yn[n>>16&255]+yn[n>>24&255]).toLowerCase()}function gt(s,e,t){return Math.max(e,Math.min(t,s))}function Zu(s,e){return(s%e+e)%e}function Mg(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function bg(s,e,t){return s!==e?(t-s)/(e-s):0}function Ho(s,e,t){return(1-t)*s+t*e}function Sg(s,e,t,n){return Ho(s,e,1-Math.exp(-t*n))}function wg(s,e=1){return e-Math.abs(Zu(s,e*2)-e)}function Tg(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function Ag(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function Eg(s,e){return s+Math.floor(Math.random()*(e-s+1))}function Cg(s,e){return s+Math.random()*(e-s)}function Rg(s){return s*(.5-Math.random())}function Ig(s){s!==void 0&&(Rf=s);let e=Rf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Pg(s){return s*zo}function Lg(s){return s*er}function Ng(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Dg(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function ju(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Og(s,e,t,n,i){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),d=r((n-e)/2),p=o((n-e)/2);switch(i){case"XYX":s.set(a*h,l*u,l*f,a*c);break;case"YZY":s.set(l*f,a*h,l*u,a*c);break;case"ZXZ":s.set(l*u,l*f,a*h,a*c);break;case"XZX":s.set(a*h,l*p,l*d,a*c);break;case"YXY":s.set(l*d,a*h,l*p,a*c);break;case"ZYZ":s.set(l*p,l*d,a*h,a*c);break;default:Xe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Qc(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ku(s,e){if(e.constructor===Float32Array)return s;let t=Qc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function Ju(s,e){if(e.constructor===Float32Array)return s;let t=Qc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var eh={DEG2RAD:zo,RAD2DEG:er,generateUUID:yi,clamp:gt,euclideanModulo:Zu,mapLinear:Mg,inverseLerp:bg,lerp:Ho,damp:Sg,pingpong:wg,smoothstep:Tg,smootherstep:Ag,randInt:Eg,randFloat:Cg,randFloatSpread:Rg,seededRandom:Ig,degToRad:Pg,radToDeg:Lg,isPowerOfTwo:Ng,ceilPowerOfTwo:Dg,floorPowerOfTwo:ju,setQuaternionFromProperEuler:Og,normalize:Ju,denormalize:Ku},sd=class sd{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};sd.prototype.isVector2=!0;var Ne=sd,Yn=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=r[o+0],d=r[o+1],p=r[o+2],_=r[o+3];if(u!==_||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*_;m<0&&(f=-f,d=-d,p=-p,_=-_,m=-m);let g=1-a;if(m<.9995){let y=Math.acos(m),M=Math.sin(y);g=Math.sin(g*y)/M,a=Math.sin(a*y)/M,l=l*g+f*a,c=c*g+d*a,h=h*g+p*a,u=u*g+_*a}else{l=l*g+f*a,c=c*g+d*a,h=h*g+p*a,u=u*g+_*a;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return e[t]=a*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-a*d,e[t+2]=c*p+h*d+a*f-l*u,e[t+3]=h*p-a*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(r/2),f=l(n/2),d=l(i/2),p=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Xe("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-i)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(gt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,i=-i,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},rd=class rd{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(If.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(If.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*i-a*n),h=2*(a*t-r*i),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=i+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Rh.copy(this).projectOnVector(e),this.sub(Rh)}reflect(e){return this.sub(Rh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};rd.prototype.isVector3=!0;var B=rd,Rh=new B,If=new Yn,od=class od{constructor(e,t,n,i,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c)}set(e,t,n,i,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],_=i[0],m=i[3],g=i[6],y=i[1],M=i[4],v=i[7],b=i[2],w=i[5],x=i[8];return r[0]=o*_+a*y+l*b,r[3]=o*m+a*M+l*w,r[6]=o*g+a*v+l*x,r[1]=c*_+h*y+u*b,r[4]=c*m+h*M+u*w,r[7]=c*g+h*v+u*x,r[2]=f*_+d*y+p*b,r[5]=f*m+d*M+p*w,r[8]=f*g+d*v+p*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,p=t*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=u*_,e[1]=(i*c-h*n)*_,e[2]=(a*n-i*o)*_,e[3]=f*_,e[4]=(h*t-i*l)*_,e[5]=(i*r-a*t)*_,e[6]=d*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-i*c,i*l,-i*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return Ks("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ih.makeScale(e,t)),this}rotate(e){return Ks("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ih.makeRotation(-e)),this}translate(e,t){return Ks("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ih.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};od.prototype.isMatrix3=!0;var rt=od,Ih=new rt,Pf=new rt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lf=new rt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ug(){let s={enabled:!0,workingColorSpace:mn,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ct&&(i.r=is(i.r),i.g=is(i.g),i.b=is(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ct&&(i.r=Hr(i.r),i.g=Hr(i.g),i.b=Hr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===gs?Wo:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[mn]:{primaries:e,whitePoint:n,transfer:Wo,toXYZ:Pf,fromXYZ:Lf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:It},outputColorSpaceConfig:{drawingBufferColorSpace:It}},[It]:{primaries:e,whitePoint:n,transfer:Ct,toXYZ:Pf,fromXYZ:Lf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:It}}}),s}var ct=Ug();function is(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Hr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Sr,Vl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Sr===void 0&&(Sr=qr("canvas")),Sr.width=e.width,Sr.height=e.height;let i=Sr.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Sr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=qr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=is(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(is(t[n]/255)*255):t[n]=is(t[n]);return{data:t,width:e.width,height:e.height}}else return Xe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Fg=0,$r=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Fg++}),this.uuid=yi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(Ph(i[o].image)):r.push(Ph(i[o]))}else r=Ph(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Ph(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Vl.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Xe("Texture: Unable to serialize Texture."),{})}var Bg=0,Lh=new B,on=class s extends Ci{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=ti,i=ti,r=rn,o=oi,a=Un,l=kn,c=s.DEFAULT_ANISOTROPY,h=gs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bg++}),this.uuid=yi(),this.name="",this.source=new $r(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ne(0,0),this.repeat=new Ne(1,1),this.center=new Ne(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new rt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Lh).x}get height(){return this.source.getSize(Lh).y}get depth(){return this.source.getSize(Lh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Xe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Xe(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Uu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ns:e.x=e.x-Math.floor(e.x);break;case ti:e.x=e.x<0?0:1;break;case Wr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ns:e.y=e.y-Math.floor(e.y);break;case ti:e.y=e.y<0?0:1;break;case Wr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};on.DEFAULT_IMAGE=null;on.DEFAULT_MAPPING=Uu;on.DEFAULT_ANISOTROPY=1;var ad=class ad{constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,v=(d+1)/2,b=(g+1)/2,w=(h+f)/4,x=(u+_)/4,S=(p+m)/4;return M>v&&M>b?M<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(M),i=w/n,r=x/n):v>b?v<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(v),n=w/i,r=S/i):b<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(b),n=x/r,i=S/r),this.set(n,i,r,t),this}let y=Math.sqrt((m-p)*(m-p)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-_)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this.w=gt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this.w=gt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};ad.prototype.isVector4=!0;var Pt=ad,Wl=class extends Ci{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Pt(0,0,e,t),this.scissorTest=!1,this.viewport=new Pt(0,0,e,t),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new on({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:rn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new $r(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},$n=class extends Wl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},qo=class extends on{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Xl=class extends on{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var uc=class uc{constructor(e,t,n,i,r,o,a,l,c,h,u,f,d,p,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c,h,u,f,d,p,_,m)}set(e,t,n,i,r,o,a,l,c,h,u,f,d,p,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new uc().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/wr.setFromMatrixColumn(e,0).length(),r=1/wr.setFromMatrixColumn(e,1).length(),o=1/wr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,p=a*h,_=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-_*c,t[9]=-a*l,t[2]=_-f*c,t[6]=p+d*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,_=c*u;t[0]=f+_*a,t[4]=p*a-d,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-p,t[6]=_+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,_=c*u;t[0]=f-_*a,t[4]=-o*u,t[8]=p+d*a,t[1]=d+p*a,t[5]=o*h,t[9]=_-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,d=o*u,p=a*h,_=a*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+_,t[1]=l*u,t[5]=_*c+f,t[9]=d*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,d=o*c,p=a*l,_=a*c;t[0]=l*h,t[4]=_-f*u,t[8]=p*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-_*u}else if(e.order==="XZY"){let f=o*l,d=o*c,p=a*l,_=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+_,t[5]=o*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=a*h,t[10]=_*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(kg,e,zg)}lookAt(e,t,n){let i=this.elements;return Wn.subVectors(e,t),Wn.lengthSq()===0&&(Wn.z=1),Wn.normalize(),Es.crossVectors(n,Wn),Es.lengthSq()===0&&(Math.abs(n.z)===1?Wn.x+=1e-4:Wn.z+=1e-4,Wn.normalize(),Es.crossVectors(n,Wn)),Es.normalize(),nl.crossVectors(Wn,Es),i[0]=Es.x,i[4]=nl.x,i[8]=Wn.x,i[1]=Es.y,i[5]=nl.y,i[9]=Wn.y,i[2]=Es.z,i[6]=nl.z,i[10]=Wn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],_=n[6],m=n[10],g=n[14],y=n[3],M=n[7],v=n[11],b=n[15],w=i[0],x=i[4],S=i[8],T=i[12],R=i[1],I=i[5],F=i[9],X=i[13],C=i[2],U=i[6],V=i[10],G=i[14],W=i[3],D=i[7],H=i[11],N=i[15];return r[0]=o*w+a*R+l*C+c*W,r[4]=o*x+a*I+l*U+c*D,r[8]=o*S+a*F+l*V+c*H,r[12]=o*T+a*X+l*G+c*N,r[1]=h*w+u*R+f*C+d*W,r[5]=h*x+u*I+f*U+d*D,r[9]=h*S+u*F+f*V+d*H,r[13]=h*T+u*X+f*G+d*N,r[2]=p*w+_*R+m*C+g*W,r[6]=p*x+_*I+m*U+g*D,r[10]=p*S+_*F+m*V+g*H,r[14]=p*T+_*X+m*G+g*N,r[3]=y*w+M*R+v*C+b*W,r[7]=y*x+M*I+v*U+b*D,r[11]=y*S+M*F+v*V+b*H,r[15]=y*T+M*X+v*G+b*N,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],_=e[7],m=e[11],g=e[15],y=l*d-c*f,M=a*d-c*u,v=a*f-l*u,b=o*d-c*h,w=o*f-l*h,x=o*u-a*h;return t*(_*y-m*M+g*v)-n*(p*y-m*b+g*w)+i*(p*M-_*b+g*x)-r*(p*v-_*w+m*x)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-n*(r*h-a*l)+i*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],_=e[13],m=e[14],g=e[15],y=t*a-n*o,M=t*l-i*o,v=t*c-r*o,b=n*l-i*a,w=n*c-r*a,x=i*c-r*l,S=h*_-u*p,T=h*m-f*p,R=h*g-d*p,I=u*m-f*_,F=u*g-d*_,X=f*g-d*m,C=y*X-M*F+v*I+b*R-w*T+x*S;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let U=1/C;return e[0]=(a*X-l*F+c*I)*U,e[1]=(i*F-n*X-r*I)*U,e[2]=(_*x-m*w+g*b)*U,e[3]=(f*w-u*x-d*b)*U,e[4]=(l*R-o*X-c*T)*U,e[5]=(t*X-i*R+r*T)*U,e[6]=(m*v-p*x-g*M)*U,e[7]=(h*x-f*v+d*M)*U,e[8]=(o*F-a*R+c*S)*U,e[9]=(n*R-t*F-r*S)*U,e[10]=(p*w-_*v+g*y)*U,e[11]=(u*v-h*w-d*y)*U,e[12]=(a*T-o*I-l*S)*U,e[13]=(t*I-n*T+i*S)*U,e[14]=(_*M-p*b-m*y)*U,e[15]=(h*b-u*M+f*y)*U,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,p=r*u,_=o*h,m=o*u,g=a*u,y=l*c,M=l*h,v=l*u,b=n.x,w=n.y,x=n.z;return i[0]=(1-(_+g))*b,i[1]=(d+v)*b,i[2]=(p-M)*b,i[3]=0,i[4]=(d-v)*w,i[5]=(1-(f+g))*w,i[6]=(m+y)*w,i[7]=0,i[8]=(p+M)*x,i[9]=(m-y)*x,i[10]=(1-(f+_))*x,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=wr.set(i[0],i[1],i[2]).length(),a=wr.set(i[4],i[5],i[6]).length(),l=wr.set(i[8],i[9],i[10]).length();r<0&&(o=-o),fi.copy(this);let c=1/o,h=1/a,u=1/l;return fi.elements[0]*=c,fi.elements[1]*=c,fi.elements[2]*=c,fi.elements[4]*=h,fi.elements[5]*=h,fi.elements[6]*=h,fi.elements[8]*=u,fi.elements[9]*=u,fi.elements[10]*=u,t.setFromRotationMatrix(fi),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,i,r,o,a=ni,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-i),f=(t+e)/(t-e),d=(n+i)/(n-i),p,_;if(l)p=r/(o-r),_=o*r/(o-r);else if(a===ni)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Xr)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,o,a=ni,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-i),f=-(t+e)/(t-e),d=-(n+i)/(n-i),p,_;if(l)p=1/(o-r),_=o/(o-r);else if(a===ni)p=-2/(o-r),_=-(o+r)/(o-r);else if(a===Xr)p=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};uc.prototype.isMatrix4=!0;var st=uc,wr=new B,fi=new st,kg=new B(0,0,0),zg=new B(1,1,1),Es=new B,nl=new B,Wn=new B,Nf=new st,Df=new Yn,Ri=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(t){case"XYZ":this._y=Math.asin(gt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-gt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(gt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-gt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(gt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-gt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Xe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Nf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Nf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Df.setFromEuler(this),this.setFromQuaternion(Df,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ri.DEFAULT_ORDER="XYZ";var Zr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Hg=0,Of=new B,Tr=new Yn,ji=new st,il=new B,Eo=new B,Gg=new B,Vg=new Yn,Uf=new B(1,0,0),Ff=new B(0,1,0),Bf=new B(0,0,1),kf={type:"added"},Wg={type:"removed"},Ar={type:"childadded",child:null},Nh={type:"childremoved",child:null},Ot=class s extends Ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Hg++}),this.uuid=yi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new B,t=new Ri,n=new Yn,i=new B(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new st},normalMatrix:{value:new rt}}),this.matrix=new st,this.matrixWorld=new st,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Tr.setFromAxisAngle(e,t),this.quaternion.multiply(Tr),this}rotateOnWorldAxis(e,t){return Tr.setFromAxisAngle(e,t),this.quaternion.premultiply(Tr),this}rotateX(e){return this.rotateOnAxis(Uf,e)}rotateY(e){return this.rotateOnAxis(Ff,e)}rotateZ(e){return this.rotateOnAxis(Bf,e)}translateOnAxis(e,t){return Of.copy(e).applyQuaternion(this.quaternion),this.position.add(Of.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Uf,e)}translateY(e){return this.translateOnAxis(Ff,e)}translateZ(e){return this.translateOnAxis(Bf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ji.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?il.copy(e):il.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Eo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ji.lookAt(Eo,il,this.up):ji.lookAt(il,Eo,this.up),this.quaternion.setFromRotationMatrix(ji),i&&(ji.extractRotation(i.matrixWorld),Tr.setFromRotationMatrix(ji),this.quaternion.premultiply(Tr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(tt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(kf),Ar.child=e,this.dispatchEvent(Ar),Ar.child=null):tt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Wg),Nh.child=e,this.dispatchEvent(Nh),Nh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ji.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ji.multiply(e.parent.matrixWorld)),e.applyMatrix4(ji),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(kf),Ar.child=e,this.dispatchEvent(Ar),Ar.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Eo,e,Gg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Eo,Vg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ot.DEFAULT_UP=new B(0,1,0);Ot.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Je=class extends Ot{constructor(){super(),this.isGroup=!0,this.type="Group"}},Xg={type:"move"},jr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Je,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Je,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Je,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Xg)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Je;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},cm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Cs={h:0,s:0,l:0},sl={h:0,s:0,l:0};function Dh(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var ze=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ct.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=ct.workingColorSpace){return this.r=e,this.g=t,this.b=n,ct.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=ct.workingColorSpace){if(e=Zu(e,1),t=gt(t,0,1),n=gt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Dh(o,r,e+1/3),this.g=Dh(o,r,e),this.b=Dh(o,r,e-1/3)}return ct.colorSpaceToWorking(this,i),this}setStyle(e,t=It){function n(r){r!==void 0&&parseFloat(r)<1&&Xe("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Xe("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Xe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){let n=cm[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Xe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=is(e.r),this.g=is(e.g),this.b=is(e.b),this}copyLinearToSRGB(e){return this.r=Hr(e.r),this.g=Hr(e.g),this.b=Hr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return ct.workingToColorSpace(vn.copy(this),e),Math.round(gt(vn.r*255,0,255))*65536+Math.round(gt(vn.g*255,0,255))*256+Math.round(gt(vn.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ct.workingColorSpace){ct.workingToColorSpace(vn.copy(this),t);let n=vn.r,i=vn.g,r=vn.b,o=Math.max(n,i,r),a=Math.min(n,i,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ct.workingColorSpace){return ct.workingToColorSpace(vn.copy(this),t),e.r=vn.r,e.g=vn.g,e.b=vn.b,e}getStyle(e=It){ct.workingToColorSpace(vn.copy(this),e);let t=vn.r,n=vn.g,i=vn.b;return e!==It?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Cs),this.setHSL(Cs.h+e,Cs.s+t,Cs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Cs),e.getHSL(sl);let n=Ho(Cs.h,sl.h,t),i=Ho(Cs.s,sl.s,t),r=Ho(Cs.l,sl.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vn=new ze;ze.NAMES=cm;var Yo=class s{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new ze(e),this.near=t,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},$o=class extends Ot{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ri,this.environmentIntensity=1,this.environmentRotation=new Ri,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},pi=new B,Ki=new B,Oh=new B,Ji=new B,Er=new B,Cr=new B,zf=new B,Uh=new B,Fh=new B,Bh=new B,kh=new Pt,zh=new Pt,Hh=new Pt,ns=class s{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),pi.subVectors(e,t),i.cross(pi);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){pi.subVectors(i,t),Ki.subVectors(n,t),Oh.subVectors(e,t);let o=pi.dot(pi),a=pi.dot(Ki),l=pi.dot(Oh),c=Ki.dot(Ki),h=Ki.dot(Oh),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Ji)===null?!1:Ji.x>=0&&Ji.y>=0&&Ji.x+Ji.y<=1}static getInterpolation(e,t,n,i,r,o,a,l){return this.getBarycoord(e,t,n,i,Ji)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ji.x),l.addScaledVector(o,Ji.y),l.addScaledVector(a,Ji.z),l)}static getInterpolatedAttribute(e,t,n,i,r,o){return kh.setScalar(0),zh.setScalar(0),Hh.setScalar(0),kh.fromBufferAttribute(e,t),zh.fromBufferAttribute(e,n),Hh.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(kh,r.x),o.addScaledVector(zh,r.y),o.addScaledVector(Hh,r.z),o}static isFrontFacing(e,t,n,i){return pi.subVectors(n,t),Ki.subVectors(e,t),pi.cross(Ki).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return pi.subVectors(this.c,this.b),Ki.subVectors(this.a,this.b),pi.cross(Ki).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,o,a;Er.subVectors(i,n),Cr.subVectors(r,n),Uh.subVectors(e,n);let l=Er.dot(Uh),c=Cr.dot(Uh);if(l<=0&&c<=0)return t.copy(n);Fh.subVectors(e,i);let h=Er.dot(Fh),u=Cr.dot(Fh);if(h>=0&&u<=h)return t.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(n).addScaledVector(Er,o);Bh.subVectors(e,r);let d=Er.dot(Bh),p=Cr.dot(Bh);if(p>=0&&d<=p)return t.copy(r);let _=d*c-l*p;if(_<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(n).addScaledVector(Cr,a);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return zf.subVectors(r,i),a=(u-h)/(u-h+(d-p)),t.copy(i).addScaledVector(zf,a);let g=1/(m+_+f);return o=_*g,a=f*g,t.copy(n).addScaledVector(Er,o).addScaledVector(Cr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},sn=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(mi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(mi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=mi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,mi):mi.fromBufferAttribute(r,o),mi.applyMatrix4(e.matrixWorld),this.expandByPoint(mi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),rl.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),rl.copy(n.boundingBox)),rl.applyMatrix4(e.matrixWorld),this.union(rl)}let i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,mi),mi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Co),ol.subVectors(this.max,Co),Rr.subVectors(e.a,Co),Ir.subVectors(e.b,Co),Pr.subVectors(e.c,Co),Rs.subVectors(Ir,Rr),Is.subVectors(Pr,Ir),qs.subVectors(Rr,Pr);let t=[0,-Rs.z,Rs.y,0,-Is.z,Is.y,0,-qs.z,qs.y,Rs.z,0,-Rs.x,Is.z,0,-Is.x,qs.z,0,-qs.x,-Rs.y,Rs.x,0,-Is.y,Is.x,0,-qs.y,qs.x,0];return!Gh(t,Rr,Ir,Pr,ol)||(t=[1,0,0,0,1,0,0,0,1],!Gh(t,Rr,Ir,Pr,ol))?!1:(al.crossVectors(Rs,Is),t=[al.x,al.y,al.z],Gh(t,Rr,Ir,Pr,ol))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,mi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(mi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Qi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Qi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Qi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Qi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Qi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Qi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Qi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Qi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Qi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Qi=[new B,new B,new B,new B,new B,new B,new B,new B],mi=new B,rl=new sn,Rr=new B,Ir=new B,Pr=new B,Rs=new B,Is=new B,qs=new B,Co=new B,ol=new B,al=new B,Ys=new B;function Gh(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){Ys.fromArray(s,r);let a=i.x*Math.abs(Ys.x)+i.y*Math.abs(Ys.y)+i.z*Math.abs(Ys.z),l=e.dot(Ys),c=t.dot(Ys),h=n.dot(Ys);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Jt=new B,ll=new Ne,qg=0,kt=class extends Ci{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:qg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Yu,this.updateRanges=[],this.gpuType=Cn,this.version=0,this._normalizationScale=e!==void 0?Qc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ll.fromBufferAttribute(this,t),ll.applyMatrix3(e),this.setXY(t,ll.x,ll.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix3(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ku(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ju(e,this.array)}};var Zo=class extends kt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var jo=class extends kt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var at=class extends kt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Yg=new sn,Ro=new B,Vh=new B,dn=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Yg.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ro.subVectors(e,this.center);let t=Ro.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Ro,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Vh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ro.copy(e.center).add(Vh)),this.expandByPoint(Ro.copy(e.center).sub(Vh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},$g=0,ei=new st,Wh=new Ot,Lr=new B,Xn=new sn,Io=new sn,un=new B,St=class s extends Ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=yi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(yg(e)?jo:Zo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new rt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ei.makeRotationFromQuaternion(e),this.applyMatrix4(ei),this}rotateX(e){return ei.makeRotationX(e),this.applyMatrix4(ei),this}rotateY(e){return ei.makeRotationY(e),this.applyMatrix4(ei),this}rotateZ(e){return ei.makeRotationZ(e),this.applyMatrix4(ei),this}translate(e,t,n){return ei.makeTranslation(e,t,n),this.applyMatrix4(ei),this}scale(e,t,n){return ei.makeScale(e,t,n),this.applyMatrix4(ei),this}lookAt(e){return Wh.lookAt(e),Wh.updateMatrix(),this.applyMatrix4(Wh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Lr).negate(),this.translate(Lr.x,Lr.y,Lr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new at(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&Xe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];Xn.setFromBufferAttribute(r),this.morphTargetsRelative?(un.addVectors(this.boundingBox.min,Xn.min),this.boundingBox.expandByPoint(un),un.addVectors(this.boundingBox.max,Xn.max),this.boundingBox.expandByPoint(un)):(this.boundingBox.expandByPoint(Xn.min),this.boundingBox.expandByPoint(Xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&tt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new dn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let n=this.boundingSphere.center;if(Xn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Io.setFromBufferAttribute(a),this.morphTargetsRelative?(un.addVectors(Xn.min,Io.min),Xn.expandByPoint(un),un.addVectors(Xn.max,Io.max),Xn.expandByPoint(un)):(Xn.expandByPoint(Io.min),Xn.expandByPoint(Io.max))}Xn.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)un.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(un));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)un.fromBufferAttribute(a,c),l&&(Lr.fromBufferAttribute(e,c),un.add(Lr)),i=Math.max(i,n.distanceToSquared(un))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&tt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){tt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new kt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let T=0;T<n.count;T++)a[T]=new B,l[T]=new B;let h=new B,u=new B,f=new B,d=new Ne,p=new Ne,_=new Ne,m=new B,g=new B;function y(T,R,I){c[T]=c[R]=c[I]=1,h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,R),f.fromBufferAttribute(n,I),d.fromBufferAttribute(r,T),p.fromBufferAttribute(r,R),_.fromBufferAttribute(r,I),u.sub(h),f.sub(h),p.sub(d),_.sub(d);let F=1/(p.x*_.y-_.x*p.y);isFinite(F)&&(m.copy(u).multiplyScalar(_.y).addScaledVector(f,-p.y).multiplyScalar(F),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-_.x).multiplyScalar(F),a[T].add(m),a[R].add(m),a[I].add(m),l[T].add(g),l[R].add(g),l[I].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let T=0,R=M.length;T<R;++T){let I=M[T],F=I.start,X=I.count;for(let C=F,U=F+X;C<U;C+=3)y(e.getX(C+0),e.getX(C+1),e.getX(C+2))}let v=new B,b=new B,w=new B,x=new B;function S(T){w.fromBufferAttribute(i,T),x.copy(w);let R=a[T];v.copy(R),v.sub(w.multiplyScalar(w.dot(R))).normalize(),b.crossVectors(x,R);let F=b.dot(l[T])<0?-1:1;o.setXYZW(T,v.x,v.y,v.z,F)}for(let T=0,R=n.count;T<R;++T)c[T]&&S(T);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new kt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new B,r=new B,o=new B,a=new B,l=new B,c=new B,h=new B,u=new B;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),_=e.getX(f+1),m=e.getX(f+2);i.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)i.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)un.fromBufferAttribute(e,t),un.normalize(),e.setXYZ(t,un.x,un.y,un.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?d=l[_]*a.data.stride+a.offset:d=l[_]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new kt(f,h,u)}if(this.index===null)return Xe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,n);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},os=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Yu,this.updateRanges=[],this.version=0,this.uuid=yi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Hf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Hf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Hf(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=yi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var En=new B,Ii=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Qc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)En.fromBufferAttribute(this,t),En.applyMatrix4(e),this.setXYZ(t,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)En.fromBufferAttribute(this,t),En.applyNormalMatrix(e),this.setXYZ(t,En.x,En.y,En.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)En.fromBufferAttribute(this,t),En.transformDirection(e),this.setXYZ(t,En.x,En.y,En.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Xo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new kt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Xo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ku(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ju(e,this.data.array)}},Xh=new B,Zg=new B,jg=new rt,qn=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Xh.subVectors(n,t).cross(Zg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(Xh),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(i,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||jg.getNormalMatrix(e),i=this.coplanarPoint(Xh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Kg=0,bn=class extends Ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kg++}),this.uuid=yi(),this.name="",this.type="Material",this.blending=ao,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Eu,this.blendDst=Cu,this.blendEquation=hr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ze(0,0,0),this.blendAlpha=0,this.depthFunc=Vr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Qp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ol,this.stencilZFail=Ol,this.stencilZPass=Ol,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Xe(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Xe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new qn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ne().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ne().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Kr=class extends bn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Nr,Po=new B,Dr=new B,Or=new B,Ur=new Ne,Lo=new Ne,hm=new st,cl=new B,No=new B,hl=new B,Gf=new Ne,qh=new Ne,Vf=new Ne,Ko=class extends Ot{constructor(e=new Kr){if(super(),this.isSprite=!0,this.type="Sprite",Nr===void 0){Nr=new St;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new os(t,5);Nr.setIndex([0,1,2,0,2,3]),Nr.setAttribute("position",new Ii(n,3,0,!1)),Nr.setAttribute("uv",new Ii(n,2,3,!1))}this.geometry=Nr,this.material=e,this.center=new Ne(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&tt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Dr.setFromMatrixScale(this.matrixWorld),hm.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Or.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Dr.multiplyScalar(-Or.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let o=this.center;ul(cl.set(-.5,-.5,0),Or,o,Dr,i,r),ul(No.set(.5,-.5,0),Or,o,Dr,i,r),ul(hl.set(.5,.5,0),Or,o,Dr,i,r),Gf.set(0,0),qh.set(1,0),Vf.set(1,1);let a=e.ray.intersectTriangle(cl,No,hl,!1,Po);if(a===null&&(ul(No.set(-.5,.5,0),Or,o,Dr,i,r),qh.set(0,1),a=e.ray.intersectTriangle(cl,hl,No,!1,Po),a===null))return;let l=e.ray.origin.distanceTo(Po);l<e.near||l>e.far||t.push({distance:l,point:Po.clone(),uv:ns.getInterpolation(Po,cl,No,hl,Gf,qh,Vf,new Ne),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ul(s,e,t,n,i,r){Ur.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(Lo.x=r*Ur.x-i*Ur.y,Lo.y=i*Ur.x+r*Ur.y):Lo.copy(Ur),s.copy(e),s.x+=Lo.x,s.y+=Lo.y,s.applyMatrix4(hm)}var es=new B,Yh=new B,dl=new B,fl=new B,Ds=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,es)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=es.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(es.copy(this.origin).addScaledVector(this.direction,t),es.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Yh.copy(e).add(t).multiplyScalar(.5),dl.copy(t).sub(e).normalize(),fl.copy(this.origin).sub(Yh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(dl),a=fl.dot(this.direction),l=-fl.dot(dl),c=fl.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let _=1/h;u*=_,f*=_,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Yh).addScaledVector(dl,f),d}intersectSphere(e,t){if(e.radius<0)return null;es.subVectors(e.center,this.origin);let n=es.dot(this.direction),i=es.dot(es)-n*n,r=e.radius*e.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,i=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,i=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,es)!==null}intersectTriangle(e,t,n,i,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,f=e.y-o.y,d=e.z-o.z,p=t.x-o.x,_=t.y-o.y,m=t.z-o.z,g=n.x-o.x,y=n.y-o.y,M=n.z-o.z,v=Math.abs(l),b=Math.abs(c),w=Math.abs(h),x,S,T,R,I,F,X,C,U,V,G,W;if(v>=b&&v>=w?(T=l,F=u,U=p,W=g,l>=0?(x=c,S=h,R=f,I=d,X=_,C=m,V=y,G=M):(x=h,S=c,R=d,I=f,X=m,C=_,V=M,G=y)):b>=w?(T=c,F=f,U=_,W=y,c>=0?(x=h,S=l,R=d,I=u,X=m,C=p,V=M,G=g):(x=l,S=h,R=u,I=d,X=p,C=m,V=g,G=M)):(T=h,F=d,U=m,W=M,h>=0?(x=l,S=c,R=u,I=f,X=p,C=_,V=g,G=y):(x=c,S=l,R=f,I=u,X=_,C=p,V=y,G=g)),T===0)return null;let D=x/T,H=S/T,N=1/T,j=R-D*F,K=I-H*F,k=X-D*U,te=C-H*U,q=V-D*W,ae=G-H*W,Q=q*te-ae*k,ee=j*ae-K*q,ge=k*K-te*j;if(i){if(Q<0||ee<0||ge<0)return null}else if((Q<0||ee<0||ge<0)&&(Q>0||ee>0||ge>0))return null;let Se=Q+ee+ge;if(Se===0)return null;let Ce=N*(Q*F+ee*U+ge*W);return(Se>0?Ce<0:Ce>0)?null:this.at(Ce/Se,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ht=class extends bn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.combine=fc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Wf=new st,$s=new Ds,pl=new dn,Xf=new B,ml=new B,gl=new B,xl=new B,$h=new B,_l=new B,qf=new B,yl=new B,ht=class extends Ot{constructor(e=new St,t=new Ht){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(r&&a){_l.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&($h.fromBufferAttribute(u,e),o?_l.addScaledVector($h,h):_l.addScaledVector($h.sub(t),h))}t.add(_l)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pl.copy(n.boundingSphere),pl.applyMatrix4(r),$s.copy(e.ray).recast(e.near),!(pl.containsPoint($s.origin)===!1&&($s.intersectSphere(pl,Xf)===null||$s.origin.distanceToSquared(Xf)>(e.far-e.near)**2))&&(Wf.copy(r).invert(),$s.copy(e.ray).applyMatrix4(Wf),!(n.boundingBox!==null&&$s.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,$s)))}_computeIntersections(e,t,n){let i,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=f.length;p<_;p++){let m=f[p],g=o[m.materialIndex],y=Math.max(m.start,d.start),M=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let v=y,b=M;v<b;v+=3){let w=a.getX(v),x=a.getX(v+1),S=a.getX(v+2);i=vl(this,g,e,n,c,h,u,w,x,S),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let p=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let m=p,g=_;m<g;m+=3){let y=a.getX(m),M=a.getX(m+1),v=a.getX(m+2);i=vl(this,o,e,n,c,h,u,y,M,v),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,_=f.length;p<_;p++){let m=f[p],g=o[m.materialIndex],y=Math.max(m.start,d.start),M=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let v=y,b=M;v<b;v+=3){let w=v,x=v+1,S=v+2;i=vl(this,g,e,n,c,h,u,w,x,S),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let p=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=p,g=_;m<g;m+=3){let y=m,M=m+1,v=m+2;i=vl(this,o,e,n,c,h,u,y,M,v),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function Jg(s,e,t,n,i,r,o,a){let l;if(e.side===In?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,e.side===Ni,a),l===null)return null;yl.copy(a),yl.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(yl);return c<t.near||c>t.far?null:{distance:c,point:yl.clone(),object:s}}function vl(s,e,t,n,i,r,o,a,l,c){s.getVertexPosition(a,ml),s.getVertexPosition(l,gl),s.getVertexPosition(c,xl);let h=Jg(s,e,t,n,ml,gl,xl,qf);if(h){let u=new B;ns.getBarycoord(qf,ml,gl,xl,u),i&&(h.uv=ns.getInterpolatedAttribute(i,a,l,c,u,new Ne)),r&&(h.uv1=ns.getInterpolatedAttribute(r,a,l,c,u,new Ne)),o&&(h.normal=ns.getInterpolatedAttribute(o,a,l,c,u,new B),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new B,materialIndex:0};ns.getNormal(ml,gl,xl,f.normal),h.face=f,h.barycoord=u}return h}var Do=new Pt,Yf=new Pt,$f=new Pt,Qg=new Pt,Zf=new st,Ml=new B,Zh=new dn,jf=new st,jh=new Ds,Jo=class extends ht{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ou,this.bindMatrix=new st,this.bindMatrixInverse=new st,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new sn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ml),this.boundingBox.expandByPoint(Ml)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new dn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ml),this.boundingSphere.expandByPoint(Ml)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Zh.copy(this.boundingSphere),Zh.applyMatrix4(i),e.ray.intersectsSphere(Zh)!==!1&&(jf.copy(i).invert(),jh.copy(e.ray).applyMatrix4(jf),!(this.boundingBox!==null&&jh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,jh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Pt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===ou?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Zp?this.bindMatrixInverse.copy(this.bindMatrix).invert():Xe("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Yf.fromBufferAttribute(i.attributes.skinIndex,e),$f.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(Do.copy(t),t.set(0,0,0,0)):(Do.set(t.x,t.y,t.z,1),t.set(0,0,0)),Do.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=$f.getComponent(r);if(o!==0){let a=Yf.getComponent(r);Zf.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Qg.copy(Do).applyMatrix4(Zf),o)}}return t.isVector4&&(t.w=Do.w),t.applyMatrix4(this.bindMatrixInverse)}},Jr=class extends Ot{constructor(){super(),this.isBone=!0,this.type="Bone"}},ss=class extends on{constructor(e=null,t=1,n=1,i,r,o,a,l,c=Yt,h=Yt,u,f){super(null,o,a,l,c,h,i,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Kf=new st,e1=new st,Qo=class s{constructor(e=[],t=[]){this.uuid=yi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Xe("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new st)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new st;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:e1;Kf.multiplyMatrices(a,t[r]),Kf.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new ss(t,e,e,Un,Cn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],o=t[r];o===void 0&&(Xe("Skeleton: No bone found with UUID:",r),o=new Jr),this.bones.push(o),this.boneInverses.push(new st().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let o=t[i];e.bones.push(o.uuid);let a=n[i];e.boneInverses.push(a.toArray())}return e}},as=class extends kt{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Fr=new st,Jf=new st,bl=[],Qf=new sn,t1=new st,Oo=new ht,Uo=new dn,tr=class extends ht{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new as(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,t1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new sn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Fr),Qf.copy(e.boundingBox).applyMatrix4(Fr),this.boundingBox.union(Qf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new dn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Fr),Uo.copy(e.boundingSphere).applyMatrix4(Fr),this.boundingSphere.union(Uo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Oo.geometry=this.geometry,Oo.material=this.material,Oo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Uo.copy(this.boundingSphere),Uo.applyMatrix4(n),e.ray.intersectsSphere(Uo)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Fr),Jf.multiplyMatrices(n,Fr),Oo.matrixWorld=Jf,Oo.raycast(e,bl);for(let o=0,a=bl.length;o<a;o++){let l=bl[o];l.instanceId=r,l.object=this,t.push(l)}bl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new as(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new ss(new Float32Array(i*this.count),i,this.count,vc,Cn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=i*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Zs=new dn,n1=new Ne(.5,.5),Sl=new B,ls=class{constructor(e=new qn,t=new qn,n=new qn,i=new qn,r=new qn,o=new qn){this.planes=[e,t,n,i,r,o]}set(e,t,n,i,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ni,n=!1){let i=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],_=r[9],m=r[10],g=r[11],y=r[12],M=r[13],v=r[14],b=r[15];if(i[0].setComponents(c-o,d-h,g-p,b-y).normalize(),i[1].setComponents(c+o,d+h,g+p,b+y).normalize(),i[2].setComponents(c+a,d+u,g+_,b+M).normalize(),i[3].setComponents(c-a,d-u,g-_,b-M).normalize(),n)i[4].setComponents(l,f,m,v).normalize(),i[5].setComponents(c-l,d-f,g-m,b-v).normalize();else if(i[4].setComponents(c-l,d-f,g-m,b-v).normalize(),t===ni)i[5].setComponents(c+l,d+f,g+m,b+v).normalize();else if(t===Xr)i[5].setComponents(l,f,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Zs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Zs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Zs)}intersectsSprite(e){Zs.center.set(0,0,0);let t=n1.distanceTo(e.center);return Zs.radius=.7071067811865476+t,Zs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Zs)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Sl.x=i.normal.x>0?e.max.x:e.min.x,Sl.y=i.normal.y>0?e.max.y:e.min.y,Sl.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Sl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ep=new st,ea=class s{constructor(){this.coordinateSystem=ni,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let r=t[i];ep.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new ls),n[i].setFromProjectionMatrix(ep,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new ls),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};function Kh(s,e){return s-e}function i1(s,e){return s.z-e.z}function s1(s,e){return e.z-s.z}var uu=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,i){let r=this.pool,o=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let a=r[this.index];o.push(a),this.index++,a.start=e,a.count=t,a.z=n,a.index=i}reset(){this.list.length=0,this.index=0}},On=new st,r1=new ze(1,1,1),o1=new ls,a1=new ea,wl=new sn,js=new dn,Jh=new B,tp=new B,np=new B,l1=new B,Qh=new uu,Mn=new ht,Tl=[];function c1(s,e,t=0){let n=e.itemSize;if(s.isInterleavedBufferAttribute||s.array.constructor!==e.array.constructor){let i=s.count;for(let r=0;r<i;r++)for(let o=0;o<n;o++)e.setComponent(r+t,o,s.getComponent(r,o))}else e.array.set(s.array,t*n);e.needsUpdate=!0}function Ti(s,e){if(s.constructor!==e.constructor){let t=Math.min(s.length,e.length);for(let n=0;n<t;n++)e[n]=s[n]}else{let t=Math.min(s.length,e.length);e.set(new s.constructor(s.buffer,0,t))}}var ta=class extends ht{constructor(e,t,n=t*2,i){super(new St,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(e),this._mergedDrawStarts=new Int32Array(e),this._mergedDrawInstanceCounts=new Int32Array(e),this._mergedDrawCount=0,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._previousMatricesTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4),n=new ss(t,e,e,Un,Cn);this._matricesTexture=n}_initIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Uint32Array(e*e),n=new ss(t,e,e,Ca,ai);this._indirectTexture=n}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Float32Array(e*e*4).fill(1),n=new ss(t,e,e,Un,Cn);n.colorSpace=ct.workingColorSpace,this._colorsTexture=n}_initializeGeometry(e){let t=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in e.attributes){let o=e.getAttribute(r),{array:a,itemSize:l,normalized:c}=o,h=new a.constructor(n*l),u=new kt(h,l,c);t.setAttribute(r,u)}if(e.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);t.setIndex(new kt(r,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in t.attributes){if(!e.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=e.getAttribute(n),r=t.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sn);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,i=t.length;n<i;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,On),this.getBoundingBoxAt(r,wl).applyMatrix4(On),e.union(wl)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new dn);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,i=t.length;n<i;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,On),this.getBoundingSphereAt(r,js).applyMatrix4(On),e.union(js)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:e},i=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Kh),i=this._availableInstanceIds.shift(),this._instanceInfo[i]=n):(i=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;On.identity().toArray(r.image.data,i*16),r.needsUpdate=!0;let o=this._colorsTexture;return o&&(r1.toArray(o.image.data,i*4),o.needsUpdate=!0),this._visibilityChanged=!0,i}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);let i={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;i.vertexStart=this._nextVertexStart,i.reservedVertexCount=t===-1?e.getAttribute("position").count:t;let o=e.getIndex();if(o!==null&&(i.indexStart=this._nextIndexStart,i.reservedIndexCount=n===-1?o.count:n),i.indexStart!==-1&&i.indexStart+i.reservedIndexCount>this._maxIndexCount||i.vertexStart+i.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Kh),l=this._availableGeometryIds.shift(),r[l]=i):(l=this._geometryCount,this._geometryCount++,r.push(i)),this.setGeometryAt(l,e),this._nextIndexStart=i.indexStart+i.reservedIndexCount,this._nextVertexStart=i.vertexStart+i.reservedVertexCount,l}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),o=t.getIndex(),a=this._geometryInfo[e];if(i&&o.count>a.reservedIndexCount||t.attributes.position.count>a.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=a.vertexStart,c=a.reservedVertexCount;a.vertexCount=t.getAttribute("position").count;for(let h in n.attributes){let u=t.getAttribute(h),f=n.getAttribute(h);c1(u,f,l);let d=u.itemSize;for(let p=u.count,_=c;p<_;p++){let m=l+p;for(let g=0;g<d;g++)f.setComponent(m,g,0)}f.needsUpdate=!0,f.addUpdateRange(l*d,c*d)}if(i){let h=a.indexStart,u=a.reservedIndexCount;a.indexCount=t.getIndex().count;for(let f=0;f<o.count;f++)r.setX(h+f,l+o.getX(f));for(let f=o.count,d=u;f<d;f++)r.setX(h+f,l);r.needsUpdate=!0,r.addUpdateRange(h,a.reservedIndexCount)}return a.start=i?a.indexStart:a.vertexStart,a.count=i?a.indexCount:a.vertexCount,a.boundingBox=null,t.boundingBox!==null&&(a.boundingBox=t.boundingBox.clone()),a.boundingSphere=null,t.boundingSphere!==null&&(a.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let n=this._instanceInfo;for(let i=0,r=n.length;i<r;i++)n[i].active&&n[i].geometryIndex===e&&this.deleteInstance(i);return t[e].active=!1,this._availableGeometryIds.push(e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,this._availableInstanceIds.push(e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,n=this._geometryInfo,i=n.map((o,a)=>a).sort((o,a)=>n[o].vertexStart-n[a].vertexStart),r=this.geometry;for(let o=0,a=n.length;o<a;o++){let l=i[o],c=n[l];if(c.active!==!1){if(r.index!==null){if(c.indexStart!==t){let{indexStart:h,vertexStart:u,reservedIndexCount:f}=c,d=r.index,p=d.array,_=e-u;for(let m=h;m<h+f;m++)p[m]=p[m]+_;d.array.copyWithin(t,h,h+f),d.addUpdateRange(t,f),d.needsUpdate=!0,c.indexStart=t}t+=c.reservedIndexCount}if(c.vertexStart!==e){let{vertexStart:h,reservedVertexCount:u}=c,f=r.attributes;for(let d in f){let p=f[d],{array:_,itemSize:m}=p;_.copyWithin(e*m,h*m,(h+u)*m),p.addUpdateRange(e*m,u*m),p.needsUpdate=!0}c.vertexStart=e}e+=c.reservedVertexCount,c.start=r.index?c.indexStart:c.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[e];if(i.boundingBox===null){let r=new sn,o=n.index,a=n.attributes.position;for(let l=i.start,c=i.start+i.count;l<c;l++){let h=l;o&&(h=o.getX(h)),r.expandByPoint(Jh.fromBufferAttribute(a,h))}i.boundingBox=r}return t.copy(i.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[e];if(i.boundingSphere===null){let r=new dn;this.getBoundingBoxAt(e,wl),wl.getCenter(r.center);let o=n.index,a=n.attributes.position,l=0;for(let c=i.start,h=i.start+i.count;c<h;c++){let u=c;o&&(u=o.getX(u)),Jh.fromBufferAttribute(a,u),l=Math.max(l,r.center.distanceToSquared(Jh))}r.radius=Math.sqrt(l),i.boundingSphere=r}return t.copy(i.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let n=this._matricesTexture,i=this._matricesTexture.image.data;return t.toArray(i,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){let t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(Kh);t[t.length-1]===n.length-1;)n.pop(),t.pop();if(e<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let i=new Int32Array(e),r=new Int32Array(e);Ti(this._multiDrawCounts,i),Ti(this._multiDrawStarts,r),this._multiDrawCounts=i,this._multiDrawStarts=r;let o=new Int32Array(e),a=new Int32Array(e),l=new Int32Array(e);Ti(this._mergedDrawCounts,o),Ti(this._mergedDrawStarts,a),Ti(this._mergedDrawInstanceCounts,l),this._mergedDrawCounts=o,this._mergedDrawStarts=a,this._mergedDrawInstanceCounts=l,this._maxInstanceCount=e;let c=this._indirectTexture,h=this._matricesTexture,u=this._colorsTexture;c.dispose(),this._initIndirectTexture(),Ti(c.image.data,this._indirectTexture.image.data),h.dispose(),this._initMatricesTexture(),Ti(h.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),Ti(u.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(e,t){let n=[...this._geometryInfo].filter(a=>a.active);if(Math.max(...n.map(a=>a.vertexStart+a.reservedVertexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(l=>l.indexStart+l.reservedIndexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new St,this._initializeGeometry(r));let o=this.geometry;r.index&&Ti(r.index.array,o.index.array);for(let a in r.attributes)Ti(r.attributes[a].array,o.attributes[a].array);this._visibilityChanged=!0}raycast(e,t){let n=this._instanceInfo,i=this._geometryInfo,r=this.matrixWorld,o=this.geometry;Mn.material=this.material,Mn.geometry.index=o.index,Mn.geometry.attributes=o.attributes,Mn.geometry.boundingBox===null&&(Mn.geometry.boundingBox=new sn),Mn.geometry.boundingSphere===null&&(Mn.geometry.boundingSphere=new dn);for(let a=0,l=n.length;a<l;a++){if(!n[a].visible||!n[a].active)continue;let c=n[a].geometryIndex,h=i[c];Mn.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(a,Mn.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,Mn.geometry.boundingBox),this.getBoundingSphereAt(c,Mn.geometry.boundingSphere),Mn.raycast(e,Tl);for(let u=0,f=Tl.length;u<f;u++){let d=Tl[u];d.object=this,d.batchId=a,t.push(d)}Tl.length=0}Mn.material=null,Mn.geometry.index=null,Mn.geometry.attributes={},Mn.geometry.setDrawRange(0,1/0)}copy(e){return super.copy(e),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this._geometryInfo=e._geometryInfo.map(t=>({...t,boundingBox:t.boundingBox!==null?t.boundingBox.clone():null,boundingSphere:t.boundingSphere!==null?t.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(t=>({...t})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._mergedDrawCounts=e._mergedDrawCounts.slice(),this._mergedDrawStarts=e._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=e._mergedDrawInstanceCounts.slice(),this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),e._colorsTexture!==null?(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()):this._colorsTexture=null,this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}_updateDrawParameters(e,t,n,i="multiDraw"){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let r=t.getIndex(),o=r===null?1:r.array.BYTES_PER_ELEMENT,a=1;n.wireframe&&(a=2,o=t.attributes.position.count>65535?4:2);let l=this._instanceInfo,c=this._multiDrawStarts,h=this._multiDrawCounts,u=this._mergedDrawStarts,f=this._mergedDrawCounts,d=this._mergedDrawInstanceCounts,p=this._geometryInfo,_=this.perObjectFrustumCulled,m=this._indirectTexture,g=m.image.data,y=e.isArrayCamera?a1:o1;_&&(e.isArrayCamera?y.setFromArrayCamera(e):(On.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(this.matrixWorld),y.setFromProjectionMatrix(On,e.coordinateSystem,e.reversedDepth)));let M=0,v=0;if(this.sortObjects){On.copy(this.matrixWorld).invert(),tp.setFromMatrixPosition(e.matrixWorld).applyMatrix4(On),np.set(0,0,-1).transformDirection(e.matrixWorld).transformDirection(On);for(let x=0,S=l.length;x<S;x++)if(l[x].visible&&l[x].active){let T=l[x].geometryIndex;this.getMatrixAt(x,On),this.getBoundingSphereAt(T,js).applyMatrix4(On);let R=!1;if(_&&(R=!y.intersectsSphere(js)),!R){let I=p[T],F=l1.subVectors(js.center,tp).dot(np);Qh.push(I.start,I.count,F,x)}}let b=Qh.list,w=this.customSort;w===null?b.sort(n.transparent?s1:i1):w.call(this,b,e);for(let x=0,S=b.length;x<S;x++){let T=b[x],R=T.start*o*a,I=T.count*a;i==="merged"?v>0&&u[v-1]===R&&f[v-1]===I?d[v-1]++:(u[v]=R,f[v]=I,d[v]=1,v++):(c[M]=R,h[M]=I),g[M]=T.index,M++}Qh.reset()}else for(let b=0,w=l.length;b<w;b++)if(l[b].visible&&l[b].active){let x=l[b].geometryIndex,S=!1;if(_&&(this.getMatrixAt(b,On),this.getBoundingSphereAt(x,js).applyMatrix4(On),S=!y.intersectsSphere(js)),!S){let T=p[x],R=T.start*o*a,I=T.count*a;i==="merged"?v>0&&u[v-1]===R&&f[v-1]===I?d[v-1]++:(u[v]=R,f[v]=I,d[v]=1,v++):(c[M]=R,h[M]=I),g[M]=b,M++}}m.needsUpdate=!0,this._multiDrawCount=M,this._mergedDrawCount=v,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(e,t,n,i,r){e.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,i,r)}onBeforeShadow(e,t,n,i,r,o){e.isWebGPURenderer!==!0&&this._updateDrawParameters(i,r,o)}},Qr=class extends bn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ql=new B,Yl=new B,ip=new st,Fo=new Ds,Al=new dn,eu=new B,sp=new B,nr=class extends Ot{constructor(e=new St,t=new Qr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)ql.fromBufferAttribute(t,i-1),Yl.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=ql.distanceTo(Yl);e.setAttribute("lineDistance",new at(n,1))}else Xe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Al.copy(n.boundingSphere),Al.applyMatrix4(i),Al.radius+=r,e.ray.intersectsSphere(Al)===!1)return;ip.copy(i).invert(),Fo.copy(e.ray).applyMatrix4(ip);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let _=d,m=p-1;_<m;_+=c){let g=h.getX(_),y=h.getX(_+1),M=El(this,e,Fo,l,g,y,_);M&&t.push(M)}if(this.isLineLoop){let _=h.getX(p-1),m=h.getX(d),g=El(this,e,Fo,l,_,m,p-1);g&&t.push(g)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let _=d,m=p-1;_<m;_+=c){let g=El(this,e,Fo,l,_,_+1,_);g&&t.push(g)}if(this.isLineLoop){let _=El(this,e,Fo,l,p-1,d,p-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function El(s,e,t,n,i,r,o){let a=s.geometry.attributes.position;if(ql.fromBufferAttribute(a,i),Yl.fromBufferAttribute(a,r),t.distanceSqToSegment(ql,Yl,eu,sp)>n)return;eu.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(eu);if(!(c<e.near||c>e.far))return{distance:c,point:sp.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var rp=new B,op=new B,na=class extends nr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)rp.fromBufferAttribute(t,i),op.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+rp.distanceTo(op);e.setAttribute("lineDistance",new at(n,1))}else Xe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ia=class extends nr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},eo=class extends bn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ap=new st,du=new Ds,Cl=new dn,Rl=new B,sa=class extends Ot{constructor(e=new St,t=new eo){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Cl.copy(n.boundingSphere),Cl.applyMatrix4(i),Cl.radius+=r,e.ray.intersectsSphere(Cl)===!1)return;ap.copy(i).invert(),du.copy(e.ray).applyMatrix4(ap);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=f,_=d;p<_;p++){let m=c.getX(p);Rl.fromBufferAttribute(u,m),lp(Rl,m,l,i,e,t,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let p=f,_=d;p<_;p++)Rl.fromBufferAttribute(u,p),lp(Rl,p,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function lp(s,e,t,n,i,r,o){let a=du.distanceSqToPoint(s);if(a<t){let l=new B;du.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var ra=class extends on{constructor(e=[],t=ur,n,i,r,o,a,l,c,h){super(e,t,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ir=class extends on{constructor(e,t,n,i,r,o,a,l,c){super(e,t,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var cs=class extends on{constructor(e,t,n=ai,i,r,o,a=Yt,l=Yt,c,h=rs,u=1){if(h!==rs&&h!==ms)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new $r(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},oa=class extends cs{constructor(e,t=ai,n=ur,i,r,o=Yt,a=Yt,l,c=rs){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,i,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},aa=class extends on{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Pi=class s extends St{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,t,e,o,r,0),p("z","y","x",1,-1,n,t,-e,o,r,1),p("x","z","y",1,1,e,n,t,i,o,2),p("x","z","y",1,-1,e,n,-t,i,o,3),p("x","y","z",1,-1,e,t,n,i,r,4),p("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2));function p(_,m,g,y,M,v,b,w,x,S,T){let R=v/x,I=b/S,F=v/2,X=b/2,C=w/2,U=x+1,V=S+1,G=0,W=0,D=new B;for(let H=0;H<V;H++){let N=H*I-X;for(let j=0;j<U;j++){let K=j*R-F;D[_]=K*y,D[m]=N*M,D[g]=C,c.push(D.x,D.y,D.z),D[_]=0,D[m]=0,D[g]=w>0?1:-1,h.push(D.x,D.y,D.z),u.push(j/x),u.push(1-H/S),G+=1}}for(let H=0;H<S;H++)for(let N=0;N<x;N++){let j=f+N+U*H,K=f+N+U*(H+1),k=f+(N+1)+U*(H+1),te=f+(N+1)+U*H;l.push(j,K,te),l.push(K,k,te),W+=6}a.addGroup(d,W,T),d+=W,f+=G}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Os=class s extends St{constructor(e=1,t=1,n=1,i=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,_=[],m=n/2,g=0;y(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new at(u,3)),this.setAttribute("normal",new at(f,3)),this.setAttribute("uv",new at(d,2));function y(){let v=new B,b=new B,w=0,x=(t-e)/n;for(let S=0;S<=r;S++){let T=[],R=S/r,I=R*(t-e)+e;for(let F=0;F<=i;F++){let X=F/i,C=X*l+a,U=Math.sin(C),V=Math.cos(C);b.x=I*U,b.y=-R*n+m,b.z=I*V,u.push(b.x,b.y,b.z),v.set(U,x,V).normalize(),f.push(v.x,v.y,v.z),d.push(X,1-R),T.push(p++)}_.push(T)}for(let S=0;S<i;S++)for(let T=0;T<r;T++){let R=_[T][S],I=_[T+1][S],F=_[T+1][S+1],X=_[T][S+1];(e>0||T!==0)&&(h.push(R,I,X),w+=3),(t>0||T!==r-1)&&(h.push(I,F,X),w+=3)}c.addGroup(g,w,0),g+=w}function M(v){let b=p,w=new Ne,x=new B,S=0,T=v===!0?e:t,R=v===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,m*R,0),f.push(0,R,0),d.push(.5,.5),p++;let I=p;for(let F=0;F<=i;F++){let C=F/i*l+a,U=Math.cos(C),V=Math.sin(C);x.x=T*V,x.y=m*R,x.z=T*U,u.push(x.x,x.y,x.z),f.push(0,R,0),w.x=U*.5+.5,w.y=V*.5*R+.5,d.push(w.x,w.y),p++}for(let F=0;F<i;F++){let X=b+F,C=I+F;v===!0?h.push(C,C+1,X):h.push(C+1,C,X),S+=3}c.addGroup(g,S,v===!0?1:2),g+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Zn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Xe("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(r-1);let h=n[i],f=n[i+1]-h,d=(o-h)/f;return(i+d)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);let o=this.getPoint(i),a=this.getPoint(r),l=t||(o.isVector2?new Ne:new B);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new B,i=[],r=[],o=[],a=new B,l=new st;for(let d=0;d<=e;d++){let p=d/e;i[d]=this.getTangentAt(p,new B)}r[0]=new B,o[0]=new B;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],a),o[0].crossVectors(i[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(i[d-1],i[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(gt(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(i[d],r[d])}if(t===!0){let d=Math.acos(gt(r[0].dot(r[e]),-1,1));d/=e,i[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],d*p)),o[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},to=class extends Zn{constructor(e=0,t=0,n=1,i=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new Ne){let n=t,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(o?r=0:r=i),this.aClockwise===!0&&!o&&(r===i?r=-i:r=r-i);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},$l=class extends to{constructor(e,t,n,i,r,o){super(e,t,n,n,i,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Qu(){let s=0,e=0,t=0,n=0;function i(r,o,a,l){s=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){i(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,i(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return s+e*r+t*o+n*a}}}var cp=new B,hp=new B,tu=new Qu,nu=new Qu,iu=new Qu,Zl=class extends Zn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new B){let n=t,i=this.points,r=i.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%r]:(hp.subVectors(i[0],i[1]).add(i[0]),c=hp);let u=i[a%r],f=i[(a+1)%r];if(this.closed||a+2<r?h=i[(a+2)%r]:(cp.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=cp),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);_<1e-4&&(_=1),p<1e-4&&(p=_),m<1e-4&&(m=_),tu.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,_,m),nu.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,_,m),iu.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,_,m)}else this.curveType==="catmullrom"&&(tu.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),nu.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),iu.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(tu.calc(l),nu.calc(l),iu.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new B().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function up(s,e,t,n,i){let r=(n-e)*.5,o=(i-t)*.5,a=s*s,l=s*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*s+t}function h1(s,e){let t=1-s;return t*t*e}function u1(s,e){return 2*(1-s)*s*e}function d1(s,e){return s*s*e}function Go(s,e,t,n){return h1(s,e)+u1(s,t)+d1(s,n)}function f1(s,e){let t=1-s;return t*t*t*e}function p1(s,e){let t=1-s;return 3*t*t*s*e}function m1(s,e){return 3*(1-s)*s*s*e}function g1(s,e){return s*s*s*e}function Vo(s,e,t,n,i){return f1(s,e)+p1(s,t)+m1(s,n)+g1(s,i)}var la=class extends Zn{constructor(e=new Ne,t=new Ne,n=new Ne,i=new Ne){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new Ne){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Vo(e,i.x,r.x,o.x,a.x),Vo(e,i.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},jl=class extends Zn{constructor(e=new B,t=new B,n=new B,i=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new B){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Vo(e,i.x,r.x,o.x,a.x),Vo(e,i.y,r.y,o.y,a.y),Vo(e,i.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ca=class extends Zn{constructor(e=new Ne,t=new Ne){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ne){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ne){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Kl=class extends Zn{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ha=class extends Zn{constructor(e=new Ne,t=new Ne,n=new Ne){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Ne){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(Go(e,i.x,r.x,o.x),Go(e,i.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Jl=class extends Zn{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(Go(e,i.x,r.x,o.x),Go(e,i.y,r.y,o.y),Go(e,i.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ua=class extends Zn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ne){let n=t,i=this.points,r=(i.length-1)*e,o=Math.floor(r),a=r-o,l=i[o===0?o:o-1],c=i[o],h=i[o>i.length-2?i.length-1:o+1],u=i[o>i.length-3?i.length-1:o+2];return n.set(up(a,l.x,c.x,h.x,u.x),up(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new Ne().fromArray(i))}return this}},dp=Object.freeze({__proto__:null,ArcCurve:$l,CatmullRomCurve3:Zl,CubicBezierCurve:la,CubicBezierCurve3:jl,EllipseCurve:to,LineCurve:ca,LineCurve3:Kl,QuadraticBezierCurve:ha,QuadraticBezierCurve3:Jl,SplineCurve:ua}),Ql=class extends Zn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new dp[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let o=i[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,r=this.curves;i<r.length;i++){let o=r[i],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new dp[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},da=class extends Ql{constructor(e){super(),this.type="Path",this.currentPoint=new Ne,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ca(this.currentPoint.clone(),new Ne(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let r=new ha(this.currentPoint.clone(),new Ne(e,t),new Ne(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,o){let a=new la(this.currentPoint.clone(),new Ne(e,t),new Ne(n,i),new Ne(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new ua(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,i,r,o),this}absarc(e,t,n,i,r,o){return this.absellipse(e,t,n,n,i,r,o),this}ellipse(e,t,n,i,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,r,o,a,l),this}absellipse(e,t,n,i,r,o,a,l){let c=new to(e,t,n,i,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},no=class extends da{constructor(e){super(e),this.uuid=yi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new da().fromJSON(i))}return this}};function x1(s,e,t=2){let n=e&&e.length,i=n?e[0]*t:s.length,r=um(s,0,i,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=b1(s,e,r,t)),s.length>80*t){a=s[0],l=s[1];let h=a,u=l;for(let f=t;f<i;f+=t){let d=s[f],p=s[f+1];d<a&&(a=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return fa(r,o,t,a,l,c,0),o}function um(s,e,t,n,i){let r;if(i===N1(s,e,t,n)>0)for(let o=e;o<t;o+=n)r=fp(o/n|0,s[o],s[o+1],r);else for(let o=t-n;o>=e;o-=n)r=fp(o/n|0,s[o],s[o+1],r);return r&&io(r,r.next)&&(ma(r),r=r.next),r}function sr(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(io(t,t.next)||Vt(t.prev,t,t.next)===0)){if(ma(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function fa(s,e,t,n,i,r,o){if(!s)return;!o&&r&&E1(s,n,i,r);let a=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?y1(s,n,i,r):_1(s)){e.push(l.i,s.i,c.i),ma(s),s=c.next,a=c.next;continue}if(s=c,s===a){o?o===1?(s=v1(sr(s),e),fa(s,e,t,n,i,r,2)):o===2&&M1(s,e,t,n,i,r):fa(sr(s),e,t,n,i,r,1);break}}}function _1(s){let e=s.prev,t=s,n=s.next;if(Vt(e,t,n)>=0)return!1;let i=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=Math.min(i,r,o),u=Math.min(a,l,c),f=Math.max(i,r,o),d=Math.max(a,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&Bo(i,a,r,l,o,c,p.x,p.y)&&Vt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function y1(s,e,t,n){let i=s.prev,r=s,o=s.next;if(Vt(i,r,o)>=0)return!1;let a=i.x,l=r.x,c=o.x,h=i.y,u=r.y,f=o.y,d=Math.min(a,l,c),p=Math.min(h,u,f),_=Math.max(a,l,c),m=Math.max(h,u,f),g=fu(d,p,e,t,n),y=fu(_,m,e,t,n),M=s.prevZ,v=s.nextZ;for(;M&&M.z>=g&&v&&v.z<=y;){if(M.x>=d&&M.x<=_&&M.y>=p&&M.y<=m&&M!==i&&M!==o&&Bo(a,h,l,u,c,f,M.x,M.y)&&Vt(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=d&&v.x<=_&&v.y>=p&&v.y<=m&&v!==i&&v!==o&&Bo(a,h,l,u,c,f,v.x,v.y)&&Vt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=g;){if(M.x>=d&&M.x<=_&&M.y>=p&&M.y<=m&&M!==i&&M!==o&&Bo(a,h,l,u,c,f,M.x,M.y)&&Vt(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=y;){if(v.x>=d&&v.x<=_&&v.y>=p&&v.y<=m&&v!==i&&v!==o&&Bo(a,h,l,u,c,f,v.x,v.y)&&Vt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function v1(s,e){let t=s;do{let n=t.prev,i=t.next.next;!io(n,i)&&fm(n,t,t.next,i)&&pa(n,i)&&pa(i,n)&&(e.push(n.i,t.i,i.i),ma(t),ma(t.next),t=s=i),t=t.next}while(t!==s);return sr(t)}function M1(s,e,t,n,i,r){let o=s;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&I1(o,a)){let l=pm(o,a);o=sr(o,o.next),l=sr(l,l.next),fa(o,e,t,n,i,r,0),fa(l,e,t,n,i,r,0);return}a=a.next}o=o.next}while(o!==s)}function b1(s,e,t,n){let i=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,l=r<o-1?e[r+1]*n:s.length,c=um(s,a,l,n,!1);c===c.next&&(c.steiner=!0),i.push(R1(c))}i.sort(S1);for(let r=0;r<i.length;r++)t=w1(i[r],t);return t}function S1(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function w1(s,e){let t=T1(s,e);if(!t)return e;let n=pm(t,s);return sr(n,n.next),sr(t,t.next)}function T1(s,e){let t=e,n=s.x,i=s.y,r=-1/0,o;if(io(s,t))return t;do{if(io(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){let u=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&dm(i<c?n:r,i,l,c,i<c?r:n,i,t.x,t.y)){let u=Math.abs(i-t.y)/(n-t.x);pa(t,s)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&A1(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function A1(s,e){return Vt(s.prev,s,e.prev)<0&&Vt(e.next,s,s.next)<0}function E1(s,e,t,n){let i=s;do i.z===0&&(i.z=fu(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,C1(i)}function C1(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=o}r.nextZ=null,t*=2}while(e>1);return s}function fu(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function R1(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function dm(s,e,t,n,i,r,o,a){return(i-o)*(e-a)>=(s-o)*(r-a)&&(s-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(i-o)*(n-a)}function Bo(s,e,t,n,i,r,o,a){return!(s===o&&e===a)&&dm(s,e,t,n,i,r,o,a)}function I1(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!P1(s,e)&&(pa(s,e)&&pa(e,s)&&L1(s,e)&&(Vt(s.prev,s,e.prev)||Vt(s,e.prev,e))||io(s,e)&&Vt(s.prev,s,s.next)>0&&Vt(e.prev,e,e.next)>0)}function Vt(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function io(s,e){return s.x===e.x&&s.y===e.y}function fm(s,e,t,n){let i=Pl(Vt(s,e,t)),r=Pl(Vt(s,e,n)),o=Pl(Vt(t,n,s)),a=Pl(Vt(t,n,e));return!!(i!==r&&o!==a||i===0&&Il(s,t,e)||r===0&&Il(s,n,e)||o===0&&Il(t,s,n)||a===0&&Il(t,e,n))}function Il(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function Pl(s){return s>0?1:s<0?-1:0}function P1(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&fm(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function pa(s,e){return Vt(s.prev,s,s.next)<0?Vt(s,e,s.next)>=0&&Vt(s,s.prev,e)>=0:Vt(s,e,s.prev)<0||Vt(s,s.next,e)<0}function L1(s,e){let t=s,n=!1,i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function pm(s,e){let t=pu(s.i,s.x,s.y),n=pu(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function fp(s,e,t,n){let i=pu(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function ma(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function pu(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function N1(s,e,t,n){let i=0;for(let r=e,o=t-n;r<t;r+=n)i+=(s[o]-s[r])*(s[r+1]+s[o+1]),o=r;return i}var mu=class{static triangulate(e,t,n=2){return x1(e,t,n)}},Gr=class s{static area(e){let t=e.length,n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let n=[],i=[],r=[];pp(e),mp(n,e);let o=e.length;t.forEach(pp);for(let l=0;l<t.length;l++)i.push(o),o+=t[l].length,mp(n,t[l]);let a=mu.triangulate(n,i);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function pp(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function mp(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var rr=class s extends St{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=e/a,f=t/l,d=[],p=[],_=[],m=[];for(let g=0;g<h;g++){let y=g*f-o;for(let M=0;M<c;M++){let v=M*u-r;p.push(v,-y,0),_.push(0,0,1),m.push(M/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<a;y++){let M=y+c*g,v=y+c*(g+1),b=y+1+c*(g+1),w=y+1+c*g;d.push(M,v,w),d.push(v,b,w)}this.setIndex(d),this.setAttribute("position",new at(p,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}},ga=class s extends St{constructor(e=.5,t=1,n=32,i=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);let a=[],l=[],c=[],h=[],u=e,f=(t-e)/i,d=new B,p=new Ne;for(let _=0;_<=i;_++){for(let m=0;m<=n;m++){let g=r+m/n*o;d.x=u*Math.cos(g),d.y=u*Math.sin(g),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/t+1)/2,p.y=(d.y/t+1)/2,h.push(p.x,p.y)}u+=f}for(let _=0;_<i;_++){let m=_*(n+1);for(let g=0;g<n;g++){let y=g+m,M=y,v=y+n+1,b=y+n+2,w=y+1;a.push(M,v,w),a.push(v,b,w)}}this.setIndex(a),this.setAttribute("position",new at(l,3)),this.setAttribute("normal",new at(c,3)),this.setAttribute("uv",new at(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},xa=class s extends St{constructor(e=new no([new Ne(0,.5),new Ne(-.5,-.5),new Ne(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],r=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new at(i,3)),this.setAttribute("normal",new at(r,3)),this.setAttribute("uv",new at(o,2));function c(h){let u=i.length/3,f=h.extractPoints(t),d=f.shape,p=f.holes;Gr.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=p.length;m<g;m++){let y=p[m];Gr.isClockWise(y)===!0&&(p[m]=y.reverse())}let _=Gr.triangulateShape(d,p);for(let m=0,g=p.length;m<g;m++){let y=p[m];d=d.concat(y)}for(let m=0,g=d.length;m<g;m++){let y=d[m];i.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let m=0,g=_.length;m<g;m++){let y=_[m],M=y[0]+u,v=y[1]+u,b=y[2]+u;n.push(M,v,b),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return D1(t,e)}static fromJSON(e,t){let n=[];for(let i=0,r=e.shapes.length;i<r;i++){let o=t[e.shapes[i]];n.push(o)}return new s(n,e.curveSegments)}};function D1(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){let i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}var Fn=class s extends St{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new B,f=new B,d=[],p=[],_=[],m=[];for(let g=0;g<=n;g++){let y=[],M=g/n,v=o+M*a,b=e*Math.cos(v),w=Math.sqrt(e*e-b*b),x=0;g===0&&o===0?x=.5/t:g===n&&l===Math.PI&&(x=-.5/t);for(let S=0;S<=t;S++){let T=S/t,R=i+T*r;u.x=-w*Math.cos(R),u.y=b,u.z=w*Math.sin(R),p.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),m.push(T+x,1-M),y.push(c++)}h.push(y)}for(let g=0;g<n;g++)for(let y=0;y<t;y++){let M=h[g][y+1],v=h[g][y],b=h[g+1][y],w=h[g+1][y+1];(g!==0||o>0)&&d.push(M,v,w),(g!==n-1||l<Math.PI)&&d.push(v,b,w)}this.setIndex(d),this.setAttribute("position",new at(p,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var _a=class s extends St{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],f=new B,d=new B,p=new B;for(let _=0;_<=n;_++){let m=o+_/n*a;for(let g=0;g<=i;g++){let y=g/i*r;d.x=(e+t*Math.cos(m))*Math.cos(y),d.y=(e+t*Math.cos(m))*Math.sin(y),d.z=t*Math.sin(m),c.push(d.x,d.y,d.z),f.x=e*Math.cos(y),f.y=e*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(g/i),u.push(_/n)}}for(let _=1;_<=n;_++)for(let m=1;m<=i;m++){let g=(i+1)*_+m-1,y=(i+1)*(_-1)+m-1,M=(i+1)*(_-1)+m,v=(i+1)*_+m;l.push(g,y,v),l.push(y,M,v)}this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function pr(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];if(gp(i))i.isRenderTargetTexture?(Xe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(gp(i[0])){let r=[];for(let o=0,a=i.length;o<a;o++)r[o]=i[o].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function Sn(s){let e={};for(let t=0;t<s.length;t++){let n=pr(s[t]);for(let i in n)e[i]=n[i]}return e}function gp(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function O1(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function ed(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ct.workingColorSpace}var mm={clone:pr,merge:Sn},U1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,F1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ii=class extends bn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=U1,this.fragmentShader=F1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=pr(e.uniforms),this.uniformsGroups=O1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new ze().setHex(i.value);break;case"v2":this.uniforms[n].value=new Ne().fromArray(i.value);break;case"v3":this.uniforms[n].value=new B().fromArray(i.value);break;case"v4":this.uniforms[n].value=new Pt().fromArray(i.value);break;case"m3":this.uniforms[n].value=new rt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new st().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ec=class extends ii{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},or=class extends bn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ua,this.normalScale=new Ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Rn=class extends or{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ne(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return gt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new ze(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ze(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ze(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Ks('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Ks('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var an=class extends bn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ua,this.normalScale=new Ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.combine=fc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},tc=class extends bn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Kp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},nc=class extends bn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ls(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function ko(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function B1(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function xp(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)i[o++]=s[a+l]}return i}function k1(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=s[i++];while(r!==void 0)}var Li=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ic=class extends Li{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:lu,endingEnd:lu}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,o=e+1,a=i[r],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case cu:r=e,a=2*t-n;break;case hu:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case cu:o=e,l=2*n-t;break;case hu:o=1,l=n+i[1]-i[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-t)/(i-t),_=p*p,m=_*p,g=-f*m+2*f*_-f*p,y=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*p+1,M=(-1-d)*m+(1.5+d)*_+.5*p,v=d*m-d*_;for(let b=0;b!==a;++b)r[b]=g*o[h+b]+y*o[c+b]+M*o[l+b]+v*o[u+b];return r}},sc=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(i-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},rc=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},oc=class extends Li{interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-t)/(i-t),_=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*_+o[l+m]*p;return r}let f=a*2,d=e-1;for(let p=0;p!==a;++p){let _=o[c+p],m=o[l+p],g=d*f+p*2,y=u[g],M=u[g+1],v=e*f+p*2,b=h[v],w=h[v+1],x=H1(n,t,y,b,i);r[p]=gm(x,_,M,w,m)}return r}};function gm(s,e,t,n,i){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*n+s*s*s*i}function z1(s,e,t,n,i){let r=1-s;return 3*r*r*(t-e)+6*r*s*(n-t)+3*s*s*(i-n)}function H1(s,e,t,n,i){let r=(s-e)/(i-e);for(let o=0;o<8;o++){let a=gm(r,e,t,n,i)-s;if(Math.abs(a)<1e-10)break;let l=z1(r,e,t,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Bn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ls(t,this.TimeBufferType),this.values=Ls(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ls(e.times,Array),values:Ls(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),ko(e.settings)&&(n.settings={inTangents:Ls(e.settings.inTangents,Array),outTangents:Ls(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new rc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ic(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new oc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Js:t=this.InterpolantFactoryMethodDiscrete;break;case Qs:t=this.InterpolantFactoryMethodLinear;break;case Dl:t=this.InterpolantFactoryMethodSmooth;break;case au:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Xe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Js;case this.InterpolantFactoryMethodLinear:return Qs;case this.InterpolantFactoryMethodSmooth:return Dl;case this.InterpolantFactoryMethodBezier:return au}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;ko(this.settings)&&(_p(this.settings.inTangents,e),_p(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;ko(this.settings)&&(yp(this.settings.inTangents,e),yp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(tt("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(tt("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){tt("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){tt("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(i!==void 0&&vg(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){tt("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Dl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(i)l=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let _=t[u+p];if(_!==t[f+p]||_!==t[d+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,ko(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function _p(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]+=e}function yp(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]*=e}Bn.prototype.ValueTypeName="";Bn.prototype.TimeBufferType=Float32Array;Bn.prototype.ValueBufferType=Float32Array;Bn.prototype.DefaultInterpolation=Qs;var hs=class extends Bn{constructor(e,t,n){super(e,t,n)}};hs.prototype.ValueTypeName="bool";hs.prototype.ValueBufferType=Array;hs.prototype.DefaultInterpolation=Js;hs.prototype.InterpolantFactoryMethodLinear=void 0;hs.prototype.InterpolantFactoryMethodSmooth=void 0;var ya=class extends Bn{constructor(e,t,n,i){super(e,t,n,i)}};ya.prototype.ValueTypeName="color";var us=class extends Bn{constructor(e,t,n,i){super(e,t,n,i)}};us.prototype.ValueTypeName="number";var ac=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(i-t),c=e*a;for(let h=c+a;c!==h;c+=4)Yn.slerpFlat(r,0,o,c-a,o,c,l);return r}},ds=class extends Bn{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new ac(this.times,this.values,this.getValueSize(),e)}};ds.prototype.ValueTypeName="quaternion";ds.prototype.InterpolantFactoryMethodSmooth=void 0;var fs=class extends Bn{constructor(e,t,n){super(e,t,n)}};fs.prototype.ValueTypeName="string";fs.prototype.ValueBufferType=Array;fs.prototype.DefaultInterpolation=Js;fs.prototype.InterpolantFactoryMethodLinear=void 0;fs.prototype.InterpolantFactoryMethodSmooth=void 0;var Us=class extends Bn{constructor(e,t,n,i){super(e,t,n,i)}};Us.prototype.ValueTypeName="vector";var va=class{constructor(e="",t=-1,n=[],i=jp){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=yi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(V1(n[o]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(Bn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=B1(l);l=xp(l,1,h),c=xp(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new us(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=i[u];f||(i[u]=f=[]),f.push(c)}}let o=[];for(let a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function G1(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return us;case"vector":case"vector2":case"vector3":case"vector4":return Us;case"color":return ya;case"quaternion":return ds;case"bool":case"boolean":return hs;case"string":return fs}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function V1(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=G1(s.type);if(s.times===void 0){let n=[],i=[];k1(s.keys,n,i,"value"),s.times=n,s.values=i}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),ko(s.settings)&&(t.settings={inTangents:Ls(s.settings.inTangents,Float32Array),outTangents:Ls(s.settings.outTangents,Float32Array)}),t}var Ei={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(vp(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!vp(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function vp(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var lc=class{constructor(e,t,n){let i=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},xm=new lc,si=class{constructor(e){this.manager=e!==void 0?e:xm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};si.DEFAULT_MATERIAL_NAME="__DEFAULT";var ts={},gu=class extends Error{constructor(e,t){super(e),this.response=t}},ps=class extends si{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Ei.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(ts[e]!==void 0){ts[e].push({onLoad:t,onProgress:n,onError:i});return}ts[e]=[],ts[e].push({onLoad:t,onProgress:n,onError:i});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Xe("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=ts[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,_=0,m=new ReadableStream({start(g){y();function y(){u.read().then(({done:M,value:v})=>{if(M)g.close();else{_+=v.byteLength;let b=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:d});for(let w=0,x=h.length;w<x;w++){let S=h[w];S.onProgress&&S.onProgress(b)}g.enqueue(v),y()}},M=>{g.error(M)})}}});return new Response(m)}else throw new gu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(p=>d.decode(p))}}}).then(c=>{Ei.add(`file:${e}`,c);let h=ts[e];delete ts[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=ts[e];if(h===void 0)throw this.manager.itemError(e),c;delete ts[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Br=new WeakMap,cc=class extends si{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Ei.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=Br.get(o);u===void 0&&(u=[],Br.set(o,u)),u.push({onLoad:t,onError:i})}return o}let a=qr("img");function l(){h(),t&&t(this);let u=Br.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}Br.delete(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),Ei.remove(`image:${e}`);let f=Br.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}Br.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Ei.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var Ma=class extends si{constructor(e){super(e)}load(e,t,n,i){let r=new on,o=new cc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},ar=class extends Ot{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ba=class extends ar{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},su=new st,Mp=new B,bp=new B,so=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ne(512,512),this.mapType=kn,this.map=null,this.mapPass=null,this.matrix=new st,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ls,this._frameExtents=new Ne(1,1),this._viewportCount=1,this._viewports=[new Pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Mp.setFromMatrixPosition(e.matrixWorld),t.position.copy(Mp),bp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(bp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){su.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(su,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=i?i.z/r.x:1,a=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;e.coordinateSystem===Xr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(su)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ll=new B,Nl=new Yn,Ai=new B,Sa=class extends Ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new st,this.projectionMatrix=new st,this.projectionMatrixInverse=new st,this.coordinateSystem=ni,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ll,Nl,Ai),Ai.x===1&&Ai.y===1&&Ai.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ll,Nl,Ai.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Ll,Nl,Ai),Ai.x===1&&Ai.y===1&&Ai.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ll,Nl,Ai.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ps=new B,Sp=new Ne,wp=new Ne,nn=class extends Sa{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=er*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(zo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return er*2*Math.atan(Math.tan(zo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ps.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ps.x,Ps.y).multiplyScalar(-e/Ps.z),Ps.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ps.x,Ps.y).multiplyScalar(-e/Ps.z)}getViewSize(e,t){return this.getViewBounds(e,Sp,wp),t.subVectors(wp,Sp)}setViewOffset(e,t,n,i,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(zo*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,t-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},xu=class extends so{constructor(){super(new nn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=er*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},wa=class extends ar{constructor(e,t,n=0,i=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new xu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},_u=class extends so{constructor(){super(new nn(90,1,.5,500)),this.isPointLightShadow=!0}},gi=class extends ar{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new _u}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},xi=class extends Sa{constructor(e=-1,t=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,o=n+e,a=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},yu=class extends so{constructor(){super(new xi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},lr=class extends ar{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.shadow=new yu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var jn=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var ru=new WeakMap,Ta=class extends si{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Xe("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Xe("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Ei.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{ru.has(o)===!0?(i&&i(ru.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Ei.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),ru.set(l,c),Ei.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Ei.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var kr=-90,zr=1,ro=class extends Ot{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new nn(kr,zr,e,t);i.layers=this.layers,this.add(i);let r=new nn(kr,zr,e,t);r.layers=this.layers,this.add(r);let o=new nn(kr,zr,e,t);o.layers=this.layers,this.add(o);let a=new nn(kr,zr,e,t);a.layers=this.layers,this.add(a);let l=new nn(kr,zr,e,t);l.layers=this.layers,this.add(l);let c=new nn(kr,zr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===ni)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Xr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},hc=class extends nn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var td="\\[\\]\\.:\\/",W1=new RegExp("["+td+"]","g"),nd="[^"+td+"]",X1="[^"+td.replace("\\.","")+"]",q1=/((?:WC+[\/:])*)/.source.replace("WC",nd),Y1=/(WCOD+)?/.source.replace("WCOD",X1),$1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",nd),Z1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",nd),j1=new RegExp("^"+q1+Y1+$1+Z1+"$"),K1=["material","materials","bones","map"],vu=class{constructor(e,t,n){let i=n||Dt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Dt=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(W1,"")}static parseTrackName(e){let t=j1.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);K1.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Xe("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){tt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){tt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){tt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){tt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){tt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[i];if(o===void 0){let c=t.nodeName;tt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Dt.Composite=vu;Dt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Dt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Dt.prototype.GetterByBindingType=[Dt.prototype._getValue_direct,Dt.prototype._getValue_array,Dt.prototype._getValue_arrayElement,Dt.prototype._getValue_toArray];Dt.prototype.SetterByBindingTypeAndVersioning=[[Dt.prototype._setValue_direct,Dt.prototype._setValue_direct_setNeedsUpdate,Dt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Dt.prototype._setValue_array,Dt.prototype._setValue_array_setNeedsUpdate,Dt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Dt.prototype._setValue_arrayElement,Dt.prototype._setValue_arrayElement_setNeedsUpdate,Dt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Dt.prototype._setValue_fromArray,Dt.prototype._setValue_fromArray_setNeedsUpdate,Dt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ib=new Float32Array(1);var Tp=new st,Aa=class{constructor(e,t,n=0,i=1/0){this.ray=new Ds(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Zr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):tt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Tp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Tp),this}intersectObject(e,t=!0,n=[]){return Mu(e,this,n,t),n.sort(Ap),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)Mu(e[i],this,n,t);return n.sort(Ap),n}};function Ap(s,e){return s.distance-e.distance}function Mu(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)Mu(r[o],e,t,!0)}}var ld=class ld{constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};ld.prototype.isMatrix2=!0;var bu=ld;function id(s,e,t,n){let i=J1(n);switch(t){case Hu:return s*e;case vc:return s*e/i.components*i.byteLength;case Ca:return s*e/i.components*i.byteLength;case Fs:return s*e*2/i.components*i.byteLength;case Mc:return s*e*2/i.components*i.byteLength;case Gu:return s*e*3/i.components*i.byteLength;case Un:return s*e*4/i.components*i.byteLength;case bc:return s*e*4/i.components*i.byteLength;case Ra:case Ia:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Pa:case La:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case wc:case Ac:return Math.max(s,16)*Math.max(e,8)/4;case Sc:case Tc:return Math.max(s,8)*Math.max(e,8)/2;case Ec:case Cc:case Ic:case Pc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Rc:case Na:case Lc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Nc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Dc:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case Oc:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case Uc:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Fc:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Bc:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case kc:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case zc:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Hc:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Gc:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case Vc:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Wc:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Xc:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case qc:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Yc:case $c:case Zc:return Math.ceil(s/4)*Math.ceil(e/4)*16;case jc:case Kc:return Math.ceil(s/4)*Math.ceil(e/4)*8;case Da:case Jc:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function J1(s){switch(s){case kn:case Fu:return{byteLength:1,components:1};case ho:case Bu:case _i:return{byteLength:2,components:1};case _c:case yc:return{byteLength:2,components:4};case ai:case xc:case Cn:return{byteLength:4,components:1};case ku:case zu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Xe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function km(){let s=null,e=!1,t=null,n=null;function i(r,o){n=s.requestAnimationFrame(i),t(r,o)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function ex(s){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],_=u[d];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++f,u[f]=_)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let _=u[d];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(s.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:o}}var tx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,nx=`#ifdef USE_ALPHAHASH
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
#endif`,ix=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,rx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ox=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ax=`#ifdef USE_AOMAP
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
#endif`,lx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,cx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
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
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,hx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ux=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,dx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,fx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,px=`#ifdef USE_IRIDESCENCE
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
#endif`,mx=`#ifdef USE_BUMPMAP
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
#endif`,gx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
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
	#endif
#endif`,xx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_x=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,yx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Mx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,bx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Sx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,wx=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,Tx=`vec3 transformedNormal = objectNormal;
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
#endif`,Ax=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ex=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Rx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ix="gl_FragColor = linearToOutputTexel( gl_FragColor );",Px=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Lx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Nx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Dx=`#ifdef USE_ENVMAP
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
#endif`,Ox=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ux=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Fx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Bx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,kx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Hx=`#ifdef USE_GRADIENTMAP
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
}`,Gx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Wx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Xx=`uniform bool receiveShadow;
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
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
#endif
#include <lightprobes_pars_fragment>`,qx=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Yx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,$x=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Zx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Kx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,Jx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Qx=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,e_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,t_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,n_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,i_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,s_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,r_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,o_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,a_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,l_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,c_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,h_=`#if defined( USE_POINTS_UV )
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
#endif`,u_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,d_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,f_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,p_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,m_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,g_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,x_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,__=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,y_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,v_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,M_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,b_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,S_=`#ifdef USE_NORMALMAP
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
#endif`,w_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,T_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,A_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,E_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,C_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,R_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,I_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,P_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,L_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,N_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,D_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,O_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,U_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,F_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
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
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,B_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,k_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,z_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,H_=`#ifdef USE_SKINNING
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
#endif`,G_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,V_=`#ifdef USE_SKINNING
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
#endif`,W_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,X_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,q_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Y_=`#ifndef saturate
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
vec3 CineonToneMapping( vec3 color ) {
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
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,$_=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Z_=`#ifdef USE_TRANSMISSION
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
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,j_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,K_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,J_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,Q_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ey=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ty=`uniform sampler2D t2D;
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
}`,ny=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,iy=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ry=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,oy=`#include <common>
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
	#include <morphinstance_vertex>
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
}`,ay=`#if DEPTH_PACKING == 3200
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
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ly=`#define DISTANCE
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
	#include <morphinstance_vertex>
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
}`,cy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,hy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,uy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dy=`uniform float scale;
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
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,fy=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,py=`#include <common>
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
	#include <morphinstance_vertex>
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
}`,my=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,gy=`#define LAMBERT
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
	#include <morphinstance_vertex>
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
}`,xy=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,_y=`#define MATCAP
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
	#include <morphinstance_vertex>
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
}`,yy=`#define MATCAP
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,vy=`#define NORMAL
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
	#include <morphinstance_vertex>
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
}`,My=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,by=`#define PHONG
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
	#include <morphinstance_vertex>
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
}`,Sy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,wy=`#define STANDARD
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
	#include <morphinstance_vertex>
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
}`,Ty=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,Ay=`#define TOON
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
	#include <morphinstance_vertex>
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
}`,Ey=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Cy=`uniform float size;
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
	#include <morphinstance_vertex>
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
}`,Ry=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,Iy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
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
}`,Py=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,Ly=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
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
}`,Ny=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,ft={alphahash_fragment:tx,alphahash_pars_fragment:nx,alphamap_fragment:ix,alphamap_pars_fragment:sx,alphatest_fragment:rx,alphatest_pars_fragment:ox,aomap_fragment:ax,aomap_pars_fragment:lx,batching_pars_vertex:cx,batching_vertex:hx,begin_vertex:ux,beginnormal_vertex:dx,bsdfs:fx,iridescence_fragment:px,bumpmap_pars_fragment:mx,clipping_planes_fragment:gx,clipping_planes_pars_fragment:xx,clipping_planes_pars_vertex:_x,clipping_planes_vertex:yx,color_fragment:vx,color_pars_fragment:Mx,color_pars_vertex:bx,color_vertex:Sx,common:wx,defaultnormal_vertex:Tx,displacementmap_pars_vertex:Ax,displacementmap_vertex:Ex,emissivemap_fragment:Cx,emissivemap_pars_fragment:Rx,colorspace_fragment:Ix,colorspace_pars_fragment:Px,envmap_fragment:Lx,envmap_common_pars_fragment:Nx,envmap_pars_fragment:Dx,envmap_pars_vertex:Ox,envmap_physical_pars_fragment:qx,envmap_vertex:Ux,fog_vertex:Fx,fog_pars_vertex:Bx,fog_fragment:kx,fog_pars_fragment:zx,gradientmap_pars_fragment:Hx,lightmap_pars_fragment:Gx,lights_lambert_fragment:Vx,lights_lambert_pars_fragment:Wx,lights_pars_begin:Xx,lights_toon_fragment:Yx,lights_toon_pars_fragment:$x,lights_phong_fragment:Zx,lights_phong_pars_fragment:jx,lights_physical_fragment:Kx,lights_physical_pars_fragment:Jx,lights_fragment_begin:Qx,lights_fragment_maps:e_,lights_fragment_end:t_,lightprobes_pars_fragment:n_,logdepthbuf_fragment:i_,logdepthbuf_pars_fragment:s_,logdepthbuf_pars_vertex:r_,logdepthbuf_vertex:o_,map_fragment:a_,map_pars_fragment:l_,map_particle_fragment:c_,map_particle_pars_fragment:h_,metalnessmap_fragment:u_,metalnessmap_pars_fragment:d_,morphinstance_vertex:f_,morphcolor_vertex:p_,morphnormal_vertex:m_,morphtarget_pars_vertex:g_,morphtarget_vertex:x_,normal_fragment_begin:__,normal_fragment_maps:y_,normal_pars_fragment:v_,normal_pars_vertex:M_,normal_vertex:b_,normalmap_pars_fragment:S_,clearcoat_normal_fragment_begin:w_,clearcoat_normal_fragment_maps:T_,clearcoat_pars_fragment:A_,iridescence_pars_fragment:E_,opaque_fragment:C_,packing:R_,premultiplied_alpha_fragment:I_,project_vertex:P_,dithering_fragment:L_,dithering_pars_fragment:N_,roughnessmap_fragment:D_,roughnessmap_pars_fragment:O_,shadowmap_pars_fragment:U_,shadowmap_pars_vertex:F_,shadowmap_vertex:B_,shadowmask_pars_fragment:k_,skinbase_vertex:z_,skinning_pars_vertex:H_,skinning_vertex:G_,skinnormal_vertex:V_,specularmap_fragment:W_,specularmap_pars_fragment:X_,tonemapping_fragment:q_,tonemapping_pars_fragment:Y_,transmission_fragment:$_,transmission_pars_fragment:Z_,uv_pars_fragment:j_,uv_pars_vertex:K_,uv_vertex:J_,worldpos_vertex:Q_,background_vert:ey,background_frag:ty,backgroundCube_vert:ny,backgroundCube_frag:iy,cube_vert:sy,cube_frag:ry,depth_vert:oy,depth_frag:ay,distance_vert:ly,distance_frag:cy,equirect_vert:hy,equirect_frag:uy,linedashed_vert:dy,linedashed_frag:fy,meshbasic_vert:py,meshbasic_frag:my,meshlambert_vert:gy,meshlambert_frag:xy,meshmatcap_vert:_y,meshmatcap_frag:yy,meshnormal_vert:vy,meshnormal_frag:My,meshphong_vert:by,meshphong_frag:Sy,meshphysical_vert:wy,meshphysical_frag:Ty,meshtoon_vert:Ay,meshtoon_frag:Ey,points_vert:Cy,points_frag:Ry,shadow_vert:Iy,shadow_frag:Py,sprite_vert:Ly,sprite_frag:Ny},Oe={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new rt}},envmap:{envMap:{value:null},envMapRotation:{value:new rt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new rt},normalScale:{value:new Ne(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0},uvTransform:{value:new rt}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new Ne(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}}},Oi={basic:{uniforms:Sn([Oe.common,Oe.specularmap,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.fog]),vertexShader:ft.meshbasic_vert,fragmentShader:ft.meshbasic_frag},lambert:{uniforms:Sn([Oe.common,Oe.specularmap,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.fog,Oe.lights,{emissive:{value:new ze(0)},envMapIntensity:{value:1}}]),vertexShader:ft.meshlambert_vert,fragmentShader:ft.meshlambert_frag},phong:{uniforms:Sn([Oe.common,Oe.specularmap,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.fog,Oe.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ft.meshphong_vert,fragmentShader:ft.meshphong_frag},standard:{uniforms:Sn([Oe.common,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.roughnessmap,Oe.metalnessmap,Oe.fog,Oe.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag},toon:{uniforms:Sn([Oe.common,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.gradientmap,Oe.fog,Oe.lights,{emissive:{value:new ze(0)}}]),vertexShader:ft.meshtoon_vert,fragmentShader:ft.meshtoon_frag},matcap:{uniforms:Sn([Oe.common,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.fog,{matcap:{value:null}}]),vertexShader:ft.meshmatcap_vert,fragmentShader:ft.meshmatcap_frag},points:{uniforms:Sn([Oe.points,Oe.fog]),vertexShader:ft.points_vert,fragmentShader:ft.points_frag},dashed:{uniforms:Sn([Oe.common,Oe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ft.linedashed_vert,fragmentShader:ft.linedashed_frag},depth:{uniforms:Sn([Oe.common,Oe.displacementmap]),vertexShader:ft.depth_vert,fragmentShader:ft.depth_frag},normal:{uniforms:Sn([Oe.common,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,{opacity:{value:1}}]),vertexShader:ft.meshnormal_vert,fragmentShader:ft.meshnormal_frag},sprite:{uniforms:Sn([Oe.sprite,Oe.fog]),vertexShader:ft.sprite_vert,fragmentShader:ft.sprite_frag},background:{uniforms:{uvTransform:{value:new rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ft.background_vert,fragmentShader:ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new rt}},vertexShader:ft.backgroundCube_vert,fragmentShader:ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ft.cube_vert,fragmentShader:ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ft.equirect_vert,fragmentShader:ft.equirect_frag},distance:{uniforms:Sn([Oe.common,Oe.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ft.distance_vert,fragmentShader:ft.distance_frag},shadow:{uniforms:Sn([Oe.lights,Oe.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:ft.shadow_vert,fragmentShader:ft.shadow_frag}};Oi.physical={uniforms:Sn([Oi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new rt},clearcoatNormalScale:{value:new Ne(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new rt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new rt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new rt},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new rt},transmissionSamplerSize:{value:new Ne},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new rt},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new rt},anisotropyVector:{value:new Ne},anisotropyMap:{value:null},anisotropyMapTransform:{value:new rt}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag};var th={r:0,b:0,g:0},Dy=new st,zm=new rt;zm.set(-1,0,0,0,1,0,0,0,1);function Oy(s,e,t,n,i,r){let o=new ze(0),a=i===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let v=y.backgroundBlurriness>0;M=e.get(M,v)}return M}function p(y){let M=!1,v=d(y);v===null?m(o,a):v&&v.isColor&&(m(v,1),M=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?t.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function _(y,M){let v=d(M);v&&v.isCubeTexture?(c===void 0&&(c=new ht(new Pi(1,1,1),new ii({name:"BackgroundCubeMaterial",uniforms:pr(Oi.backgroundCube.uniforms),vertexShader:Oi.backgroundCube.vertexShader,fragmentShader:Oi.backgroundCube.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,w,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Dy.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(zm),c.material.toneMapped=ct.getTransfer(v.colorSpace)!==Ct,(h!==v||u!==v.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new ht(new rr(2,2),new ii({name:"BackgroundMaterial",uniforms:pr(Oi.background.uniforms),vertexShader:Oi.background.vertexShader,fragmentShader:Oi.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=ct.getTransfer(v.colorSpace)!==Ct,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==s.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,M){y.getRGB(th,ed(s)),t.buffers.color.setClear(th.r,th.g,th.b,M,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,m(o,a)},render:p,addToRenderList:_,dispose:g}}function Uy(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null),r=i,o=!1;function a(I,F,X,C,U){let V=!1,G=u(I,C,X,F);r!==G&&(r=G,c(r.object)),V=d(I,C,X,U),V&&p(I,C,X,U),U!==null&&e.update(U,s.ELEMENT_ARRAY_BUFFER),(V||o)&&(o=!1,v(I,F,X,C),U!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return s.createVertexArray()}function c(I){return s.bindVertexArray(I)}function h(I){return s.deleteVertexArray(I)}function u(I,F,X,C){let U=C.wireframe===!0,V=n[F.id];V===void 0&&(V={},n[F.id]=V);let G=I.isInstancedMesh===!0?I.id:0,W=V[G];W===void 0&&(W={},V[G]=W);let D=W[X.id];D===void 0&&(D={},W[X.id]=D);let H=D[U];return H===void 0&&(H=f(l()),D[U]=H),H}function f(I){let F=[],X=[],C=[];for(let U=0;U<t;U++)F[U]=0,X[U]=0,C[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:X,attributeDivisors:C,object:I,attributes:{},index:null}}function d(I,F,X,C){let U=r.attributes,V=F.attributes,G=0,W=X.getAttributes();for(let D in W)if(W[D].location>=0){let N=U[D],j=V[D];if(j===void 0&&(D==="instanceMatrix"&&I.instanceMatrix&&(j=I.instanceMatrix),D==="instanceColor"&&I.instanceColor&&(j=I.instanceColor)),N===void 0||N.attribute!==j||j&&N.data!==j.data)return!0;G++}return r.attributesNum!==G||r.index!==C}function p(I,F,X,C){let U={},V=F.attributes,G=0,W=X.getAttributes();for(let D in W)if(W[D].location>=0){let N=V[D];N===void 0&&(D==="instanceMatrix"&&I.instanceMatrix&&(N=I.instanceMatrix),D==="instanceColor"&&I.instanceColor&&(N=I.instanceColor));let j={};j.attribute=N,N&&N.data&&(j.data=N.data),U[D]=j,G++}r.attributes=U,r.attributesNum=G,r.index=C}function _(){let I=r.newAttributes;for(let F=0,X=I.length;F<X;F++)I[F]=0}function m(I){g(I,0)}function g(I,F){let X=r.newAttributes,C=r.enabledAttributes,U=r.attributeDivisors;X[I]=1,C[I]===0&&(s.enableVertexAttribArray(I),C[I]=1),U[I]!==F&&(s.vertexAttribDivisor(I,F),U[I]=F)}function y(){let I=r.newAttributes,F=r.enabledAttributes;for(let X=0,C=F.length;X<C;X++)F[X]!==I[X]&&(s.disableVertexAttribArray(X),F[X]=0)}function M(I,F,X,C,U,V,G){G===!0?s.vertexAttribIPointer(I,F,X,U,V):s.vertexAttribPointer(I,F,X,C,U,V)}function v(I,F,X,C){_();let U=C.attributes,V=X.getAttributes(),G=F.defaultAttributeValues;for(let W in V){let D=V[W];if(D.location>=0){let H=U[W];if(H===void 0&&(W==="instanceMatrix"&&I.instanceMatrix&&(H=I.instanceMatrix),W==="instanceColor"&&I.instanceColor&&(H=I.instanceColor)),H!==void 0){let N=H.normalized,j=H.itemSize,K=e.get(H);if(K===void 0)continue;let k=K.buffer,te=K.type,q=K.bytesPerElement,ae=te===s.INT||te===s.UNSIGNED_INT||H.gpuType===xc;if(H.isInterleavedBufferAttribute){let Q=H.data,ee=Q.isInterleavedBuffer===!0?Q.stride:Q.itemSize,ge=H.offset;if(Q.isInstancedInterleavedBuffer||Q.isInstancedBufferAttribute){for(let Se=0;Se<D.locationSize;Se++)g(D.location+Se,Q.meshPerAttribute);I.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let Se=0;Se<D.locationSize;Se++)m(D.location+Se);s.bindBuffer(s.ARRAY_BUFFER,k);for(let Se=0;Se<D.locationSize;Se++)M(D.location+Se,j/D.locationSize,te,N,ee*q,(ge+j/D.locationSize*Se)*q,ae)}else{if(H.isInstancedBufferAttribute){for(let Q=0;Q<D.locationSize;Q++)g(D.location+Q,H.meshPerAttribute);I.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let Q=0;Q<D.locationSize;Q++)m(D.location+Q);s.bindBuffer(s.ARRAY_BUFFER,k);for(let Q=0;Q<D.locationSize;Q++)M(D.location+Q,j/D.locationSize,te,N,j*q,j/D.locationSize*Q*q,ae)}}else if(G!==void 0){let N=G[W];if(N!==void 0)switch(N.length){case 2:s.vertexAttrib2fv(D.location,N);break;case 3:s.vertexAttrib3fv(D.location,N);break;case 4:s.vertexAttrib4fv(D.location,N);break;default:s.vertexAttrib1fv(D.location,N)}}}}y()}function b(){T();for(let I in n){let F=n[I];for(let X in F){let C=F[X];for(let U in C){let V=C[U];for(let G in V)h(V[G].object),delete V[G];delete C[U]}}delete n[I]}}function w(I){if(n[I.id]===void 0)return;let F=n[I.id];for(let X in F){let C=F[X];for(let U in C){let V=C[U];for(let G in V)h(V[G].object),delete V[G];delete C[U]}}delete n[I.id]}function x(I){for(let F in n){let X=n[F];for(let C in X){let U=X[C];if(U[I.id]===void 0)continue;let V=U[I.id];for(let G in V)h(V[G].object),delete V[G];delete U[I.id]}}}function S(I){for(let F in n){let X=n[F],C=I.isInstancedMesh===!0?I.id:0,U=X[C];if(U!==void 0){for(let V in U){let G=U[V];for(let W in G)h(G[W].object),delete G[W];delete U[V]}delete X[C],Object.keys(X).length===0&&delete n[F]}}}function T(){R(),o=!0,r!==i&&(r=i,c(r.object))}function R(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:T,resetDefaultState:R,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function Fy(s,e,t){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,n,1)}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function By(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(x){return!(x!==Un&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){let S=x===_i&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==kn&&x!==Cn&&!S&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Xe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Xe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Xe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),b=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,maxSamples:b,samples:w}}function ky(s){let e=this,t=null,n=0,i=!1,r=!1,o=new qn,a=new rt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,g=s.get(u);if(!i||p===null||p.length===0||r&&!m)r?h(null):c();else{let y=r?0:n,M=y*4,v=g.clippingState||null;l.value=v,v=h(p,f,M,d);for(let b=0;b!==M;++b)v[b]=t[b];g.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,p){let _=u!==null?u.length:0,m=null;if(_!==0){if(m=l.value,p!==!0||m===null){let g=d+_*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let M=0,v=d;M!==_;++M,v+=4)o.copy(u[M]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var ka=class extends $n{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new ra(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Pi(5,5,5),r=new ii({name:"CubemapFromEquirect",uniforms:pr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:In,blending:cr});r.uniforms.tEquirect.value=t;let o=new ht(i,r),a=t.minFilter;return t.minFilter===oi&&(t.minFilter=rn),new ro(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(r)}},_m=256,zy=3,Hy=20,Hm=256,Gm=16,Gy=3,Vy=new B,Wy=new ze,ih=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ro(1,10,null),this._boxMesh=new ht(new Pi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){let{size:o=256,position:a=Vy}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(Wy));let m=new ro(n,i,h);return m.position.copy(a),m.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(_m,ju(e))}_fromTexture(e,t){e.mapping===ur||e.mapping===lo?this._setSize(e.image.length===0?_m:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ym(e,!1,!1),n=Math.log2(e)-zy;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ym(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ur||e.mapping===lo?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mm()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=vm()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Xy(),this._integrationMaterial=qy());let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Gm);for(let o=0;o<=n;o++){let a=s.lodToRoughness(o,n);if(o>n-Gy)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Hm*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Yy());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(e,0,n),i.envMap.value=e.texture,this._renderCube(r,0,n)}};function ym(s,e,t){return new ka(s,{minFilter:oi,generateMipmaps:e,type:_i,colorSpace:mn,depthBuffer:t})}function za(s,e,t){return new ii({name:s,uniforms:e,vertexShader:ft.cube_vert,fragmentShader:t,side:In,blending:cr,depthTest:!1,depthWrite:!1})}function Xy(){return za("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Hm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function qy(){return za("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Gm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Yy(){return za("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Hy}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function vm(){return za("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Mm(){return za("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function $y(s){let e=new WeakMap,t=new WeakMap,n=null;function i(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===pc||d===mc)if(e.has(f)){let p=e.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let _=new ka(p.height);return _.fromEquirectangularTexture(s,f),e.set(f,_),f.addEventListener("dispose",c),a(_.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===pc||d===mc,_=d===ur||d===lo;if(p||_){let m=t.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new ih(s)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),m.texture;if(m!==void 0)return m.texture;{let y=f.image;return p&&y&&y.height>0||_&&y&&l(y)?(n===null&&(n=new ih(s)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===pc?f.mapping=ur:d===mc&&(f.mapping=lo),f}function l(f){let d=0,p=6;for(let _=0;_<p;_++)f[_]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function Zy(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&Ks("WebGLRenderer: "+n+" extension not supported."),i}}}function jy(s,e,t,n){let i={},r=new WeakMap,o=new FinalizationRegistry(p=>delete i[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete i[p.id],o.unregister(p);let _=r.get(p);_&&(e.remove(_),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,_){return i[_.id]!==void 0||(_.addEventListener("dispose",a),i[_.id]=new WeakRef(_),o.register(_,_.id,_),t.memory.geometries++),_}function h(p){let _=p.attributes;for(let m in _)e.update(_[m],s.ARRAY_BUFFER)}function u(p){let _=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=_!==null?_.array.length:m.array.length/3-1,M=m.count>=65535?jo:Zo,v=new M(Math.ceil(y/3)*6,1),b=v.array;if(_!==null){let x=_.array;g=_.version;for(let S=0,T=0;S<y;S+=3){let R=x[S+0],I=x[S+1],F=x[S+2];b[T++]=R,b[T++]=I,b[T++]=I,b[T++]=F,b[T++]=F,b[T++]=R}}else{g=m.version;for(let x=0,S=0;x<y;x+=3){let T=x+0,R=x+1,I=x+2;b[S++]=T,b[S++]=R,b[S++]=R,b[S++]=I,b[S++]=I,b[S++]=T}}v.version=g;let w=r.get(p);w&&e.remove(w),r.set(p,v)}function f(p){let _=r.get(p);if(_){let m=p.index;m!==null&&_.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in i){let _=i[p].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function Ky(s,e,t){let n;function i(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,f){s.drawElements(n,f,r,u*o),t.update(f,n,1)}function c(u,f,d){d!==0&&(s.drawElementsInstanced(n,f,r,u*o,d),t.update(f,n,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let _=0;for(let m=0;m<d;m++)_+=f[m];t.update(_,n,1)}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Jy(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case s.TRIANGLES:t.triangles+=a*(r/3);break;case s.LINES:t.lines+=a*(r/2);break;case s.LINE_STRIP:t.lines+=a*(r-1);break;case s.LINE_LOOP:t.lines+=a*r;break;case s.POINTS:t.points+=a*r;break;default:tt("WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Qy(s,e,t){let n=new WeakMap,i=new Pt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let T=function(){x.dispose(),n.delete(a),a.removeEventListener("dispose",T)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;d===!0&&(M=1),p===!0&&(M=2),_===!0&&(M=3);let v=a.attributes.position.count*M,b=1;v>e.maxTextureSize&&(b=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let w=new Float32Array(v*b*4*u),x=new qo(w,v,b,u);x.type=Cn,x.needsUpdate=!0;let S=M*4;for(let R=0;R<u;R++){let I=m[R],F=g[R],X=y[R],C=v*b*4*R;for(let U=0;U<I.count;U++){let V=U*S;d===!0&&(i.fromBufferAttribute(I,U),w[C+V+0]=i.x,w[C+V+1]=i.y,w[C+V+2]=i.z,w[C+V+3]=0),p===!0&&(i.fromBufferAttribute(F,U),w[C+V+4]=i.x,w[C+V+5]=i.y,w[C+V+6]=i.z,w[C+V+7]=0),_===!0&&(i.fromBufferAttribute(X,U),w[C+V+8]=i.x,w[C+V+9]=i.y,w[C+V+10]=i.z,w[C+V+11]=X.itemSize===4?i.w:1)}}f={count:u,texture:x,size:new Ne(v,b)},n.set(a,f),a.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,t);else{let d=0;for(let _=0;_<c.length;_++)d+=c[_];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function ev(s,e,t,n,i){let r=new WeakMap;function o(c){let h=i.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var tv={[Ru]:"LINEAR_TONE_MAPPING",[Iu]:"REINHARD_TONE_MAPPING",[Pu]:"CINEON_TONE_MAPPING",[Lu]:"ACES_FILMIC_TONE_MAPPING",[Du]:"AGX_TONE_MAPPING",[Ou]:"NEUTRAL_TONE_MAPPING",[Nu]:"CUSTOM_TONE_MAPPING"};function nv(s,e,t,n,i,r){let o=new $n(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new St;h.setAttribute("position",new at([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new at([0,2,0,0,2,0],2));let u=new ec({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ht(h,u),d=new xi(-1,1,1,-1,0,1),p=null,_=null,m=!1,g,y=null,M=[],v=!1;this.setSize=function(b,w){o.setSize(b,w),a!==null&&a.setSize(b,w),l!==null&&l.setSize(b,w);for(let x=0;x<M.length;x++){let S=M[x];S.setSize&&S.setSize(b,w)}},this.setEffects=function(b){M=b,v=M.length>0&&M[0].isRenderPass===!0;let w=o.width,x=o.height;M.length>0&&a===null&&(a=new $n(w,x,{type:_i,depthBuffer:!1,stencilBuffer:!1}),l=new $n(w,x,{type:_i,depthBuffer:!1,stencilBuffer:!1}));let S=i===!0&&M.some(T=>T.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&c===null&&(c=new cs(w,x),r===!0&&(c.format=ms,c.type=fr)),o.dispose(),o.depthTexture=S?c:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let T=0;T<M.length;T++){let R=M[T];R.setSize&&R.setSize(w,x),S&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(b,w){if(m||b.toneMapping===ri&&M.length===0)return!1;if(y=w,w!==null){let x=w.width,S=w.height;(o.width!==x||o.height!==S)&&this.setSize(x,S)}return v===!1&&b.setRenderTarget(o),g=b.toneMapping,b.toneMapping=ri,!0},this.hasRenderPass=function(){return v},this.end=function(b,w){b.toneMapping=g,m=!0;let x=o,S=a;for(let T=0;T<M.length;T++){let R=M[T];R.enabled!==!1&&(R.render(b,S,x,w),R.needsSwap!==!1&&(x=S,S=S===a?l:a))}if(p!==b.outputColorSpace||_!==b.toneMapping){p=b.outputColorSpace,_=b.toneMapping,u.defines={},ct.getTransfer(p)===Ct&&(u.defines.SRGB_TRANSFER="");let T=tv[_];T&&(u.defines[T]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,b.setRenderTarget(y),b.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Vm=new on,Wm=new cs(1,1),Xm=new oa(1),qm=new qo,Ym=new Xl,$m=new ra,bm=[],Sm=[],wm=new Float32Array(16),Tm=new Float32Array(9),Am=new Float32Array(4);function po(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=bm[i];if(r===void 0&&(r=new Float32Array(i),bm[i]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,s[o].toArray(r,a)}return r}function ln(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function cn(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function rh(s,e){let t=Sm[e];t===void 0&&(t=new Int32Array(e),Sm[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function iv(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function sv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ln(t,e))return;s.uniform2fv(this.addr,e),cn(t,e)}}function rv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ln(t,e))return;s.uniform3fv(this.addr,e),cn(t,e)}}function ov(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ln(t,e))return;s.uniform4fv(this.addr,e),cn(t,e)}}function av(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(ln(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),cn(t,e)}else{if(ln(t,n))return;Am.set(n),s.uniformMatrix2fv(this.addr,!1,Am),cn(t,n)}}function lv(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(ln(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),cn(t,e)}else{if(ln(t,n))return;Tm.set(n),s.uniformMatrix3fv(this.addr,!1,Tm),cn(t,n)}}function cv(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(ln(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),cn(t,e)}else{if(ln(t,n))return;wm.set(n),s.uniformMatrix4fv(this.addr,!1,wm),cn(t,n)}}function hv(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function uv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ln(t,e))return;s.uniform2iv(this.addr,e),cn(t,e)}}function dv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ln(t,e))return;s.uniform3iv(this.addr,e),cn(t,e)}}function fv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ln(t,e))return;s.uniform4iv(this.addr,e),cn(t,e)}}function pv(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function mv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ln(t,e))return;s.uniform2uiv(this.addr,e),cn(t,e)}}function gv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ln(t,e))return;s.uniform3uiv(this.addr,e),cn(t,e)}}function xv(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ln(t,e))return;s.uniform4uiv(this.addr,e),cn(t,e)}}function oh(s){return s.version===0&&(s.compareFunction=qu,s.needsUpdate=!0),s}function _v(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=oh(Wm):r=Vm,t.setTexture2D(e||r,i)}function yv(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Ym,i)}function vv(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=oh(Xm):r=$m,t.setTextureCube(e||r,i)}function Mv(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||qm,i)}function bv(s){switch(s){case 5126:return iv;case 35664:return sv;case 35665:return rv;case 35666:return ov;case 35674:return av;case 35675:return lv;case 35676:return cv;case 5124:case 35670:return hv;case 35667:case 35671:return uv;case 35668:case 35672:return dv;case 35669:case 35673:return fv;case 5125:return pv;case 36294:return mv;case 36295:return gv;case 36296:return xv;case 35678:case 36198:case 36298:case 36306:case 35682:return _v;case 35679:case 36299:case 36307:return yv;case 35680:case 36300:case 36308:case 36293:return vv;case 36289:case 36303:case 36311:case 36292:return Mv}}function Sv(s,e){s.uniform1fv(this.addr,e)}function wv(s,e){let t=po(e,this.size,2);s.uniform2fv(this.addr,t)}function Tv(s,e){let t=po(e,this.size,3);s.uniform3fv(this.addr,t)}function Av(s,e){let t=po(e,this.size,4);s.uniform4fv(this.addr,t)}function Ev(s,e){let t=po(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function Cv(s,e){let t=po(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function Rv(s,e){let t=po(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Iv(s,e){s.uniform1iv(this.addr,e)}function Pv(s,e){s.uniform2iv(this.addr,e)}function Lv(s,e){s.uniform3iv(this.addr,e)}function Nv(s,e){s.uniform4iv(this.addr,e)}function Dv(s,e){s.uniform1uiv(this.addr,e)}function Ov(s,e){s.uniform2uiv(this.addr,e)}function Uv(s,e){s.uniform3uiv(this.addr,e)}function Fv(s,e){s.uniform4uiv(this.addr,e)}function Bv(s,e,t){let n=this.cache,i=e.length,r=rh(t,i);ln(n,r)||(s.uniform1iv(this.addr,r),cn(n,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=oh(Wm):o=Vm;for(let a=0;a!==i;++a)t.setTexture2D(e[a]||o,r[a])}function kv(s,e,t){let n=this.cache,i=e.length,r=rh(t,i);ln(n,r)||(s.uniform1iv(this.addr,r),cn(n,r));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||Ym,r[o])}function zv(s,e,t){let n=this.cache,i=e.length,r=rh(t,i);ln(n,r)||(s.uniform1iv(this.addr,r),cn(n,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=oh(Xm):o=$m;for(let a=0;a!==i;++a)t.setTextureCube(e[a]||o,r[a])}function Hv(s,e,t){let n=this.cache,i=e.length,r=rh(t,i);ln(n,r)||(s.uniform1iv(this.addr,r),cn(n,r));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||qm,r[o])}function Gv(s){switch(s){case 5126:return Sv;case 35664:return wv;case 35665:return Tv;case 35666:return Av;case 35674:return Ev;case 35675:return Cv;case 35676:return Rv;case 5124:case 35670:return Iv;case 35667:case 35671:return Pv;case 35668:case 35672:return Lv;case 35669:case 35673:return Nv;case 5125:return Dv;case 36294:return Ov;case 36295:return Uv;case 36296:return Fv;case 35678:case 36198:case 36298:case 36306:case 35682:return Bv;case 35679:case 36299:case 36307:return kv;case 35680:case 36300:case 36308:case 36293:return zv;case 36289:case 36303:case 36311:case 36292:return Hv}}var ud=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=bv(t.type)}},dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Gv(t.type)}},fd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(e,t[a.id],n)}}},cd=/(\w+)(\])?(\[|\.)?/g;function Em(s,e){s.seq.push(e),s.map[e.id]=e}function Vv(s,e,t){let n=s.name,i=n.length;for(cd.lastIndex=0;;){let r=cd.exec(n),o=cd.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){Em(t,c===void 0?new ud(a,s,e):new dd(a,s,e));break}else{let u=t.map[a];u===void 0&&(u=new fd(a),Em(t,u)),t=u}}}var fo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);Vv(a,l,this)}let i=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(o):r.push(o);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let o=e[i];o.id in t&&n.push(o)}return n}};function Cm(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var Wv=37297,Xv=0;function qv(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Rm=new rt;function Yv(s){ct._getMatrix(Rm,ct.workingColorSpace,s);let e=`mat3( ${Rm.elements.map(t=>t.toFixed(4))} )`;switch(ct.getTransfer(s)){case Wo:return[e,"LinearTransferOETF"];case Ct:return[e,"sRGBTransferOETF"];default:return Xe("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Im(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+qv(s.getShaderSource(e),a)}else return r}function $v(s,e){let t=Yv(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Zv={[Ru]:"Linear",[Iu]:"Reinhard",[Pu]:"Cineon",[Lu]:"ACESFilmic",[Du]:"AgX",[Ou]:"Neutral",[Nu]:"Custom"};function jv(s,e){let t=Zv[e];return t===void 0?(Xe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var nh=new B;function Kv(){ct.getLuminanceCoefficients(nh);let s=nh.x.toFixed(4),e=nh.y.toFixed(4),t=nh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jv(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ba).join(`
`)}function Qv(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function eM(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:s.getAttribLocation(e,o),locationSize:a}}return t}function Ba(s){return s!==""}function Pm(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Lm(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var tM=/^[ \t]*#include +<([\w\d./]+)>/gm;function pd(s){return s.replace(tM,nM)}function nM(s,e){let t=ft[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return pd(t)}var iM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nm(s){return s.replace(iM,sM)}function sM(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Dm(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var rM={[Ea]:"SHADOWMAP_TYPE_PCF",[oo]:"SHADOWMAP_TYPE_VSM"};function oM(s){return rM[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var aM={[lo]:"ENVMAP_MODE_REFRACTION"};function lM(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":aM[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var cM={[fc]:"ENVMAP_BLENDING_MULTIPLY",[Yp]:"ENVMAP_BLENDING_MIX",[$p]:"ENVMAP_BLENDING_ADD"};function hM(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":cM[s.combine]||"ENVMAP_BLENDING_NONE"}function uM(s,e,t,n){let i=s.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=oM(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=lM(t),u=hM(t),f=Jv(t),d=Qv(r),p=i.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ba).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ba).join(`
`),m.length>0&&(m+=`
`)):(_=[Dm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ba).join(`
`),m=[Dm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ri?"#define TONE_MAPPING":"",t.toneMapping!==ri?ft.tonemapping_pars_fragment:"",t.toneMapping!==ri?jv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ft.colorspace_pars_fragment,$v("linearToOutputTexel",t.outputColorSpace),Kv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ba).join(`
`)),o=pd(o),o=Pm(o,t),o=Lm(o,t),a=pd(a),a=Pm(a,t),a=Lm(a,t),o=Nm(o),a=Nm(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===$u?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===$u?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+_+o,M=g+m+a,v=Cm(i,i.VERTEX_SHADER,y),b=Cm(i,i.FRAGMENT_SHADER,M);i.attachShader(p,v),i.attachShader(p,b),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function w(R){if(s.debug.checkShaderErrors){let I=i.getProgramInfoLog(p)||"",F=i.getShaderInfoLog(v)||"",X=i.getShaderInfoLog(b)||"",C=I.trim(),U=F.trim(),V=X.trim(),G=!0,W=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(G=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,v,b);else{let D=Im(i,v,"vertex"),H=Im(i,b,"fragment");tt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+C+`
`+D+`
`+H)}else C!==""?Xe("WebGLProgram: Program Info Log:",C):(U===""||V==="")&&(W=!1);W&&(R.diagnostics={runnable:G,programLog:C,vertexShader:{log:U,prefix:_},fragmentShader:{log:V,prefix:m}})}i.deleteShader(v),i.deleteShader(b),x=new fo(i,p),S=eM(i,p)}let x;this.getUniforms=function(){return x===void 0&&w(this),x};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let T=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(p,Wv)),T},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Xv++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=b,this}var dM=0,md=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new gd(e),t.set(e,n)),n}},gd=class{constructor(e){this.id=dM++,this.code=e,this.usedTimes=0}};function fM(s){return s===Fs||s===Na||s===Da}function pM(s,e,t,n,i,r){let o=new Zr,a=new md,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,S,T,R,I,F){let X=R.fog,C=I.geometry,U=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?R.environment:null,V=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,G=e.get(x.envMap||U,V),W=f[x.type],D=n.precision;x.precision!==null&&(D=n.getMaxPrecision(x.precision),D!==x.precision&&Xe("WebGLProgram.getParameters:",x.precision,"not supported, using",D,"instead."));let H=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,N=H!==void 0?H.length:0,j=0;C.morphAttributes.position!==void 0&&(j=1),C.morphAttributes.normal!==void 0&&(j=2),C.morphAttributes.color!==void 0&&(j=3);let K,k,te,q;if(W){let be=Oi[W];K=be.vertexShader,k=be.fragmentShader}else{K=x.vertexShader,k=x.fragmentShader;let be=a.getVertexShaderStage(x),ot=a.getFragmentShaderStage(x);a.update(x,be,ot),te=be.id,q=ot.id}let ae=s.getRenderTarget(),Q=s.state.buffers.depth.getReversed(),ee=I.isInstancedMesh===!0,ge=I.isBatchedMesh===!0,Se=!!x.map,Ce=!!x.matcap,le=!!G,de=le&&G.isPMREMTexture===!0,ue=!!x.aoMap,Ie=!!x.lightMap,$e=!!x.bumpMap&&x.wireframe===!1,qe=!!x.normalMap,_t=!!x.displacementMap,Qe=!!x.emissiveMap,Ee=!!x.metalnessMap,He=!!x.roughnessMap,pt=x.anisotropy>0,$=x.clearcoat>0,Nt=x.diffuseRoughness>0,dt=x.dispersion>0,ut=x.retroreflectivity>0,we=x.iridescence>0,Ut=x.sheen>0,Ue=x.transmission>0,Ze=pt&&!!x.anisotropyMap,O=$&&!!x.clearcoatMap,A=$&&!!x.clearcoatNormalMap,ne=$&&!!x.clearcoatRoughnessMap,_e=Nt&&!!x.diffuseRoughnessMap,fe=we&&!!x.iridescenceMap,Me=we&&!!x.iridescenceThicknessMap,Te=Ut&&!!x.sheenColorMap,L=Ut&&!!x.sheenRoughnessMap,Z=!!x.specularMap,ie=!!x.specularColorMap,P=!!x.specularIntensityMap,se=Ue&&!!x.transmissionMap,re=Ue&&!!x.thicknessMap,ye=!!x.gradientMap,xe=!!x.alphaMap,ve=x.alphaTest>0,Be=!!x.alphaHash,Pe=!!x.extensions,pe=ri;x.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(pe=s.toneMapping);let Le=de?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,Fe={shaderID:W,shaderType:x.type,shaderName:x.name,vertexShader:K,fragmentShader:k,defines:x.defines,customVertexShaderID:te,customFragmentShaderID:q,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:D,batching:ge,batchingColor:ge&&I._colorsTexture!==null,instancing:ee,instancingColor:ee&&I.instanceColor!==null,instancingMorph:ee&&I.morphTexture!==null,outputColorSpace:ae===null?s.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:ct.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Se,matcap:Ce,envMap:le,envMapMode:le&&G.mapping,envMapPMREM:de,envMapMaxLod:de?Le.length-1:null,envMapSize:de?Le[0].width:null,aoMap:ue,lightMap:Ie,bumpMap:$e,normalMap:qe,displacementMap:_t,emissiveMap:Qe,normalMapObjectSpace:qe&&x.normalMapType===Jp,normalMapTangentSpace:qe&&x.normalMapType===Ua,packedNormalMap:qe&&x.normalMapType===Ua&&fM(x.normalMap.format),metalnessMap:Ee,roughnessMap:He,anisotropy:pt,anisotropyMap:Ze,clearcoat:$,clearcoatMap:O,clearcoatNormalMap:A,clearcoatRoughnessMap:ne,diffuseRoughness:Nt,diffuseRoughnessMap:_e,dispersion:dt,retroreflection:ut,iridescence:we,iridescenceMap:fe,iridescenceThicknessMap:Me,sheen:Ut,sheenColorMap:Te,sheenRoughnessMap:L,specularMap:Z,specularColorMap:ie,specularIntensityMap:P,transmission:Ue,transmissionMap:se,thicknessMap:re,gradientMap:ye,opaque:x.transparent===!1&&x.blending===ao&&x.alphaToCoverage===!1,alphaMap:xe,alphaTest:ve,alphaHash:Be,combine:x.combine,mapUv:Se&&d(x.map.channel),aoMapUv:ue&&d(x.aoMap.channel),lightMapUv:Ie&&d(x.lightMap.channel),bumpMapUv:$e&&d(x.bumpMap.channel),normalMapUv:qe&&d(x.normalMap.channel),displacementMapUv:_t&&d(x.displacementMap.channel),emissiveMapUv:Qe&&d(x.emissiveMap.channel),metalnessMapUv:Ee&&d(x.metalnessMap.channel),roughnessMapUv:He&&d(x.roughnessMap.channel),anisotropyMapUv:Ze&&d(x.anisotropyMap.channel),clearcoatMapUv:O&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:_e&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:fe&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:Me&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:L&&d(x.sheenRoughnessMap.channel),specularMapUv:Z&&d(x.specularMap.channel),specularColorMapUv:ie&&d(x.specularColorMap.channel),specularIntensityMapUv:P&&d(x.specularIntensityMap.channel),transmissionMapUv:se&&d(x.transmissionMap.channel),thicknessMapUv:re&&d(x.thicknessMap.channel),alphaMapUv:xe&&d(x.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(qe||pt),vertexNormals:!!C.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!C.attributes.uv&&(Se||xe),fog:!!X,useFog:x.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||C.attributes.normal===void 0&&qe===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Q,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:C.attributes.position!==void 0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:N,morphTextureStride:j,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:F.filter(be=>be.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&T.length>0,shadowMapType:s.shadowMap.type,toneMapping:pe,decodeVideoTexture:Se&&x.map.isVideoTexture===!0&&ct.getTransfer(x.map.colorSpace)===Ct,decodeVideoTextureEmissive:Qe&&x.emissiveMap.isVideoTexture===!0&&ct.getTransfer(x.emissiveMap.colorSpace)===Ct,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===fn,flipSided:x.side===In,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Pe&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pe&&x.extensions.multiDraw===!0||ge)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Fe.vertexUv1s=l.has(1),Fe.vertexUv2s=l.has(2),Fe.vertexUv3s=l.has(3),l.clear(),Fe}function _(x){let S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(let T in x.defines)S.push(T),S.push(x.defines[T]);return x.isRawShaderMaterial===!1&&(m(S,x),g(S,x),S.push(s.outputColorSpace)),S.push(x.customProgramCacheKey),S.join()}function m(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapPMREM),x.push(S.envMapMaxLod),x.push(S.envMapSize),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.diffuseRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.numSunLights),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numSunLightShadows),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbes),x.push(S.numLightProbeGrids),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function g(x,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function y(x){let S=f[x.type],T;if(S){let R=Oi[S];T=mm.clone(R.uniforms)}else T=x.uniforms;return T}function M(x,S){let T=h.get(S);return T!==void 0?++T.usedTimes:(T=new uM(s,S,x,i),c.push(T),h.set(S,T)),T}function v(x){if(--x.usedTimes===0){let S=c.indexOf(x);c[S]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function b(x){a.remove(x)}function w(){a.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:y,acquireProgram:M,releaseProgram:v,releaseShaderCache:b,programs:c,dispose:w}}function mM(){let s=new WeakMap;function e(o){return s.has(o)}function t(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function gM(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Om(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Um(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,_,m,g){let y=s[e];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:_,renderOrder:f.renderOrder,z:m,group:g},s[e]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=o(f),y.groupOrder=_,y.renderOrder=f.renderOrder,y.z=m,y.group=g),e++,y}function l(f,d,p,_,m,g,y){y.reversedDepth===!0&&(m=-m);let M=a(f,d,p,_,m,g);p.transmission>0?n.push(M):p.transparent===!0?i.push(M):t.push(M)}function c(f,d,p,_,m,g){let y=a(f,d,p,_,m,g);p.transmission>0?n.unshift(y):p.transparent===!0?i.unshift(y):t.unshift(y)}function h(f,d){t.length>1&&t.sort(f||gM),n.length>1&&n.sort(d||Om),i.length>1&&i.sort(d||Om)}function u(){for(let f=e,d=s.length;f<d;f++){let p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function xM(){let s=new WeakMap;function e(n,i){let r=s.get(n),o;return r===void 0?(o=new Um,s.set(n,[o])):i>=r.length?(o=new Um,r.push(o)):o=r[i],o}function t(){s=new WeakMap}return{get:e,dispose:t}}function _M(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new B,color:new ze};break;case"SpotLight":t={position:new B,direction:new B,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":t={color:new ze,position:new B,halfWidth:new B,halfHeight:new B};break}return s[e.id]=t,t}}}function yM(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var vM=0;function MM(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function bM(s){let e=new _M,t=yM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new B);let i=new B,r=new st,o=new st;function a(c){let h=0,u=0,f=0;for(let F=0;F<9;F++)n.probe[F].set(0,0,0);let d=0,p=0,_=0,m=0,g=0,y=0,M=0,v=0,b=0,w=0,x=0,S=0,T=0,R=0;c.sort(MM);for(let F=0,X=c.length;F<X;F++){let C=c[F],U=C.color,V=C.intensity,G=C.distance,W=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Fs?W=C.shadow.map.texture:W=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=U.r*V,u+=U.g*V,f+=U.b*V;else if(C.isLightProbe){for(let D=0;D<9;D++)n.probe[D].addScaledVector(C.sh.coefficients[D],V);R++}else if(C.isSunLight){let D=e.get(C);if(D.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let H=C.shadow,N=t.get(C);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[p]=N,n.sunShadowMap[p]=W;let j=H.getViewportCount();for(let K=0;K<j;K++)n.sunShadowMatrix[_+K]=H.getMatrix(K),n.sunShadowCascade[_+K]=H._cascadeData[K];_+=j,p++}n.sun[d]=D,d++}else if(C.isDirectionalLight){let D=e.get(C);if(D.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let H=C.shadow,N=t.get(C);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize=H.mapSize,n.directionalShadow[m]=N,n.directionalShadowMap[m]=W,n.directionalShadowMatrix[m]=C.shadow.matrix,b++}n.directional[m]=D,m++}else if(C.isSpotLight){let D=e.get(C);D.position.setFromMatrixPosition(C.matrixWorld),D.color.copy(U).multiplyScalar(V),D.distance=G,D.coneCos=Math.cos(C.angle),D.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),D.decay=C.decay,n.spot[y]=D;let H=C.shadow;if(C.map&&(n.spotLightMap[S]=C.map,S++,H.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[y]=H.matrix,C.castShadow){let N=t.get(C);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize=H.mapSize,n.spotShadow[y]=N,n.spotShadowMap[y]=W,x++}y++}else if(C.isRectAreaLight){let D=e.get(C);D.color.copy(U).multiplyScalar(V),D.halfWidth.set(C.width*.5,0,0),D.halfHeight.set(0,C.height*.5,0),n.rectArea[M]=D,M++}else if(C.isPointLight){let D=e.get(C);if(D.color.copy(C.color).multiplyScalar(C.intensity),D.distance=C.distance,D.decay=C.decay,C.castShadow){let H=C.shadow,N=t.get(C);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize=H.mapSize,N.shadowCameraNear=H.camera.near,N.shadowCameraFar=H.camera.far,n.pointShadow[g]=N,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=C.shadow.matrix,w++}n.point[g]=D,g++}else if(C.isHemisphereLight){let D=e.get(C);D.skyColor.copy(C.color).multiplyScalar(V),D.groundColor.copy(C.groundColor).multiplyScalar(V),n.hemi[v]=D,v++}}M>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Oe.LTC_FLOAT_1,n.rectAreaLTC2=Oe.LTC_FLOAT_2):(n.rectAreaLTC1=Oe.LTC_HALF_1,n.rectAreaLTC2=Oe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let I=n.hash;(I.sunLength!==d||I.directionalLength!==m||I.pointLength!==g||I.spotLength!==y||I.rectAreaLength!==M||I.hemiLength!==v||I.numSunShadows!==p||I.numDirectionalShadows!==b||I.numPointShadows!==w||I.numSpotShadows!==x||I.numSpotMaps!==S||I.numLightProbes!==R)&&(n.sun.length=d,n.directional.length=m,n.spot.length=y,n.rectArea.length=M,n.point.length=g,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+S-T,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=R,I.sunLength=d,I.directionalLength=m,I.pointLength=g,I.spotLength=y,I.rectAreaLength=M,I.hemiLength=v,I.numSunShadows=p,I.numDirectionalShadows=b,I.numPointShadows=w,I.numSpotShadows=x,I.numSpotMaps=S,I.numLightProbes=R,n.version=vM++)}function l(c,h){let u=0,f=0,d=0,p=0,_=0,m=0,g=h.matrixWorldInverse;for(let y=0,M=c.length;y<M;y++){let v=c[y];if(v.isSunLight){let b=n.sun[u];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(g),u++}else if(v.isDirectionalLight){let b=n.directional[f];b.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(g),f++}else if(v.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(g),p++}else if(v.isRectAreaLight){let b=n.rectArea[_];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),b.halfWidth.set(v.width*.5,0,0),b.halfHeight.set(0,v.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),_++}else if(v.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){let b=n.hemi[m];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function Fm(s){let e=new bM(s),t=[],n=[],i=[];function r(u){h.camera=u,t.length=0,n.length=0,i.length=0}function o(u){u.isLightProbeGrid?i.push(u):t.push(u)}function a(u){n.push(u)}function l(){e.setup(t),i.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function SM(s){let e=new WeakMap;function t(i,r=0){let o=e.get(i),a;return o===void 0?(a=new Fm(s),e.set(i,[a])):r>=o.length?(a=new Fm(s),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var wM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,TM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,AM=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],EM=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Bm=new st,Fa=new B,hd=new B;function CM(s,e,t){let n=new ls,i=new Ne,r=new Ne,o=new Pt,a=new tc,l=new nc,c={},h=t.maxTextureSize,u={[Ni]:In,[In]:Ni,[fn]:fn},f=new ii({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ne},radius:{value:4}},vertexShader:wM,fragmentShader:TM}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new St;p.setAttribute("position",new kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new ht(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ea;let g=this.type;this.render=function(w,x,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===dc&&(Xe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ea);let T=s.getRenderTarget(),R=s.getActiveCubeFace(),I=s.getActiveMipmapLevel(),F=s.state;F.setBlending(cr),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let X=g!==this.type;X&&x.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(U=>U.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,U=w.length;C<U;C++){let V=w[C],G=V.shadow;if(G===void 0){Xe("WebGLShadowMap:",V,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);let W=G.getFrameExtents();i.multiply(W),r.copy(G.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/W.x),i.x=r.x*W.x,G.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/W.y),i.y=r.y*W.y,G.mapSize.y=r.y));let D=s.state.buffers.depth.getReversed();if(G.camera._reversedDepth=D,G.map===null||X===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===oo){if(V.isPointLight){Xe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new $n(i.x,i.y,{format:Fs,type:_i,minFilter:rn,magFilter:rn,generateMipmaps:!1}),G.map.texture.name=V.name+".shadowMap",G.map.depthTexture=new cs(i.x,i.y,Cn),G.map.depthTexture.name=V.name+".shadowMapDepth",G.map.depthTexture.format=rs,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=Yt,G.map.depthTexture.magFilter=Yt}else V.isPointLight?(G.map=new ka(i.x),G.map.depthTexture=new oa(i.x,ai)):(G.map=new $n(i.x,i.y),G.map.depthTexture=new cs(i.x,i.y,ai)),G.map.depthTexture.name=V.name+".shadowMap",G.map.depthTexture.format=rs,this.type===Ea?(G.map.depthTexture.compareFunction=D?Xu:Wu,G.map.depthTexture.minFilter=rn,G.map.depthTexture.magFilter=rn):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=Yt,G.map.depthTexture.magFilter=Yt);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==i.x||G.map.height!==i.y)&&G.map.setSize(i.x,i.y);let H=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();V.isPointLight!==!0&&G.updateMatrices(V,S);let N=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:S.layers;for(let j=0;j<H;j++){let K=G.getCamera(j);if(V.isPointLight){let k=G.camera,te=G.matrix,q=V.distance||k.far;q!==k.far&&(k.far=q,k.updateProjectionMatrix()),Fa.setFromMatrixPosition(V.matrixWorld),k.position.copy(Fa),hd.copy(k.position),hd.add(AM[j]),k.up.copy(EM[j]),k.lookAt(hd),k.updateMatrixWorld(),te.makeTranslation(-Fa.x,-Fa.y,-Fa.z),Bm.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),G._frustum.setFromProjectionMatrix(Bm,k.coordinateSystem,k.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)s.setRenderTarget(G.map,j),s.clear();else{j===0&&(s.setRenderTarget(G.map),s.clear());let k=G.getViewport(j);o.set(r.x*k.x,r.y*k.y,r.x*k.z,r.y*k.w),F.viewport(o)}n=G.getFrustum(j),v(x,S,K,V,N,this.type)}G.isPointLightShadow!==!0&&this.type===oo&&y(G,S),G.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(T,R,I)};function y(w,x){let S=e.update(_);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new $n(i.x,i.y,{format:Fs,type:_i}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(x,null,S,f,_,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(x,null,S,d,_,null)}function M(w,x,S,T){let R=null,I=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(I!==void 0)R=I;else if(R=S.isPointLight===!0?l:a,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let F=R.uuid,X=x.uuid,C=c[F];C===void 0&&(C={},c[F]=C);let U=C[X];U===void 0&&(U=R.clone(),C[X]=U,x.addEventListener("dispose",b)),R=U}if(R.visible=x.visible,R.wireframe=x.wireframe,T===oo?R.side=x.shadowSide!==null?x.shadowSide:x.side:R.side=x.shadowSide!==null?x.shadowSide:u[x.side],R.alphaMap=x.alphaMap,R.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,R.map=x.map,R.clipShadows=x.clipShadows,R.clippingPlanes=x.clippingPlanes,R.clipIntersection=x.clipIntersection,R.displacementMap=x.displacementMap,R.displacementScale=x.displacementScale,R.displacementBias=x.displacementBias,R.wireframeLinewidth=x.wireframeLinewidth,R.linewidth=x.linewidth,S.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let F=s.properties.get(R);F.light=S}return R}function v(w,x,S,T,R,I){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&I===oo)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let C=e.update(w),U=w.material;if(Array.isArray(U)){let V=C.groups;for(let G=0,W=V.length;G<W;G++){let D=V[G],H=U[D.materialIndex];if(H&&H.visible){let N=M(w,H,T,I);w.onBeforeShadow(s,w,x,S,C,N,D),s.renderBufferDirect(S,null,C,N,w,D),w.onAfterShadow(s,w,x,S,C,N,D)}}}else if(U.visible){let V=M(w,U,T,I);w.onBeforeShadow(s,w,x,S,C,V,null),s.renderBufferDirect(S,null,C,V,w,null),w.onAfterShadow(s,w,x,S,C,V,null)}}let X=w.children;for(let C=0,U=X.length;C<U;C++)v(X[C],x,S,T,R,I)}function b(w){w.target.removeEventListener("dispose",b);for(let S in c){let T=c[S],R=w.target.uuid;R in T&&(T[R].dispose(),delete T[R])}}}function RM(s,e){function t(){let P=!1,se=new Pt,re=null,ye=new Pt(0,0,0,0);return{setMask:function(xe){re!==xe&&!P&&(s.colorMask(xe,xe,xe,xe),re=xe)},setLocked:function(xe){P=xe},setClear:function(xe,ve,Be,Pe,pe){pe===!0&&(xe*=Pe,ve*=Pe,Be*=Pe),se.set(xe,ve,Be,Pe),ye.equals(se)===!1&&(s.clearColor(xe,ve,Be,Pe),ye.copy(se))},reset:function(){P=!1,re=null,ye.set(-1,0,0,0)}}}function n(){let P=!1,se=!1,re=null,ye=null,xe=null;return{setReversed:function(ve){if(se!==ve){let Be=e.get("EXT_clip_control");ve?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT),se=ve;let Pe=xe;xe=null,this.setClear(Pe)}},getReversed:function(){return se},setTest:function(ve){ve?Q(s.DEPTH_TEST):ee(s.DEPTH_TEST)},setMask:function(ve){re!==ve&&!P&&(s.depthMask(ve),re=ve)},setFunc:function(ve){if(se&&(ve=lm[ve]),ye!==ve){switch(ve){case Ul:s.depthFunc(s.NEVER);break;case Fl:s.depthFunc(s.ALWAYS);break;case Bl:s.depthFunc(s.LESS);break;case Vr:s.depthFunc(s.LEQUAL);break;case kl:s.depthFunc(s.EQUAL);break;case zl:s.depthFunc(s.GEQUAL);break;case Hl:s.depthFunc(s.GREATER);break;case Gl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ye=ve}},setLocked:function(ve){P=ve},setClear:function(ve){xe!==ve&&(xe=ve,se&&(ve=1-ve),s.clearDepth(ve))},reset:function(){P=!1,re=null,ye=null,xe=null,se=!1}}}function i(){let P=!1,se=null,re=null,ye=null,xe=null,ve=null,Be=null,Pe=null,pe=null;return{setTest:function(Le){P||(Le?Q(s.STENCIL_TEST):ee(s.STENCIL_TEST))},setMask:function(Le){se!==Le&&!P&&(s.stencilMask(Le),se=Le)},setFunc:function(Le,Fe,be){(re!==Le||ye!==Fe||xe!==be)&&(s.stencilFunc(Le,Fe,be),re=Le,ye=Fe,xe=be)},setOp:function(Le,Fe,be){(ve!==Le||Be!==Fe||Pe!==be)&&(s.stencilOp(Le,Fe,be),ve=Le,Be=Fe,Pe=be)},setLocked:function(Le){P=Le},setClear:function(Le){pe!==Le&&(s.clearStencil(Le),pe=Le)},reset:function(){P=!1,se=null,re=null,ye=null,xe=null,ve=null,Be=null,Pe=null,pe=null}}}let r=new t,o=new n,a=new i,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],_=null,m=!1,g=null,y=null,M=null,v=null,b=null,w=null,x=null,S=new ze(0,0,0),T=0,R=!1,I=null,F=null,X=null,C=null,U=null,V=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,W=0,D=s.getParameter(s.VERSION);D.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(D)[1]),G=W>=1):D.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(D)[1]),G=W>=2);let H=null,N={},j=s.getParameter(s.SCISSOR_BOX),K=s.getParameter(s.VIEWPORT),k=new Pt().fromArray(j),te=new Pt().fromArray(K);function q(P,se,re,ye){let xe=new Uint8Array(4),ve=s.createTexture();s.bindTexture(P,ve),s.texParameteri(P,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(P,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Be=0;Be<re;Be++)P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY?s.texImage3D(se,0,s.RGBA,1,1,ye,0,s.RGBA,s.UNSIGNED_BYTE,xe):s.texImage2D(se+Be,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,xe);return ve}let ae={};ae[s.TEXTURE_2D]=q(s.TEXTURE_2D,s.TEXTURE_2D,1),ae[s.TEXTURE_CUBE_MAP]=q(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[s.TEXTURE_2D_ARRAY]=q(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),ae[s.TEXTURE_3D]=q(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Q(s.DEPTH_TEST),o.setFunc(Vr),$e(!1),qe(Su),Q(s.CULL_FACE),ue(cr);function Q(P){h[P]!==!0&&(s.enable(P),h[P]=!0)}function ee(P){h[P]!==!1&&(s.disable(P),h[P]=!1)}function ge(P,se){return f[P]!==se?(s.bindFramebuffer(P,se),f[P]=se,P===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=se),P===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=se),!0):!1}function Se(P,se){let re=p,ye=!1;if(P){re=d.get(se),re===void 0&&(re=[],d.set(se,re));let xe=P.textures;if(re.length!==xe.length||re[0]!==s.COLOR_ATTACHMENT0){for(let ve=0,Be=xe.length;ve<Be;ve++)re[ve]=s.COLOR_ATTACHMENT0+ve;re.length=xe.length,ye=!0}}else re[0]!==s.BACK&&(re[0]=s.BACK,ye=!0);ye&&s.drawBuffers(re)}function Ce(P){return _!==P?(s.useProgram(P),_=P,!0):!1}let le={[hr]:s.FUNC_ADD,[Ip]:s.FUNC_SUBTRACT,[Pp]:s.FUNC_REVERSE_SUBTRACT};le[Lp]=s.MIN,le[Np]=s.MAX;let de={[Dp]:s.ZERO,[Op]:s.ONE,[Up]:s.SRC_COLOR,[Eu]:s.SRC_ALPHA,[Gp]:s.SRC_ALPHA_SATURATE,[zp]:s.DST_COLOR,[Bp]:s.DST_ALPHA,[Fp]:s.ONE_MINUS_SRC_COLOR,[Cu]:s.ONE_MINUS_SRC_ALPHA,[Hp]:s.ONE_MINUS_DST_COLOR,[kp]:s.ONE_MINUS_DST_ALPHA,[Vp]:s.CONSTANT_COLOR,[Wp]:s.ONE_MINUS_CONSTANT_COLOR,[Xp]:s.CONSTANT_ALPHA,[qp]:s.ONE_MINUS_CONSTANT_ALPHA};function ue(P,se,re,ye,xe,ve,Be,Pe,pe,Le){if(P===cr){m===!0&&(ee(s.BLEND),m=!1);return}if(m===!1&&(Q(s.BLEND),m=!0),P!==Rp){if(P!==g||Le!==R){if((y!==hr||b!==hr)&&(s.blendEquation(s.FUNC_ADD),y=hr,b=hr),Le)switch(P){case ao:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wu:s.blendFunc(s.ONE,s.ONE);break;case Tu:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Au:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:tt("WebGLState: Invalid blending: ",P);break}else switch(P){case ao:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wu:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Tu:tt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Au:tt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:tt("WebGLState: Invalid blending: ",P);break}M=null,v=null,w=null,x=null,S.set(0,0,0),T=0,g=P,R=Le}return}xe=xe||se,ve=ve||re,Be=Be||ye,(se!==y||xe!==b)&&(s.blendEquationSeparate(le[se],le[xe]),y=se,b=xe),(re!==M||ye!==v||ve!==w||Be!==x)&&(s.blendFuncSeparate(de[re],de[ye],de[ve],de[Be]),M=re,v=ye,w=ve,x=Be),(Pe.equals(S)===!1||pe!==T)&&(s.blendColor(Pe.r,Pe.g,Pe.b,pe),S.copy(Pe),T=pe),g=P,R=!1}function Ie(P,se){P.side===fn?ee(s.CULL_FACE):Q(s.CULL_FACE);let re=P.side===In;se&&(re=!re),$e(re),P.blending===ao&&P.transparent===!1?ue(cr):ue(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),o.setFunc(P.depthFunc),o.setTest(P.depthTest),o.setMask(P.depthWrite),r.setMask(P.colorWrite);let ye=P.stencilWrite;a.setTest(ye),ye&&(a.setMask(P.stencilWriteMask),a.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),a.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),Qe(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?Q(s.SAMPLE_ALPHA_TO_COVERAGE):ee(s.SAMPLE_ALPHA_TO_COVERAGE)}function $e(P){I!==P&&(P?s.frontFace(s.CW):s.frontFace(s.CCW),I=P)}function qe(P){P!==Ep?(Q(s.CULL_FACE),P!==F&&(P===Su?s.cullFace(s.BACK):P===Cp?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):ee(s.CULL_FACE),F=P}function _t(P){P!==X&&(G&&s.lineWidth(P),X=P)}function Qe(P,se,re){P?(Q(s.POLYGON_OFFSET_FILL),(C!==se||U!==re)&&(C=se,U=re,o.getReversed()&&(se=-se,re=-re),s.polygonOffset(se,re))):ee(s.POLYGON_OFFSET_FILL)}function Ee(P){P?Q(s.SCISSOR_TEST):ee(s.SCISSOR_TEST)}function He(P){P===void 0&&(P=s.TEXTURE0+V-1),H!==P&&(s.activeTexture(P),H=P)}function pt(P,se,re){re===void 0&&(H===null?re=s.TEXTURE0+V-1:re=H);let ye=N[re];ye===void 0&&(ye={type:void 0,texture:void 0},N[re]=ye),(ye.type!==P||ye.texture!==se)&&(H!==re&&(s.activeTexture(re),H=re),s.bindTexture(P,se||ae[P]),ye.type=P,ye.texture=se)}function $(){let P=N[H];P!==void 0&&P.type!==void 0&&(s.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function Nt(){try{s.compressedTexImage2D(...arguments)}catch(P){tt("WebGLState:",P)}}function dt(){try{s.compressedTexImage3D(...arguments)}catch(P){tt("WebGLState:",P)}}function ut(){try{s.texSubImage2D(...arguments)}catch(P){tt("WebGLState:",P)}}function we(){try{s.texSubImage3D(...arguments)}catch(P){tt("WebGLState:",P)}}function Ut(){try{s.compressedTexSubImage2D(...arguments)}catch(P){tt("WebGLState:",P)}}function Ue(){try{s.compressedTexSubImage3D(...arguments)}catch(P){tt("WebGLState:",P)}}function Ze(){try{s.texStorage2D(...arguments)}catch(P){tt("WebGLState:",P)}}function O(){try{s.texStorage3D(...arguments)}catch(P){tt("WebGLState:",P)}}function A(){try{s.texImage2D(...arguments)}catch(P){tt("WebGLState:",P)}}function ne(){try{s.texImage3D(...arguments)}catch(P){tt("WebGLState:",P)}}function _e(P){return u[P]!==void 0?u[P]:s.getParameter(P)}function fe(P,se){u[P]!==se&&(s.pixelStorei(P,se),u[P]=se)}function Me(P){k.equals(P)===!1&&(s.scissor(P.x,P.y,P.z,P.w),k.copy(P))}function Te(P){te.equals(P)===!1&&(s.viewport(P.x,P.y,P.z,P.w),te.copy(P))}function L(P,se){let re=c.get(se);re===void 0&&(re=new WeakMap,c.set(se,re));let ye=re.get(P);ye===void 0&&(ye=s.getUniformBlockIndex(se,P.name),s.uniformBlockBinding(se,ye,ye),re.set(P,ye))}function Z(P,se,re){let xe=c.get(se).get(P);l[xe]!==re&&(s.bindBufferBase(s.UNIFORM_BUFFER,xe,re),l[xe]=re)}function ie(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},H=null,N={},f={},l={},d=new WeakMap,p=[],_=null,m=!1,g=null,y=null,M=null,v=null,b=null,w=null,x=null,S=new ze(0,0,0),T=0,R=!1,I=null,F=null,X=null,C=null,U=null,k.set(0,0,s.canvas.width,s.canvas.height),te.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Q,disable:ee,bindFramebuffer:ge,drawBuffers:Se,useProgram:Ce,setBlending:ue,setMaterial:Ie,setFlipSided:$e,setCullFace:qe,setLineWidth:_t,setPolygonOffset:Qe,setScissorTest:Ee,activeTexture:He,bindTexture:pt,unbindTexture:$,compressedTexImage2D:Nt,compressedTexImage3D:dt,texImage2D:A,texImage3D:ne,pixelStorei:fe,getParameter:_e,updateUBOMapping:L,uniformBlockBinding:Z,texStorage2D:Ze,texStorage3D:O,texSubImage2D:ut,texSubImage3D:we,compressedTexSubImage2D:Ut,compressedTexSubImage3D:Ue,scissor:Me,viewport:Te,reset:ie}}function IM(s,e,t,n,i,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ne,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,_=new FinalizationRegistry(O=>p.delete(O)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(O,A){return m?new OffscreenCanvas(O,A):qr("canvas")}function y(O,A,ne){let _e=1,fe=Ze(O);if((fe.width>ne||fe.height>ne)&&(_e=ne/Math.max(fe.width,fe.height)),_e<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){let Me=Math.floor(_e*fe.width),Te=Math.floor(_e*fe.height);f===void 0&&(f=g(Me,Te));let L=A?g(Me,Te):f;return L.width=Me,L.height=Te,L.getContext("2d").drawImage(O,0,0,Me,Te),Xe("WebGLRenderer: Texture has been resized from ("+fe.width+"x"+fe.height+") to ("+Me+"x"+Te+")."),L}else return"data"in O&&Xe("WebGLRenderer: Image in DataTexture is too big ("+fe.width+"x"+fe.height+")."),O;return O}function M(O){return O.generateMipmaps}function v(O){s.generateMipmap(O)}function b(O){return O.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?s.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(O,A,ne,_e,fe,Me=!1){if(O!==null){if(s[O]!==void 0)return s[O];Xe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let Te;_e&&(Te=e.get("EXT_texture_norm16"),Te||Xe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let L=A;if(A===s.RED&&(ne===s.FLOAT&&(L=s.R32F),ne===s.HALF_FLOAT&&(L=s.R16F),ne===s.UNSIGNED_BYTE&&(L=s.R8),ne===s.UNSIGNED_SHORT&&Te&&(L=Te.R16_EXT),ne===s.SHORT&&Te&&(L=Te.R16_SNORM_EXT)),A===s.RED_INTEGER&&(ne===s.UNSIGNED_BYTE&&(L=s.R8UI),ne===s.UNSIGNED_SHORT&&(L=s.R16UI),ne===s.UNSIGNED_INT&&(L=s.R32UI),ne===s.BYTE&&(L=s.R8I),ne===s.SHORT&&(L=s.R16I),ne===s.INT&&(L=s.R32I)),A===s.RG&&(ne===s.FLOAT&&(L=s.RG32F),ne===s.HALF_FLOAT&&(L=s.RG16F),ne===s.UNSIGNED_BYTE&&(L=s.RG8),ne===s.UNSIGNED_SHORT&&Te&&(L=Te.RG16_EXT),ne===s.SHORT&&Te&&(L=Te.RG16_SNORM_EXT)),A===s.RG_INTEGER&&(ne===s.UNSIGNED_BYTE&&(L=s.RG8UI),ne===s.UNSIGNED_SHORT&&(L=s.RG16UI),ne===s.UNSIGNED_INT&&(L=s.RG32UI),ne===s.BYTE&&(L=s.RG8I),ne===s.SHORT&&(L=s.RG16I),ne===s.INT&&(L=s.RG32I)),A===s.RGB_INTEGER&&(ne===s.UNSIGNED_BYTE&&(L=s.RGB8UI),ne===s.UNSIGNED_SHORT&&(L=s.RGB16UI),ne===s.UNSIGNED_INT&&(L=s.RGB32UI),ne===s.BYTE&&(L=s.RGB8I),ne===s.SHORT&&(L=s.RGB16I),ne===s.INT&&(L=s.RGB32I)),A===s.RGBA_INTEGER&&(ne===s.UNSIGNED_BYTE&&(L=s.RGBA8UI),ne===s.UNSIGNED_SHORT&&(L=s.RGBA16UI),ne===s.UNSIGNED_INT&&(L=s.RGBA32UI),ne===s.BYTE&&(L=s.RGBA8I),ne===s.SHORT&&(L=s.RGBA16I),ne===s.INT&&(L=s.RGBA32I)),A===s.RGB&&(ne===s.UNSIGNED_SHORT&&Te&&(L=Te.RGB16_EXT),ne===s.SHORT&&Te&&(L=Te.RGB16_SNORM_EXT),ne===s.UNSIGNED_INT_5_9_9_9_REV&&(L=s.RGB9_E5),ne===s.UNSIGNED_INT_10F_11F_11F_REV&&(L=s.R11F_G11F_B10F)),A===s.RGBA){let Z=Me?Wo:ct.getTransfer(fe);ne===s.FLOAT&&(L=s.RGBA32F),ne===s.HALF_FLOAT&&(L=s.RGBA16F),ne===s.UNSIGNED_BYTE&&(L=Z===Ct?s.SRGB8_ALPHA8:s.RGBA8),ne===s.UNSIGNED_SHORT&&Te&&(L=Te.RGBA16_EXT),ne===s.SHORT&&Te&&(L=Te.RGBA16_SNORM_EXT),ne===s.UNSIGNED_SHORT_4_4_4_4&&(L=s.RGBA4),ne===s.UNSIGNED_SHORT_5_5_5_1&&(L=s.RGB5_A1)}return(L===s.R16F||L===s.R32F||L===s.RG16F||L===s.RG32F||L===s.RGBA16F||L===s.RGBA32F)&&e.get("EXT_color_buffer_float"),L}function x(O,A){let ne;return O?A===null||A===ai||A===fr?ne=s.DEPTH24_STENCIL8:A===Cn?ne=s.DEPTH32F_STENCIL8:A===ho&&(ne=s.DEPTH24_STENCIL8,Xe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ai||A===fr?ne=s.DEPTH_COMPONENT24:A===Cn?ne=s.DEPTH_COMPONENT32F:A===ho&&(ne=s.DEPTH_COMPONENT16),ne}function S(O,A){return M(O)===!0||O.isFramebufferTexture&&O.minFilter!==Yt&&O.minFilter!==rn?Math.log2(Math.max(A.width,A.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?A.mipmaps.length:1}function T(O){let A=new WeakRef(O);n.get(O).__ref=A,p.add(A),_.register(O,A,A)}function R(O){let A=n.get(O).__ref;A!==void 0&&(p.delete(A),_.unregister(A))}function I(O){X(O.target)}function F(O){C(O.target)}function X(O){O.removeEventListener("dispose",I),R(O),V(O),O.isVideoTexture&&h.delete(O),O.isHTMLTexture&&u.delete(O)}function C(O){O.removeEventListener("dispose",F),R(O),W(O)}function U(){for(let O of p){let A=O.deref();A!==void 0&&(A.isRenderTarget===!0?C(A):X(A))}p.clear(),u.clear()}function V(O){let A=n.get(O);if(A.__webglInit===void 0)return;let ne=O.source,_e=d.get(ne);if(_e){let fe=_e[A.__cacheKey];fe.usedTimes--,fe.usedTimes===0&&G(O),Object.keys(_e).length===0&&d.delete(ne)}n.remove(O)}function G(O){let A=n.get(O);s.deleteTexture(A.__webglTexture);let ne=O.source,_e=d.get(ne);delete _e[A.__cacheKey],o.memory.textures--}function W(O){let A=n.get(O);A.__depthDisposeCallback&&A.__depthDisposeCallback();let ne=O.depthTexture;if(ne&&ne.renderTarget===O&&X(ne),O.isWebGLCubeRenderTarget)for(let fe=0;fe<6;fe++){if(Array.isArray(A.__webglFramebuffer[fe]))for(let Me=0;Me<A.__webglFramebuffer[fe].length;Me++)s.deleteFramebuffer(A.__webglFramebuffer[fe][Me]);else s.deleteFramebuffer(A.__webglFramebuffer[fe]);A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer[fe])}else{if(Array.isArray(A.__webglFramebuffer))for(let fe=0;fe<A.__webglFramebuffer.length;fe++)s.deleteFramebuffer(A.__webglFramebuffer[fe]);else s.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&s.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let fe=0;fe<A.__webglColorRenderbuffer.length;fe++)A.__webglColorRenderbuffer[fe]&&s.deleteRenderbuffer(A.__webglColorRenderbuffer[fe]);A.__webglDepthRenderbuffer&&s.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let _e=O.textures;for(let fe=0,Me=_e.length;fe<Me;fe++){let Te=n.get(_e[fe]);Te.__webglTexture&&(s.deleteTexture(Te.__webglTexture),o.memory.textures--),n.remove(_e[fe])}n.remove(O)}let D=0;function H(){D=0}function N(){return D}function j(O){D=O}function K(){let O=D;return O>=i.maxTextures&&Xe("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+i.maxTextures),D+=1,O}function k(O){let A=[];return A.push(O.wrapS),A.push(O.wrapT),A.push(O.wrapR||0),A.push(O.magFilter),A.push(O.minFilter),A.push(O.anisotropy),A.push(O.internalFormat),A.push(O.format),A.push(O.type),A.push(O.generateMipmaps),A.push(O.mipmapsAutoUpdate),A.push(O.premultiplyAlpha),A.push(O.flipY),A.push(O.unpackAlignment),A.push(O.colorSpace),A.join()}function te(O,A){let ne=n.get(O);if(O.isVideoTexture&&Ut(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&ne.__version!==O.version){let _e=O.image;if(_e===null)Xe("WebGLRenderer: Texture marked for update but no image data found.");else if(_e.complete===!1)Xe("WebGLRenderer: Texture marked for update but image is incomplete");else{Ie(ne,O,A);return}}else O.isExternalTexture&&(ne.__webglTexture=O.sourceTexture?O.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,ne.__webglTexture,s.TEXTURE0+A)}function q(O,A){let ne=n.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&ne.__version!==O.version){Ie(ne,O,A);return}else O.isExternalTexture&&(ne.__webglTexture=O.sourceTexture?O.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,ne.__webglTexture,s.TEXTURE0+A)}function ae(O,A){let ne=n.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&ne.__version!==O.version){Ie(ne,O,A);return}t.bindTexture(s.TEXTURE_3D,ne.__webglTexture,s.TEXTURE0+A)}function Q(O,A){let ne=n.get(O);if(O.version>0&&ne.__version!==O.version){$e(ne,O,A);return}t.bindTexture(s.TEXTURE_CUBE_MAP,ne.__webglTexture,s.TEXTURE0+A)}let ee={[Ns]:s.REPEAT,[ti]:s.CLAMP_TO_EDGE,[Wr]:s.MIRRORED_REPEAT},ge={[Yt]:s.NEAREST,[gc]:s.NEAREST_MIPMAP_NEAREST,[dr]:s.NEAREST_MIPMAP_LINEAR,[rn]:s.LINEAR,[co]:s.LINEAR_MIPMAP_NEAREST,[oi]:s.LINEAR_MIPMAP_LINEAR},Se={[em]:s.NEVER,[qu]:s.ALWAYS,[tm]:s.LESS,[Wu]:s.LEQUAL,[nm]:s.EQUAL,[Xu]:s.GEQUAL,[im]:s.GREATER,[sm]:s.NOTEQUAL};function Ce(O,A){if(A.type===Cn&&e.has("OES_texture_float_linear")===!1&&(A.magFilter===rn||A.magFilter===co||A.magFilter===dr||A.magFilter===oi||A.minFilter===rn||A.minFilter===co||A.minFilter===dr||A.minFilter===oi)&&Xe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(O,s.TEXTURE_WRAP_S,ee[A.wrapS]),s.texParameteri(O,s.TEXTURE_WRAP_T,ee[A.wrapT]),(O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY)&&s.texParameteri(O,s.TEXTURE_WRAP_R,ee[A.wrapR]),s.texParameteri(O,s.TEXTURE_MAG_FILTER,ge[A.magFilter]),s.texParameteri(O,s.TEXTURE_MIN_FILTER,ge[A.minFilter]),A.compareFunction&&(s.texParameteri(O,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(O,s.TEXTURE_COMPARE_FUNC,Se[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Yt||A.minFilter!==dr&&A.minFilter!==oi||A.type===Cn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let ne=e.get("EXT_texture_filter_anisotropic");s.texParameterf(O,ne.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,i.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function le(O,A){let ne=!1;O.__webglInit===void 0&&(O.__webglInit=!0,A.addEventListener("dispose",I),T(A));let _e=A.source,fe=d.get(_e);fe===void 0&&(fe={},d.set(_e,fe));let Me=k(A);if(Me!==O.__cacheKey){fe[Me]===void 0&&(fe[Me]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,ne=!0),fe[Me].usedTimes++;let Te=fe[O.__cacheKey];Te!==void 0&&(fe[O.__cacheKey].usedTimes--,Te.usedTimes===0&&G(A)),O.__cacheKey=Me,O.__webglTexture=fe[Me].texture}return ne}function de(O,A,ne){return Math.floor(Math.floor(O/ne)/A)}function ue(O,A,ne,_e){let Me=O.updateRanges;if(Me.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,A.width,A.height,ne,_e,A.data);else{Me.sort((P,se)=>P.start-se.start);let Te=0;for(let P=1;P<Me.length;P++){let se=Me[Te],re=Me[P],ye=se.start+se.count,xe=de(re.start,A.width,4),ve=de(se.start,A.width,4);re.start<=ye+1&&xe===ve&&de(re.start+re.count-1,A.width,4)===xe?se.count=Math.max(se.count,re.start+re.count-se.start):(++Te,Me[Te]=re)}Me.length=Te+1;let L=t.getParameter(s.UNPACK_ROW_LENGTH),Z=t.getParameter(s.UNPACK_SKIP_PIXELS),ie=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,A.width);for(let P=0,se=Me.length;P<se;P++){let re=Me[P],ye=Math.floor(re.start/4),xe=Math.ceil(re.count/4),ve=ye%A.width,Be=Math.floor(ye/A.width),Pe=xe,pe=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,ve),t.pixelStorei(s.UNPACK_SKIP_ROWS,Be),t.texSubImage2D(s.TEXTURE_2D,0,ve,Be,Pe,pe,ne,_e,A.data)}O.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,L),t.pixelStorei(s.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(s.UNPACK_SKIP_ROWS,ie)}}function Ie(O,A,ne){let _e=s.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(_e=s.TEXTURE_2D_ARRAY),A.isData3DTexture&&(_e=s.TEXTURE_3D);let fe=le(O,A),Me=A.source;t.bindTexture(_e,O.__webglTexture,s.TEXTURE0+ne);let Te=n.get(Me);if(Me.version!==Te.__version||fe===!0){if(t.activeTexture(s.TEXTURE0+ne),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let pe=ct.getPrimaries(ct.workingColorSpace),Le=A.colorSpace===gs?null:ct.getPrimaries(A.colorSpace),Fe=A.colorSpace===gs||pe===Le?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe)}t.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment);let Z=y(A.image,!1,i.maxTextureSize);Z=Ue(A,Z);let ie=r.convert(A.format,A.colorSpace),P=r.convert(A.type),se=w(A.internalFormat,ie,P,A.normalized,A.colorSpace,A.isVideoTexture);Ce(_e,A);let re,ye=A.mipmaps,xe=A.isVideoTexture!==!0,ve=Te.__version===void 0||fe===!0,Be=Me.dataReady,Pe=S(A,Z);if(A.isDepthTexture)se=x(A.format===ms,A.type),ve&&(xe?t.texStorage2D(s.TEXTURE_2D,1,se,Z.width,Z.height):t.texImage2D(s.TEXTURE_2D,0,se,Z.width,Z.height,0,ie,P,null));else if(A.isDataTexture)if(ye.length>0){xe&&ve&&t.texStorage2D(s.TEXTURE_2D,Pe,se,ye[0].width,ye[0].height);for(let pe=0,Le=ye.length;pe<Le;pe++)re=ye[pe],xe?Be&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,re.width,re.height,ie,P,re.data):t.texImage2D(s.TEXTURE_2D,pe,se,re.width,re.height,0,ie,P,re.data);A.generateMipmaps=!1}else xe?(ve&&t.texStorage2D(s.TEXTURE_2D,Pe,se,Z.width,Z.height),Be&&ue(A,Z,ie,P)):t.texImage2D(s.TEXTURE_2D,0,se,Z.width,Z.height,0,ie,P,Z.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){xe&&ve&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Pe,se,ye[0].width,ye[0].height,Z.depth);for(let pe=0,Le=ye.length;pe<Le;pe++)if(re=ye[pe],A.format!==Un)if(ie!==null)if(xe){if(Be)if(A.layerUpdates.size>0){let Fe=id(re.width,re.height,A.format,A.type);for(let be of A.layerUpdates){let ot=re.data.subarray(be*Fe/re.data.BYTES_PER_ELEMENT,(be+1)*Fe/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,be,re.width,re.height,1,ie,ot)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,re.width,re.height,Z.depth,ie,re.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,pe,se,re.width,re.height,Z.depth,0,re.data,0,0);else Xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else xe?Be&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,re.width,re.height,Z.depth,ie,P,re.data):t.texImage3D(s.TEXTURE_2D_ARRAY,pe,se,re.width,re.height,Z.depth,0,ie,P,re.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{xe&&ve&&t.texStorage2D(s.TEXTURE_2D,Pe,se,ye[0].width,ye[0].height);for(let pe=0,Le=ye.length;pe<Le;pe++)re=ye[pe],A.format!==Un?ie!==null?xe?Be&&t.compressedTexSubImage2D(s.TEXTURE_2D,pe,0,0,re.width,re.height,ie,re.data):t.compressedTexImage2D(s.TEXTURE_2D,pe,se,re.width,re.height,0,re.data):Xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):xe?Be&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,re.width,re.height,ie,P,re.data):t.texImage2D(s.TEXTURE_2D,pe,se,re.width,re.height,0,ie,P,re.data)}else if(A.isDataArrayTexture)if(xe){if(ve&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Pe,se,Z.width,Z.height,Z.depth),Be)if(A.layerUpdates.size>0){let pe=id(Z.width,Z.height,A.format,A.type);for(let Le of A.layerUpdates){let Fe=Z.data.subarray(Le*pe/Z.data.BYTES_PER_ELEMENT,(Le+1)*pe/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Le,Z.width,Z.height,1,ie,P,Fe)}A.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ie,P,Z.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,se,Z.width,Z.height,Z.depth,0,ie,P,Z.data);else if(A.isData3DTexture)xe?(ve&&t.texStorage3D(s.TEXTURE_3D,Pe,se,Z.width,Z.height,Z.depth),Be&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ie,P,Z.data)):t.texImage3D(s.TEXTURE_3D,0,se,Z.width,Z.height,Z.depth,0,ie,P,Z.data);else if(A.isFramebufferTexture){if(ve)if(xe)t.texStorage2D(s.TEXTURE_2D,Pe,se,Z.width,Z.height);else{let pe=Z.width,Le=Z.height;for(let Fe=0;Fe<Pe;Fe++)t.texImage2D(s.TEXTURE_2D,Fe,se,pe,Le,0,ie,P,null),pe>>=1,Le>>=1}}else if(A.isHTMLTexture){if("texElementImage2D"in s){let pe=s.canvas;if(pe.hasAttribute("layoutsubtree")||pe.setAttribute("layoutsubtree","true"),Z.parentNode!==pe){pe.appendChild(Z),u.add(A),pe.onpaint=Le=>{let Fe=Le.changedElements;for(let be of u)Fe.includes(be.image)&&(be.needsUpdate=!0)},pe.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,Z);else{let Fe=s.RGBA,be=s.RGBA,ot=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Fe,be,ot,Z)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ye.length>0){if(xe&&ve){let pe=Ze(ye[0]);t.texStorage2D(s.TEXTURE_2D,Pe,se,pe.width,pe.height)}for(let pe=0,Le=ye.length;pe<Le;pe++)re=ye[pe],xe?Be&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,ie,P,re):t.texImage2D(s.TEXTURE_2D,pe,se,ie,P,re);A.generateMipmaps=!1}else if(xe){if(ve){let pe=Ze(Z);t.texStorage2D(s.TEXTURE_2D,Pe,se,pe.width,pe.height)}Be&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,ie,P,Z)}else t.texImage2D(s.TEXTURE_2D,0,se,ie,P,Z);M(A)&&A.mipmapsAutoUpdate===!0&&v(_e),Te.__version=Me.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function $e(O,A,ne){if(A.image.length!==6)return;let _e=le(O,A),fe=A.source;t.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture,s.TEXTURE0+ne);let Me=n.get(fe);if(fe.version!==Me.__version||_e===!0){t.activeTexture(s.TEXTURE0+ne);let Te=ct.getPrimaries(ct.workingColorSpace),L=A.colorSpace===gs?null:ct.getPrimaries(A.colorSpace),Z=A.colorSpace===gs||Te===L?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let ie=A.isCompressedTexture||A.image[0].isCompressedTexture,P=A.image[0]&&A.image[0].isDataTexture,se=[];for(let be=0;be<6;be++)!ie&&!P?se[be]=y(A.image[be],!0,i.maxCubemapSize):se[be]=P?A.image[be].image:A.image[be],se[be]=Ue(A,se[be]);let re=se[0],ye=r.convert(A.format,A.colorSpace),xe=r.convert(A.type),ve=w(A.internalFormat,ye,xe,A.normalized,A.colorSpace),Be=A.isVideoTexture!==!0,Pe=Me.__version===void 0||_e===!0,pe=fe.dataReady,Le=S(A,re);Ce(s.TEXTURE_CUBE_MAP,A);let Fe;if(A.isDepthTexture){if(ve=x(A.format===ms,A.type),Pe)if(Be)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,ve,re.width,re.height);else for(let be=0;be<6;be++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,ve,re.width,re.height,0,ye,xe,null)}else if(ie){Be&&Pe&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Le,ve,re.width,re.height);for(let be=0;be<6;be++){Fe=se[be].mipmaps;for(let ot=0;ot<Fe.length;ot++){let it=Fe[ot];A.format!==Un?ye!==null?Be?pe&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot,0,0,it.width,it.height,ye,it.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot,ve,it.width,it.height,0,it.data):Xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot,0,0,it.width,it.height,ye,xe,it.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot,ve,it.width,it.height,0,ye,xe,it.data)}}}else{if(Fe=A.mipmaps,Be&&Pe){Fe.length>0&&Le++;let be=Ze(se[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Le,ve,be.width,be.height)}for(let be=0;be<6;be++)if(P){Be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,0,0,se[be].width,se[be].height,ye,xe,se[be].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,ve,se[be].width,se[be].height,0,ye,xe,se[be].data);for(let ot=0;ot<Fe.length;ot++){let Nn=Fe[ot].image[be].image;Be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot+1,0,0,Nn.width,Nn.height,ye,xe,Nn.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot+1,ve,Nn.width,Nn.height,0,ye,xe,Nn.data)}}else{Be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,0,0,ye,xe,se[be]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,ve,ye,xe,se[be]);for(let ot=0;ot<Fe.length;ot++){let it=Fe[ot];Be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot+1,0,0,ye,xe,it.image[be]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+be,ot+1,ve,ye,xe,it.image[be])}}}M(A)&&A.mipmapsAutoUpdate===!0&&v(s.TEXTURE_CUBE_MAP),Me.__version=fe.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function qe(O,A,ne,_e,fe,Me){let Te=r.convert(ne.format,ne.colorSpace),L=r.convert(ne.type),Z=w(ne.internalFormat,Te,L,ne.normalized,ne.colorSpace),ie=n.get(A),P=n.get(ne);if(P.__renderTarget=A,!ie.__hasExternalTextures){let se=Math.max(1,A.width>>Me),re=Math.max(1,A.height>>Me);fe===s.TEXTURE_3D||fe===s.TEXTURE_2D_ARRAY?t.texImage3D(fe,Me,Z,se,re,A.depth,0,Te,L,null):t.texImage2D(fe,Me,Z,se,re,0,Te,L,null)}t.bindFramebuffer(s.FRAMEBUFFER,O),we(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,_e,fe,P.__webglTexture,0,ut(A)):(fe===s.TEXTURE_2D||fe>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&fe<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,_e,fe,P.__webglTexture,Me),t.bindFramebuffer(s.FRAMEBUFFER,null)}function _t(O,A,ne){if(s.bindRenderbuffer(s.RENDERBUFFER,O),A.depthBuffer){let _e=A.depthTexture,fe=_e&&_e.isDepthTexture?_e.type:null,Me=x(A.stencilBuffer,fe),Te=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;we(A)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ut(A),Me,A.width,A.height):ne?s.renderbufferStorageMultisample(s.RENDERBUFFER,ut(A),Me,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,Me,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Te,s.RENDERBUFFER,O)}else{let _e=A.textures;for(let fe=0;fe<_e.length;fe++){let Me=_e[fe],Te=r.convert(Me.format,Me.colorSpace),L=r.convert(Me.type),Z=w(Me.internalFormat,Te,L,Me.normalized,Me.colorSpace);we(A)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ut(A),Z,A.width,A.height):ne?s.renderbufferStorageMultisample(s.RENDERBUFFER,ut(A),Z,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,Z,A.width,A.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Qe(O,A,ne){let _e=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,O),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let fe=n.get(A.depthTexture);fe.__renderTarget=A;let Me=_e?A.depthTexture.image[0]:A.depthTexture.image;(!fe.__webglTexture||Me.width!==A.width||Me.height!==A.height)&&(Me.width=A.width,Me.height=A.height,A.depthTexture.needsUpdate=!0),_e?Q(A.depthTexture,0):te(A.depthTexture,0);let Te=fe.__webglTexture,L=ut(A),Z=_e?s.TEXTURE_CUBE_MAP_POSITIVE_X+ne:s.TEXTURE_2D,ie=A.depthTexture.format===ms?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(A.depthTexture.format===rs)we(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ie,Z,Te,0,L):s.framebufferTexture2D(s.FRAMEBUFFER,ie,Z,Te,0);else if(A.depthTexture.format===ms)we(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ie,Z,Te,0,L):s.framebufferTexture2D(s.FRAMEBUFFER,ie,Z,Te,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ee(O){let A=n.get(O),ne=O.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==O.depthTexture){let _e=O.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),_e){let fe=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,_e.removeEventListener("dispose",fe)};_e.addEventListener("dispose",fe),A.__depthDisposeCallback=fe}A.__boundDepthTexture=_e}if(O.depthTexture&&!A.__autoAllocateDepthBuffer)if(ne)for(let _e=0;_e<6;_e++)Qe(A.__webglFramebuffer[_e],O,_e);else O.texture.mipmaps.length>0?Qe(A.__webglFramebuffer[0],O,0):Qe(A.__webglFramebuffer,O,0);else if(ne){A.__webglDepthbuffer=[];for(let _e=0;_e<6;_e++)if(t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[_e]),A.__webglDepthbuffer[_e]===void 0)A.__webglDepthbuffer[_e]=s.createRenderbuffer(),_t(A.__webglDepthbuffer[_e],O,!1);else{let fe=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Me=A.__webglDepthbuffer[_e];s.bindRenderbuffer(s.RENDERBUFFER,Me),s.framebufferRenderbuffer(s.FRAMEBUFFER,fe,s.RENDERBUFFER,Me)}}else if(O.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=s.createRenderbuffer(),_t(A.__webglDepthbuffer,O,!1);else{let fe=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Me=A.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Me),s.framebufferRenderbuffer(s.FRAMEBUFFER,fe,s.RENDERBUFFER,Me)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function He(O,A,ne){let _e=n.get(O);A!==void 0&&qe(_e.__webglFramebuffer,O,O.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),ne!==void 0&&Ee(O)}function pt(O){let A=O.texture,ne=n.get(O),_e=n.get(A);O.addEventListener("dispose",F),T(O);let fe=O.textures,Me=O.isWebGLCubeRenderTarget===!0,Te=fe.length>1;if(Te||(_e.__webglTexture===void 0&&(_e.__webglTexture=s.createTexture()),_e.__version=A.version,o.memory.textures++),Me){ne.__webglFramebuffer=[];for(let L=0;L<6;L++)if(A.mipmaps.length>0){ne.__webglFramebuffer[L]=[];for(let Z=0;Z<A.mipmaps.length;Z++)ne.__webglFramebuffer[L][Z]=s.createFramebuffer()}else ne.__webglFramebuffer[L]=s.createFramebuffer()}else{if(A.mipmaps.length>0){ne.__webglFramebuffer=[];for(let L=0;L<A.mipmaps.length;L++)ne.__webglFramebuffer[L]=s.createFramebuffer()}else ne.__webglFramebuffer=s.createFramebuffer();if(Te)for(let L=0,Z=fe.length;L<Z;L++){let ie=n.get(fe[L]);ie.__webglTexture===void 0&&(ie.__webglTexture=s.createTexture(),o.memory.textures++)}if(O.samples>0&&we(O)===!1){ne.__webglMultisampledFramebuffer=s.createFramebuffer(),ne.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,ne.__webglMultisampledFramebuffer);for(let L=0;L<fe.length;L++){let Z=fe[L];ne.__webglColorRenderbuffer[L]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,ne.__webglColorRenderbuffer[L]);let ie=r.convert(Z.format,Z.colorSpace),P=r.convert(Z.type),se=w(Z.internalFormat,ie,P,Z.normalized,Z.colorSpace,O.isXRRenderTarget===!0),re=ut(O);s.renderbufferStorageMultisample(s.RENDERBUFFER,re,se,O.width,O.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+L,s.RENDERBUFFER,ne.__webglColorRenderbuffer[L])}s.bindRenderbuffer(s.RENDERBUFFER,null),O.depthBuffer&&(ne.__webglDepthRenderbuffer=s.createRenderbuffer(),_t(ne.__webglDepthRenderbuffer,O,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Me){t.bindTexture(s.TEXTURE_CUBE_MAP,_e.__webglTexture),Ce(s.TEXTURE_CUBE_MAP,A);for(let L=0;L<6;L++)if(A.mipmaps.length>0)for(let Z=0;Z<A.mipmaps.length;Z++)qe(ne.__webglFramebuffer[L][Z],O,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+L,Z);else qe(ne.__webglFramebuffer[L],O,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+L,0);M(A)?v(s.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(Te){for(let L=0,Z=fe.length;L<Z;L++){let ie=fe[L],P=n.get(ie),se=s.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(se=O.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(se,P.__webglTexture),Ce(se,ie),qe(ne.__webglFramebuffer,O,ie,s.COLOR_ATTACHMENT0+L,se,0),M(ie)&&v(se)}t.unbindTexture()}else{let L=s.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(L=O.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(L,_e.__webglTexture),Ce(L,A),A.mipmaps.length>0)for(let Z=0;Z<A.mipmaps.length;Z++)qe(ne.__webglFramebuffer[Z],O,A,s.COLOR_ATTACHMENT0,L,Z);else qe(ne.__webglFramebuffer,O,A,s.COLOR_ATTACHMENT0,L,0);M(A)?v(L):A.mipmaps.length>0&&s.texParameteri(L,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}O.depthBuffer&&Ee(O)}function $(O){let A=O.textures;for(let ne=0,_e=A.length;ne<_e;ne++){let fe=A[ne];if(M(fe)&&fe.mipmapsAutoUpdate===!0){let Me=b(O),Te=n.get(fe).__webglTexture;t.bindTexture(Me,Te),v(Me),t.unbindTexture()}}}let Nt=[];function dt(O){if(O.samples>0){if(we(O)===!1){let A=O.textures,ne=O.width,_e=O.height,fe=s.COLOR_BUFFER_BIT,Me=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Te=n.get(O),L=A.length>1;if(L)for(let ie=0;ie<A.length;ie++)t.bindFramebuffer(s.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ie,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,Te.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ie,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let ie=0;ie<A.length;ie++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(fe|=s.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(fe|=s.STENCIL_BUFFER_BIT)),L){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Te.__webglColorRenderbuffer[ie]);let P=n.get(A[ie]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,P,0)}s.blitFramebuffer(0,0,ne,_e,0,0,ne,_e,fe,s.NEAREST),l===!0&&(Nt.length=0,Nt.push(s.COLOR_ATTACHMENT0+ie),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&Nt.push(Me),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Nt))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),L)for(let ie=0;ie<A.length;ie++){t.bindFramebuffer(s.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ie,s.RENDERBUFFER,Te.__webglColorRenderbuffer[ie]);let P=n.get(A[ie]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,Te.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ie,s.TEXTURE_2D,P,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&l){let A=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[A])}}}function ut(O){return Math.min(i.maxSamples,O.samples)}function we(O){let A=n.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Ut(O){let A=o.render.frame;h.get(O)!==A&&(h.set(O,A),O.update())}function Ue(O,A){let ne=O.colorSpace,_e=O.format,fe=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||ne!==mn&&ne!==gs&&(ct.getTransfer(ne)===Ct?(_e!==Un||fe!==kn)&&Xe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):tt("WebGLTextures: Unsupported texture color space:",ne)),A}function Ze(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(c.width=O.naturalWidth||O.width,c.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(c.width=O.displayWidth,c.height=O.displayHeight):(c.width=O.width,c.height=O.height),c}this.allocateTextureUnit=K,this.resetTextureUnits=H,this.getTextureUnits=N,this.setTextureUnits=j,this.setTexture2D=te,this.setTexture2DArray=q,this.setTexture3D=ae,this.setTextureCube=Q,this.rebindTextures=He,this.setupRenderTarget=pt,this.updateRenderTargetMipmap=$,this.updateMultisampleRenderTarget=dt,this.setupDepthRenderbuffer=Ee,this.setupFrameBufferTexture=qe,this.useMultisampledRTT=we,this.dispose=U}function PM(s,e){function t(n,i=gs){let r,o=ct.getTransfer(i);if(n===kn)return s.UNSIGNED_BYTE;if(n===_c)return s.UNSIGNED_SHORT_4_4_4_4;if(n===yc)return s.UNSIGNED_SHORT_5_5_5_1;if(n===ku)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===zu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Fu)return s.BYTE;if(n===Bu)return s.SHORT;if(n===ho)return s.UNSIGNED_SHORT;if(n===xc)return s.INT;if(n===ai)return s.UNSIGNED_INT;if(n===Cn)return s.FLOAT;if(n===_i)return s.HALF_FLOAT;if(n===Hu)return s.ALPHA;if(n===Gu)return s.RGB;if(n===Un)return s.RGBA;if(n===rs)return s.DEPTH_COMPONENT;if(n===ms)return s.DEPTH_STENCIL;if(n===vc)return s.RED;if(n===Ca)return s.RED_INTEGER;if(n===Fs)return s.RG;if(n===Mc)return s.RG_INTEGER;if(n===bc)return s.RGBA_INTEGER;if(n===Ra||n===Ia||n===Pa||n===La)if(o===Ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ra)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ra)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Sc||n===wc||n===Tc||n===Ac)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Sc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===wc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Tc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ac)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ec||n===Cc||n===Rc||n===Ic||n===Pc||n===Na||n===Lc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ec||n===Cc)return o===Ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Rc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ic)return r.COMPRESSED_R11_EAC;if(n===Pc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Na)return r.COMPRESSED_RG11_EAC;if(n===Lc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Nc||n===Dc||n===Oc||n===Uc||n===Fc||n===Bc||n===kc||n===zc||n===Hc||n===Gc||n===Vc||n===Wc||n===Xc||n===qc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Nc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Dc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Oc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Uc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Fc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Bc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===kc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===zc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Hc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Gc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Vc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Wc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Xc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qc)return o===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Yc||n===$c||n===Zc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Yc)return o===Ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===$c)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Zc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===jc||n===Kc||n===Da||n===Jc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===jc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Kc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Da)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Jc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===fr?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var LM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,NM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,xd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new aa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ii({vertexShader:LM,fragmentShader:NM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ht(new rr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_d=class extends Ci{constructor(e,t){super();let n=this,i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,_=typeof XRWebGLBinding<"u",m=new xd,g={},y=t.getContextAttributes(),M=null,v=null,b=[],w=[],x=new Ne,S=null,T=null,R=new nn;R.viewport=new Pt;let I=new nn;I.viewport=new Pt;let F=[R,I],X=new hc,C=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(k){let te=b[k];return te===void 0&&(te=new jr,b[k]=te),te.getTargetRaySpace()},this.getControllerGrip=function(k){let te=b[k];return te===void 0&&(te=new jr,b[k]=te),te.getGripSpace()},this.getHand=function(k){let te=b[k];return te===void 0&&(te=new jr,b[k]=te),te.getHandSpace()};function V(k){let te=w.indexOf(k.inputSource);if(te===-1)return;let q=b[te];q!==void 0&&(q.update(k.inputSource,k.frame,c||o),q.dispatchEvent({type:k.type,data:k.inputSource}))}function G(){i.removeEventListener("select",V),i.removeEventListener("selectstart",V),i.removeEventListener("selectend",V),i.removeEventListener("squeeze",V),i.removeEventListener("squeezestart",V),i.removeEventListener("squeezeend",V),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",W);for(let k=0;k<b.length;k++){let te=w[k];te!==null&&(w[k]=null,b[k].disconnect(te))}C=null,U=null,m.reset();for(let k in g)delete g[k];if(e.setRenderTarget(M),d=null,f=null,u=null,i=null,v=null,K.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(x.width,x.height,!1),T!==null){let k=T.camera;k.fov=T.fov,k.zoom=T.zoom,k.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(k){r=k,n.isPresenting===!0&&Xe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(k){a=k,n.isPresenting===!0&&Xe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(k){c=k},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(k){if(i=k,i!==null){if(M=e.getRenderTarget(),i.addEventListener("select",V),i.addEventListener("selectstart",V),i.addEventListener("selectend",V),i.addEventListener("squeeze",V),i.addEventListener("squeezestart",V),i.addEventListener("squeezeend",V),i.addEventListener("end",G),i.addEventListener("inputsourceschange",W),y.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let q=null,ae=null,Q=null;y.depth&&(Q=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,q=y.stencil?ms:rs,ae=y.stencil?fr:ai);let ee={colorFormat:t.RGBA8,depthFormat:Q,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ee),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),v=new $n(f.textureWidth,f.textureHeight,{format:Un,type:kn,depthTexture:new cs(f.textureWidth,f.textureHeight,ae,void 0,void 0,void 0,void 0,void 0,void 0,q),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let q={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,t,q),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new $n(d.framebufferWidth,d.framebufferHeight,{format:Un,type:kn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),K.setContext(i),K.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function W(k){for(let te=0;te<k.removed.length;te++){let q=k.removed[te],ae=w.indexOf(q);ae>=0&&(w[ae]=null,b[ae].disconnect(q))}for(let te=0;te<k.added.length;te++){let q=k.added[te],ae=w.indexOf(q);if(ae===-1){for(let ee=0;ee<b.length;ee++)if(ee>=w.length){w.push(q),ae=ee;break}else if(w[ee]===null){w[ee]=q,ae=ee;break}if(ae===-1)break}let Q=b[ae];Q&&Q.connect(q)}}function D(k,te){te===null?k.matrixWorld.copy(k.matrix):k.matrixWorld.multiplyMatrices(te.matrixWorld,k.matrix),k.matrixWorldInverse.copy(k.matrixWorld).invert()}this.updateCamera=function(k){if(i===null)return;let te=k.near,q=k.far;m.texture!==null&&(m.depthNear>0&&(te=m.depthNear),m.depthFar>0&&(q=m.depthFar)),X.near=I.near=R.near=te,X.far=I.far=R.far=q,(C!==X.near||U!==X.far)&&(i.updateRenderState({depthNear:X.near,depthFar:X.far}),C=X.near,U=X.far),X.layers.mask=k.layers.mask|6,R.layers.mask=X.layers.mask&-5,I.layers.mask=X.layers.mask&-3;let ae=k.parent,Q=X.cameras;D(X,ae);for(let ee=0;ee<Q.length;ee++)D(Q[ee],ae);X.projectionMatrix.copy(R.projectionMatrix),X.projectionMatrixInverse.copy(R.projectionMatrixInverse),T===null&&k.isPerspectiveCamera&&(T={camera:k,fov:k.fov,zoom:k.zoom}),H(k,X,ae)};function H(k,te,q){q===null?k.matrix.copy(te.matrixWorld):(k.matrix.copy(q.matrixWorld),k.matrix.invert(),k.matrix.multiply(te.matrixWorld)),k.matrix.decompose(k.position,k.quaternion,k.scale),k.updateMatrixWorld(!0),k.projectionMatrix.copy(te.projectionMatrix),k.projectionMatrixInverse.copy(te.projectionMatrixInverse),k.isPerspectiveCamera&&(k.fov=er*2*Math.atan(1/k.projectionMatrix.elements[5]),k.zoom=1)}this.getCamera=function(){return X},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(k){l=k,f!==null&&(f.fixedFoveation=k),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=k)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(X)},this.getCameraTexture=function(k){return g[k]};let N=null;function j(k,te){if(h=te.getViewerPose(c||o),p=te,h!==null){let q=h.views;d!==null&&(e.setRenderTargetFramebuffer(v,d.framebuffer),e.setRenderTarget(v));let ae=!1;q.length!==X.cameras.length&&(X.cameras.length=0,ae=!0);for(let Se=0;Se<q.length;Se++){let Ce=q[Se],le=null;if(d!==null)le=d.getViewport(Ce);else{let ue=u.getViewSubImage(f,Ce);le=ue.viewport,Se===0&&(e.setRenderTargetTextures(v,ue.colorTexture,ue.depthStencilTexture),e.setRenderTarget(v))}let de=F[Se];de===void 0&&(de=new nn,de.layers.enable(Se),de.viewport=new Pt,F[Se]=de),de.matrix.fromArray(Ce.transform.matrix),de.matrix.decompose(de.position,de.quaternion,de.scale),de.projectionMatrix.fromArray(Ce.projectionMatrix),de.projectionMatrixInverse.copy(de.projectionMatrix).invert(),de.viewport.set(le.x,le.y,le.width,le.height),Se===0&&(X.matrix.copy(de.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale)),ae===!0&&X.cameras.push(de)}let Q=i.enabledFeatures;if(Q&&Q.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&_){u=n.getBinding();let Se=u.getDepthInformation(q[0]);Se&&Se.isValid&&Se.texture&&m.init(Se,i.renderState)}if(Q&&Q.includes("camera-access")&&_){e.state.unbindTexture(),u=n.getBinding();for(let Se=0;Se<q.length;Se++){let Ce=q[Se].camera;if(Ce){let le=g[Ce];le||(le=new aa,g[Ce]=le);let de=u.getCameraImage(Ce);le.sourceTexture=de}}}}for(let q=0;q<b.length;q++){let ae=w[q],Q=b[q];ae!==null&&Q!==void 0&&Q.update(ae,te,c||o)}N&&N(k,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),p=null}let K=new km;K.setAnimationLoop(j),this.setAnimationLoop=function(k){N=k},this.dispose=function(){}}},DM=new st,Zm=new rt;Zm.set(-1,0,0,0,1,0,0,0,1);function OM(s,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,ed(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,y,M,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,v)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,y,M):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===In&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===In&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=e.get(g),M=y.envMap,v=y.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(DM.makeRotationFromEuler(v)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Zm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,M){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=M*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===In&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let y=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function UM(s,e,t,n){let i={},r={};function o(y,M){let v=M.program;n.uniformBlockBinding(y,v,i[y.id])}function a(y,M){let v=i[y.id];v===void 0&&(p(y),v=l(y),i[y.id]=v,y.addEventListener("dispose",m));let b=M.program;n.updateUBOMapping(y,b);let w=e.render.frame;r[y.id]!==w&&(c(y),r[y.id]=w)}function l(y){let M=s.createBuffer(),v=y.__size,b=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,v,b),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(y){let M=i[y.id],v=y.uniforms,b=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let w=0,x=v.length;w<x;w++){let S=v[w];if(Array.isArray(S))for(let T=0,R=S.length;T<R;T++)h(S[T],w,T,b);else h(S,w,0,b)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,M,v,b){if(f(y,M,v,b)===!0){let w=y.__offset,x=y.value;if(Array.isArray(x)){let S=0;for(let T=0;T<x.length;T++){let R=x[T],I=_(R,!0);u(R,y.__data,S),S+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,y.__data)}}function u(y,M,v){typeof y=="number"||typeof y=="boolean"?M[v]=y:y.isMatrix3?(M[v]=y.elements[0],M[v+1]=y.elements[1],M[v+2]=y.elements[2],M[v+3]=0,M[v+4]=y.elements[3],M[v+5]=y.elements[4],M[v+6]=y.elements[5],M[v+7]=0,M[v+8]=y.elements[6],M[v+9]=y.elements[7],M[v+10]=y.elements[8],M[v+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-v),v):y.toArray(M,v)}function f(y,M,v,b){let w=y.value,x=M+"_"+v;if(Array.isArray(w)){b[x]===void 0&&(b[x]=[]);let S=b[x],T=!1;for(let R=0;R<w.length;R++)d(w[R],S,R)===!0&&(T=!0);return T}return d(w,b,x)}function d(y,M,v){if(M[v]===void 0)return typeof y=="number"||typeof y=="boolean"?M[v]=y:ArrayBuffer.isView(y)?M[v]=y.slice():M[v]=y.clone(),!0;{let b=M[v];if(typeof y=="number"||typeof y=="boolean"){if(b!==y)return M[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(b.equals(y)===!1)return b.copy(y),!0}}return!1}function p(y){let M=y.uniforms,v=0,b=16;for(let x=0,S=M.length;x<S;x++){let T=Array.isArray(M[x])?M[x]:[M[x]];for(let R=0,I=T.length;R<I;R++){let F=T[R],X=Array.isArray(F.value)?F.value:[F.value],C=Array.isArray(M[x])||Array.isArray(F.value),U=v;for(let G=0,W=X.length;G<W;G++){let D=X[G],H=_(D,C),N=v%b,j=N%H.boundary,K=N+j;v+=j,K!==0&&b-K<H.storage&&(v+=b-K),G===0&&(U=v),v+=H.storage}let V=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new V((v-U)/Float32Array.BYTES_PER_ELEMENT),F.__offset=U}}let w=v%b;return w>0&&(v+=b-w),y.__size=v,y.__cache={},this}function _(y,M){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?Xe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):Xe("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(y){let M=y.target;M.removeEventListener("dispose",m),s.deleteBuffer(i[M.id]),delete i[M.id],delete r[M.id]}function g(){for(let y in i)s.deleteBuffer(i[y]);i={},r={}}return{bind:o,update:a,dispose:g}}var FM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Di=null;function BM(){return Di===null&&(Di=new ss(FM,16,16,Fs,_i),Di.name="DFG_LUT",Di.minFilter=rn,Di.magFilter=rn,Di.wrapS=ti,Di.wrapT=ti,Di.generateMipmaps=!1,Di.needsUpdate=!0),Di}var sh=class{constructor(e={}){let{canvas:t=rm(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=kn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let _=d,m=new Set([bc,Mc,Ca]),g=new Set([kn,ai,ho,fr,_c,yc]),y=new Uint32Array(4),M=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},b=null,w=null,x=[],S=[],T=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ri,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,I=!1,F=null,X=null,C=null,U=null;this._outputColorSpace=It;let V=0,G=0,W=null,D=-1,H=null,N=new Pt,j=new Pt,K=null,k=new ze(0),te=0,q=t.width,ae=t.height,Q=1,ee=null,ge=null,Se=new Pt(0,0,q,ae),Ce=new Pt(0,0,q,ae),le=!1,de=new ls,ue=new ea,Ie=!1,$e=!1,qe=new st,_t=new B,Qe=new Pt,Ee={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},He=!1;function pt(){return W===null?Q:1}let $=n;function Nt(E,Y){return t.getContext(E,Y)}let dt,ut,we,Ut,Ue,Ze,O,A,ne,_e,fe,Me,Te,L,Z,ie,P,se,re,ye,xe,ve,Be;try{let E={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Le,!1),t.addEventListener("webglcontextrestored",Fe,!1),t.addEventListener("webglcontextcreationerror",be,!1),$===null){let Y="webgl2";if($=Nt(Y,E),$===null)throw Nt(Y)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Pe()}catch(E){throw t.removeEventListener("webglcontextlost",Le,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",be,!1),tt("WebGLRenderer: "+E.message),E}function Pe(){dt=new Zy($),dt.init(),xe=new PM($,dt),ut=new By($,dt,e,xe),we=new RM($,dt),ut.reversedDepthBuffer&&f&&we.buffers.depth.setReversed(!0),X=$.createFramebuffer(),C=$.createFramebuffer(),U=$.createFramebuffer(),Ut=new Jy($),Ue=new mM,Ze=new IM($,dt,we,Ue,ut,xe,Ut),O=new $y(R),A=new ex($),ve=new Uy($,A),ne=new jy($,A,Ut,ve),_e=new ev($,ne,A,ve,Ut),se=new Qy($,ut,Ze),Z=new ky(Ue),fe=new pM(R,O,dt,ut,ve,Z),Me=new OM(R,Ue),Te=new xM,L=new SM(dt),P=new Oy(R,O,we,_e,p,l),ie=new CM(R,_e,ut),Be=new UM($,Ut,ut,we),re=new Fy($,dt,Ut),ye=new Ky($,dt,Ut),Ut.programs=fe.programs,R.capabilities=ut,R.extensions=dt,R.properties=Ue,R.renderLists=Te,R.shadowMap=ie,R.state=we,R.info=Ut}_!==kn&&(T=new nv(_,t.width,t.height,a,i,r));let pe=new _d(R,$);this.xr=pe,this.getContext=function(){return $},this.getContextAttributes=function(){return $.getContextAttributes()},this.forceContextLoss=function(){let E=dt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=dt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(E){E!==void 0&&(Q=E,this.setSize(q,ae,!1))},this.getSize=function(E){return E.set(q,ae)},this.setSize=function(E,Y,ce=!0){if(pe.isPresenting){Xe("WebGLRenderer: Can't change size while VR device is presenting.");return}q=E,ae=Y,t.width=Math.floor(E*Q),t.height=Math.floor(Y*Q),ce===!0&&(t.style.width=E+"px",t.style.height=Y+"px"),T!==null&&T.setSize(t.width,t.height),this.setViewport(0,0,E,Y)},this.getDrawingBufferSize=function(E){return E.set(q*Q,ae*Q).floor()},this.setDrawingBufferSize=function(E,Y,ce){q=E,ae=Y,Q=ce,t.width=Math.floor(E*ce),t.height=Math.floor(Y*ce),this.setViewport(0,0,E,Y)},this.setEffects=function(E){if(_===kn){tt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let Y=0;Y<E.length;Y++)if(E[Y].isOutputPass===!0){Xe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(N)},this.getViewport=function(E){return E.copy(Se)},this.setViewport=function(E,Y,ce,J){E.isVector4?Se.set(E.x,E.y,E.z,E.w):Se.set(E,Y,ce,J),we.viewport(N.copy(Se).multiplyScalar(pt()).round())},this.getScissor=function(E){return E.copy(Ce)},this.setScissor=function(E,Y,ce,J){E.isVector4?Ce.set(E.x,E.y,E.z,E.w):Ce.set(E,Y,ce,J),we.scissor(j.copy(Ce).multiplyScalar(pt()).round())},this.getScissorTest=function(){return le},this.setScissorTest=function(E){we.setScissorTest(le=E)},this.setOpaqueSort=function(E){ee=E},this.setTransparentSort=function(E){ge=E},this.getClearColor=function(E){return E.copy(P.getClearColor())},this.setClearColor=function(){P.setClearColor(...arguments)},this.getClearAlpha=function(){return P.getClearAlpha()},this.setClearAlpha=function(){P.setClearAlpha(...arguments)},this.clear=function(E=!0,Y=!0,ce=!0){let J=0;if(E){let oe=!1;if(W!==null){let Ae=W.texture.format;oe=m.has(Ae)}if(oe){let Ae=W.texture.type,Ge=g.has(Ae),Re=P.getClearColor(),De=P.getClearAlpha(),We=Re.r,Ke=Re.g,Ye=Re.b;Ge?(y[0]=We,y[1]=Ke,y[2]=Ye,y[3]=De,$.clearBufferuiv($.COLOR,0,y)):(M[0]=We,M[1]=Ke,M[2]=Ye,M[3]=De,$.clearBufferiv($.COLOR,0,M))}else J|=$.COLOR_BUFFER_BIT}Y&&(J|=$.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ce&&(J|=$.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),J!==0&&$.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),F=E},this.dispose=function(){t.removeEventListener("webglcontextlost",Le,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",be,!1),P.dispose(),Te.dispose(),L.dispose(),Ze.dispose(),Ue.dispose(),O.dispose(),_e.dispose(),ne.dispose(),ve.dispose(),Be.dispose(),fe.dispose(),pe.dispose(),pe.removeEventListener("sessionstart",ja),pe.removeEventListener("sessionend",Bt),Zt.stop()};function Le(E){E.preventDefault(),Xo("WebGLRenderer: Context Lost."),I=!0}function Fe(){Xo("WebGLRenderer: Context Restored."),I=!1;let E=Ut.autoReset,Y=ie.enabled,ce=ie.autoUpdate,J=ie.needsUpdate,oe=ie.type;Pe(),Ut.autoReset=E,ie.enabled=Y,ie.autoUpdate=ce,ie.needsUpdate=J,ie.type=oe}function be(E){tt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function ot(E){let Y=E.target;Y.removeEventListener("dispose",ot),it(Y)}function it(E){Nn(E),Ue.remove(E)}function Nn(E){let Y=Ue.get(E).programs;Y!==void 0&&(Y.forEach(function(ce){fe.releaseProgram(ce)}),E.isShaderMaterial&&fe.releaseShaderCache(E))}this.renderBufferDirect=function(E,Y,ce,J,oe,Ae){Y===null&&(Y=Ee);let Ge=oe.isMesh&&oe.matrixWorld.determinantAffine()<0,Re=Vi(E,Y,ce,J,oe);we.setMaterial(J,Ge);let De=ce.index,We=1;if(J.wireframe===!0){if(De=ne.getWireframeAttribute(ce),De===void 0)return;We=2}let Ke=ce.drawRange,Ye=ce.attributes.position,ke=Ke.start*We,lt=(Ke.start+Ke.count)*We;Ae!==null&&(ke=Math.max(ke,Ae.start*We),lt=Math.min(lt,(Ae.start+Ae.count)*We)),De!==null?(ke=Math.max(ke,0),lt=Math.min(lt,De.count)):Ye!=null&&(ke=Math.max(ke,0),lt=Math.min(lt,Ye.count));let Ft=lt-ke;if(Ft<0||Ft===1/0)return;ve.setup(oe,J,Re,ce,De);let vt,Tt=re;if(De!==null&&(vt=A.get(De),Tt=ye,Tt.setIndex(vt)),oe.isMesh)J.wireframe===!0?(we.setLineWidth(J.wireframeLinewidth*pt()),Tt.setMode($.LINES)):Tt.setMode($.TRIANGLES);else if(oe.isLine){let Xt=J.linewidth;Xt===void 0&&(Xt=1),we.setLineWidth(Xt*pt()),oe.isLineSegments?Tt.setMode($.LINES):oe.isLineLoop?Tt.setMode($.LINE_LOOP):Tt.setMode($.LINE_STRIP)}else oe.isPoints?Tt.setMode($.POINTS):oe.isSprite&&Tt.setMode($.TRIANGLES);if(oe.isBatchedMesh)if(dt.get("WEBGL_multi_draw"))Tt.renderMultiDraw(oe._multiDrawStarts,oe._multiDrawCounts,oe._multiDrawCount);else{let Xt=oe._multiDrawStarts,Ve=oe._multiDrawCounts,hn=oe._multiDrawCount,bt=De?A.get(De).bytesPerElement:1,Xi=Ue.get(J).currentProgram.getUniforms();for(let zt=0;zt<hn;zt++)Xi.setValue($,"_gl_DrawID",zt),Tt.render(Xt[zt]/bt,Ve[zt])}else if(oe.isInstancedMesh)Tt.renderInstances(ke,Ft,oe.count);else if(ce.isInstancedBufferGeometry){let Xt=ce._maxInstanceCount!==void 0?ce._maxInstanceCount:1/0,Ve=Math.min(ce.instanceCount,Xt);Tt.renderInstances(ke,Ft,Ve)}else Tt.render(ke,Ft)};function Qn(E,Y,ce,J){F!==null&&E.isNodeMaterial&&F.setObject(J,E),Ie===!0&&Z.setState(E,ce,!1),E.transparent===!0&&E.side===fn&&E.forceSinglePass===!1?(E.side=In,E.needsUpdate=!0,Gi(E,Y,J),E.side=Ni,E.needsUpdate=!0,Gi(E,Y,J),E.side=fn):Gi(E,Y,J)}this.compile=function(E,Y,ce=null){ce===null&&(ce=E),F!==null&&F.renderStart(E,Y,ce),w=L.get(ce),w.init(Y),S.push(w),ce.traverseVisible(function(oe){oe.isLight&&oe.layers.test(Y.layers)&&(w.pushLight(oe),oe.castShadow&&w.pushShadow(oe))}),E!==ce&&E.traverseVisible(function(oe){oe.isLight&&oe.layers.test(Y.layers)&&(w.pushLight(oe),oe.castShadow&&w.pushShadow(oe))}),w.setupLights(),F!==null&&F.updateLights(w.state.lightsArray),$e=this.localClippingEnabled,Ie=Z.init(this.clippingPlanes,$e),Ie===!0&&Z.setGlobalState(this.clippingPlanes,Y),F!==null&&ie.render(w.state.shadowsArray,ce,Y);let J=new Set;return E.traverse(function(oe){if(!(oe.isMesh||oe.isPoints||oe.isLine||oe.isSprite))return;let Ae=oe.material;if(Ae)if(Array.isArray(Ae))for(let Ge=0;Ge<Ae.length;Ge++){let Re=Ae[Ge];Qn(Re,ce,Y,oe),J.add(Re)}else Qn(Ae,ce,Y,oe),J.add(Ae)}),w=S.pop(),F!==null&&F.renderEnd(),J},this.compileAsync=function(E,Y,ce=null){let J=this.compile(E,Y,ce);return new Promise(oe=>{function Ae(){if(J.forEach(function(Ge){let De=Ue.get(Ge).currentProgram;(De===void 0||De.isReady())&&J.delete(Ge)}),J.size===0){oe(E);return}setTimeout(Ae,10)}dt.get("KHR_parallel_shader_compile")!==null?Ae():setTimeout(Ae,10)})};let zi=null;function _s(E){zi&&zi(E)}function ja(){Zt.stop()}function Bt(){Zt.start()}let Zt=new km;Zt.setAnimationLoop(_s),typeof self<"u"&&Zt.setContext(self),this.setAnimationLoop=function(E){zi=E,pe.setAnimationLoop(E),E===null?Zt.stop():Zt.start()},pe.addEventListener("sessionstart",ja),pe.addEventListener("sessionend",Bt),this.render=function(E,Y){if(Y!==void 0&&Y.isCamera!==!0){tt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;F!==null&&F.renderStart(E,Y);let ce=pe.enabled===!0&&pe.isPresenting===!0,J=T!==null&&(W===null||ce)&&T.begin(R,W);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),pe.enabled===!0&&pe.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(pe.cameraAutoUpdate===!0&&pe.updateCamera(Y),Y=pe.getCamera()),E.isScene===!0&&E.onBeforeRender(R,E,Y,W),w=L.get(E,S.length),w.init(Y),w.state.textureUnits=Ze.getTextureUnits(),S.push(w),qe.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),Y.isArrayCamera?ue.setFromArrayCamera(Y):de.setFromProjectionMatrix(qe,ni,Y.reversedDepth),$e=this.localClippingEnabled,Ie=Z.init(this.clippingPlanes,$e),b=Te.get(E,x.length),b.init(),x.push(b),this.info.render.frame++,pe.enabled===!0&&pe.isPresenting===!0){let Ge=R.xr.getDepthSensingMesh();Ge!==null&&Hi(Ge,Y,-1/0,R.sortObjects)}Hi(E,Y,0,R.sortObjects),b.finish(),F!==null&&F.updateLights(w.state.lightsArray),R.sortObjects===!0&&b.sort(ee,ge),He=pe.enabled===!1||pe.isPresenting===!1||pe.hasDepthSensing()===!1,He&&P.addToRenderList(b,E),this.info.autoReset===!0&&this.info.reset(),Ie===!0&&Z.beginShadows();let oe=w.state.shadowsArray;if(ie.render(oe,E,Y),Ie===!0&&Z.endShadows(),(J&&T.hasRenderPass())===!1){let Ge=b.opaque,Re=b.transmissive;if(w.setupLights(),Y.isArrayCamera){let De=Y.cameras;if(Re.length>0)for(let We=0,Ke=De.length;We<Ke;We++){let Ye=De[We];yr(Ge,Re,E,Ye)}He&&P.render(E);for(let We=0,Ke=De.length;We<Ke;We++){let Ye=De[We];ui(b,E,Ye,Ye.viewport)}}else Re.length>0&&yr(Ge,Re,E,Y),He&&P.render(E),ui(b,E,Y)}W!==null&&G===0&&(Ze.updateMultisampleRenderTarget(W),Ze.updateRenderTargetMipmap(W)),J&&T.end(R),E.isScene===!0&&E.onAfterRender(R,E,Y),ve.resetDefaultState(),D=-1,H=null,S.pop(),S.length>0?(w=S[S.length-1],Ze.setTextureUnits(w.state.textureUnits),Ie===!0&&Z.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,x.pop(),x.length>0?b=x[x.length-1]:b=null,F!==null&&F.renderEnd()};function Hi(E,Y,ce,J){if(E.visible===!1)return;if(E.layers.test(Y.layers)){if(E.isGroup)ce=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(Y);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let Ge=Y.isArrayCamera?ue:de;if(!E.frustumCulled||E.intersectsFrustum(Ge)){J&&Qe.setFromMatrixPosition(E.matrixWorld).applyMatrix4(qe);let Re=_e.update(E),De=E.material;De.visible&&b.push(E,Re,De,ce,Qe.z,null,Y)}}else if(E.isMesh||E.isLine||E.isPoints){let Ge=Y.isArrayCamera?ue:de;if(!E.frustumCulled||E.intersectsFrustum(Ge)){let Re=_e.update(E),De=E.material;if(J&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Qe.copy(E.boundingSphere.center)):(Re.boundingSphere===null&&Re.computeBoundingSphere(),Qe.copy(Re.boundingSphere.center)),Qe.applyMatrix4(E.matrixWorld).applyMatrix4(qe)),Array.isArray(De)){let We=Re.groups;for(let Ke=0,Ye=We.length;Ke<Ye;Ke++){let ke=We[Ke],lt=De[ke.materialIndex];lt&&lt.visible&&b.push(E,Re,lt,ce,Qe.z,ke,Y)}}else De.visible&&b.push(E,Re,De,ce,Qe.z,null,Y)}}}let Ae=E.children;for(let Ge=0,Re=Ae.length;Ge<Re;Ge++)Hi(Ae[Ge],Y,ce,J)}function ui(E,Y,ce,J){let{opaque:oe,transmissive:Ae,transparent:Ge}=E;w.setupLightsView(ce),Ie===!0&&Z.setGlobalState(R.clippingPlanes,ce),J&&we.viewport(N.copy(J)),oe.length>0&&ys(oe,Y,ce),Ae.length>0&&ys(Ae,Y,ce),Ge.length>0&&ys(Ge,Y,ce),we.buffers.depth.setTest(!0),we.buffers.depth.setMask(!0),we.buffers.color.setMask(!0),we.setPolygonOffset(!1)}function yr(E,Y,ce,J){if((ce.isScene===!0?ce.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[J.id]===void 0){let ke=dt.has("EXT_color_buffer_half_float")||dt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[J.id]=new $n(1,1,{generateMipmaps:!0,type:ke?_i:kn,minFilter:oi,samples:Math.max(4,ut.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ct.workingColorSpace})}let Ae=w.state.transmissionRenderTarget[J.id],Ge=J.viewport||N;Ae.setSize(Ge.z*R.transmissionResolutionScale,Ge.w*R.transmissionResolutionScale);let Re=R.getRenderTarget(),De=R.getActiveCubeFace(),We=R.getActiveMipmapLevel();R.setRenderTarget(Ae),R.getClearColor(k),te=R.getClearAlpha(),te<1&&R.setClearColor(16777215,.5),R.clear(),He&&P.render(ce);let Ke=R.toneMapping;R.toneMapping=ri;let Ye=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),w.setupLightsView(J),Ie===!0&&Z.setGlobalState(R.clippingPlanes,J),ys(E,ce,J),Ze.updateMultisampleRenderTarget(Ae),Ze.updateRenderTargetMipmap(Ae),dt.has("WEBGL_multisampled_render_to_texture")===!1){let ke=!1;for(let lt=0,Ft=Y.length;lt<Ft;lt++){let vt=Y[lt],{object:Tt,geometry:Xt,material:Ve,group:hn}=vt;if(Ve.side===fn&&Tt.layers.test(J.layers)){let bt=Ve.side;Ve.side=In,Ve.needsUpdate=!0,Tn(Tt,ce,J,Xt,Ve,hn),Ve.side=bt,Ve.needsUpdate=!0,ke=!0}}ke===!0&&(Ze.updateMultisampleRenderTarget(Ae),Ze.updateRenderTargetMipmap(Ae))}R.setRenderTarget(Re,De,We),R.setClearColor(k,te),Ye!==void 0&&(J.viewport=Ye),R.toneMapping=Ke}function ys(E,Y,ce){let J=Y.isScene===!0?Y.overrideMaterial:null;for(let oe=0,Ae=E.length;oe<Ae;oe++){let Ge=E[oe],{object:Re,geometry:De,group:We}=Ge,Ke=Ge.material;Ke.allowOverride===!0&&J!==null&&(Ke=J),Re.layers.test(ce.layers)&&Tn(Re,Y,ce,De,Ke,We)}}function Tn(E,Y,ce,J,oe,Ae){F!==null&&oe.isNodeMaterial&&F.setObject(E,oe),E.onBeforeRender(R,Y,ce,J,oe,Ae),E.modelViewMatrix.multiplyMatrices(ce.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),oe.onBeforeRender(R,Y,ce,J,E,Ae),oe.transparent===!0&&oe.side===fn&&oe.forceSinglePass===!1?(oe.side=In,oe.needsUpdate=!0,R.renderBufferDirect(ce,Y,J,oe,E,Ae),oe.side=Ni,oe.needsUpdate=!0,R.renderBufferDirect(ce,Y,J,oe,E,Ae),oe.side=fn):R.renderBufferDirect(ce,Y,J,oe,E,Ae),E.onAfterRender(R,Y,ce,J,oe,Ae)}function vs(E){let Y=0;for(let ce of E)ce.texture!==null&&Y++;return Y}function Gi(E,Y,ce){Y.isScene!==!0&&(Y=Ee);let J=Ue.get(E),oe=w.state.lights,Ae=w.state.shadowsArray,Ge=oe.state.version,Re=fe.getParameters(E,oe.state,Ae,Y,ce,w.state.lightProbeGridArray),De=fe.getProgramCacheKey(Re),We=J.programs;J.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?Y.environment:null,J.fog=Y.fog;let Ke=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;J.envMap=O.get(E.envMap||J.environment,Ke),J.envMapRotation=J.environment!==null&&E.envMap===null?Y.environmentRotation:E.envMapRotation,We===void 0&&(E.addEventListener("dispose",ot),We=new Map,J.programs=We,J.programVariants=new Map);let Ye=We.get(De);if(Ye!==void 0){if(J.currentProgram===Ye&&J.lightsStateVersion===Ge)return Mr(E,Re),Ye}else Re.uniforms=fe.getUniforms(E),F!==null&&E.isNodeMaterial&&F.build(E,ce,Re),E.onBeforeCompile(Re,R),Ye=fe.acquireProgram(Re,De),We.set(De,Ye),J.uniforms=Re.uniforms;let ke=J.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(ke.clippingPlanes=Z.uniform),Mr(E,Re),J.needsLights=Th(E),J.lightsStateVersion=Ge,J.needsLights&&(ke.ambientLightColor.value=oe.state.ambient,ke.lightProbe.value=oe.state.probe,ke.sunLights.value=oe.state.sun,ke.sunLightShadows.value=oe.state.sunShadow,ke.directionalLights.value=oe.state.directional,ke.directionalLightShadows.value=oe.state.directionalShadow,ke.spotLights.value=oe.state.spot,ke.spotLightShadows.value=oe.state.spotShadow,ke.rectAreaLights.value=oe.state.rectArea,ke.ltc_1.value=oe.state.rectAreaLTC1,ke.ltc_2.value=oe.state.rectAreaLTC2,ke.pointLights.value=oe.state.point,ke.pointLightShadows.value=oe.state.pointShadow,ke.hemisphereLights.value=oe.state.hemi,ke.sunShadowMatrix.value=oe.state.sunShadowMatrix,ke.sunShadowCascade.value=oe.state.sunShadowCascade,ke.directionalShadowMatrix.value=oe.state.directionalShadowMatrix,ke.spotLightMatrix.value=oe.state.spotLightMatrix,ke.spotLightMap.value=oe.state.spotLightMap,ke.pointShadowMatrix.value=oe.state.pointShadowMatrix),J.numLightProbeGrids=vs(w.state.lightProbeGridArray),J.currentProgram=Ye,J.uniformsList=null,Ye}function Ka(E,Y,ce,J,oe){let Ae=Ue.get(E),Ge=Ae.currentProgram.id+","+J+","+oe,Re=Ae.programVariants.get(Ge);return Re===void 0?(Re=Gi(E,Y,ce),Ae.programVariants.set(Ge,Re)):(Ae.currentProgram=Re,Ae.uniformsList=null,Ae.outputColorSpace=J,Ae.toneMapping=oe),Re}function vr(E){if(E.uniformsList===null){let Y=E.currentProgram.getUniforms();E.uniformsList=fo.seqWithValue(Y.seq,E.uniforms)}return E.uniformsList}function Mr(E,Y){let ce=Ue.get(E);ce.outputColorSpace=Y.outputColorSpace,ce.batching=Y.batching,ce.batchingColor=Y.batchingColor,ce.instancing=Y.instancing,ce.instancingColor=Y.instancingColor,ce.instancingMorph=Y.instancingMorph,ce.skinning=Y.skinning,ce.morphTargets=Y.morphTargets,ce.morphNormals=Y.morphNormals,ce.morphColors=Y.morphColors,ce.morphTargetsCount=Y.morphTargetsCount,ce.numClippingPlanes=Y.numClippingPlanes,ce.numIntersection=Y.numClipIntersection,ce.vertexAlphas=Y.vertexAlphas,ce.vertexTangents=Y.vertexTangents,ce.toneMapping=Y.toneMapping}function Vi(E,Y,ce,J,oe){Y.isScene!==!0&&(Y=Ee),Ze.resetTextureUnits();let Ae=Y.fog,Ge=J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial?Y.environment:null,Re=W===null?R.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:ct.workingColorSpace,De=J.isMeshStandardMaterial||J.isMeshLambertMaterial&&!J.envMap||J.isMeshPhongMaterial&&!J.envMap,We=O.get(J.envMap||Ge,De),Ke=J.vertexColors===!0&&!!ce.attributes.color&&ce.attributes.color.itemSize===4,Ye=!!ce.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),ke=!!ce.morphAttributes.position,lt=!!ce.morphAttributes.normal,Ft=!!ce.morphAttributes.color,vt=ri;J.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(vt=R.toneMapping);let Tt=ce.morphAttributes.position||ce.morphAttributes.normal||ce.morphAttributes.color,Xt=Tt!==void 0?Tt.length:0,Ve=Ue.get(J),hn=w.state.lights;if(Ie===!0&&($e===!0||E!==H)){let At=E===H&&J.id===D;Z.setState(J,E,At)}let bt=!1,Xi=!1;J.version===Ve.__version?Ve.needsLights&&Ve.lightsStateVersion!==hn.state.version||oe.isBatchedMesh&&Ve.batching===!1||!oe.isBatchedMesh&&Ve.batching===!0||oe.isBatchedMesh&&Ve.batchingColor===!0&&oe._colorsTexture===null||oe.isBatchedMesh&&Ve.batchingColor===!1&&oe._colorsTexture!==null||oe.isInstancedMesh&&Ve.instancing===!1||!oe.isInstancedMesh&&Ve.instancing===!0||oe.isSkinnedMesh&&Ve.skinning===!1||!oe.isSkinnedMesh&&Ve.skinning===!0||oe.isInstancedMesh&&Ve.instancingColor===!0&&oe.instanceColor===null||oe.isInstancedMesh&&Ve.instancingColor===!1&&oe.instanceColor!==null||oe.isInstancedMesh&&Ve.instancingMorph===!0&&oe.morphTexture===null||oe.isInstancedMesh&&Ve.instancingMorph===!1&&oe.morphTexture!==null||Ve.envMap!==We||J.fog===!0&&Ve.fog!==Ae||Ve.numClippingPlanes!==void 0&&(Ve.numClippingPlanes!==Z.numPlanes||Ve.numIntersection!==Z.numIntersection)||Ve.vertexAlphas!==Ke||Ve.vertexTangents!==Ye||Ve.morphTargets!==ke||Ve.morphNormals!==lt||Ve.morphColors!==Ft||Ve.morphTargetsCount!==Xt||Ve.numLightProbeGrids!==vs(w.state.lightProbeGridArray)?bt=!0:(Ve.outputColorSpace!==Re||Ve.toneMapping!==vt)&&(Xi=!0):(bt=!0,Ve.__version=J.version);let zt=Ve.currentProgram;(bt===!0||Xi===!0)&&(zt=Xi===!0?Ka(J,Y,oe,Re,vt):Gi(J,Y,oe),F&&J.isNodeMaterial&&F.onUpdateProgram(J,zt,Ve));let bs=!1,bi=!1,qi=!1,yt=zt.getUniforms(),Gt=Ve.uniforms;if(we.useProgram(zt.program)&&(bs=!0,bi=!0,qi=!0),J.id!==D&&(D=J.id,bi=!0),bs||H!==E){we.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),yt.setValue($,"projectionMatrix",E.projectionMatrix),yt.setValue($,"viewMatrix",E.matrixWorldInverse);let Lt=yt.map.cameraPosition;Lt!==void 0&&Lt.setValue($,_t.setFromMatrixPosition(E.matrixWorld)),ut.logarithmicDepthBuffer&&yt.setValue($,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&yt.setValue($,"isOrthographic",E.isOrthographicCamera===!0),H!==E&&(H=E,bi=!0,qi=!0)}if(Ve.needsLights&&(hn.state.sunShadowMap.length>0&&yt.setValue($,"sunShadowMap",hn.state.sunShadowMap,Ze),hn.state.directionalShadowMap.length>0&&yt.setValue($,"directionalShadowMap",hn.state.directionalShadowMap,Ze),hn.state.spotShadowMap.length>0&&yt.setValue($,"spotShadowMap",hn.state.spotShadowMap,Ze),hn.state.pointShadowMap.length>0&&yt.setValue($,"pointShadowMap",hn.state.pointShadowMap,Ze)),oe.isSkinnedMesh){yt.setOptional($,oe,"bindMatrix"),yt.setOptional($,oe,"bindMatrixInverse");let At=oe.skeleton;At&&(At.boneTexture===null&&At.computeBoneTexture(),yt.setValue($,"boneTexture",At.boneTexture,Ze))}oe.isBatchedMesh&&(yt.setOptional($,oe,"batchingTexture"),yt.setValue($,"batchingTexture",oe._matricesTexture,Ze),yt.setOptional($,oe,"batchingIdTexture"),yt.setValue($,"batchingIdTexture",oe._indirectTexture,Ze),yt.setOptional($,oe,"batchingColorTexture"),oe._colorsTexture!==null&&yt.setValue($,"batchingColorTexture",oe._colorsTexture,Ze));let qt=ce.morphAttributes;if((qt.position!==void 0||qt.normal!==void 0||qt.color!==void 0)&&se.update(oe,ce,zt),(bi||Ve.receiveShadow!==oe.receiveShadow)&&(Ve.receiveShadow=oe.receiveShadow,yt.setValue($,"receiveShadow",oe.receiveShadow)),(J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial)&&J.envMap===null&&Y.environment!==null&&(Gt.envMapIntensity.value=Y.environmentIntensity),Gt.dfgLUT!==void 0&&(Gt.dfgLUT.value=BM()),bi){if(yt.setValue($,"toneMappingExposure",R.toneMappingExposure),Ve.needsLights&&Ms(Gt,qi),Ae&&J.fog===!0&&Me.refreshFogUniforms(Gt,Ae),Me.refreshMaterialUniforms(Gt,J,Q,ae,w.state.transmissionRenderTarget[E.id]),Ve.needsLights&&Ve.numLightProbeGrids>0){let At=v,Lt=0;for(let Mt of w.state.lightProbeGridArray)Mt.texture!==null&&(At.textures[Lt]=Mt.texture,At.min[Lt]=Mt.boundingBox.min,At.max[Lt]=Mt.boundingBox.max,At.resolution[Lt]=Mt.resolution,Lt++);for(let Mt in At)At[Mt].length=Lt;Gt.probesSH.value=At.textures,Gt.probesMin.value=At.min,Gt.probesMax.value=At.max,Gt.probesResolution.value=At.resolution}fo.upload($,vr(Ve),Gt,Ze)}if(J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(fo.upload($,vr(Ve),Gt,Ze),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&yt.setValue($,"center",oe.center),yt.setValue($,"modelViewMatrix",oe.modelViewMatrix),yt.setValue($,"normalMatrix",oe.normalMatrix),yt.setValue($,"modelMatrix",oe.matrixWorld),J.uniformsGroups!==void 0){let At=J.uniformsGroups;for(let Lt=0,Mt=At.length;Lt<Mt;Lt++){let Dn=At[Lt];Be.update(Dn,zt),Be.bind(Dn,zt)}}return zt}function Ms(E,Y){E.ambientLightColor.needsUpdate=Y,E.lightProbe.needsUpdate=Y,E.sunLights.needsUpdate=Y,E.sunLightShadows.needsUpdate=Y,E.directionalLights.needsUpdate=Y,E.directionalLightShadows.needsUpdate=Y,E.pointLights.needsUpdate=Y,E.pointLightShadows.needsUpdate=Y,E.spotLights.needsUpdate=Y,E.spotLightShadows.needsUpdate=Y,E.rectAreaLights.needsUpdate=Y,E.hemisphereLights.needsUpdate=Y}function Th(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return W},this.setRenderTargetTextures=function(E,Y,ce){let J=Ue.get(E);J.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),Ue.get(E.texture).__webglTexture=Y,Ue.get(E.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:ce,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,Y){let ce=Ue.get(E);ce.__webglFramebuffer=Y,ce.__useDefaultFramebuffer=Y===void 0},this.setRenderTarget=function(E,Y=0,ce=0){W=E,V=Y,G=ce;let J=null,oe=!1,Ae=!1;if(E){let Re=Ue.get(E);if(Re.__useDefaultFramebuffer!==void 0){we.bindFramebuffer($.FRAMEBUFFER,Re.__webglFramebuffer),N.copy(E.viewport),j.copy(E.scissor),K=E.scissorTest,we.viewport(N),we.scissor(j),we.setScissorTest(K),D=-1;return}else if(Re.__webglFramebuffer===void 0)Ze.setupRenderTarget(E);else if(Re.__hasExternalTextures)Ze.rebindTextures(E,Ue.get(E.texture).__webglTexture,Ue.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Ke=E.depthTexture;if(Re.__boundDepthTexture!==Ke){if(Ke!==null&&Ue.has(Ke)&&(E.width!==Ke.image.width||E.height!==Ke.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ze.setupDepthRenderbuffer(E)}}let De=E.texture;(De.isData3DTexture||De.isDataArrayTexture||De.isCompressedArrayTexture)&&(Ae=!0);let We=Ue.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(We[Y])?J=We[Y][ce]:J=We[Y],oe=!0):E.samples>0&&Ze.useMultisampledRTT(E)===!1?J=Ue.get(E).__webglMultisampledFramebuffer:Array.isArray(We)?J=We[ce]:J=We,N.copy(E.viewport),j.copy(E.scissor),K=E.scissorTest}else N.copy(Se).multiplyScalar(Q).floor(),j.copy(Ce).multiplyScalar(Q).floor(),K=le;if(ce!==0&&(J=X),we.bindFramebuffer($.FRAMEBUFFER,J)&&we.drawBuffers(E,J),we.viewport(N),we.scissor(j),we.setScissorTest(K),oe){let Re=Ue.get(E.texture);$.framebufferTexture2D($.FRAMEBUFFER,$.COLOR_ATTACHMENT0,$.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Re.__webglTexture,ce)}else if(Ae){let Re=Y;for(let De=0;De<E.textures.length;De++){let We=Ue.get(E.textures[De]);$.framebufferTextureLayer($.FRAMEBUFFER,$.COLOR_ATTACHMENT0+De,We.__webglTexture,ce,Re)}}else if(E!==null&&ce!==0){let Re=Ue.get(E.texture);$.framebufferTexture2D($.FRAMEBUFFER,$.COLOR_ATTACHMENT0,$.TEXTURE_2D,Re.__webglTexture,ce)}D=-1};function Wi(E){let Y=Ue.get(E);return(Y.__readFormat!==E.format||Y.__readType!==E.type)&&(Y.__readFormat=E.format,Y.__readType=E.type,Y.__formatReadable=ut.textureFormatReadable(E.format),Y.__typeReadable=ut.textureTypeReadable(E.type)),Y}this.readRenderTargetPixels=function(E,Y,ce,J,oe,Ae,Ge,Re=0){if(!(E&&E.isWebGLRenderTarget)){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=Ue.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ge!==void 0&&(De=De[Ge],Array.isArray(De)&&(De=De[0])),De){we.bindFramebuffer($.FRAMEBUFFER,De);try{let We=E.textures[Re],Ke=We.format,Ye=We.type;E.textures.length>1&&$.readBuffer($.COLOR_ATTACHMENT0+Re);let ke=Wi(We);if(ke.__formatReadable===!1){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ke.__typeReadable===!1){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=E.width-J&&ce>=0&&ce<=E.height-oe&&$.readPixels(Y,ce,J,oe,xe.convert(Ke),xe.convert(Ye),Ae)}finally{let We=W!==null?Ue.get(W).__webglFramebuffer:null;we.bindFramebuffer($.FRAMEBUFFER,We)}}},this.readRenderTargetPixelsAsync=async function(E,Y,ce,J,oe,Ae,Ge,Re=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=Ue.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ge!==void 0&&(De=De[Ge],Array.isArray(De)&&(De=De[0])),De)if(Y>=0&&Y<=E.width-J&&ce>=0&&ce<=E.height-oe){we.bindFramebuffer($.FRAMEBUFFER,De);let We=E.textures[Re],Ke=We.format,Ye=We.type;E.textures.length>1&&$.readBuffer($.COLOR_ATTACHMENT0+Re);let ke=Wi(We);if(ke.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ke.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let lt=$.createBuffer();$.bindBuffer($.PIXEL_PACK_BUFFER,lt),$.bufferData($.PIXEL_PACK_BUFFER,Ae.byteLength,$.STREAM_READ),$.readPixels(Y,ce,J,oe,xe.convert(Ke),xe.convert(Ye),0),$.bindBuffer($.PIXEL_PACK_BUFFER,null);let Ft=W!==null?Ue.get(W).__webglFramebuffer:null;we.bindFramebuffer($.FRAMEBUFFER,Ft);let vt=$.fenceSync($.SYNC_GPU_COMMANDS_COMPLETE,0);return $.flush(),await am($,vt,4),$.bindBuffer($.PIXEL_PACK_BUFFER,lt),$.getBufferSubData($.PIXEL_PACK_BUFFER,0,Ae),$.bindBuffer($.PIXEL_PACK_BUFFER,null),$.deleteBuffer(lt),$.deleteSync(vt),Ae}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,Y=null,ce=0){let J=Math.pow(2,-ce),oe=Math.floor(E.image.width*J),Ae=Math.floor(E.image.height*J),Ge=Y!==null?Y.x:0,Re=Y!==null?Y.y:0;Ze.setTexture2D(E,0),$.copyTexSubImage2D($.TEXTURE_2D,ce,0,0,Ge,Re,oe,Ae),we.unbindTexture()},this.copyTextureToTexture=function(E,Y,ce=null,J=null,oe=0,Ae=0){let Ge,Re,De,We,Ke,Ye,ke,lt,Ft,vt=E.isCompressedTexture?E.mipmaps[Ae]:E.image;if(ce!==null)Ge=ce.max.x-ce.min.x,Re=ce.max.y-ce.min.y,De=ce.isBox3?ce.max.z-ce.min.z:1,We=ce.min.x,Ke=ce.min.y,Ye=ce.isBox3?ce.min.z:0;else{let yt=Math.pow(2,-oe);Ge=Math.floor(vt.width*yt),Re=Math.floor(vt.height*yt),E.isDataArrayTexture?De=vt.depth:E.isData3DTexture?De=Math.floor(vt.depth*yt):De=1,We=0,Ke=0,Ye=0}J!==null?(ke=J.x,lt=J.y,Ft=J.z):(ke=0,lt=0,Ft=0);let Tt=xe.convert(Y.format),Xt=xe.convert(Y.type),Ve;Y.isData3DTexture?(Ze.setTexture3D(Y,0),Ve=$.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(Ze.setTexture2DArray(Y,0),Ve=$.TEXTURE_2D_ARRAY):(Ze.setTexture2D(Y,0),Ve=$.TEXTURE_2D),we.activeTexture($.TEXTURE0),we.pixelStorei($.UNPACK_FLIP_Y_WEBGL,Y.flipY),we.pixelStorei($.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),we.pixelStorei($.UNPACK_ALIGNMENT,Y.unpackAlignment);let hn=we.getParameter($.UNPACK_ROW_LENGTH),bt=we.getParameter($.UNPACK_IMAGE_HEIGHT),Xi=we.getParameter($.UNPACK_SKIP_PIXELS),zt=we.getParameter($.UNPACK_SKIP_ROWS),bs=we.getParameter($.UNPACK_SKIP_IMAGES);we.pixelStorei($.UNPACK_ROW_LENGTH,vt.width),we.pixelStorei($.UNPACK_IMAGE_HEIGHT,vt.height),we.pixelStorei($.UNPACK_SKIP_PIXELS,We),we.pixelStorei($.UNPACK_SKIP_ROWS,Ke),we.pixelStorei($.UNPACK_SKIP_IMAGES,Ye);let bi=E.isDataArrayTexture||E.isData3DTexture,qi=Y.isDataArrayTexture||Y.isData3DTexture;if(E.isDepthTexture){let yt=Ue.get(E),Gt=Ue.get(Y),qt=Ue.get(yt.__renderTarget),At=Ue.get(Gt.__renderTarget);we.bindFramebuffer($.READ_FRAMEBUFFER,qt.__webglFramebuffer),we.bindFramebuffer($.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let Lt=0;Lt<De;Lt++)bi&&($.framebufferTextureLayer($.READ_FRAMEBUFFER,$.COLOR_ATTACHMENT0,Ue.get(E).__webglTexture,oe,Ye+Lt),$.framebufferTextureLayer($.DRAW_FRAMEBUFFER,$.COLOR_ATTACHMENT0,Ue.get(Y).__webglTexture,Ae,Ft+Lt)),$.blitFramebuffer(We,Ke,We+Ge,Ke+Re,ke,lt,ke+Ge,lt+Re,$.DEPTH_BUFFER_BIT,$.NEAREST);we.bindFramebuffer($.READ_FRAMEBUFFER,null),we.bindFramebuffer($.DRAW_FRAMEBUFFER,null)}else if(oe!==0||E.isRenderTargetTexture||Ue.has(E)){let yt=Ue.get(E),Gt=Ue.get(Y);we.bindFramebuffer($.READ_FRAMEBUFFER,C),we.bindFramebuffer($.DRAW_FRAMEBUFFER,U);for(let qt=0;qt<De;qt++)bi?$.framebufferTextureLayer($.READ_FRAMEBUFFER,$.COLOR_ATTACHMENT0,yt.__webglTexture,oe,Ye+qt):$.framebufferTexture2D($.READ_FRAMEBUFFER,$.COLOR_ATTACHMENT0,$.TEXTURE_2D,yt.__webglTexture,oe),qi?$.framebufferTextureLayer($.DRAW_FRAMEBUFFER,$.COLOR_ATTACHMENT0,Gt.__webglTexture,Ae,Ft+qt):$.framebufferTexture2D($.DRAW_FRAMEBUFFER,$.COLOR_ATTACHMENT0,$.TEXTURE_2D,Gt.__webglTexture,Ae),oe!==0?$.blitFramebuffer(We,Ke,We+Ge,Ke+Re,ke,lt,ke+Ge,lt+Re,$.COLOR_BUFFER_BIT,$.NEAREST):qi?$.copyTexSubImage3D(Ve,Ae,ke,lt,Ft+qt,We,Ke,Ge,Re):$.copyTexSubImage2D(Ve,Ae,ke,lt,We,Ke,Ge,Re);we.bindFramebuffer($.READ_FRAMEBUFFER,null),we.bindFramebuffer($.DRAW_FRAMEBUFFER,null)}else qi?E.isDataTexture||E.isData3DTexture?$.texSubImage3D(Ve,Ae,ke,lt,Ft,Ge,Re,De,Tt,Xt,vt.data):Y.isCompressedArrayTexture?$.compressedTexSubImage3D(Ve,Ae,ke,lt,Ft,Ge,Re,De,Tt,vt.data):$.texSubImage3D(Ve,Ae,ke,lt,Ft,Ge,Re,De,Tt,Xt,vt):E.isDataTexture?$.texSubImage2D($.TEXTURE_2D,Ae,ke,lt,Ge,Re,Tt,Xt,vt.data):E.isCompressedTexture?$.compressedTexSubImage2D($.TEXTURE_2D,Ae,ke,lt,vt.width,vt.height,Tt,vt.data):$.texSubImage2D($.TEXTURE_2D,Ae,ke,lt,Ge,Re,Tt,Xt,vt);we.pixelStorei($.UNPACK_ROW_LENGTH,hn),we.pixelStorei($.UNPACK_IMAGE_HEIGHT,bt),we.pixelStorei($.UNPACK_SKIP_PIXELS,Xi),we.pixelStorei($.UNPACK_SKIP_ROWS,zt),we.pixelStorei($.UNPACK_SKIP_IMAGES,bs),Ae===0&&Y.generateMipmaps===!0&&Y.mipmapsAutoUpdate===!0&&$.generateMipmap(Ve),we.unbindTexture()},this.initRenderTarget=function(E){Ue.get(E).__webglFramebuffer===void 0&&Ze.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Ze.setTextureCube(E,0):E.isData3DTexture?Ze.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Ze.setTexture2DArray(E,0):Ze.setTexture2D(E,0),we.unbindTexture()},this.resetState=function(){V=0,G=0,W=null,we.reset(),ve.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ni}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ct._getDrawingBufferColorSpace(e),t.unpackColorSpace=ct._getUnpackColorSpace()}};function Km(s,e=!1){let t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},o={},a=s[0].morphTargetsRelative,l=new St;l.morphTargetsRelative=a;let c=0;for(let h=0;h<s.length;++h){let u=s[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0,u=[];for(let f=0;f<s.length;++f){let d=s[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=s[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=jm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let _=0;_<o[h].length;++_)d.push(o[h][_][f]);let p=jm(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function jm(s){let e,t,n,i=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new kt(o,t,n),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<t;p++){let _=h.getComponent(f,p);a.setComponent(f+u,p,_)}}else o.set(h.array,l);l+=h.count*t}return i!==void 0&&(a.gpuType=i),a}function yd(s,e){if(e===Vu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===uo||e===Oa){let t=s.getIndex();if(t===null){let r=[],o=s.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===uo)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function Jm(s){let e=new Map,t=new Map,n=s.clone();return Qm(s,n,function(i,r){e.set(r,i),t.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,o=e.get(i),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Qm(s,e,t){t(s,e);for(let n=0;n<s.children.length;n++)Qm(s.children[n],e.children[n],t)}var ah=class extends si{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Ad(t)}),this.register(function(t){return new Ed(t)}),this.register(function(t){return new Cd(t)}),this.register(function(t){return new Fd(t)}),this.register(function(t){return new Bd(t)}),this.register(function(t){return new kd(t)}),this.register(function(t){return new Id(t)}),this.register(function(t){return new Pd(t)}),this.register(function(t){return new Ld(t)}),this.register(function(t){return new Nd(t)}),this.register(function(t){return new Td(t)}),this.register(function(t){return new Dd(t)}),this.register(function(t){return new Rd(t)}),this.register(function(t){return new Ud(t)}),this.register(function(t){return new Od(t)}),this.register(function(t){return new Sd(t)}),this.register(function(t){return new lh(t,xt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new lh(t,xt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new zd(t)})}load(e,t,n,i){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=jn.extractUrlBase(e);o=jn.resolveURL(c,this.path)}else o=jn.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new ps(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===s0){try{o[xt.KHR_BINARY_GLTF]=new Hd(e)}catch(u){i&&i(u);return}r=JSON.parse(o[xt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new $d(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case xt.KHR_MATERIALS_UNLIT:o[u]=new wd;break;case xt.KHR_DRACO_MESH_COMPRESSION:o[u]=new Gd(r,this.dracoLoader);break;case xt.KHR_TEXTURE_TRANSFORM:o[u]=new Vd;break;case xt.KHR_MESH_QUANTIZATION:o[u]=new Wd;break;default:f.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function kM(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function Wt(s,e,t){let n=s.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var xt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Sd=class{constructor(e){this.parser=e,this.name=xt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new ze(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],mn);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new lr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new gi(h),c.distance=u;break;case"spot":c=new wa(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Ui(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},wd=class{constructor(){this.name=xt.KHR_MATERIALS_UNLIT}getMaterialType(){return Ht}extendParams(e,t,n){let i=[];e.color=new ze(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],mn),e.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,It))}return Promise.all(i)}},Td=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},Ad=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ne(r,r)}return Promise.all(i)}},Ed=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},Cd=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Rd=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},Id=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_SHEEN}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new ze(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],mn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,It)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},Pd=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},Ld=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_VOLUME}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new ze().setRGB(r[0],r[1],r[2],mn),Promise.all(i)}},Nd=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_IOR}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Dd=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new ze().setRGB(r[0],r[1],r[2],mn),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,It)),Promise.all(i)}},Od=class{constructor(e){this.parser=e,this.name=xt.EXT_MATERIALS_BUMP}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(i)}},Ud=class{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Wt(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Wt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},Fd=class{constructor(e){this.parser=e,this.name=xt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Bd=class{constructor(e){this.parser=e,this.name=xt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},kd=class{constructor(e){this.parser=e,this.name=xt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},lh=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,f=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,i.mode,i.filter).then(function(d){return d.buffer}):o.ready.then(function(){let d=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(d),h,u,f,i.mode,i.filter),d})})}else return null}},zd=class{constructor(e){this.name=xt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==li.TRIANGLES&&c.mode!==li.TRIANGLE_STRIP&&c.mode!==li.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let p of u){let _=new st,m=new B,g=new Yn,y=new B(1,1,1),M=new tr(p.geometry,p.material,f);for(let b=0;b<f;b++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,b),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,b),l.SCALE&&y.fromBufferAttribute(l.SCALE,b),M.setMatrixAt(b,_.compose(m,g,y));let v=null;for(let b in l)if(b==="_COLOR_0"){let w=l[b];M.instanceColor=new as(w.array,w.itemSize,w.normalized)}else if(b!=="TRANSLATION"&&b!=="ROTATION"&&b!=="SCALE"){if(v===null){let x=M.geometry;v=new St,v.name=x.name;for(let S in x.attributes)v.setAttribute(S,x.attributes[S]);for(let S in x.morphAttributes)v.morphAttributes[S]=x.morphAttributes[S];x.index!==null&&v.setIndex(x.index),v.morphTargetsRelative=x.morphTargetsRelative;for(let S of x.groups)v.addGroup(S.start,S.count,S.materialIndex);x.boundingBox!==null&&(v.boundingBox=x.boundingBox.clone()),x.boundingSphere!==null&&(v.boundingSphere=x.boundingSphere.clone()),v.drawRange.start=x.drawRange.start,v.drawRange.count=x.drawRange.count,v.userData=Object.assign({},x.userData),M.geometry=v}let w=l[b];v.setAttribute(b,new as(w.array,w.itemSize,w.normalized))}Ot.prototype.copy.call(M,p),this.parser.assignFinalMaterial(M),d.push(M)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},s0="glTF",Ha=12,e0={JSON:1313821514,BIN:5130562},Hd=class{constructor(e){this.name=xt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ha),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==s0)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Ha,r=new DataView(e,Ha),o=0;for(;o<i;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===e0.JSON){let c=new Uint8Array(e,Ha+o,a);this.content=n.decode(c)}else if(l===e0.BIN){let c=Ha+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Gd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=xt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=qd[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=qd[h]||h.toLowerCase();if(o[h]!==void 0){let f=n.accessors[e.attributes[h]],d=mo[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){i.decodeDracoFile(h,function(d){for(let p in d.attributes){let _=d.attributes[p],m=l[p];m!==void 0&&(_.normalized=m)}u(d)},a,c,mn,f)})})}},Vd=class{constructor(){this.name=xt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Wd=class{constructor(){this.name=xt.KHR_MESH_QUANTIZATION}},ch=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let o=0;o!==i;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=i-t,u=(n-t)/h,f=u*u,d=f*u,p=e*c,_=p-c,m=-2*d+3*f,g=d-f,y=1-m,M=g-f+u;for(let v=0;v!==a;v++){let b=o[_+v+a],w=o[_+v+l]*h,x=o[p+v+a],S=o[p+v]*h;r[v]=y*b+M*w+m*x+g*S}return r}},zM=new Yn,Xd=class extends ch{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return zM.fromArray(r).normalize().toArray(r),r}},li={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},mo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},t0={9728:Yt,9729:rn,9984:gc,9985:co,9986:dr,9987:oi},n0={33071:ti,33648:Wr,10497:Ns},vd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},qd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Bs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},HM={CUBICSPLINE:void 0,LINEAR:Qs,STEP:Js},Md={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function GM(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new or({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ni})),s.DefaultMaterial}function mr(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Ui(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function VM(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;o.push(f)}if(i){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;a.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=f),s.morphTargetsRelative=!0,s})}function WM(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function XM(s){let e,t=s.extensions&&s.extensions[xt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+bd(t.attributes):e=s.indices+":"+bd(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+bd(s.targets[n]);return e}function bd(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function Yd(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function qM(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var YM=new st,$d=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new kM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?(this.textureLoader=new Ma(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Ta(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ps(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return mr(r,a,i),Ui(a,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let o=t[i].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let o=e[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[xt.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,o){n.load(jn.resolveURL(t.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let o=vd[i.type],a=mo[i.componentType],l=i.normalized===!0,c=new a(i.count*o);return Promise.resolve(new kt(c,o,l))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=vd[i.type],c=mo[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,p=i.normalized===!0,_,m;if(d&&d!==u){let g=Math.floor(f/d),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+g+":"+i.count,M=t.cache.get(y);M||(_=new c(a,g*d,i.count*d/h),M=new os(_,d/h),t.cache.add(y,M)),m=new Ii(M,l,f%d/h,p)}else a===null?_=new c(i.count*l):_=new c(a,f,i.count*l),m=new kt(_,l,p);if(i.sparse!==void 0){let g=vd.SCALAR,y=mo[i.sparse.indices.componentType],M=i.sparse.indices.byteOffset||0,v=i.sparse.values.byteOffset||0,b=new y(o[1],M,i.sparse.count*g),w=new c(o[2],v,i.sparse.count*l);a!==null&&(m=new kt(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let x=0,S=b.length;x<S;x++){let T=b[x];if(m.setX(T,w[x*l]),l>=2&&m.setY(T,w[x*l+1]),l>=3&&m.setZ(T,w[x*l+2]),l>=4&&m.setW(T,w[x*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let i=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return h.magFilter=t0[f.magFilter]||rn,h.minFilter=t0[f.minFilter]||oi,h.wrapS=n0[f.wrapS]||Ns,h.wrapT=n0[f.wrapT]||Ns,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Yt&&h.minFilter!==rn,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let o=i.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=n.getDependency("bufferView",o.bufferView).then(function(f){return new Promise(function(d,p){t.parse(f,d,p)})});else{if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(f){c=!0;let d=new Blob([f],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(f){return new Promise(function(d,p){let _=d;t.isImageBitmapLoader===!0&&(_=function(m){let g=new on(m);g.needsUpdate=!0,d(g)}),t.load(jn.resolveURL(f,r.path),_,void 0,p)})})}let u=h.then(function(f){return c===!0&&a.revokeObjectURL(l),Ui(f,o),f.userData.mimeType=o.mimeType||qM(o.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[xt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[xt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[xt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return i!==void 0&&(o.colorSpace=i),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new eo,bn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Qr,bn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(i||r||o){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return or}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[xt.KHR_MATERIALS_UNLIT]){let u=i[xt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new ze(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],mn),a.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,It)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=fn);let h=r.alphaMode||Md.OPAQUE;if(h===Md.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Md.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Ht&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Ne(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Ht&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Ht){let u=r.emissiveFactor;a.emissive=new ze().setRGB(u[0],u[1],u[2],mn)}return r.emissiveTexture!==void 0&&o!==Ht&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,It)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),Ui(u,r),t.associations.set(u,{materials:e}),r.extensions&&mr(i,u,r),u})}createUniqueName(e){let t=Dt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[xt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return i0(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=XM(c),u=i[h];if(u)o.push(u.promise);else{let f;c.extensions&&c.extensions[xt.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=i0(new St,c,t),c.mode===li.TRIANGLE_STRIP?f=f.then(d=>yd(d,Oa)):c.mode===li.TRIANGLE_FAN&&(f=f.then(d=>yd(d,uo))),i[h]={primitive:c,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?GM(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,p=h.length;d<p;d++){let _=h[d],m=o[d],g,y=c[d];if(m.mode===li.TRIANGLES||m.mode===li.TRIANGLE_STRIP||m.mode===li.TRIANGLE_FAN||m.mode===void 0){let M=r.isSkinnedMesh===!0,v=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");M&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=M&&v?new Jo(_,y):new ht(_,y),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===li.LINES)g=new na(_,y);else if(m.mode===li.LINE_STRIP)g=new nr(_,y);else if(m.mode===li.LINE_LOOP)g=new ia(_,y);else if(m.mode===li.POINTS)g=new sa(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&WM(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),Ui(g,r),m.extensions&&mr(i,g,m),t.assignFinalMaterial(g),u.push(g)}for(let d=0,p=u.length;d<p;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&mr(i,u[0],r),u[0];let f=new Je;r.extensions&&mr(i,f,r),t.associations.set(f,{meshes:e});for(let d=0,p=u.length;d<p;d++)f.add(u[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new nn(eh.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new xi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Ui(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),o=i,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let f=new st;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Qo(a,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,f=i.channels.length;u<f;u++){let d=i.channels[u],p=i.samplers[d.sampler],_=d.target,m=_.node,g=i.parameters!==void 0?i.parameters[p.input]:p.input,y=i.parameters!==void 0?i.parameters[p.output]:p.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",y)),c.push(p),h.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],p=u[2],_=u[3],m=u[4],g=[];for(let M=0,v=f.length;M<v;M++){let b=f[M],w=d[M],x=p[M],S=_[M],T=m[M];if(b===void 0)continue;b.updateMatrix&&b.updateMatrix();let R=n._createAnimationTracks(b,w,x,S,T);if(R)for(let I=0;I<R.length;I++)g.push(R[I])}let y=new va(r,void 0,g);return Ui(y,i),y})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=i.weights.length;l<c;l++)a.morphTargetInfluences[l]=i.weights[l]}),o})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=i.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,YM)});for(let d=0,p=u.length;d<p;d++)h.add(u[d]);if(h.userData.pivot!==void 0&&u.length>0){let d=h.userData.pivot,p=u[0];h.pivot=new B().fromArray(d),h.position.x-=d[0],h.position.y-=d[1],h.position.z-=d[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?i.createUniqueName(r.name):"",a=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new Jr:c.length>1?h=new Je:c.length===1?h=c[0]:h=new Ot,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),Ui(h,r),r.extensions&&mr(n,h,r),r.matrix!==void 0){let u=new st;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new Je;n.name&&(r.name=i.createUniqueName(n.name)),Ui(r,n),n.extensions&&mr(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(i.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++){let f=l[h];f.parent!==null?r.add(Jm(f)):r.add(f)}let c=h=>{let u=new Map;for(let[f,d]of i.associations)(f instanceof bn||f instanceof on)&&u.set(f,d);return h.traverse(f=>{let d=i.associations.get(f);d!=null&&u.set(f,d)}),u};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}Bs[r.path]===Bs.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let h;switch(Bs[r.path]){case Bs.weights:h=us;break;case Bs.rotation:h=ds;break;case Bs.translation:case Bs.scale:h=Us;break;default:switch(n.itemSize){case 1:h=us;break;case 2:case 3:default:h=Us;break}break}let u=i.interpolation!==void 0?HM[i.interpolation]:Qs,f=this._getArrayFromAccessor(n);for(let d=0,p=l.length;d<p;d++){let _=new h(l[d]+"."+Bs[r.path],t.array,f,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),o.push(_)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Yd(t.constructor),i=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof ds?Xd:ch;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function $M(s,e,t){let n=e.attributes,i=new sn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(i.set(new B(l[0],l[1],l[2]),new B(c[0],c[1],c[2])),a.normalized){let h=Yd(mo[a.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new B,l=new B;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,p=f.max;if(d!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(p[2]))),f.normalized){let _=Yd(mo[f.componentType]);l.multiplyScalar(_)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}s.boundingBox=i;let o=new dn;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function i0(s,e,t){let n=e.attributes,i=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){s.setAttribute(a,l)})}for(let o in n){let a=qd[o]||o.toLowerCase();a in s.attributes||i.push(r(n[o],a))}if(e.indices!==void 0&&!s.index){let o=t.getDependency("accessor",e.indices).then(function(a){s.setIndex(a)});i.push(o)}return ct.workingColorSpace!==mn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ct.workingColorSpace}" not supported.`),Ui(s,e),$M(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?VM(s,e.targets,t):s})}var Zd=new WeakMap,ZM=new URL("../libs/draco/draco_decoder.wasm",import.meta.url).toString(),jM=new URL("../libs/draco/draco_wasm_wrapper.js",import.meta.url).toString(),KM=new URL("../libs/draco/draco_decoder.js",import.meta.url).toString(),M2={js:new URL("../libs/draco/gltf/draco_wasm_wrapper.js",import.meta.url).toString(),wasm:new URL("../libs/draco/gltf/draco_decoder.wasm",import.meta.url).toString()},hh=class extends si{constructor(e){super(e),this.decoderPaths={js:jM,wasm:ZM,dep_js:KM},this.decoderConfig={},this.decoderBinary=null,this.decoderPending=null,this.workerLimit=4,this.workerPool=[],this.workerNextTaskID=1,this.workerSourceURL="",this.defaultAttributeIDs={position:"POSITION",normal:"NORMAL",color:"COLOR",uv:"TEX_COORD"},this.defaultAttributeTypes={position:"Float32Array",normal:"Float32Array",color:"Float32Array",uv:"Float32Array"}}setDecoderPath(e){let{decoderPaths:t}=this;return typeof e=="object"?(t.js=e.js,t.wasm=e.wasm,t.dep_js=null):(t.js=jn.resolveURL("draco_wasm_wrapper.js",e),t.wasm=jn.resolveURL("draco_decoder.wasm",e),t.dep_js=jn.resolveURL("draco_decoder.js",e)),this}setDecoderConfig(e){return console.warn("THREE.DRACOLoader: setDecoderConfig to has been deprecated and will be removed in r194."),this.decoderConfig=e,this}setWorkerLimit(e){return this.workerLimit=e,this}load(e,t,n,i){let r=new ps(this.manager);r.setPriority(this.priority),r.setCache(this.cache),r.setPath(this.path),r.setResponseType("arraybuffer"),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials),r.load(e,o=>{this.parse(o,t,i)},n,i)}parse(e,t,n=()=>{}){this.decodeDracoFile(e,t,null,null,It,n).catch(n)}decodeDracoFile(e,t,n,i,r=mn,o=()=>{}){let a={attributeIDs:n||this.defaultAttributeIDs,attributeTypes:i||this.defaultAttributeTypes,useUniqueIDs:!!n,vertexColorSpace:r};return this.decodeGeometry(e,a).then(t).catch(o)}decodeGeometry(e,t){let n=JSON.stringify(t);if(Zd.has(e)){let l=Zd.get(e);if(l.key===n)return l.promise;if(e.byteLength===0)throw new Error("THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred.")}let i,r=this.workerNextTaskID++,o=e.byteLength,a=this._getWorker(r,o).then(l=>(i=l,new Promise((c,h)=>{i._callbacks[r]={resolve:c,reject:h},i.postMessage({type:"decode",id:r,taskConfig:t,buffer:e},[e])}))).then(l=>this._createGeometry(l.geometry));return a.catch(()=>!0).then(()=>{i&&r&&this._releaseTask(i,r)}),Zd.set(e,{key:n,promise:a}),a}_createGeometry(e){let t=new St;e.index&&t.setIndex(new kt(e.index.array,1));for(let n=0;n<e.attributes.length;n++){let{name:i,array:r,itemSize:o,stride:a,vertexColorSpace:l}=e.attributes[n],c;if(o===a)c=new kt(r,o);else{let h=new os(r,a);c=new Ii(h,o,0)}i==="color"&&(this._assignVertexColorSpace(c,l),c.normalized=!(r instanceof Float32Array)),t.setAttribute(i,c)}return t}_assignVertexColorSpace(e,t){if(t!==It)return;let n=new ze;for(let i=0,r=e.count;i<r;i++)n.fromBufferAttribute(e,i),ct.colorSpaceToWorking(n,It),e.setXYZ(i,n.r,n.g,n.b)}_loadLibrary(e,t){let n=new ps(this.manager);return n.setPriority(this.priority),n.setCache(this.cache),n.setResponseType(t),n.setWithCredentials(this.withCredentials),new Promise((i,r)=>{n.load(e,i,void 0,r)})}preload(){return this._initDecoder(),this}_initDecoder(){if(this.decoderPending)return this.decoderPending;let e=typeof WebAssembly!="object"||this.decoderConfig.type==="js",t=[],{decoderPaths:n}=this;if(e){if(n.dep_js===null)throw new Error("THREE.DRACOLoader: WebAssembly is required when using a custom decoder paths.");t.push(this._loadLibrary(n.dep_js,"text"))}else t.push(this._loadLibrary(n.js,"text")),t.push(this._loadLibrary(n.wasm,"arraybuffer"));return this.decoderPending=Promise.all(t).then(i=>{let r=i[0];e||(this.decoderConfig.wasmBinary=i[1]);let o=JM.toString(),a=["/* draco decoder */",r,"","/* worker */",o.substring(o.indexOf("{")+1,o.lastIndexOf("}"))].join(`
`);this.workerSourceURL=URL.createObjectURL(new Blob([a]))}),this.decoderPending}_getWorker(e,t){return this._initDecoder().then(()=>{if(this.workerPool.length<this.workerLimit){let i=new Worker(this.workerSourceURL);i._callbacks={},i._taskCosts={},i._taskLoad=0,i.postMessage({type:"init",decoderConfig:this.decoderConfig}),i.onmessage=function(r){let o=r.data;switch(o.type){case"decode":i._callbacks[o.id].resolve(o);break;case"error":i._callbacks[o.id].reject(o);break;default:console.error('THREE.DRACOLoader: Unexpected message, "'+o.type+'"')}},this.workerPool.push(i)}else this.workerPool.sort(function(i,r){return i._taskLoad>r._taskLoad?-1:1});let n=this.workerPool[this.workerPool.length-1];return n._taskCosts[e]=t,n._taskLoad+=t,n})}_releaseTask(e,t){e._taskLoad-=e._taskCosts[t],delete e._callbacks[t],delete e._taskCosts[t]}debug(){console.log("Task load: ",this.workerPool.map(e=>e._taskLoad))}dispose(){for(let e=0;e<this.workerPool.length;++e)this.workerPool[e].terminate();return this.workerPool.length=0,this.workerSourceURL!==""&&URL.revokeObjectURL(this.workerSourceURL),this}};function JM(){let s,e;onmessage=function(o){let a=o.data;switch(a.type){case"init":s=a.decoderConfig,e=new Promise(function(h){s.onModuleLoaded=function(u){h({draco:u})},DracoDecoderModule(s)});break;case"decode":let l=a.buffer,c=a.taskConfig;e.then(h=>{let u=h.draco,f=new u.Decoder;try{let d=t(u,f,new Int8Array(l),c),p=d.attributes.map(_=>_.array.buffer);d.index&&p.push(d.index.array.buffer),self.postMessage({type:"decode",id:a.id,geometry:d},p)}catch(d){console.error(d),self.postMessage({type:"error",id:a.id,error:d.message})}finally{u.destroy(f)}});break}};function t(o,a,l,c){let h=c.attributeIDs,u=c.attributeTypes,f,d,p=a.GetEncodedGeometryType(l);if(p===o.TRIANGULAR_MESH)f=new o.Mesh,d=a.DecodeArrayToMesh(l,l.byteLength,f);else if(p===o.POINT_CLOUD)f=new o.PointCloud,d=a.DecodeArrayToPointCloud(l,l.byteLength,f);else throw new Error("THREE.DRACOLoader: Unexpected geometry type.");if(!d.ok()||f.ptr===0)throw new Error("THREE.DRACOLoader: Decoding failed: "+d.error_msg());let _={index:null,attributes:[]};for(let m in h){let g=self[u[m]],y,M;if(c.useUniqueIDs)M=h[m],y=a.GetAttributeByUniqueId(f,M);else{if(M=a.GetAttributeId(f,o[h[m]]),M===-1)continue;y=a.GetAttribute(f,M)}let v=i(o,a,f,m,g,y);m==="color"&&(v.vertexColorSpace=c.vertexColorSpace),_.attributes.push(v)}return p===o.TRIANGULAR_MESH&&(_.index=n(o,a,f)),o.destroy(f),_}function n(o,a,l){let h=l.num_faces()*3,u=h*4,f=o._malloc(u);a.GetTrianglesUInt32Array(l,u,f);let d=new Uint32Array(o.HEAPF32.buffer,f,h).slice();return o._free(f),{array:d,itemSize:1}}function i(o,a,l,c,h,u){let f=l.num_points(),d=u.num_components(),p=r(o,h),_=d*h.BYTES_PER_ELEMENT,m=Math.ceil(_/4)*4,g=m/h.BYTES_PER_ELEMENT,y=f*_,M=f*m,v=o._malloc(y);a.GetAttributeDataArrayForAllPoints(l,u,p,y,v);let b=new h(o.HEAPF32.buffer,v,y/h.BYTES_PER_ELEMENT),w;if(_===m)w=b.slice();else{w=new h(M/h.BYTES_PER_ELEMENT);let x=0;for(let S=0;S<f;S++){for(let T=0;T<d;T++)w[x+T]=b[S*d+T];x+=g}}return o._free(v),{name:c,count:f,itemSize:d,array:w,stride:g}}function r(o,a){switch(a){case Float32Array:return o.DT_FLOAT32;case Int8Array:return o.DT_INT8;case Int16Array:return o.DT_INT16;case Int32Array:return o.DT_INT32;case Uint8Array:return o.DT_UINT8;case Uint16Array:return o.DT_UINT16;case Uint32Array:return o.DT_UINT32}}}function r0(s,e,t){let n=[],i=new B,r=new B;for(let o of s.children){let a=o.name.startsWith("idle_"),l=o.name.startsWith("detail_");if(!a&&!l&&!/^(chunk_|bld_|dock|boat|guide)/.test(o.name))continue;let c=new sn().setFromObject(o);c.getCenter(i);let h=[];o.traverse(u=>{u.castShadow&&h.push(u)}),n.push({node:o,idle:a,y:o.position.y,yaw:o.rotation.y,meshes:h,x:i.x,z:i.z,radius:c.getSize(r).length()/2,range:l?12:a?17:32})}return(o,a,l,c,h)=>{let u=Math.round(o.x/4)*4,f=Math.round(o.z/4)*4;e.target.position.set(u,0,f);for(let d of n){let p=Math.hypot(d.x-o.x,d.z-o.z)-d.radius;if(d.node.visible=p<d.range*Math.max(1,a)||c&&d.node.name==="boat",h&&d.node.name.startsWith("idle_gull")&&(d.node.visible=!1),!!d.node.visible){for(let _ of d.meshes)_.castShadow=p<16;if(d.idle&&!t){let _=l*2+d.x;d.node.position.y=d.y+.105*Math.max(0,Math.sin(_))**5,d.node.rotation.y=d.yaw+.28*Math.sin(_*.6)}}}}}function o0(s,e,t,n,i,r,o){let{two:a}=i,l=s.app("map"),c=document.createElement("section"),h=a("Island map","Mapa de la isla");l.dataset.mapOpen="";let u=document.createElement("button");u.className="isl-compass",u.type="button",u.setAttribute("aria-label",h),u.append(l.querySelector("svg").cloneNode(!0));function f(b){b?b.append(u):u.remove()}let d=document.createElement("button");d.type="button",d.className="village-run",d.setAttribute("aria-pressed","false"),d.textContent=a("Always run","Correr siempre"),d.onclick=()=>d.setAttribute("aria-pressed",String(d.getAttribute("aria-pressed")!=="true"));let p=Math.max((e.coast||e.radius)+6,e.dock[1][1]+1),_=b=>(50+b*50/p).toFixed(2)+"%",m=e.tiers?["cottage","boat"]:[...Object.keys(t),"boat"],g=m.map(b=>b==="boat"?"Ecocat":b==="cottage"?a("House","Casa"):t[b].name),y=["#ba4756","#3565b0","#7d51a9","#17765f","#ac5a2b","#24617a"],M=e.bounds?`polygon points="${e.bounds.join(" ")}"`:`circle r="${e.radius}"`;c.className="village-map phone-view",c.hidden=!0,c.setAttribute("aria-label",h),c.innerHTML=`<div class="village-plan">
    <svg viewBox="${-p} ${-p} ${p*2} ${p*2}" aria-hidden="true">
      <${M} fill="#9dd184" stroke="#ffdc99" stroke-width="2"/>
      <g fill="none" stroke="#fff1c9" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
      ${(e.streets||[]).map(b=>`<polyline points="${b.join(" ")}"/>`).join("")}</g>
      <polyline points="${e.dock.join(" ")}" stroke="#a76c4c" stroke-width="2"/>
    </svg>
    ${m.map((b,w)=>{let[x,S]=b==="boat"?e.dock[1]:b==="cottage"?[0,-2.5]:e.buildings[t[b].bld||b].pos;return`<button data-trip="${b}" aria-label="${g[w]}" style="--stop:${y[w]};--x:${_(x)};--y:${_(S)}">${w+1}</button>`}).join("")}
    <span></span>
  </div>
  <p>${a("Choose a stop","Elige un lugar")}</p>
  <nav>${m.map((b,w)=>`<button data-trip="${b}"><i style="--stop:${y[w]}">${w+1}</i>${g[w]}</button>`).join("")}</nav>`,e.coast&&c.append(d);let v=c.querySelector("span");return l.onclick=u.onclick=()=>{v.style.left=_(n.position.x),v.style.top=_(n.position.z);for(let b of c.querySelectorAll("[data-trip]"))b.setAttribute("aria-current",String(b.dataset.trip===o()));s.panel(c,l,h),c.scrollTop=0},c.onclick=b=>{let w=b.target.closest("[data-trip]");w&&(s.close(),r(w.dataset.trip))},{moveCompass:f,get run(){return d.getAttribute("aria-pressed")==="true"}}}function a0(s,e,t){let[n,i,r,o]={en:[9103322,6663917,14283775,13428147],home:[7726284,5545695,12839679,12969390],geo:[5825475,3383259,16773847,16766125],es:[6349023,5085414,16769242,16569274]}[s],a=[],l=[],c=[],h=72,u=2*Math.PI,f=[[.1,n],[e,12255210],[e+2,n],[e+9,i],[Math.max(32,e+16),9095410],[Math.max(65,e+40),r],[220,r]];for(let[C,U]of f){let V=new ze(U);for(let G=0;G<h;G++){let W=u*G/h,D=C*(1+.025*Math.sin(W*7)+.04*Math.cos(W*3)),H=a.length/3,N=G===h-1?H-G:H+1;a.push(D*Math.cos(W),-.9,D*Math.sin(W)),l.push(V.r,V.g,V.b),H>=h&&c.push(H-h,N,H,H-h,N-h,N)}}let d=new St;d.setAttribute("position",new at(a,3)),d.setAttribute("color",new at(l,3)),d.setIndex(c),d.computeVertexNormals();let p=new ht(d,new an({vertexColors:!0}));p.receiveShadow=!0;let _=[],m=[],g=[],y=[],M=new ze,v,b,w;function x(C,U,V,G,W){v=[C,U,V],b=W,w=G}function S(C,...U){M.set(C);for(let V=2;V<U.length;V++){_.push(...U[0],...U[V-1],...U[V]);for(let G=0;G<3;G++)m.push(...v),g.push(M.r,M.g,M.b),y.push(w,b)}}for(let C=0;C<235;C++){let U=C*2.4,V=e+1.1+19*(C*137%235/235);x(Math.cos(U)*V,-.86,Math.sin(U)*V,0,C*4.2);let G=.23+.22*Math.sin(C)**2;S(C%3?13959167:11462655,[-G,0,0],[0,0,-.07],[G,0,0],[0,0,.07]),C%7===0&&S(16777215,[0,0,-.27],[.068,0,0],[0,0,.27],[-.068,0,0])}if(s!=="home")for(let C=0;C<144;C++){let U=u*C/144,V=e+.36+.25*Math.sin(7*U)+.21*Math.cos(3*U);x(V*Math.cos(U),-.85,V*Math.sin(U),1,U);let G=(W,D)=>[(V+D)*Math.cos(U+W)-v[0],0,(V+D)*Math.sin(U+W)-v[2]];S(C%4?16252927:13369339,G(-.023,-.69),G(.023,-.69),G(.023,0),G(0,.07),G(-.023,0))}for(let[C,U]of[[-2.7,2.5],[3.2,-2.2],[-2.8,-3.1],[3.6,4.5]]){x(C,.89,U,2,C+U);for(let V of[-1,1])S(C<0?16742553:16757279,[0,0,0],[.13*V,.04,-.155],[.19*V,.06,-.052],[.12*V,0,.05]),S(16772255,[0,0,0],[.13*V,0,.02],[.105*V,.036,.124],[.05*V,0,.1])}for(let C=0;C<3;C++){x(-1.5+C*1.54,2.35+C*.28,-e-3-Math.abs(C-1),3,C*.71);for(let U of[-1,1])S(16776692,[0,0,0],[.21*U,.13,0],[.48*U,.08,.06],[.2*U,.065,.105],[0,0,.12]),S(6456750,[.41*U,.098,.045],[.53*U,.047,.105],[.36*U,.055,.088])}if(s==="home"||s==="en")for(let C=0;C<5;C++){s==="home"?x(1.04,3.93,-4.19,4,C/5):x(t[0]-1.2,4.1,t[1]-.5,4,C/5);let U=[];for(let V=0;V<9;V++){let G=u*V/9;U.push([.21*Math.cos(G),.16*Math.sin(G),-.14*Math.sin(G)])}S(16775660,...U)}for(let C=0;e<=15&&C<45;C++){let U=C*2.4,V=e-1.6-C%3*.47,G=V*Math.cos(U),W=V*Math.sin(U);if(!(W>0&&Math.abs(G-2)<1.6)){x(G,.012,W,5,G*.95+W*.38);for(let D of[-1,0,1])S(D===0?7584355:8243566,[D*.06-.038,0,0],[D*.06+.038,0,0],[D*.19,.34-Math.abs(D)*.1,-.044])}}let T=new St;T.setAttribute("position",new at(_,3)),T.setAttribute("anchor",new at(m,3)),T.setAttribute("color",new at(g,3)),T.setAttribute("motion",new at(y,2));let R={value:0},I={value:0},F=new Ht({vertexColors:!0,side:fn});F.onBeforeCompile=C=>{C.uniforms.tide=R,C.uniforms.dark=I,C.vertexShader=`attribute vec3 anchor;
      attribute vec2 motion;
      uniform float tide;
      uniform float dark;
      `+C.vertexShader.replace("#include <begin_vertex>",`
        float p = motion.y;
        vec3 q = position;
        if (motion.x<1.5) vColor.rgb *= mix(vec3(1.),vec3(.11,.18,.32),dark);
        if (motion.x>1.5 && motion.x<3.5) q *= 1.-smoothstep(.17,.62,dark);
        if (motion.x>3.5) vColor.rgb *= 1.-.75*dark;
        if (motion.x < .5) {
          q *= .64 + .35 * sin(tide * 1.6 + p);
          q.z += .25 * sin(tide + p);
        } else if (motion.x < 1.5) {
          q.xz += vec2(cos(p), sin(p)) * (.14 * sin(tide * 1.2 + p*3.));
        } else if (motion.x < 2.5) {
          q.y += abs(q.x) * sin(tide * 14. + p);
          q += vec3(.66 * sin(tide + p), .32 * sin(tide * 1.82 + p), .48 * cos(tide * 1.2 + p));
        } else if (motion.x < 3.5) {
          q.y += abs(q.x)*.57*sin(tide*4. + p);
          q += vec3(sin(tide*.16)*9., .48*cos(tide+p), cos(tide*.22)*2.);
        } else if (motion.x < 4.5) {
          float age = fract(p + tide * .24);
          q *= sin(age * 3.14159);
          q += vec3(age*age + .08*sin(age*12.), age*2.1, 0.);
        } else {
          q.x += q.y * .32 * sin(tide * 2.2 + p);
        }
        vec3 transformed = anchor + q;
      `)};let X=new ht(T,F);return X.frustumCulled=!1,p.add(X),{sea:p,clock:R,haze:r,bounce:o,dark:I}}var uh=Math.PI/180;function go(s){return s=Math.max(0,Math.min(1,s)),s*s*(3-2*s)}function QM(s){let e=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s);return e?Number(e[1])+Number(e[2])/60:null}function l0(s,e=null){let t=s.getFullYear(),n=(Date.UTC(t,s.getMonth(),s.getDate())-Date.UTC(t,0,0))/864e5,i=35*uh,r=23.44*uh*Math.sin(2*Math.PI*(n-81)/365.25),o=Math.acos((Math.sin(-.833*uh)-Math.sin(i)*Math.sin(r))/(Math.cos(i)*Math.cos(r)))/(15*uh),l=12+(Math.max(new Date(t,0,1).getTimezoneOffset(),new Date(t,6,1).getTimezoneOffset())-s.getTimezoneOffset())/60,c=l-o,h=l+o,u=e??s.getHours()+s.getMinutes()/60+s.getSeconds()/3600,f=u-c,d=u-h,p=f<-.65||d>=.85?"night":f<.85?"dawn":d<-1.5?"day":d<0?"golden":"dusk",_=1-go((f+.8)/1.35)+go((d+.55)/1.4),m=go((f+.8)/.85)*go((1.45-f)/1.4)+go((d+1.75)/1.35)*go((.85-d)/1.25);return Object.freeze({phase:p,isNight:p==="night"||p==="dusk",hour:u,sunrise:c,sunset:h,darkness:_,warmth:m,morning:u<l})}function c0(){let s=QM(new URLSearchParams(location.search).get("time")),e=l0(new Date,s),t=0,n;return{read:()=>e,refresh(i){i<t||(t=s==null?i+1e3:1/0,e=l0(new Date,s),n!==e.phase&&(n=e.phase,window.dispatchEvent(new CustomEvent("poco:time-of-day",{detail:e}))))}}}function h0(s,e,t,n,i){let r=[],o=[],a=[],l=[];function c(m,g,y,M,v,b=0){let w=r.length/3;for(let x=0;x<4;x++)r.push(g,y,M),o.push(m,v,b),a.push(x===0||x===3?-1:1,x<2?-1:1);l.push(w,w+1,w+2,w,w+2,w+3)}let h=s==="en"?[[-4.6,1.52],[4.36,1.28],[-2.2,12],[2.2,12],[4,-25],[0,-25],[2.34,-7],[-2.34,-7],[-1,-16]]:s==="geo"?[[-5.24,-2.39],[5.33,-2.45],[-5.81,4.25],[4.26,6.31],[-10,7.58],[-15,6.29],[-7.29,17.82],[4.96,12.07],[4.46,19.89],[19.9,8.13],[-7.32,-11],[-11.46,-18.24],[-3,-22.07],[8.11,-9.31],[8.41,-17]]:[];for(let[m,g]of h)c(0,m,s==="en"?2.07:2.47,-g,1.01),c(1,m,.095,-g,1.95);for(let m of[1.05,2.95])c(0,m,.92,e.dock[0][1],.68);if(s==="home"){for(let m of[-1.06,1.06])c(0,m,1.2,-2.12,1.02);c(1,0,.105,-1.6,2.1)}function u(m,g,y,M,v,b){for(let w=0;w<=v;w++){let x=w/v;c(2,m+y*x,b(x),-g-M*x,.38,w)}}if(s==="es"){let m=(g,y,M,v)=>u(g,y,M-g,v-y,Math.round(Math.hypot(M-g,v-y)/.96),b=>4-3.45*b*(1-b));m(-3.68,5.41,3.68,5.41);for(let g of[-1,1])m(g*5.55,5.96,g*13.18,6.6),m(g*4.52,-5.66,g*11.74,-6.12),m(g*12.5,.83,g*19.2,-.6),m(g*4.6,-12.28,g*9.65,-12.97)}else if(s==="en")for(let[m,g]of[[0,5.6],[0,13],[2,-21],[-14,-5],[14,-5]])u(m-2.46,g,4.92,0,11,y=>3.15+.73*(2*y-1)**2);else if(s==="geo")for(let[m,g,y,M]of[[-5.36,5.61,.76,4.54],[7.5,9.93,Math.PI/2,4.46],[2,-17.91,0,5.76],[22.16,.12,Math.PI/2,3.67],[-17.7,2.42,0,5.46]]){let v=M*Math.cos(y),b=M*Math.sin(y);u(m-v/2,g-b/2,v,b,Math.round(M/.59),w=>3.57-.626*Math.sin(Math.PI*w))}for(let m=0;m<Math.ceil(t*4);m++){let g=m*2.4,y=2.3+(t-2.7)*(m%31)/31;c(3,y*Math.cos(g),.62+.38*Math.sin(m),y*Math.sin(g),.172,m*1.9)}c(4,0,0,0,0);for(let m=0;m<39;m++)c(5,m*.618%1,m*17%39/39*.172,0,m%5===0?4:1.75,m);c(6,.78,.122,0,39);let f=new St;f.setAttribute("position",new at(r,3)),f.setAttribute("uv",new at(a,2)),f.setAttribute("fx",new at(o,3)),f.setIndex(l);let d={tide:n,dark:i,viewport:{value:new Ne},warmth:{value:0},morning:{value:0},indoors:{value:0}},p=new ii({transparent:!0,depthWrite:!1,uniforms:d,vertexShader:`
      attribute vec3 fx;
      uniform float tide, dark, indoors;
      uniform vec2 viewport;
      varying vec2 p;
      varying float mode, pulse;
      void main() {
        mode=fx.x;
        p=uv;
        float seed=fx.z;
        pulse=.78+.22*sin(tide*1.7+seed);
        if (mode<3.5) {
          vec3 a=position;
          if(mode>2.5) {
            a+=vec3(.61*sin(tide*.61+seed),.31*cos(tide*1.27+seed),.47*cos(tide*.67+seed));
            pulse=pow(.5+.5*sin(2.*tide+seed),2.);
          }
          bool pool=mode==1.;
          if(pool) a.xz+=uv*fx.y;
          vec4 v=modelViewMatrix*vec4(a,1.);
          if(!pool) { v.xy+=uv*fx.y; v.z+=mode<.5?.34:.07; }
          gl_Position=projectionMatrix*v;
          if(indoors>.5 || dark<.015 || v.z < -57.) gl_Position=vec4(2.,2.,2.,1.);
        } else if(mode<4.5) {
          gl_Position=vec4(uv.x,.76+.24*uv.y,-.99,1.);
        } else {
          vec2 c=position.xy;
          if(mode>5.5) c.y=max(c.y, min(.29, 95./viewport.y));
          vec2 xy=vec2(c.x,1.-c.y)*2.-1.+uv*fx.y*2./viewport;
          gl_Position=vec4(xy,-.99,1.);
        }
      }`,fragmentShader:`
      uniform float dark, warmth, morning;
      varying vec2 p;
      varying float mode, pulse;
      void main() {
        float d=length(p), a=max(0.,1.-d);
        vec3 gold=vec3(1.,.69,.24);
        vec3 col=gold;
        float opacity=dark;
        if (mode<3.5) {
          if(mode==1.) opacity*=.52*a*a;
          else {
            float core=1.-smoothstep(.116,.22,d);
            col=mix(mode>2.5?vec3(.78,1.,.3):gold,vec3(1.,.99,.75),core);
            opacity*=(core+.74*a*a)*(mode<.5 ? 1. : pulse);
          }
        } else if(mode<4.5) {
          vec3 horizon=mix(vec3(1.,.44,.21),vec3(1.,.64,.76),morning);
          col=mix(horizon,vec3(.06,.057,.23),dark*(1.-warmth*.67));
          opacity=(.83*dark+.36*warmth)*pow(.5+.5*p.y,1.65);
        } else if(mode<5.5) {
          col=vec3(1.,.96,.81);
          opacity*=dark*pulse*(1.-smoothstep(.27,.94,abs(p.x)+abs(p.y)));
        } else {
          float shape=(1.-smoothstep(.392,.419,d))*smoothstep(.36,.39,length(p-vec2(.16,.13)));
          float moon=smoothstep(.56,.99,dark);
          float disk=1.-smoothstep(.334,.364,d);
          col=mix(vec3(1.,.72,.27),vec3(.9,.8,1.),moon);
          col=mix(col,vec3(1.,.96,.72),mix(disk,shape,moon));
          opacity=warmth*(1.-smoothstep(.29,.66,dark))*(disk+.82*a*a)+moon*(shape+.34*a*a);
        }
        gl_FragColor=vec4(col,clamp(opacity,0.,1.));
      }`}),_=new ht(f,p);return _.name="evening",_.frustumCulled=!1,_.renderOrder=2,_}var eb={en:[3618910,10074111,16757951,16755820],geo:[2438504,9357055,16761243,16752210],es:[3746658,11775231,16756653,16746324],home:[2373977,9814783,16759246,16755828]};function tb(s,e,t){let n=new ze({en:3571596,geo:16771489,es:1789852}[e]),i=new Map;for(let r of s.children)r.name.startsWith("chunk_")&&r.traverse(o=>{if(!o.isMesh||!o.material.vertexColors)return;let a=o.material;if(!i.has(a)){let l=a.clone();l.onBeforeCompile=c=>{c.uniforms.pane={value:n},c.uniforms.night=t,c.vertexShader=`uniform vec3 pane; varying float litPane;
`+c.vertexShader.replace("#include <color_vertex>",`#include <color_vertex>
              litPane = float(position.y>.68 && position.y<3.57 && abs(normal.y)<.18 && distance(color.rgb,pane)<.012);`),c.fragmentShader=`uniform float night; varying float litPane;
`+c.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
              totalEmissiveRadiance+=litPane*night*vec3(1.19,.55,.083);`)},i.set(a,l)}o.material=i.get(a)})}function u0({style:s,layout:e,radius:t,scene:n,world:i,sky:r,sun:o,haze:a,bounce:l,dark:c,tide:h,el:u}){let[f,d,p,_]=eb[s].map(x=>new ze(x)),m=h0(s,e,t,h,c);n.add(m);let g=m.material.uniforms,y=new Set;i.traverse(x=>{x.isMesh&&x.material.name==="m#ffd86be"&&y.add(x.material)}),s!=="home"&&tb(i,s,c);let M,v,b=new ze,w=new B;return(x,S,T,R)=>{if(g.viewport.value.set(T,R),o.position.copy(o.target.position).add(w),M===x&&S===v)return;M=x,v=S;let I=c.value=x.darkness,F=x.warmth;g.indoors.value=+!!S,g.warmth.value=F,g.morning.value=+x.morning,m.visible=I+F>.003;let X=x.morning?p:_;n.fog.color.set(a).lerp(X,F*.88).lerp(f,I*(1-F*.38)),r.color.set(16774652).lerp(X,F*.44).lerp(d,I),r.groundColor.set(S?16764858:l).lerp(X,F*.8).lerp(b.set(S?15639413:7564205),I),r.intensity=1.84-F*.16-I*(S?.49:.91),o.color.set(16773342).lerp(X,F*.78).lerp(S?b.set(16762756):d,I*(1-F*.26)),o.intensity=2.1+F*.09-I*(S?.58:1.42);let C=Math.max(0,Math.min(1,(x.hour-x.sunrise)/(x.sunset-x.sunrise)));S?w.set(6,20,12):w.set((-17+32*C)*(1-I)-9*I,20-8*F,12),o.position.copy(o.target.position).add(w);for(let U of y)U.emissiveIntensity=1+5*I;S&&S.night(I),u.style.backgroundColor="#"+n.fog.color.getHexString(),u.style.backgroundImage=I||F?"none":""}}function d0(s,e){let t=new Set,n=new B,i=new B,r=new B,o,a,l;function c(d,p=1.25){let _={root:d,height:p,tick(m){_.t=m},dispose(){t.delete(_)}};return t.add(_),_}function h(d,p){a.setXYZ(l++,n.x+i.x*d+r.x*p,n.y+i.y*d+r.y*p,n.z+i.z*d+r.z*p)}function u(d,p,_,m,g){h(d,p),h(d+_,p),h(d+_+m,p+g),h(d,p),h(d+_+m,p+g),h(d+m,p+g)}function f(d){if(!t.size){o&&(o.visible=!1);return}if(!o){let p=new St;o=new ht(p,new Ht({color:16774588,side:fn,fog:!1})),o.name="sleep_zzz",o.frustumCulled=!1,o.castShadow=!1,s.add(o)}(!a||a.count<t.size*54)&&(a=new kt(new Float32Array(Math.max(12,t.size)*54*3),3),o.geometry.setAttribute("position",a)),i.set(1,0,0).applyQuaternion(d.quaternion),r.set(0,1,0).applyQuaternion(d.quaternion),l=0;for(let p of t){if(p.t==null)continue;let _=e?0:p.t;p.t=null;let m=p.root;for(;m?.visible;)m=m.parent;if(!m){p.root.getWorldPosition(n),n.y+=p.height;for(let g=0;g<3;g++){let y=.21+g*.11+.052*Math.sin(_*1.6+g),M=g*.24+.039*Math.cos(_*2+g),v=.136+.038*g,b=v*.24;u(y,M,v,0,b),u(y,M,b,v-b,v),u(y,M+v-b,v,0,b)}}}o.visible=l>0,o.geometry.setDrawRange(0,l),a.needsUpdate=!0}return{sleepEffect:c,draw:f}}function f0(s,e,t){let n=new Map,i=new B,r,o,a,l,c,h;function u(p,_){_.effect?.dispose(),p.scale.y=_.scale,p.rotation.x=p.rotation.z=p.position.y=0,n.delete(p)}function f(p,_,m,g,y,M){o=p,a=_,r=y&&s.timeOfDay().isNight;for(let[v,b]of n)(!r||l!==m||!v.parent||v===e&&M)&&u(v,b);l=m,h=r&&!M,c=g}function d(p,_){if(!r||p!==e&&l.rect)return!1;let m=n.get(p);if(!m){let g=l.rect&&c.entries.find(v=>v.def.use==="sleep"),y=g?g.root.position.clone():new B([1.25,-1.25,2.23,-2.23][_],0,_<2?-1.26:-.74),M=l.route(p.position,y);g&&(M[0]||p.position).distanceTo(y)<2&&(y.y=.59,M.unshift(y)),m={path:M,scale:p.scale.y},n.set(p,m)}if(m.path.length){let g=m.path.at(-1),y=i.subVectors(g,p.position).length();p.position.addScaledVector(i,Math.min(1,a*2.55/(y||1))),p.rotation.y=Math.atan2(i.x,i.z),y<.1&&m.path.pop()}else p.rotation.set(.23,.29,-.24,"YXZ"),p.scale.y=m.scale*(.71+(t?0:Math.sin(o*2)*.023)),m.effect??(m.effect=s.sleepEffect(p,p===e?1.12:.92)),m.effect.tick(o);return!0}return{refresh:f,rest:d,get main(){return h}}}function p0(s){let e=Math.min(devicePixelRatio||1,2),t=e,n=0,i=0,r=-1/0;return s.setPixelRatio(t),s.shadowMap.autoUpdate=!1,(o,a,l)=>{if(e>1.25&&a>0&&(n=a>.042?n+1:0,i=a<.022?i+1:0,n>=8||i>=120)){let c=n?Math.max(1.25,t-.5):Math.min(e,t+.25);c!==t&&s.setPixelRatio(t=c),n=i=0}(l||o-r>=250)&&(s.shadowMap.needsUpdate=!0,r=o)}}var gr={rect:[-5,-4.5,5,4.5],door:[-3.65,2.25],colliders:[[-5,2.25,.73]],window:[-.85,-4.5,2.08],wallpaper:"#ffcfad"};var dh=new B(0,0,-1.18),Va=new B(gr.door[0],0,gr.door[1]),Ga=.62;function m0(s,e,t){let n=s.getObjectByName("boards"),i=s.getObjectByName("outside"),r=s.getObjectByName("storybook");r.visible=!1;let o=[];s.traverse(_=>{if(!_.isMesh)return;let m=n.getObjectById(_.id)?"floor":_.material.name==="m"+gr.wallpaper?"wall":null;m&&o.push({type:m,material:_.material,base:_.material.color.clone()})});function a(){for(let{type:_,material:m,base:g}of o){let y=e.get(t[_]);m.color.copy(g),y?.finish===_&&(m.color.set(y.color),_==="floor"&&m.color.multiplyScalar(.68+g.g*.64))}}a();let l=new gi(16772028,5.5,6,1.5);l.position.set(gr.window[0],2.9,gr.window[1]+1.1),s.add(l);let c=new xi(-1,1,1,-1,.1,100),h=new B,u=new B(Math.sin(Ga),.82,Math.cos(Ga)).multiplyScalar(18);function f(_,m,g,y,M){let v=M?12:56,b=M||98,w=Math.max(14.85/_,12.85/Math.max(m*.55,m-v-b))*g;c.left=-_*w/2,c.right=-c.left,c.top=(m+v-b)*w/2,c.bottom=c.top-m*w,c.updateProjectionMatrix(),h.set(0,2.16,0);let x=M?1:Math.max(0,1-g)*1.25;h.x=y.x*x,h.z=y.z*x,c.position.copy(h).add(u),c.lookAt(h)}let d=new Set;s.traverse(_=>{_.isMesh&&["m#abebffe","m#89ddffe"].includes(_.material.name)&&d.add(_.material)});function p(_){l.intensity=5.5-_*4.6;for(let m of d)m.color.set(m.name.slice(1,-1)).multiplyScalar(1-.93*_),m.emissiveIntensity=1-.87*_}return{root:s,layout:gr,boards:n,exit:i,book:r,camera:c,frame:f,paint:a,night:p}}function g0(s,e,t,n){let r=Math.ceil(Math.max(s.coast,s.dock[1][1])/.4)+3,o=2*r+1,a=o*o,l=(g,y)=>(Math.round(y/.4)+r)*o+Math.round(g/.4)+r,c=g=>(g%o-r)*.4,h=g=>(Math.floor(g/o)-r)*.4,u=new Uint8Array(a),f=new Int32Array(a),d=new Int32Array(a);u.fill(1);let p=s.bounds;for(let g=1;g<o-1;++g){let y=(g-r)*.4,M=[];if(p){let x=p.at(-1);for(let S of p)x[1]>y!=S[1]>y&&M.push(x[0]+(y-x[1])*(S[0]-x[0])/(S[1]-x[1])),x=S;M.sort((S,T)=>S-T)}else if(Math.abs(y)<=s.radius){let x=Math.sqrt(s.radius**2-y**2);M.push(-x,x)}let v=g*o+r;for(let x=0;x<M.length;x+=2){let S=Math.ceil(M[x]/.4),T=Math.floor(M[x+1]/.4);u.fill(0,v+S,v+T+1)}let[b,w]=s.dock[0];if(y>=w-1)for(let x=l(b-1,y);x<=l(b+1,y);++x)t(c(x),y)&&(u[x]=0)}for(let{x:g,z:y,r:M}of e){let v=Math.ceil((M+.05)/.4),b=l(g,y);for(let w=-v;w<=v;++w)for(let x=-v;x<=v;++x){let S=b+w*o+x;(c(S)-g)**2+(h(S)-y)**2<(M+.05)**2&&(u[S]=1)}}function _(g,y){let M=y.x-g.x,v=y.z-g.z,b=M*M+v*v||1e-9;for(let w of e){let x=w.x-g.x,S=w.z-g.z,T=Math.max(0,Math.min(1,(x*M+S*v)/b));if((x-M*T)**2+(S-v*T)**2<w.r**2-1e-6)return!1}if(s.bounds||Math.max(g.z,y.z)>=s.dock[0][1]-1){let w=Math.ceil(Math.sqrt(b)/.12);for(let x=1;x<w;++x)if(!t(g.x+M*x/w,g.z+v*x/w))return!1}return!0}let m=[1,-1,o,-o,o+1,o-1,-o+1,-o-1];return(g,y)=>{let M=n(y.x,y.z);if(M&&_(g,y))return[y];let v=l(g.x,g.z);f.fill(-1),d[0]=f[v]=v;let b=1,w=v,x=1/0;for(let R=0;R<b;++R){let I=d[R],F=(c(I)-y.x)**2+(h(I)-y.z)**2;if(F<x&&(x=F,w=I),F<.09)break;for(let X of m){let C=I+X;if(!(u[C]||f[C]!==-1)){if(Math.abs(X)>1&&Math.abs(X)!==o){let U=X>0?o:-o;if(u[I+U]||u[C-U])continue}f[C]=I,d[b++]=C}}}let S=[],T=R=>R===v?g:new B(c(R),0,h(R));for(M&&x<.25&&_(y,T(w))&&S.push(y);w!==v;){let R=T(w);for(S.push(R),w=f[w];w!==v&&_(R,T(f[w]));)w=f[w]}return S}}function fh(s,e,[[t,n],[i,r]]){let o=i-t,a=r-n,l=Math.max(0,Math.min(1,((s-t)*o+(e-n)*a)/(o*o+a*a||1)));return Math.hypot(s-t-l*o,e-n-l*a)}function Wa(s,e,t){let n=s.approach?[s.approach,s.dock[1]]:s.dock,i=t?.bounds||s.bounds,r=i?.map((d,p)=>[d,i[(p+1)%i.length]]),o=s.coast&&r&&Math.min(...r.map(d=>fh(0,0,d)));function a(d,p,_){if(s.rect){let[g,y,M,v]=s.rect;return d>=g+_&&d<=M-_&&p>=y+_&&p<=v-_}if(!r)return Math.hypot(d,p)+_<=s.radius;if(o&&d*d+p*p<(o-_)**2)return!0;let m=!1;for(let g of r){let[[y,M],[v,b]]=g;if(M>p!=b>p&&d<y+(p-M)*(v-y)/(b-M)&&(m=!m),_&&fh(d,p,g)<_)return!1}return m}function l(d,p,_,m){let g=_.r;if(s.rect){let[y,M,v,b]=s.rect;if(_.hang){let[w,,x]=s.window;if(d===y){if(p<M+g||p>b-g||Math.abs(p-s.door[1])<g+1.06)return!1}else if(p!==M||d<y+g||d>v-g||Math.abs(d-w)<g+x)return!1}else if(!a(d,p,g)||Math.hypot(d-s.door[0],p-s.door[1])<g+.72)return!1}else if(!t||!a(d,p,g)||fh(d,p,n)<g+1.2)return!1;for(let[y,M,v]of s.trail||[])if(Math.hypot(d-y,p-M)<g+v)return!1;for(let y of e)if(!(y.field||y.item&&y.item===m)&&y.layer===(_.hang?"wall":_.rug?"rug":void 0)&&Math.hypot(d-y.x,p-y.z)<g+(y.footprint??y.r))return!1;return!0}function c(d,p){return s.rect?a(d,p,.33):a(d,p,0)||fh(d,p,n)<=.72&&p<=s.dock[1][1]-.3}function h(d,p){if(!c(d,p))return!1;for(let _ of e)if((d-_.x)**2+(p-_.z)**2<_.r**2)return!1;return!0}function u(d,p){let m=[d.clone().setY(0)],g=[-1],y=new Set,M=0,v=1/0;for(let w=0;w<m.length;w++){let x=m[w],S=x.distanceToSquared(p);if(S<v&&(v=S,M=w),S<.1)break;for(let T=-1;T<=1;T++)for(let R=-1;R<=1;R++){let I=Math.round(x.x/.4)+T,F=Math.round(x.z/.4)+R,X=I*1e3+F;if(y.has(X))continue;let C=I*.4,U=F*.4;if(!h(C,U)){y.add(X);continue}T&&R&&(!c(C,x.z)||!c(x.x,U))||(y.add(X),m.push(new B(I*.4,0,F*.4)),g.push(w))}}let b=[];for(v<.2&&h(p.x,p.z)&&c((p.x+m[M].x)/2,(p.z+m[M].z)/2)&&b.push(p);M>0;){let w=m[M];for(b.push(w),M=g[M];M>0;){let x=m[g[M]],S=Math.ceil(w.distanceTo(x)/.07),T=1;for(;T<S&&h(w.x+(x.x-w.x)*T/S,w.z+(x.z-w.z)*T/S);T++);if(T!==S)break;M=g[M]}}return b}let f=s.coast?g0(s,e,c,h):u;return{allowed:l,shore:c,clear:h,route:f,rect:s.rect,radius:t?.radius??s.radius}}var Xa=new B;function ci(s,e,t,n,i,r){let o=2*Math.PI*i/4,a=Math.max(r-2*i,0),l=Math.PI/4;Xa.copy(e),Xa[n]=0,Xa.normalize();let c=.5*o/(o+a),h=1-Xa.angleTo(s)/l;return Math.sign(Xa[t])===1?h*c:a/(o+a)+c+c*(1-h)}var ph=class s extends Pi{constructor(e=1,t=1,n=1,i=2,r=.1){let o=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new B,c=new B,h=new B(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,_=new B,m=.5/o;for(let g=0,y=0;g<u.length;g+=3,y+=2)switch(l.fromArray(u,g),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[g+0]=h.x*Math.sign(l.x)+c.x*r,u[g+1]=h.y*Math.sign(l.y)+c.y*r,u[g+2]=h.z*Math.sign(l.z)+c.z*r,f[g+0]=c.x,f[g+1]=c.y,f[g+2]=c.z,Math.floor(g/p)){case 0:_.set(1,0,0),d[y+0]=ci(_,c,"z","y",r,n),d[y+1]=1-ci(_,c,"y","z",r,t);break;case 1:_.set(-1,0,0),d[y+0]=1-ci(_,c,"z","y",r,n),d[y+1]=1-ci(_,c,"y","z",r,t);break;case 2:_.set(0,1,0),d[y+0]=1-ci(_,c,"x","z",r,e),d[y+1]=ci(_,c,"z","x",r,n);break;case 3:_.set(0,-1,0),d[y+0]=1-ci(_,c,"x","z",r,e),d[y+1]=1-ci(_,c,"z","x",r,n);break;case 4:_.set(0,0,1),d[y+0]=1-ci(_,c,"x","y",r,e),d[y+1]=1-ci(_,c,"y","x",r,t);break;case 5:_.set(0,0,-1),d[y+0]=ci(_,c,"x","y",r,e),d[y+1]=1-ci(_,c,"y","x",r,t);break}}static fromJSON(e){return new s(e.width,e.height,e.depth,e.segments,e.radius)}};var mh={white:"#fffaf2",brown:"#b77246",gold:"#ffcb41"},x0={chicken:1.28,duck:1.15,rabbit:.85,cow:1.45,sheep:1.16,goat:1.11,pig:1.08,bee:.85};function _0(s,e){let t=s==null,n=document.createElement("canvas");n.width=t?96:160,n.height=96;let i=n.getContext("2d");if(i.fillStyle=e?"#ffdf96":"#fffaf0",i.strokeStyle="#804d3c",i.lineWidth=5,i.beginPath(),i.roundRect(5,5,n.width-10,73,35),i.fill(),i.stroke(),t){i.fillStyle="#663645";for(let a of[32,64])i.beginPath(),i.arc(a,33,6,0,7),i.fill();i.beginPath(),i.arc(48,67,16,-2.7,-.45),i.stroke(),i.beginPath(),i.arc(28,87,7,0,7),i.fillStyle="white",i.fill()}else i.fillStyle="#539664",i.beginPath(),i.ellipse(34,40,13,23,.56,0,7),i.fill(),i.fillStyle="#603642",i.font="bold 54px sans-serif",i.fillText(s+"d",61,60);let r=new ir(n);r.colorSpace=It;let o=new Ko(new Kr({map:r,depthWrite:!1}));return o.scale.set(t?.78:1.12,t?.78:.67,1),o}function y0({group:s,model:e,map:t,eco:n,visit:i,dye:r,pastel:o,ball:a,reduce:l}){let c=[],h=[],u=[],f=window.ISLAND_CATALOG.items.filter(v=>v.animal),d=!1;function p(v,b,w){v.add(b),b.position.y=w,u.push(b)}function _(){for(let v of u)v.material.map.dispose(),v.material.dispose();u.length=c.length=h.length=0}function m(v,b){v.wait=2+Math.random()*3;let w=v.node.position;v.target.copy(w);for(let x=0;x<36;x++){let S=(Math.random()-.5)*(x<12?1.76:x<23?3.2:6.28)+v.root.rotation.y,T=v.r+.45+Math.random()*1.16,R=v.root.position.x+T*Math.sin(S),I=v.root.position.z+T*Math.cos(S);if(!(!t.clear(R,I)||c.some(F=>F!==v&&Math.hypot(R-F.target.x,I-F.target.z)<.9))){v.target.set(R,0,I),b&&(w.copy(v.target),v.kind==="bee"&&(w.y=.79));return}}}function g(v){let{root:b,def:w}=v,x=w.id,S=f.find(I=>I.needs===x);if(!S)return;h.push(v);let T=!i&&n.farm?.pens[x],R=T?.animals||(x==="coop"?n.coop?.chickens:Array.from({length:Math.min(S.max,n.coop?.counts?.[x]||0)},()=>({})))||[];if(x==="coop"&&(n.coop?.eggs||[]).slice(0,6).forEach((I,F)=>{b.add(o(a,mh.white,.12+F%3*.24,.17,.68+.22*Math.floor(F/3),.11,.16,.11))}),T){if(T.limit>1){let I=e(T.limit===7?"item_silo":"item_feeder");I&&(I.position.set(.19,x==="duckhouse"?.16:.02,w.r-.12),b.add(I))}R.length&&p(b,_0(window.POCO_FARM.days(T),window.POCO_FARM.hungry(T)),x==="coop"||x==="barn"?2.3:1.86)}R.slice(0,S.max).forEach((I,F)=>{let X=S.animal,C=e("item_"+X)||new Je;X==="chicken"&&r(C,G=>G.name==="m#fff4df"||G.color.getHexString()==="fff4df",mh[I.color]||mh.white),!C.children.length&&!C.isMesh&&C.add(o(a,mh.white,0,.31,0,.27,.31,.33)),C.scale.setScalar(x0[X]);let U=C.getObjectByName(X+"_anim"),V={node:C,kind:X,root:b,id:x,head:U,r:w.r,target:new B,phase:F*3.9+b.position.x,bounce:0};C.position.copy(b.position),C.rotation.y=Math.random()-.5,C.rotation.x=-.12,I.hunger&&p(C,_0(null,I.hunger>=2),X==="chicken"?1.1:1.52),m(V,!0),s.add(C),c.push(V)})}function y(v,b){if(!(d||l))for(let w of c){let{node:x,head:S,kind:T,target:R}=w,I=x.position,F=v+w.phase;(w.wait-=b)<=0&&m(w,!1);let X=R.x-I.x,C=R.z-I.z,U=Math.hypot(X,C),V=U>.035,G=!V&&Math.sin(F*.39)>.84,W=Math.abs(Math.sin(F*7));if(V){x.rotation.y=Math.atan2(X,C);let D=Math.min(1,b*.69/U);t.clear(I.x+X*D,I.z+C*D)?(I.x+=X*D,I.z+=C*D):w.wait=0}I.y=T==="bee"?.79+.13*Math.sin(F*4):V?W*(T==="rabbit"?.24:.042):0,w.bounce>0&&(w.bounce-=b,I.y+=Math.abs(Math.sin(w.bounce*8))*.37),x.rotation.x=V?0:-.12,x.rotation.z=V?Math.sin(F*7)*.07:0,x.scale.y=x0[T]*(G?.78+.03*Math.sin(F*3):1),S&&(S.rotation.x=T==="bee"?.45*Math.sin(F*27):G?.42:V?-.09:-.15+Math.max(0,Math.sin(F*(T==="chicken"?8:3))-.32)*1.12)}}function M(v,b){if(i||!window.POCO_SHOP||!h.length)return!1;let w=v.intersectObjects(h.map(S=>S.root),!0)[0],x=w&&h.find(S=>S.root.getObjectById(w.object.id));return x?(window.POCO_SHOP.pen(x.def.id,(S,T)=>{if(T||b(),T)for(let R of c)R.id===S&&(R.bounce=1.57);window.POCO_SHOP.warning(document.querySelector("#isl"))}),!0):!1}return{add:g,reset:_,tick:y,pick:M,edit(v){d=v;for(let b of c)b.node.visible=!v;for(let b of u)b.visible=!v}}}function ib(s,e){if(!e)return[];let t=Math.min(1.17,.77+(s.radius-7)*.049),n=[];for(let i=t;i>.27;i*=.91){let r=3.65*i,o=3.23*i,a=1.85*i,l={r:a};for(let c of[0,.45,-.48]){let h=[],u=Math.ceil(s.radius/r),f=Math.ceil(s.radius/o);for(let p=-f;p<=f;p++)for(let _=-u;_<=u;_++){let m=(_+.5)*r+Math.sign(_+.5)*.75+.24,g=(p+c)*o+.88;s.allowed(m,g,l)&&h.push({x:m,z:g,scale:i,r:a})}let d=p=>Math.hypot(p.x-.24,(p.z-1.5)*1.12);if(h.sort((p,_)=>d(p)-d(_)),h.length>=e)return h.slice(0,e);h.length>n.length&&(n=h)}}return n}function sb(s){for(let e of[1,.79,.6]){let t=1.28*e;for(let n=-4.5+t;n<4.5-t;n+=.5)for(let i=5-t;i>-5+t;i-=.5)if(s.allowed(i,n,{r:t}))return{x:i,z:n,scale:e,r:t}}}function jd(s){let e={};for(let t of window.ISLAND_CATALOG?.farms||[]){let n=s?.[t.key];Array.isArray(n)&&(e[t.key]=n.slice(0,t.maxPlots).map(i=>t.crops.some(r=>r.id===i?.crop)&&["seed","sprout","growing","ready"].includes(i.stage)?{crop:i.crop,stage:i.stage}:{crop:null,stage:"empty"}))}return e}function v0({scene:s,eco:e,visit:t,map:n,obstacles:i,load:r,reduce:o,entries:a,api:l}){let c=!!n.rect,h=window.POCO_CROPS,u=new Je,f=new Ot,d=new an({vertexColors:!0}),p=new Map,_=[],m=[],g=[],y,M,v,b,w=!1,x,S=0;s.add(u);function T(){if(c)return[{key:"kitchen"}];if(!t)return h?.farms().filter(j=>j.unlocked)||[];let N=jd(e.fields||e.land?.crops);return Object.entries(N).map(([j,K])=>({key:j,plots:K}))}function R(N){return f.position.set(N.x,N.y,N.z),f.scale.set(N.scale,N.height||N.scale,N.depth||N.scale),f.rotation.y=N.yaw||0,f.updateMatrix(),f.matrix}function I(){for(let N of g)N.removeFromParent();g.length=_.length=0,p.clear(),M&&(M.removeFromParent(),M.dispose(),M=null)}function F(){I();let N=[],j=new Map,K=0,k=0,te=(q,ae)=>{let Q=y.getObjectByName(q)?.geometry;Q&&(j.has(Q)||(j.set(Q,j.size),K+=Q.attributes.position.count,k+=Q.index.count),N.push({...ae,name:q,gid:j.get(Q)}))};for(let q of T()){let ae=X.get(q.key);if(!ae)continue;let{x:Q,z:ee,scale:ge}=ae,Se=c?"kitchen_counter":"farm_"+q.key,Ce=y.getObjectByName(Se)?.clone();if(!Ce||(Ce.position.set(Q,0,ee),Ce.scale.setScalar(ge),Ce.material=d,Ce.castShadow=Ce.receiveShadow=!0,Ce.userData.farm=q.key,u.add(Ce),g.push(Ce),c))continue;let le=q.key==="pond",de=q.key==="mushrooms",ue=q.plots.length,Ie=ue===4?2:Math.min(3,ue),$e=Math.ceil(ue/Ie),qe=1.49/$e;q.plots.forEach((_t,Qe)=>{let Ee=Math.floor(Qe/Ie),He=Math.min(Ie,ue-Ee*Ie),pt=(Qe%Ie-(He-1)/2)*(He===2?1.11:.877),$={farm:q.key,plot:_t.id,scale:ge,x:Q+pt*ge,z:ee+(.292+(Ee-($e-1)/2)*qe)*ge,y:.184*ge},Nt=le?0:($e-1-Ee)*.177;if(le||te(de?"bed_log":"bed_soil",{...$,depth:ge*Math.min(1,qe/.78),height:ge*(1+Nt/(de?.326:.242)),bed:!0,wet:_t.watered}),$.y=((le?.218:de?.467:.395)+Nt)*ge,_t.id&&p.set(_t.id,$),_t.crop){let dt=_t.stage==="dead"?"wilted":_t.stage,ut=_t.stage==="dead"?.53:$e===3?.79:.96;te("crop_"+_t.crop+"_"+dt,{...$,scale:ut*ge,swims:le&&dt!=="wilted",phase:Qe*2})}}),q.sprinkler>1&&te("sprinkler"+q.sprinkler,{x:Q+1.227*ge,z:ee+.56*ge,y:.266*ge,scale:ge,farm:q.key})}if(N.length){M=new ta(N.length,K,k,d),M.name="farm_plots",M.receiveShadow=!0,M.sortObjects=!1;for(let q of j.keys())M.addGeometry(q);v=N;for(let q of N)q.instance=M.addInstance(q.gid),M.setMatrixAt(q.instance,R(q)),q.wet&&M.setColorAt(q.instance,new ze(.61,.66,.73)),q.swims&&_.push(q);u.add(M)}}let X=new Map;function C(){let N=T();if(X.clear(),!N.length){I();return}let j=c?[sb(n)]:ib(n,N.length);for(let[K,k]of N.entries()){let te=j[K];if(!te)continue;X.set(k.key,te);let{x:q,z:ae,scale:Q,r:ee}=te;i.push({x:q,z:ae,r:ee*.78+.22,footprint:ee,field:!0})}if(y)return F();b||(b=r(c?"kitchen.glb":"farms.glb").then(K=>{w||(y=K.scene,F())}).catch(K=>{b=null,console.warn("Farm art",K)}))}function U(N,j,K){if(o||!N||!y)return;let k=K&&y.getObjectByName(K),te=new Je;if(te.position.set(N.x,N.y,N.z),te.scale.setScalar(N.scale),u.add(te),k){let ee=k.clone();ee.material=d,ee.scale.setScalar(1.2),te.add(ee)}x||(x=new Fn(1,7,5));let q=j==="water",ae=j==="cook",Q=new an;Q.color.set(ae?"#fff7e4":q&&N.farm!=="pond"?"#4cbaff":"#ffe269");for(let ee=0;ee<9;ee++){let ge=new ht(x,Q);te.add(ge)}m.push({root:te,paint:Q,time:0,model:k,water:q,steam:ae})}function V(N,j){if(!(o||!u.visible)){if(c&&g.length&&N>=S){S=N+1.85;let{x:K,z:k,scale:te}=X.get("kitchen");U({x:K+.32*te,y:1.34*te,z:k+.08*te,scale:te*.68},"cook")}for(let K of _){let k=N*1.75+K.phase,te=R(K);f.rotation.y=.41*Math.sin(k),f.position.x+=K.scale*.162*Math.cos(k),f.position.z+=K.scale*.11*Math.sin(k),f.updateMatrix(),M.setMatrixAt(K.instance,te)}for(let K=m.length-1;K>=0;K--){let k=m[K],te=k.time+=j;if(te>=1){k.root.removeFromParent(),k.paint.dispose(),m.splice(K,1);continue}k.root.children.forEach((q,ae)=>{if(k.model&&!ae){q.position.y=.32+1.31*Math.sin(te*2.36),q.rotation.y=te*4,q.scale.setScalar(1.6*Math.min(1,4*(1-te)));return}let Q=ae*2.4,ee=Math.max(0,(te-ae*.021)*1.21),ge=k.water?.34*(1-ee):.51*ee;q.position.set(ge*Math.cos(Q),k.water?1-ee*ee:.3+ee*(1.18+.35*Math.sin(ae)),ge*Math.sin(Q)),q.scale.setScalar((k.steam?.105:.048)*Math.max(0,Math.sin(ee*Math.PI))),k.water&&(q.scale.y*=1.96)})}}}function G(N){if(!(w||!u.parent)){if(N.type==="unlock"){for(let j=i.length-1;j>=0;j--)i[j].field&&i.splice(j,1);C()}else if(y){if(N.type==="harvest"&&U(p.get(N.plot),N.type,N.crop),N.type==="water"&&M){for(let[j,K]of p)(N.plot?N.plot===j:N.farm===K.farm)&&U(K,N.type);for(let j of v)j.bed&&j.farm===N.farm&&(!N.plot||N.plot===j.plot)&&M.setColorAt(j.instance,new ze(.61,.66,.73))}else F();window.POCO_SHOP?.warning?.(document.querySelector("#isl"))}}}let W=t?null:c?window.POCO_KITCHEN?.onChange?.(N=>{if(N.type!=="cook"||!g.length)return;let{x:j,z:K,scale:k}=X.get("kitchen"),te=N.dish||N.id;U({x:j+.32*k,y:1.43*k,z:K+.08*k,scale:k},"cook",te?.startsWith("dish_")?te:"dish_"+te)}):h?.onChange(G);function D(N){if(t)return!1;if(c){let te=a.filter(q=>q.def.id==="stove").map(q=>q.root);return!window.POCO_KITCHEN?.page||!N.intersectObjects([...g,...te],!0)[0]?!1:(window.POCO_KITCHEN.page(),!0)}let j=N.intersectObjects(M?[...g,M]:g,!1)[0];if(!j)return!1;let K=j.object===M?v[j.batchId]:j.object.userData,k=K.plot&&h.plot(K.plot);if(k?.ready){let te=h.harvest(k.id),q=h.produce.find(ae=>ae.id===k.crop);te&&q&&l.toast("+"+te+" "+l.two(q.en,q.es))}else k?.crop&&!k.watered&&k.stage!=="dead"&&h.water(k.id)?l.toast(k.kind==="fish"?l.two("Fish fed","Peces alimentados"):l.two("Watered","Regado")):window.POCO_SHOP?.fields?.(K.farm);return!0}function H(){w=!0,W&&W(),I(),d.dispose();for(let N of m)N.paint.dispose();x?.dispose()}return{layout:C,tick:V,pick:D,dispose:H,edit(N){u.visible=!N}}}var M0={cozy:16758951,home:16758951,garden:9690556,fun:12104183,farm:16764803,wear:16767884,pet:16226745};function Kd({models:s,extras:e,catalog:t,petKind:n}){let i=new Fn(1,16,10),r=new ph(2,1,1.3,2,.24),o=new Map;function a(p,_,m,g,y,M,v,b){o.has(_)||o.set(_,new an({color:_}));let w=new ht(p,o.get(_));return w.position.set(m,g,y),w.scale.set(M,v,b),w.castShadow=w.receiveShadow=!0,w}function l(p){let _=(s?.getObjectByName(p)||e?.getObjectByName(p))?.clone();return _&&_.traverse(m=>{if(!m.isMesh)return;let g=m.material;o.has(g)||o.set(g,new an({name:g.name,color:g.color,vertexColors:g.vertexColors,emissive:g.emissive,side:g.side})),m.material=o.get(g),m.castShadow=m.receiveShadow=!0}),_}function c(p){let _=l("item_"+p.id);if(_)return _;let m=new Je,g=new Je,y=p.r;g.name=p.id+"_anim";let M=p.id==="swing"?1.9:0;return g.position.y=M,g.add(a(r,M0[p.cat],0,y*.28-M,0,y*.82,y*.56,y*.82)),m.add(g),m}function h(p,_,m){p.traverse(g=>{!g.isMesh||!_(g.material)||(g.material=g.material.clone(),g.material.color.set(m))})}let u=p=>({ptophat:[1,1,1,p,0],pbow:[1,1,1,p,.04]}),f={mushroom:u(.31),cloudsheep:u(.09),starjelly:u(.088),dragon:u(.055),unicorn:{...u(.045),ptophat:[1,1,1,.012,.025,.178]},frog:{pglasses:[1.6,1.08,.86,.246,.018]},panda:{pglasses:[1,1,1.12,0,0]},puppy:{pglasses:[1,1,1.12,0,0]},redpanda:{pglasses:[1,1,1.12,0,0]},penguin:{pglasses:[1,1,1.12,0,0]},parrot:{pglasses:[.82,1,.84,.14,0],ptophat:[.85,1,.85,-.025,0],pbow:[.85,1,1,-.09,.045],pbag:[1,1,1,.085,-.02],scarf:[.94,1,.94,.095,0]},ajo:{pglasses:[1.35,1,1.15,.04,0],ptophat:[1,1,1,.06,-.04],pbow:[1,1,1,-.018,.125],pbag:[1.1,1,1,.09,-.067],scarf:[1.06,1,1.06,-.048,0]}};function d(p,_,m,g=n){let y=p.getObjectByName(p.name+"_body");function M(v,b){let w=_==="pet"&&f[g]?.[b];if(w){let[x,S,T,R,I,F=0]=w;v.scale.set(x,S,T),v.position.set(F,R,I)}y.add(v)}for(let[v,b]of Object.entries(m||{})){let w=t.get(b);if(!w||w.who!==_||v!==w.slot)continue;if(w.color){if(v==="scarf"&&g!=="bunny"){let T=l("wear_scarf");T&&M(T,"scarf")}let S=_==="pet"?"#d63a6e":p.name==="player_boy"?"#00a091":"#ff8fb6";h(p,T=>T.name==="m"+S||"#"+T.color.getHexString()===S,w.color);continue}let x=l("wear_"+b);if(x)p.name==="player_boy"&&v==="head"&&(x.position.y-=.03),M(x,b);else{let S=_==="pet",T=M0[w.cat];if(v==="head"&&y.add(a(i,T,0,S?1.24:1.43,0,.31,.13,.29)),v==="back"&&y.add(a(r,T,0,.57,-.32,.24,.45,.19)),v==="face")for(let R of[-.14,.14])y.add(a(i,8668543,R,S?.86:1.03,.35,.12,.09,.04))}}}return{dress:d,itemModel:c,model:l,dye:h,pastel:a,ball:i}}function b0({scene:s,models:e,extras:t,player:n,pet:i,petKind:r,visit:o,own:a,eco:l,map:c,obstacles:h,catalog:u,reduce:f,load:d,api:p}){let{dress:_,itemModel:m,model:g,dye:y,pastel:M,ball:v}=Kd({models:e,extras:t,catalog:u,petKind:r}),b=new Je,w=[];s.add(b),c.rect||(_(n,"player",a?.wear?.player),_(i,"pet",a?.wear?.pet));let x=y0({group:b,model:g,map:c,eco:l,visit:o,dye:y,pastel:M,ball:v,reduce:f}),S=v0({scene:s,eco:l,visit:o,map:c,obstacles:h,load:d,reduce:f,entries:w,api:p}),T=new Je,R=[];s.add(T);function I(){let V=new Map;b.updateMatrixWorld();for(let{root:G,def:W}of w)W.anim!=="none"||W.id==="swing"||W.cat==="farm"||G.traverse(D=>{if(!D.isMesh)return;let H=D.geometry.uuid+D.material.uuid;V.has(H)||V.set(H,[]),V.get(H).push(D)});for(let G of V.values()){if(G.length<2)continue;let W=new tr(G[0].geometry,G[0].material,G.length);W.castShadow=W.receiveShadow=!0,G.forEach((D,H)=>{W.setMatrixAt(H,D.matrixWorld),R.push(D)}),T.add(W)}}function F(V){R.forEach(G=>G.visible=V),T.visible=!V,x.edit(V),S.edit(V)}let X=h.length;function C(V=!1){for(let W of T.children)W.dispose();T.clear(),b.clear(),x.reset(),w.length=R.length=0,h.length=X;let G=c.rect?l.indoor??window.ISLAND_CATALOG.starter:l.placed;for(let W of Array.isArray(G)?G:[]){if(!W)continue;let D=u.get(W.id);if(!D?.r||D.cat==="home"!=!!c.rect||!Number.isFinite(W.x)||!Number.isFinite(W.z)||!c.allowed(W.x,W.z,D))continue;let H=m(D),N=H.getObjectByName(D.id+"_anim"),j=[];H.position.set(W.x,D.hang?2.55:0,W.z),H.rotation.y=D.hang?W.x===c.rect[0]?Math.PI/2:0:Number(W.rot)||0,N&&(D.anim==="glow"||D.anim==="flicker")&&N.traverse(k=>{k.isMesh&&(k.material=k.material.clone(),k.material.emissive.copy(k.material.color),j.push(k.material))}),w.push({item:W,root:H,def:D,anim:N,lights:j,y:N?.position.y,rz:N?.rotation.z,rx:N?.rotation.x,sy:N?.scale.y}),b.add(H);let K=D.hang?"wall":D.rug?"rug":void 0;h.push({x:W.x,z:W.z,r:K?0:D.r+.29,footprint:D.r,layer:K,item:W})}S.layout(),w.forEach(x.add),I(),F(V)}C();function U(V,G){let W=p.timeOfDay?.().darkness||0;for(let D of w){let H=D.anim;if(!H)continue;let N=V+D.item.x;if(!f)switch(D.def.anim){case"sway":H.rotation.z=D.rz+Math.sin(N*2)*.07;break;case"spin":D.def.id==="telescope"?H.rotation.y=V*.55:H.rotation.z=D.rz+V*.85;break;case"bob":H.position.y=D.y+Math.sin(N*2.4)*.055;break;case"flicker":H.scale.y=D.sy*(1+Math.sin(N*14)*.1);break}for(let j of D.lights)j.emissiveIntensity=.4+1.4*W+(f?0:Math.sin(N*(D.def.anim==="glow"?2:14))*.25)}f||(x.tick(V,G),S.tick(V,G))}return{pickPen:V=>x.pick(V,C),plots:S,entries:w,itemModel:m,editing:F,rebuild:C,tick:U,dress:_}}var rb={map:["#acf1dc","#156261",'<circle cx="16" cy="16" r="13"/><path fill="#ff7371" d="m24 6-12 7 7 6z"/><path fill="#53cdb9" d="m8 26 4-13 7 6z"/><circle cx="16" cy="16" r="2.5"/>'],missions:["#ffe098","#954127",'<path d="M7 27V4m-3 23h7"/><path fill="#ff7865" d="M7 6q5-4 11-1t9 0l-3 7 3 6q-4 2-9 0T7 19Z"/><path d="m12 11 3 3 6-6" stroke="white" fill="none"/>'],chat:["#a9e1ff","#245d99",'<path d="M16 4Q3 4 3 15q0 5 5 8l-1 5 8-3q14 1 14-10Q29 4 16 4Z"/><path stroke-width="4" d="M10 15h.1m5.9 0h.1m5.9 0h.1"/>'],friends:["#d6c5ff","#5d419c",'<path fill="#ffa4ae" d="M16 26q0-11 7-11t7 11Z"/><circle cx="22" cy="11" r="5" fill="#ffcb96"/><path d="M2 27q0-11 10-11t10 11Z"/><circle cx="12" cy="10" r="6"/><path d="M10 23h4" stroke="#ff7797"/>'],shop:["#ffbed0","#99365b",'<path d="M6 12h20v15H6z"/><path d="M13 27v-8h6v8" fill="#ffca7c"/><path fill="#fa8296" d="M3 12 7 5h18l4 7q0 7-9 2-4 5-8 0-9 5-9-2Z"/><path d="m14 6-2 7q4 6 8 0l-2-7" stroke-width="1.4"/>'],bag:["#fbd69c","#85442f",'<rect x="5" y="7" width="22" height="22" rx="7" fill="#f59b4b"/><path fill="none" d="M12 7q0-7 8-4v4"/><rect x="9" y="17" width="14" height="8" rx="3"/><path d="M13 12h6m-3 5v3"/>'],home:["#b5eed3","#20685a",'<path d="M6 14h20v13H6z"/><path d="M13 27v-8h6v8" fill="#84d9b4"/><path d="M2 15 16 3l14 12h-5L16 8l-9 7Z" fill="#fd8a72"/>'],decorate:["#b5eed3","#20685a",'<path d="M21 9h6v8H15v6" fill="none"/><rect x="4" y="4" width="19" height="10" rx="3" fill="#ff96af"/><path d="M8 8h10"/><rect x="12" y="20" width="6" height="9" rx="2" fill="#ffde8c"/>'],farm:["#d7ed91","#386535",'<path d="M16 28V15" fill="none"/><path fill="#66c973" d="M16 21Q3 21 3 8q13 0 13 13Z"/><path d="M16 16Q16 3 29 3q0 13-13 13Z"/><path d="M7 29q9-9 18 0" fill="#ffb574"/>'],kitchen:["#ffd9b8","#8a3f0e",'<path d="M4 14h24v4q0 9-9 9h-6q-9 0-9-9Z" fill="#ff8a5c"/><path d="M2 14h28"/><path d="M11 10q-2-3 0-6m5 6q-2-3 0-6m5 6q-2-3 0-6" fill="none"/><path d="M9 20h14" stroke="#ffe0b8"/>'],taxes:["#92e0d5","#1b4b5c",'<path d="M6 3l3 2 4-2 3 2 3-2 4 2 3-2v25H6Z"/><path d="M11 10h10m-10 5h6m-6 5h3"/><circle cx="23" cy="23" r="6" fill="#ff866d"/><path d="m20 23 2 2 4-5" stroke="white" fill="none"/>'],pets:["#ffc5a9","#984631",'<path d="M16 25C-4 33 7 12 16 13s20 20 0 12Z"/><g fill="#ff9275"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/></g>'],trophy:["#ffe58c","#8a5017",'<path d="M9 8H3q0 9 9 9m10-9h7q0 9-9 9M16 20v6m-6 2h12"/><path d="M8 5h16q0 16-8 16T8 5Z" fill="#ffb137"/><path d="m16 7 1.4 3 3 .4-2.2 2.1.6 3-2.8-1.4-2.8 1.4.6-3-2.2-2.1 3-.4Z" stroke="none"/>'],diary:["#c4d6ff","#404f97",'<path d="M8 4h17v24H8q-3 0-3-3V7q0-3 3-3Z" fill="#95adff"/><path d="M25 23H8q-5 3 0 5h17"/><path d="M10 4v19m3-13h8m-8 4h5"/>'],wardrobe:["#edc8fb","#794086",'<path d="m3 8 8-4a5 5 0 0 0 10 0l8 4-3 8-4-2v14H10V14l-4 2Z"/><path d="M16 23c-10-6-2-10 0-6 2-4 10 0 0 6" fill="#ff8cac"/>'],camera:["#bce7ff","#325479",'<path d="M6 9h4l2-4h8l2 4h4q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V12q0-3 3-3Z"/><circle cx="16" cy="18" r="6" fill="#84c3ee"/><circle cx="14" cy="16" r="2" stroke="none"/><path d="M24 13h1"/>'],settings:["#d0d9ea","#465377",'<path d="M4 10h24M4 22h24"/><circle cx="11" cy="10" r="5"/><circle cx="21" cy="22" r="5" fill="#ffcc89"/>'],list:["#ffcbdc","#8d4469",'<rect x="5" y="4" width="22" height="24" rx="5"/><path d="M15 11h7m-7 5h7m-7 5h7m-12-10h.5m-.5 5h.5m-.5 5h.5"/>'],heart:["#ffbed0","#983652",'<path d="M16 28C-10 9 10-3 16 10 22-3 42 9 16 28Z" fill="#ff7c91"/>']};function xr(s){let[e,t,n]=rb[s];return`<i class="phone-tile" style="--tile:${e};--pen:${t}"><svg viewBox="0 0 32 32" width="34" height="34" fill="#fffdfa" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg></i>`}var S0=`<svg class="phone-sky" aria-hidden="true" viewBox="0 0 340 124" preserveAspectRatio="none">
  <circle cx="275" cy="54" r="30" fill="#ffcf66"/><circle cx="275" cy="54" r="24" fill="#ffe690"/>
  <path d="M185 63q0-8 10-8 5-20 24-10 7 4 7 10 14 0 14 8ZM295 43q0-8 10-8 13-19 24 0 12 0 12 8Z" fill="white" opacity=".88"/>
  <path d="M0 95Q48 59 120 90T243 88Q300 57 340 78V124H0Z" fill="var(--hill)"/>
  <path d="M0 87Q41 75 115 101T254 97Q310 83 340 97V124H0Z" fill="var(--grass)"/>
  <g class="cozy-scene">
  <g stroke="var(--trunk)" stroke-width="3" stroke-linejoin="round"><path d="M220 100V69m-22 38V87"/><path d="M220 54q-7 0-14 21t14 14q20 2 13-14t-13-21Zm-22 18q-12 0-12 15t23 0q0-15-11-15Z" fill="var(--leaf)"/></g>
  <g stroke="#884b49" stroke-width="2.5" stroke-linejoin="round"><path fill="#fff7da" d="M249 71h47v26h-47Z"/><path fill="#f87869" d="M241 74l31-22 31 22Z"/><path d="M266 98V87a6 6 0 0 1 12 0v11" fill="#f5a883"/><path d="M255 81h5v7h-5zm30 0h5v7h-5Z" fill="#91d6f9"/></g>
  </g>
  <g class="fiesta-scene">
    <path d="M162 0q92 42 178 4" stroke="#7c53bc" stroke-width="2" fill="none"/>
    <path d="m176 7 5 15 9-10m32 6 6 15 9-13m32 2 8 11 7-14m32-7 10 10 4-14" fill="#ff707b"/>
    <path d="m198 14 5 16 10-13m32 3 8 15 8-15m32-3 11 12 5-14" fill="#129b97"/>
    <path d="M210 106q9-26 2-45m85 39q-8-17 0-30" stroke="#97523f" stroke-width="6" fill="none"/>
    <path d="M212 62q-13-23-30-1 13-3 21 2-16-1-17 16l23-13 6 16 2-16 19 10q-3-15-15-15 10-6 15-4-14-15-24 5m85 8q-7-16-20-5l15 5q-12 2-12 12l16-8 8 9-1-10 14 2q-2-8-13-8l10-6q-10-4-17 9Z" fill="#21947a"/>
    <g stroke="#663f78" stroke-width="2.5" stroke-linejoin="round">
      <path d="m239 102 7-44h20l7 44Z" fill="#fff9ee"/><path d="m245 66 23 11 1 10-26-12Z" fill="#ff7554" stroke="none"/>
      <path d="M246 59V46h20v13ZM239 59h34" fill="#ffdb5e"/><path d="m241 46 15-11 15 11Z" fill="#ff7963"/>
    </g>
  </g>
  <g class="tile-scene" stroke="#204e90" stroke-width="2.5" stroke-linejoin="round">
    <path d="M217 106V81h83v18M229 101V68h57v31" fill="#ffce6a"/>
    <path d="M233 68v-6q0-13 24-22 24 9 24 22v6Z" fill="#37bcc6"/>
    <path d="M250 68q-6-17 7-28 13 11 7 28" fill="#ffde79"/><path d="M257 40V30m-4 4h8"/>
    <path d="M249 101V85a8 8 0 0 1 16 0v16m-39-33h63" fill="#2569b0"/>
    <path d="m237 78 5 5-5 5-5-5Zm40 0 5 5-5 5-5-5Z" fill="white"/>
    <path d="M200 110V63m0 24q-14 0-14-10m14 1q12 0 12-9" stroke="#238674" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="200" cy="58" r="5" fill="#fb6d65" stroke="none"/>
  </g>
  <path d="M0 105Q52 90 130 108T267 101Q318 86 340 102V124H0Z" fill="var(--screen)"/>
  <g fill="#fffbea"><circle cx="71" cy="93" r="3"/><circle cx="84" cy="96" r="2"/><circle cx="178" cy="103" r="3"/><circle cx="316" cy="86" r="3"/></g>
</svg>`;var gh={map:["Map","Mapa"],missions:["Missions","Misiones"],chat:["Chat","Platicar"],friends:["Friends","Amigos"],shop:["Shop","Tienda"],bag:["Bag","Bolsa"],decorate:["Decorate","Decorar"],home:["My island","Mi isla"],farm:["Farm & Fields","Granja y huerto"],kitchen:["Kitchen","Cocina"],pets:["Companions","Mascotas"],trophy:["Trophies","Trofeos"],diary:["Diary","Diario"],wardrobe:["Wardrobe","Ropero"],camera:["Camera","C\xE1mara"],settings:["Settings","Ajustes"],taxes:["Taxes","Impuestos"],list:["List","Lista"],heart:["Leave a heart","Dejar coraz\xF3n"]},ob='<svg viewBox="0 0 28 28" width="23" height="23" aria-hidden="true"><path d="M17 11Q12 0 17 1Q20 1 19 8Q23 0 26 3Q28 6 21 9Q30 8 26 13L17 12" fill="#429660"/><path d="M3 25Q1 23 10 10C15 3 25 12 19 17Q5 27 3 25" fill="#fa8234" stroke="#d45d21"/><path d="m10 12 3 2m0 5 2 1m-9-2 2 1" stroke="#ffcc81" stroke-width="2" stroke-linecap="round"/></svg>',Jd='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>';function xh({el:s,api:e,eco:t,visit:n,decorate:i,home:r}){let{two:o,bilingual:a}=e,l=!n&&window.POCO_JOBS,c=l?["camera","taxes","settings","list"]:["camera","settings","list"],h=document.createElement("nav");h.setAttribute("aria-label",o("Island","Isla")),h.className="isle-tools",s.append(h),s.classList.add("isle-bar");let u={en:"English Island",geo:"Geography Island",es:"Spanish Island",home:n?"Island visit":"My island"}[e.world],f=n?xr("heart"):`<span class="isle-wallet" aria-label="${o("Carrots","Zanahorias")}">${ob}<b></b></span>`,d=le=>`<button class="phone-app" type="button" data-eco="${le}">${xr(le)}<span>${gh[le][0]}${a?`<small lang="es">${gh[le][1]}</small>`:""}</span></button>`,p=n?["heart","chat","friends"]:["map","missions","chat","friends","shop","bag",i?"decorate":"home","farm",...e.kitchen?["kitchen"]:[],"pets","trophy","diary","wardrobe"];h.innerHTML=`<button type="button" class="phone-peek" aria-haspopup="dialog" aria-controls="islandPhone" aria-expanded="false">
      ${f}<span class="phone-pull">${Jd}Apps</span>
      <span class="phone-lights">${n?"":xr("missions")}${xr("chat")}</span></button>
    <dialog id="islandPhone" class="isle-phone" aria-label="${o("Island phone","Tel\xE9fono de la isla")}">
      <div class="phone-toast" role="status"></div>
      <div class="phone-display">
        <header class="phone-handle">
          <button type="button" class="phone-back" aria-label="${o("Apps","Aplicaciones")}" hidden>${Jd}</button>
          ${f}<button type="button" class="phone-hide" aria-label="${o("Put away","Guardar")}">${Jd}</button>
          <strong></strong>
        </header>
        <div class="phone-menu">
          <div class="phone-banner">${S0}<time></time><b>${u}</b></div>
          <div class="phone-grid">${p.map(d).join("")}</div>
          <div class="phone-tray">${c.map(d).join("")}</div>
        </div>
      </div>
    </dialog>
    <div class="isle-alerts"></div>`;let _=h.querySelector(".phone-peek"),m=h.querySelector("dialog"),g=m.querySelector(".phone-display"),y=g.querySelector(".phone-menu"),M=g.querySelector(".phone-handle strong"),v=g.querySelector("time"),b=g.querySelector(".phone-back"),w=g.querySelector(".phone-hide"),x=le=>y.querySelector('[data-eco="'+le+'"]'),S=h.querySelector(".isle-alerts");if(!n&&e.petWarning){let le=document.createElement("button");le.dataset.eco="warning",le.textContent=e.petWarning,i||le.classList.add("guide-warning"),S.append(le)}let T,R,I,F,X=!1,C=0,U=new Intl.DateTimeFormat([],{hour:"numeric",minute:"2-digit"});function V(){v.textContent=U.format(new Date)}function G(le,de,ue){let Ie=x(le);Ie&&(Ie.classList.toggle("dot",!!de),Ie.title=de?ue:"",Ie.setAttribute("aria-label",o(...gh[le])+(de?", "+ue:"")))}function W(){if(!s.isConnected)return;let le=Number(e.carrots?.()??t?.carrots)||0;for(let He of h.querySelectorAll(".isle-wallet b"))He.textContent=le;let de=!n&&e.dot?.(),ue=e.eco||t,Ie=!n&&e.today&&ue?.pets?.owned?.some(He=>window.POCO_PETS?.mood(He,e.today()).missed),$e=Object.values(ue?.farm?.pens||{}),qe=!n&&$e.some(He=>He.animals.some(pt=>pt.hunger>0)),_t=!n&&window.POCO_CROPS?.status()?.ready;G("missions",de,o("Reward ready","Premio listo"));let Qe=l&&l.badge(),Ee=l&&l.taxBadge();G("pets",Ie||Qe,[Ie&&o("Time to feed","Hora de comer"),Qe&&o("Daily report ready","Informe diario listo")].filter(Boolean).join(", ")),G("taxes",Ee,o("Tax bill due","Impuestos pendientes")),G("farm",qe||_t,qe?o("Hungry animals","Animales con hambre"):o("Harvest ready","Cosecha lista")),_.classList.toggle("reward",!!de),_.classList.toggle("care",!!(Ie||qe||_t||Qe||Ee)),_.setAttribute("aria-label",[o("Open phone","Abrir tel\xE9fono"),!n&&o(le+" carrots",le+" zanahorias"),C&&o(C+" new messages",C+" mensajes nuevos"),...Array.from(y.querySelectorAll(".dot"),He=>He.title)].filter(Boolean).join(", "))}function D(le){C!==le&&(C=le,_.classList.toggle("unread",le>0),W())}W(),addEventListener("poco:saved",W);let H=window.POCO_CROPS?.onChange(W),N=l?l.onChange(W):null;function j(){h.classList.remove("dim")}function K(le){X!==le&&h.classList.toggle("dim",le&&!m.open),X=le}s.addEventListener("pointerdown",j,!0),h.addEventListener("focusin",j);function k(){m.open||(j(),W(),V(),F=setInterval(V,15e3),_.setAttribute("aria-expanded","true"),s.classList.add("isle-popup"),m.showModal(),y.scrollTop=0,history.state?.islandPhone||history.pushState({islandPhone:!0},""))}function te(le=!0){let de=R,ue=I;T&&(T.hidden=!0),T=R=I=null,de?.setAttribute("aria-expanded","false"),b.hidden=!0,y.hidden=!1,M.textContent="",g.classList.remove("phone-detail"),m.style.removeProperty("--kb"),ue?.(),le&&m.open&&de?.focus({preventScroll:!0})}function q(le=!1,de=!1){m.open&&(te(!1),clearInterval(F),m.close(),s.classList.remove("isle-popup"),_.setAttribute("aria-expanded","false"),le&&_.focus({preventScroll:!0}),!de&&history.state?.islandPhone&&history.back())}function ae(){m.open&&!history.state?.islandPhone&&q(!0,!0)}addEventListener("popstate",ae);function Q(le,de,ue,Ie){k(),te(!1),T=le,R=de,I=Ie,le.parentElement!==g&&g.append(le),g.classList.add("phone-detail"),y.hidden=!0,b.hidden=!1,M.textContent=ue,de.setAttribute("aria-expanded","true"),le.hidden=!1,le.scrollTop=0,b.focus({preventScroll:!0})}function ee(le,de){let ue=document.createElement("section");return ue.className="phone-view phone-"+le,Q(ue,x(le),o(...gh[le]),()=>{ue.remove(),de?.()}),ue}function ge(){window.POCO_FRIENDS?.phone?window.POCO_FRIENDS.phone(ee("friends")):(q(),e.friends?.())}m.addEventListener("cancel",le=>{le.preventDefault(),q(!0)}),m.addEventListener("click",le=>{if(le.target!==m)return;let de=m.getBoundingClientRect();(le.clientX<de.left||le.clientX>de.right||le.clientY<de.top||le.clientY>de.bottom)&&q(!0)}),b.onclick=()=>te(),w.onclick=()=>q(!0),_.onclick=k;function Se(le,de){let ue,Ie=!1;le.addEventListener("pointerdown",$e=>{!$e.isPrimary||$e.button!==0||(Ie=!1,ue=$e.clientY,$e.target.setPointerCapture($e.pointerId))}),le.addEventListener("pointermove",$e=>{if(!de||ue==null||!$e.isPrimary||e.reduce)return;let qe=Math.max(0,$e.clientY-ue);qe>4&&(m.style.translate="0 "+qe+"px")}),le.addEventListener("pointercancel",()=>{ue=null,m.style.removeProperty("translate")}),le.addEventListener("pointerup",$e=>{if(ue==null||!$e.isPrimary)return;let qe=($e.clientY-ue)*(de?1:-1);ue=null,m.style.removeProperty("translate"),qe>28&&(Ie=!0,de?q(!0):k())}),le.addEventListener("click",$e=>{Ie&&$e.detail&&($e.stopImmediatePropagation(),$e.preventDefault()),Ie=!1},!0)}Se(_,!1),Se(g.querySelector(".phone-handle"),!0),Se(g.querySelector(".phone-banner"),!0),Se(g.querySelector(".phone-grid"),!0),Se(g.querySelector(".phone-tray"),!0),h.addEventListener("click",async le=>{let de=le.target.closest("[data-eco]");if(!de||de.disabled)return;let ue=de.dataset.eco;if(!(ue==="map"||de.classList.contains("ch-open"))){if(ue==="missions"){let Ie=ee(ue,()=>window.MISSIONS?.close());e.missions?.(Ie,()=>{T===Ie&&te()});return}if(ue==="friends")return ge();if(ue==="chat"){let Ie=ee(ue);Ie.innerHTML=`<p>${o("Sign in to chat with friends on the island.","Entra para platicar con tus amigos en la isla.")}</p><button type="button" data-eco="friends">${o("Friends","Amigos")}</button>`;return}if(ue==="camera"){let Ie=ee(ue),$e=e.photo();Ie.innerHTML=`<img alt="${u}"><a download="poco-island.png">${o("Save photo","Guardar foto")}</a>`,Ie.querySelector("img").src=Ie.querySelector("a").href=$e;return}if(ue==="pets"&&l){let Ie=ee(ue);Ie.innerHTML=`<button data-eco="jobs">${o("Jobs & report","Trabajos e informe")}</button><button data-eco="care">${o("Care & feeding","Cuidado y comida")}</button>`;return}if(ue==="farm"&&window.POCO_SHOP?.fields){let Ie=ee(ue);Ie.innerHTML=`<button data-eco="animals">${o("Animals","Animales")}</button><button data-eco="fields">${o("Fields","Cultivos")}</button>`;return}switch(q(),ue){case"animals":case"farm":window.POCO_SHOP.farm();break;case"fields":case"bag":case"wardrobe":case"diary":window.POCO_SHOP[ue]();break;case"taxes":l.taxPage();break;case"jobs":l.page();break;case"pets":case"care":case"warning":e.pets();break;case"shop":e.shop();break;case"kitchen":e.kitchen?.();break;case"trophy":window.MEM.trophy();break;case"settings":e.settings();break;case"list":e.exit();break;case"decorate":i?.();break;case"home":r?.();break;case"heart":de.disabled=!0;try{if(await n.heart()===!1){de.disabled=!1;break}de.querySelector("span").textContent=o("Heart left","Coraz\xF3n enviado")}catch{de.disabled=!1,e.toast(o("Try again","Int\xE9ntalo de nuevo"))}break}}});function Ce(){q(),H?.(),N?.(),clearInterval(F),removeEventListener("popstate",ae),removeEventListener("poco:saved",W)}return{bar:h,app:x,dialog:m,panel:Q,menu:te,close:q,stop:Ce,friends:ge,refresh:W,unread:D,motion:K,get open(){return m.open}}}var xo=(s,e)=>`<button data-eco="${s}" type="button"><span>${e}</span></button>`,Qd=new qn(new B(0,1,0),0),ab=s=>Math.round(s*2)/2;function w0({el:s,api:e,eco:t,visit:n,scene:i,furniture:r,catalog:o,map:a,pause:l,resume:c}){let{two:h}=e,u;function f(W){({furniture:r,map:a,room:u}=W)}let d=xh({el:s,api:e,eco:t,visit:n,decorate:()=>X()}),p=document.createElement("div");p.className="isle-drawer",p.hidden=!0,s.append(p);let _=new B,m=new B,g=new B,y=new Je,M=new Ht({transparent:!0,opacity:.67,depthWrite:!1}),v=new ht(new ga(.89,1,48),new Ht({depthTest:!1}));v.rotation.x=-Math.PI/2,v.position.y=.09,v.renderOrder=2;let b,w,x,S=!1,T=W=>(t.inv?.[W.id]||0)-r.entries.filter(D=>D.def===W).length;function R(){w&&(w.root.visible=!0),b=w=null,y.removeFromParent(),y.clear();let W=Array.from(o.values()).filter(D=>D.cat==="home"==!!u&&(D.r||D.finish)&&T(D)>0);p.innerHTML=`<div class="isle-row"><strong>${h("Decorate","Decorar")}</strong>${xo("done",h("Done","Listo"))}</div>
      <p>${h("Drag the map or tap an item","Arrastra el mapa o toca un objeto")}</p>
      <div class="isle-stock">${W.map(D=>xo(D.id,`<img width="40" height="40" src="art/items/${D.id}.png" alt="">${h(D.en,D.es)} <b>${D.finish?t[D.finish]===D.id?h("Remove","Quitar"):"":"\xD7"+T(D)}</b>`)).join("")||h("No spare items","No hay objetos guardados")}</div>`}function I(W,D){let H=u?j=>Math.round(j*4)/4:ab;if(W=H(W),D=H(D),b.hang){let[j,K]=a.rect;Math.abs(W-j)<Math.abs(D-K)?(W=j,y.rotation.y=Math.PI/2):(D=K,y.rotation.y=0)}y.position.set(W,b.hang?2.55:0,D),x=a.allowed(W,D,b,w?.item);let N=x?1691265:16134996;v.material.color.set(N),M.color.set(N),p.querySelector('[data-eco="place"]').disabled=!x,p.querySelector("p").textContent=b.hang?h("Tap a clear wall","Toca una pared libre"):x?h("Drag the map, tap to move","Arrastra el mapa y toca para mover"):h("Tap a clear spot","Toca un espacio libre")}function F(W,D){if(!W||W.cat==="home"!=!!u||!D&&T(W)<=0)return;if(W.finish){t[W.finish]=t[W.finish]===W.id?null:W.id,t[W.finish]&&e.note?.("place"),u.paint(),R(),e.save();return}if(!W.r)return;b=W,w=D,D&&(D.root.visible=!1),p.innerHTML=`<strong>${h(W.en,W.es)}</strong><p></p><div class="isle-row">${W.hang?"":xo("rotate",h("Rotate","Girar"))}${xo("place",h("Place","Colocar"))}${xo("cancel",h("Cancel","Cancelar"))}${D?xo("store",h("Put away","Guardar")):""}</div>`;let H=r.itemModel(W);H.traverse(N=>{N.isMesh&&(N.material=M,N.castShadow=!1)}),y.rotation.y=D?.root.rotation.y||0,v.rotation.x=W.hang?0:-Math.PI/2,v.position.set(0,W.hang?0:.09,W.hang?.3:0),v.scale.setScalar(W.r),y.add(H,v),i.add(y),W.hang&&!D?I(3,a.rect[1]):I(D?.item.x??_.x,D?.item.z??_.z)}function X(W){if(!n){if(u?.bunks)return window.POCO_JOBS.page();l(),r.editing(!0),_.set(0,0,u?0:1),s.classList.add("isle-edit"),p.hidden=!1,R(),W&&F(o.get(W))}}function C(){R(),p.hidden=!0,s.classList.remove("isle-edit"),r.editing(!1),c()}function U(W){if(W&&!w||!W&&!x)return;let D=u?t.indoor:t.placed;if(W)D.splice(D.indexOf(w.item),1);else{let{x:H,z:N}=y.position,j=y.rotation.y;w?Object.assign(w.item,{x:H,z:N,rot:j}):(D.push({id:b.id,uid:Date.now().toString(36)+Math.random().toString(36).slice(2,7),x:H,z:N,rot:j}),e.note?.("place"))}w=null,r.rebuild(!0),R(),e.save()}p.addEventListener("click",W=>{let D=W.target.closest("button")?.dataset.eco;switch(D){case"done":C();break;case"cancel":R();break;case"rotate":y.rotation.y=(y.rotation.y+Math.PI/2)%(Math.PI*2);break;case"place":U(!1);break;case"store":U(!0);break;default:b||F(o.get(D))}});function V(W){if(b?.hang){let j=W.intersectObject(u.root.getObjectByName("woodwork"),!0)[0];j&&I(j.point.x,j.point.z);return}if(!W.ray.intersectPlane(Qd,m))return;if(b)return I(m.x,m.z);let D=r.entries,H=W.intersectObjects(D.map(j=>j.root),!0)[0],N=D.find(j=>H&&j.root.getObjectById(H.object.id))||D.find(j=>m.distanceTo(j.root.position)<Math.max(.6,j.def.r));N&&F(N.def,N)}function G(W,D){if(D){S=!!W.ray.intersectPlane(Qd,g),u||g.sub(W.ray.origin);return}if(!S||!W.ray.intersectPlane(Qd,m))return;if(u){_.x=Math.max(-5,Math.min(5,_.x+g.x-m.x)),_.z=Math.max(-4.5,Math.min(4.5,_.z+g.z-m.z));return}m.sub(W.ray.origin);let H=a.radius+1;_.x=Math.max(-H,Math.min(H,_.x+g.x-m.x)),_.z=Math.max(-H,Math.min(H,_.z+g.z-m.z)),g.copy(m)}return{open:X,pick:V,pan:G,focus:_,space:f,tools:d,get height(){return p.offsetHeight},get editing(){return!p.hidden}}}function wn(s,e,t){let n=[];function i(o,a,l,c,h,u=0,f=0){o.rotateX(f).rotateZ(u).translate(l,c,h),o.deleteAttribute("uv");let d=new ze(a),p=o.attributes.position.count,_=new at(new Float32Array(3*p),3);for(let m=0;m<p;m++)_.setXYZ(m,d.r,d.g,d.b);o.setAttribute("color",_),n.push(o)}t({oval:(o,a,l,c,h,u=h,f=h,d=0)=>i(new Fn(1,h>.28?18:10,10).scale(h,u,f),o,a,l,c,d),box:(o,a,l,c,h,u,f,d,p)=>i(new Pi(h,u,f),o,a,l,c,d,p),tub:(o,a,l,c,h,u,f=h,d,p)=>i(new Os(h,f,u,16),o,a,l,c,d,p),loop:(o,a,l,c,h,u,f)=>i(new _a(h,u,6,20),o,a,l,c,0,f)});let r=new ht(Km(n),new an({vertexColors:!0}));return r.castShadow=r.receiveShadow=!0,r.name=e,r.userData.jobArt=!0,s.add(r),r}var _h=3481656,ks=16773073,qa=12478266,Fi=16758885,gn=16759086,Kn=1148292,hi=1521237,xn=16012624,Pn=10047790,lb=6676419,vi=16775657;function T0(){let s=new Je;s.name="tax_collector";let e=wn(s,"collector_coat",({oval:n,tub:i,loop:r,box:o})=>{n(qa,0,.31,-.45,.18,.16,.53),n(Kn,0,.57,0,.46,.52,.385),i(hi,0,.29,0,.394,.064,.38),n(ks,0,.8,.28,.18,.23,.095),n(xn,0,.7,.37,.062,.12,.036);for(let a of[-1,1]){n(Pn,a*.2,.124,.052,.162,.129,.21),n(Kn,a*.415,.585,0,.145,.272,.16,a*.34),n(qa,a*.49,.42,.065,.119,.135,.13);for(let l of[.41,.555])n(gn,a*.107,l,.37,.036);n(qa,a*.52,1.55,0,.178,.186,.12),n(Fi,a*.54,1.57,.094,.106,.11,.042)}n(qa,0,1.29,0,.65,.565,.535),n(Fi,0,1.15,.118,.63,.38,.45);for(let a of[-1,1]){n(16746345,a*.418,1.15,.446,.105,.054,.028),n(_h,a*.261,1.315,.504,.053,.078,.04),n(vi,a*.245,1.345,.539,.019),r(hi,a*.239,1.308,.534,.175,.023),n(ks,a*.099,1.105,.521,.157,.114,.113);for(let l of[0,.064])o(_h,a*.465,1.097-l,.478,.18,.014,.013,a*(.11-l*5))}o(hi,0,1.32,.548,.128,.035,.028),n(_h,0,1.17,.604,.093,.058,.059),i(hi,0,1.725,0,.49,.139,.445),n(Kn,0,1.84,-.023,.567,.182,.512),n(hi,0,1.714,.362,.438,.047,.24),n(gn,0,1.845,.493,.103,.103,.032),o(ks,0,1.845,.526,.085,.085,.014,.785)}),t=wn(e,"sealed_bill",({box:n,oval:i})=>{n(ks,0,0,0,.42,.32,.045),n(vi,0,.043,.024,.42,.224,.012),n(xn,0,0,.039,.423,.045,.011),i(xn,0,0,.05,.072,.072,.021),i(gn,0,0,.071,.034,.034,.012),i(qa,.013,-.124,-.026,.106,.077,.093)});return t.position.set(.455,.57,.362),{root:s,body:e,bill:t}}function A0(s,e){return wn(s,e+"_tool",({oval:n,loop:i,box:r,tub:o})=>{if(e==="gardener")i(Kn,-.172,.045,0,.127,.036),o(lb,0,0,0,.153,.278,.173),o(Kn,0,.143,0,.162,.033),o(Kn,.249,.047,0,.034,.343,.063,-.99),o(gn,.4,.151,0,.087,.066,.041,-.99),n(vi,0,0,.164,.059,.058,.013);else if(e==="farmhand"){r(Pn,-.196,0,0,.37,.062,.073),o(xn,.073,.009,0,.163,.141,.115);for(let a=0;a<7;a++)n(gn,.073+.091*Math.sin(a),.091,.087*Math.cos(a),.042);n(Fi,.073,.119,0,.068)}else if(e==="harvester"){i(Pn,0,.067,0,.225,.023),o(Fi,0,0,0,.252,.217,.192);for(let a of[-.055,.04,.106])o(Pn,0,a,0,.23+a*.31,.025);for(let a of[-1,0,1])n(a===0?gn:xn,a*.134,a?.15:.18,a?0:.087,.098),n(6140985,a*.134+.033,a?.248:.28,.045,.03,.065,.024,-.77)}else e==="fisher"?(o(Pn,0,.397,.53,.021,1.88,.046,0,.928),o(gn,0,.079,.103,.047,.17,.05,0,.928),n(Kn,.044,.037,.081,.071)):e==="accountant"?(o(hi,0,.12,0,.027,.32,.029,-.42),o(gn,.07,-.039,0,.032,.076,.002,-.42),n(gn,-.065,.27,0,.036)):e==="cook"&&(n(xn,0,0,0,.284,.25,.068),r(vi,0,.078,.047,.336,.286,.051),n(xn,0,.065,.076,.06,.06,.018),r(gn,0,-.085,.067,.217,.079,.022),o(Pn,.31,.149,.034,.023,.34,.026,-.31),n(Fi,.377,.363,.034,.085,.116,.051,-.31))})}function E0(s,e){return e==="accountant"?wn(s,"ledger",({box:t,oval:n})=>{for(let i of[-.37,.37])t(Pn,i,.145,.527,.091,.29,.305);t(Fi,0,.321,.531,1,.089,.494),t(Kn,0,.397,.54,.64,.081,.388);for(let i of[-1,1]){t(vi,i*.147,.445,.54,.28,.03,.344,-.07*i);for(let r=0;r<3;r++)t(hi,i*.148,.465,.446+r*.079,.171,.009,.012,-.07*i)}n(xn,-.41,.415,.561,.058)}):wn(s,e+"_station",({tub:t,loop:n,oval:i,box:r})=>{if(e==="well"){t(8956089,0,.23,.73,.38,.44,.43),t(5033978,0,.45,.73,.364,.025),n(ks,0,.45,.73,.39,.053,Math.PI/2);for(let o of[-.34,.34])r(Pn,o,.72,.73,.062,.6,.062);r(xn,0,1.03,.73,.94,.1,.66),r(gn,0,1.1,.73,.65,.06,.51)}else if(e==="board"){r(Pn,0,.55,.66,.106,1.1,.11),r(Fi,0,.99,.66,.86,.62,.125);for(let o of[-1,1]){r(Kn,0,.99,.66+o*.072,.788,.54,.03),r(vi,0,.99,.66+o*.106,.43,.466,.043);for(let a=0;a<3;a++)r(hi,0,1.084-.082*a,.66+o*.136,.25,.022,.018);i(xn,.102,.852,.66+o*.134,.071,.071,.021)}}else if(e==="crate"){r(Pn,0,.17,.69,.75,.31,.5);for(let o of[.11,.272])r(Fi,0,o,.69,.81,.126,.543);for(let o of[-.22,0,.22])i(o?xn:gn,o,.36,.7,.126)}else{let o=e==="stove";r(o?hi:Kn,0,.23,.64,.848,.441,.49),r(o?4481397:Fi,0,.47,.64,.908,.062,.54);for(let a of[-.226,.226])i(gn,a,.32,.38,.046);if(o)t(xn,0,.51,.64,.199,.04),n(gn,0,.551,.64,.155,.029,Math.PI/2),r(xn,0,.16,.39,.442,.111,.026);else{r(ks,0,.519,.64,.56,.032,.375);for(let a of[-.12,0,.12])i(a?xn:9160004,a,.58,.66,.069)}}})}function ef(s,e){let t={};function n(i,r){let o=t[i]=wn(s,e+"_"+i,r);return o.visible=o.castShadow=!1,o}if(e==="gardener"||e==="farmhand"||e==="fisher"){let i=e==="farmhand";n("spray",({oval:r})=>{for(let o=0;o<8;o++){let a=o/8;r(i?gn:6347514,Math.sin(o*4)*.052,.16+1.12*a-1.42*a*a,.81*a,.036,i?.036:.056,.036)}})}return(e==="farmhand"||e==="harvester")&&(e==="farmhand"&&n("basket",({tub:i,loop:r,oval:o})=>{r(Pn,0,.084,0,.223,.025),i(Fi,0,0,0,.236,.189,.167),i(Pn,0,.089,0,.24,.026);for(let a of[-.084,.084])o(vi,a,.123,0,.071,.105,.071)}),n("produce",({oval:i})=>{let r=e==="farmhand";i(r?vi:xn,0,0,0,.108,r?.15:.112,.108),r||i(7454257,.038,.107,0,.035,.071,.028,-.83)})),e==="fisher"&&(n("line",({tub:i})=>i(hi,0,-.5,0,.009,1)),n("float",({oval:i,tub:r})=>{i(xn,0,0,0,.078,.122,.078),r(vi,0,0,0,.08,.055)}),n("fish",({oval:i,box:r})=>{i(5160921,0,0,0,.11,.132,.247),r(Kn,0,0,-.252,.059,.182,.182,0,.785);for(let o of[-.078,.078])i(_h,o,.027,.119,.022);i(ks,0,-.07,.048,.088,.066,.155)})),e==="cook"&&(n("pan",({tub:i,box:r})=>{i(hi,0,0,0,.238,.077,.202),r(Pn,0,-.01,-.307,.062,.053,.324)}),n("pancake",({tub:i,oval:r})=>{i(gn,0,0,0,.181,.044),r(ks,0,.024,0,.056,.016,.056)}),n("steam",({oval:i})=>{for(let r=0;r<4;r++)i(vi,Math.sin(r*5)*.128,r*.118,0,.046+r*.009)})),e==="accountant"&&n("stamp",({box:i,oval:r})=>{i(xn,0,0,0,.193,.062,.152),r(Pn,0,.102,0,.074,.1,.074)}),e==="manager"&&(n("clipboard",({box:i})=>{i(Pn,0,0,0,.407,.48,.04),i(vi,0,0,.03,.353,.429,.028),i(gn,0,.203,.064,.192,.067,.064);for(let r of[-.124,-.072])i(hi,0,r,.051,.21,.018,.013)}),n("tick",({box:i})=>{i(Kn,-.046,.013,0,.048,.112,.028,.78),i(Kn,.039,.047,0,.048,.21,.028,-.72)})),t}var C0=(s,e)=>new B(s,0,e),Ya=(s,e)=>Math.atan2(e.x-s.x,e.z-s.z),tf=(s,e,t)=>C0(s.x+Math.sin(e)*t,s.z+Math.cos(e)*t);function R0({group:s,map:e,obstacles:t,eco:n,spot:i,visitor:r,api:o}){let a=window.POCO_CROPS?.farms().filter(m=>m.unlocked)||[],l=t.filter(m=>m.field).map((m,g)=>({...m,farm:a[g]})),c=t.filter(m=>m.item&&n.farm?.pens[m.item.id]),h=C0(0,-.48),u={},f=(m,g,y,M=0)=>({action:m,at:g,seconds:y,yaw:M});function d(m,g,y,M){if(u[m])return u[m];let v=m==="accountant"||m==="counter"?M:i(g,y)||M,b=(m==="board"||m==="well"?[-1.57,1.57,Math.PI,0]:[0,-1.57,1.57,Math.PI]).find(w=>{let x=tf(v,w,.65);return e.allowed(x.x,x.z,{r:.35})});if(b!=null){let w=E0(s,m);w.position.copy(v),w.rotation.y=b;let x=tf(v,b,.65);t.push({x:x.x,z:x.z,r:.48,crew:!0,prop:w})}return u[m]={at:v,yaw:b??0}}function p(m,g,y){for(let M of[0,.33,-.33,.77,-.77,1.47,-1.47,2.2,-2.2,Math.PI]){let v=tf(m,g+M,m.footprint+.44);if(e.clear(v.x,v.z))return v}return y}function _(m,g){let y=[];for(let M of l){if(M.farm?.key==="pond")continue;let v=M.farm?.plots||[];for(let[b,w]of v.entries()){let x=v.length===4?2:Math.min(3,v.length),S=Math.floor(b/x),T=Math.ceil(v.length/x),R=(b%x-(x-1)/2)*.66,I=T>1?(S/(T-1)-.5)*1.48:0,F=p(M,R+I+(m==="gardener"?.32:-.32),g);y.push({...f(m==="gardener"?"water":"pick",F,1.85,Ya(F,M)),ready:w.ready})}}return m==="harvester"&&(y.reverse(),y.some(M=>M.ready))?y.filter(M=>M.ready):y.length?y:[f(m==="gardener"?"water":"pick",g,2.2,.24)]}return function(g,y){let M=f("deliver",h,1.25,Math.PI);if(g==="farmhand"){let x=[];for(let S of c){let T=p(S,(S.item.rot||0)+.45,y);x.push(f("scatter",T,2.3,Ya(T,S))),S.item.id==="coop"&&x.push(f("gather",T,1.86,Ya(T,S)))}return[...x.length?x:[f("scatter",y,2.3)],M]}if(g==="gardener"){let x=l.find(R=>R.farm?.key==="pond"),S=x&&p(x,0,y),T=x?{at:S,yaw:Ya(S,x)}:d("well",3.33,3.9,y);return[..._(g,y),f("refill",T.at,2.3,T.yaw)]}if(g==="harvester"){let x=d("crate",-1.8,5.3,y);return[..._(g,y),f("unload",x.at,1.64,x.yaw)]}if(g==="fisher")return[f("cast",y,1.23,-Math.PI/2),f("wait",y,2.5,-Math.PI/2),f("reel",y,2,-Math.PI/2),M];if(g==="cook"){let x=d("counter",y.x,y.z,y),S=d("stove",x.at.x+1.79,x.at.z,y);return[f("prep",x.at,2.6,x.yaw),f("flip",S.at,3.6,S.yaw)]}let v=d("accountant",y.x,y.z,y),w=new Date(o.today()+"T12:00").getDay()===1&&r?d("board",r.x-1.7,r.z+.67,y):null;return[f("write",v.at,3.5,v.yaw),f("stamp",v.at,1.6,v.yaw),w?f("check",w.at,2.4,w.yaw):M]}}function _r(s,e,t){if(e.distanceToSquared(t)<.0064)return[];let n=Math.ceil(e.distanceTo(t)/.12);for(let i=1;i<=n;i++){let r=i/n;if(!s.clear(e.x+(t.x-e.x)*r,e.z+(t.z-e.z)*r))return s.route(e,t)}return[t]}function nf(s,e,t){let n=s.stop,i=s.stops[t];s.index=t,s.stop=i,s.elapsed=0,n&&!i.path&&(i.path=_r(e,s.root.position,i.at)),s.path=i.path?i.path.slice():_r(e,s.root.position,i.at),s.facing=i.yaw,s.root.userData.action=s.path.length?"walk":i.action}function _o(s,e,t){let n=e-s.rotation.y,i=Math.atan2(Math.sin(n),Math.cos(n));return s.rotation.y+=i*Math.min(1,t*12),Math.abs(i)}function yo(s,e,t){let{root:n,path:i}=s,r=i.at(-1);if(!r)return _o(n,s.facing,e),!1;let o=n.position,a=o.distanceTo(r),l=_o(n,Ya(o,r),e),c=Math.min(a,t*e*Math.max(.12,Math.cos(l)));return a<=c?(o.copy(r),i.pop()):o.lerp(r,c/a),s.gait+=c*6.7,!0}var zs=s=>Math.sin(Math.PI*s);function zn(s,e,t,n){return s.visible=!0,s.position.set(e,t,n),s}function cb(s,e,t,n){let{parts:i,tool:r}=s,o=e==="cast",a=e==="reel",l=!o&&!a&&e!=="wait",c=a?Math.min(1,t*1.47):0,h=l?-.89:o?-.93*(1-t)+.23*zs(t):-.49*c+.033*Math.sin(n*5);if(r.position.set(.23,.499,.274),r.rotation.x=h,l){s.stop.action==="deliver"&&zn(i.fish,-.2,.36,.39).rotation.set(.45,1.5,.22);return}let u=.499+.96*Math.cos(h)-1.28*Math.sin(h),f=.274+.96*Math.sin(h)+1.28*Math.cos(h),d=(u+.895)*(o?t*t:1-c)+.076;if(zn(i.line,.23,u,f).scale.y=d,zn(i.float,.23,u-d,f),a&&(zn(i.fish,.23,u-d-.193,f).rotation.set(Math.sin(t*18)*.9,0,t*6.28),t<.4)){let _=zn(i.spray,.23,-.91+zs(t/.4)*.38,f-.29);_.rotation.y=t*7}}function $a(s,e,t){let{job:n,model:i,tool:r,parts:o,arm:a}=s,l=e==="walk",c=e==="talk",h=Math.min(1,s.elapsed/s.stop.seconds),u=Math.sin(l?s.gait:t*3.7),f=l?.164*Math.abs(u):.018*(1+u),d=["water","gather","pick","refill","unload","deliver"].includes(e)?zs(h):0;if(i.position.y=f,i.rotation.z=(l?.106:.042)*u,i.rotation.x=s.off?.15:.37*d,i.scale.y=1-.24*d,a.rotation.z=c?.42+.37*Math.sin(t*11):-.43+.21*u,!!r){for(let p of s.effects)p.visible=!1;if(r.visible=!c||n==="cook",r.rotation.set(0,0,0),r.position.set(.21,.421+f-.1*d,.38),!(c&&n!=="cook")){if(n==="fisher")return cb(s,e,h,t);if(n==="gardener")r.rotation.order="YXZ",r.rotation.y=-1.19,r.rotation.z=(e==="refill"?.69:-1.09)*d,e==="water"&&d>.43&&zn(o.spray,.39,.18+.036*Math.sin(t*21),.686).scale.set(1,1,.71+.32*d);else if(n==="farmhand"){let p=e==="gather"||s.stop.action==="deliver";if(r.visible=!p,p&&zn(o.basket,0,.366+f-.12*d,.441),e==="scatter"){let _=h*3%1;r.rotation.z=-.86*zs(_),r.position.y+=.182*zs(_),zn(o.spray,.21-.36*_,.34+.24*zs(_)-.17*_,.511+.66*_).rotation.y=(_-.5)*1.33}}else if(n==="harvester")r.position.set(-.086,.37+f-.084*d,.422),r.rotation.z=u*.135;else if(n==="cook"){if(r.position.set(0,.36+f,.26),r.rotation.z=i.rotation.z,e==="prep"&&(a.rotation.z=-.93+.55*Math.sin(t*13),i.rotation.x=.14+.09*u,zn(o.pancake,0,.61+.074*Math.abs(Math.sin(t*7)),.66)),e==="flip"){let p=h*2%1,_=Math.max(0,Math.sin(p*2*Math.PI)),m=zn(o.pan,0,.696+.14*_,.676);m.rotation.x=-.38*Math.sin(p*2*Math.PI),zn(o.pancake,0,m.position.y+.07+.81*_,.69).rotation.x=p<.5?p*4*Math.PI:0,zn(o.steam,.212+.064*u,.74+t*.77%1*.33,.677).scale.setScalar(.52+.35*u)}}else if(n==="accountant")if(e==="write")r.position.set(.074+.111*Math.sin(t*4),.566+.018*Math.sin(t*24),.566+.088*Math.sin(t*7)),i.rotation.x=.132+.072*u;else if(e==="stamp"){r.visible=!1;let p=Math.abs(Math.cos(h*2*Math.PI));zn(o.stamp,.11,.542+.36*p,.55),i.rotation.x=.22*(1-p),a.rotation.z=-.65+.63*p}else e==="check"&&(i.rotation.x=-.17+.16*u,r.rotation.z=.65*u);if(e==="gather"||e==="pick"||e==="unload"){let _=e==="unload"?1-h:h,m=zn(o.produce,.24*zs(h),.33+.69*zs(h)+.15*_,1.17-.77*_);m.rotation.z=h*3.7}}}}var $t=7550790,Hn=12147e3,Mi=14517574,Jn=16758866,Gs=16764738,Ln=16772560,vo=555904,sf=2341028,Hs=2569297,xs=15289683,I0=[xs,vo,9794270,16749378,4361419,14309762,6731331];function rf(s,e){let t=wn(s,"lanterns",e);t.castShadow=t.receiveShadow=!1,t.material.dispose(),t.material=new Ht({vertexColors:!0})}function yh({tub:s,oval:e},t,n,i){s(Hn,t,n+.2,i,.29,.42,.2),s(Jn,t,n+.35,i,.31,.08);for(let r of[-1,1])e(sf,t+r*.16,n+.58,i,.12,.31,.09,-r*.65);e(9226297,t,n+.67,i,.12,.35,.13),e(xs,t,n+1,i,.12)}function P0({tub:s,loop:e,oval:t},n,i,r,o){s(16093204,n,i,r,.129*o,.279*o,.12*o);for(let a of[-.138,.126])s(Ln,n,i+a*o,r,.134*o,.039*o);e(Jn,n+.143*o,i,r,.081*o,.027*o);for(let a of[-1,0,1])t(16775644,n+a*.079*o,i+(.18-.03*Math.abs(a))*o,r,.08*o,.07*o,.126*o)}function L0(s,e){return wn(s,e+"_mug",t=>{if(e==="beer")return P0(t,0,0,0,1);t.tub(e==="agua"?7462379:16736866,0,0,0,.124,.307,.101),t.box(Ln,.056,.202,0,.033,.234,.033,-.25)})}function N0(s,e){let[t,n,i]={frog:[.25,1.17,.31],ajo:[.21,.92,.436],parrot:[.16,.99,.32]}[e]||[.15,.87,["penguin","panda","redpanda","puppy"].includes(e)?.416:.382];wn(s,"sleep_mask",({oval:r,box:o})=>{o(Hs,0,n+.023,i,.35,.088,.07);for(let a of[-1,1]){r(vo,a*t,n,i,.172,.123,.071);for(let l of[-1,1])r(Ln,a*t+l*.034,n-.016,i+.071,.047,.011,.01,l*.36)}})}var vh=[0,-.84,.84,-1.68,1.68,-2.52,2.52];function D0(){let s=new Je;return s.name="cantina",wn(s,"taproom",e=>{let{box:t,tub:n,oval:i}=e;t($t,0,.025,0,6.46,.18,2.77);for(let r=-4;r<=4;r++)t(r%2?Mi:13595971,0,.12,r*.304,6.48,.07,.296);t(vo,0,1.54,-1.19,6.12,2.89,.23),t(Hs,0,1.72,-1.05,5.64,1.87,.11);for(let r of[-1,1]){for(let o of[-1.13,.71]){t($t,3.03*r,1.71,o,.19,3.38,.19);for(let a of[.37,2.94,3.29])t(Jn,3.03*r,a,o,.26,.14,.26)}t(Hn,3.03*r,3.14,-.22,.22,.23,2.36),t(Jn,2.66*r,2.83,-1,.91,.14,.19,r*.74);for(let o of[1.04,1.76]){t(Mi,r*1.9,o,-.91,2.15,.103,.4);for(let a=0;a<5;a++){let l=r*(1.16+a*.37),c=[sf,xs,Jn,8632815][(a+(o>1?1:0))%4];n(c,l,o+.214,-.88,.078,.32),n(c,l,o+.403,-.88,.04,.18),n(Ln,l,o+.2,-.88,.083,.089)}}yh(e,3.02*r,.14,1.07)}for(let r=0;r<4;r++)t(r%2?xs:13579588,0,3.03+r*.121,-.32-r*.34,6.73,.16,.47,0,.32);t(Jn,0,3.01,-.115,6.8,.13,.15),n($t,0,2.19,-.943,.808,.17,.808,0,Math.PI/2),n(Hn,0,2.19,-.85,.72,.11,.72,0,Math.PI/2),P0(e,-.063,2.11,-.68,2.64),t(vo,0,.47,.76,5.88,.75,.53);for(let r=-8;r<=8;r++)t(r%2?sf:Gs,r*.33,.472,1.036,.197,.197,.032,Math.PI/4);t(Mi,0,.81,.76,6,.19,.63),t($t,0,.929,.76,6.12,.11,.69),t(Jn,0,.83,1.09,6.06,.043,.042),t(Jn,0,.245,1.076,5.97,.055,.08);for(let r of vh)n($t,r,.35,.014,.093,.39,.13),n(Gs,r,.5,.014,.301,.06),n(xs,r,.578,.014,.316,.119);for(let r=-6;r<=6;r++){let o=r*.48,a=2.71+.016*r*r;t(Hs,o,a,.665,.503,.033,.041,r*.063),n($t,o,a-.085,.67,.045,.158)}}),rf(s,({oval:e,loop:t})=>{t(Gs,0,2.19,-.79,.744,.038);for(let n=-6;n<=6;n++)e([16770434,16748408,16775613,7403501][(n+8)%4],n*.48,2.49+.016*n*n,.665,.099,.135,.099)}),s}function O0(s){let e=new Je;return e.name="bunkhouse",wn(e,"bunkhouse_cabin",t=>{let{box:n,tub:i,oval:r}=t;n($t,0,.14,0,3.56,.26,2.55),n(Ln,0,1.21,0,3.36,2.04,2.43);for(let o=0;o<4;o++)n(Hn,0,.326+o*.155,0,3.48,.14,2.49);n(Hn,0,2.25,0,3.49,.26,2.5);for(let o=0;o<8;o++)n(Mi,0,2.42+o*.123,0,3.34-o*.42,.134,2.44);for(let o of[-1,1]){for(let a=0;a<6;a++)n(a%2?vo:1608850,o*(.175+a*.342),3.483-a*.211,0,.52,.207,3.08,-o*.55);n(Hs,o*1.035,2.894,1.529,2.48,.205,.117,-o*.55),n(Jn,o*1.027,2.866,1.603,2.45,.068,.046,-o*.55),n($t,o*1.59,1.25,1.23,.142,2.21,.15),n($t,o*1.103,1.48,1.235,.767,.98,.103),n(Hn,o*1.103,1.48,1.342,.058,.87,.077),n(Hn,o*1.103,1.48,1.342,.73,.055,.078),n(Mi,o*1.103,.982,1.31,.85,.12,.279),yh(t,o*1.36,.02,1.41)}if(n(Hs,0,3.612,0,.19,.17,3.21),n($t,0,1.016,1.26,1.16,1.966,.136),n(vo,0,.998,1.34,.958,1.823,.089),r(Gs,.313,.906,1.435,.079),n(Mi,0,.118,1.57,1.4,.19,.46),i(Hs,0,2.614,1.292,.47,.121,.47,0,Math.PI/2),s>=3&&(n(Hn,-1.19,3.19,-.54,.47,1.28,.5),n(Ln,-1.19,3.83,-.54,.6,.17,.61)),s>=5){for(let o of[-1,1])n(Jn,o*1.57,2.09,1.47,.125,.52,.117,o*.56);n(xs,0,2.108,1.592,3.79,.184,.74,0,.27)}}),rf(e,({box:t,tub:n,oval:i})=>{for(let r of[-1,1])t(s?16764258:8834009,r*1.103,1.48,1.305,.62,.83,.043);n(Gs,0,2.623,1.369,.297,.059,.297,0,Math.PI/2),n(Hs,.11,2.691,1.41,.263,.039,.263,0,Math.PI/2);for(let r=0;r<s;r++)i(Ln,(r-(s-1)/2)*.136,1.622,1.407,.05)}),e}function Mh(s,e,t){let n=I0[e%I0.length];return wn(s,t?"bunk_"+e:"grass_blanket_"+e,({box:i,oval:r,tub:o})=>{if(t){i(Hn,0,.266,0,1.602,.276,2.117),i(Mi,0,.665,-.99,1.565,1.034,.145),i($t,0,.452,1.008,1.59,.537,.133);for(let l of[-1,1])for(let c of[-.97,.977]){let h=c<0?1.264:.76;o(Hn,l*.751,h/2,c,.089,h),r(Gs,l*.751,h,c,.105)}i(Ln,0,.477,0,1.46,.249,1.92)}else i(n,0,.03,0,1.44,.059,1.85);let a=t?.6:.07;r(16775145,0,a+.12,-.54,.669,.171,.382),i(n,0,a+.06,.356,1.471,.14,1.12),r(n,0,a+.103,.29,.72,.29,.542);for(let l of[-1,1])i(Ln,0,a+.14,.796+l*.058,1.48,.03,.052);for(let l=-2;l<=2;l++)i(Gs,l*.243,a+.378-.022*l*l,.36,.096,.094,.096,.76)})}function of(s,e){let t=document.createElement("canvas");t.width=384,t.height=98;let n=t.getContext("2d");n.fillStyle="#ffcf81",n.fillRect(0,0,384,98),n.fillStyle="#542839",n.fillRect(6,6,372,86),n.font="bold 64px system-ui",n.textAlign="center",n.fillStyle="#fff6d5",n.fillText(e,192,71,354);let i=new ir(t);i.colorSpace=It;let r=new ht(new rr(1.44,.37),new Ht({map:i}));r.name="nameplate_"+e,r.userData.jobArt=!0,r.position.set(0,.575,1.101),r.rotation.x=-.38,s.add(r)}function U0(s){let e=wn(s,"floor",({box:n,tub:i})=>{n($t,0,-.244,0,10.46,.312,7.44);for(let r=-8;r<=8;r++)n(r%2?15047264:14782547,0,-.069,r*.43,10.4,.131,.421);n(xs,0,.02,.12,2.36,.045,6.84);for(let r of[-1,1])for(let o of[.93,1.056])n(Jn,r*o,.048,.12,.053,.016,6.78);for(let r=-3;r<=3;r++)i(Jn,0,.048,r*.9,.21,.022)}),t=wn(s,"outside",({box:n})=>{n(Hn,0,.06,3.439,2.39,.14,.566);for(let i of[-1,1])n(Ln,i*.17,.143,3.477,.438,.031,.092)});return wn(s,"pine_panelling",n=>{let{box:i,tub:r,oval:o}=n;i(4560024,0,1.88,-3.645,10.39,3.85,.22);for(let a=0;a<7;a++)i(a%2?Mi:Hn,0,.107+.186*a,-3.494,10.38,.177,.18);for(let a of[1.412,3.748])i($t,0,a,-3.414,10.5,.17,.301);for(let a of[-1,1]){for(let l of[1.343,5.024])i(Hn,a*l,1.918,-3.43,.25,3.893,.33);i($t,a*3.127,2.536,-3.49,2.24,1.941,.188),i(Ln,a*3.127,2.536,-3.383,2.043,1.762,.09),i(Hs,a*3.127,2.536,-3.291,1.923,1.646,.109),i(Ln,a*3.127,2.536,-3.18,.074,1.734,.1),i(Ln,a*3.127,2.587,-3.18,1.954,.078,.109);for(let l of[-1,1])o(xs,a*3.127+l*1.03,2.96,-3.073,.314,.706,.19,-l*.311),o(xs,a*3.127+l*1.144,1.968,-3.075,.197,.386,.15,l*.26),o(Gs,a*3.127+l*1.156,2.337,-3.035,.159,.119,.18);i(Mi,a*3.127,1.547,-3.14,2.764,.137,.546),yh(n,a*4.707,.01,-.277),i($t,a*5.092,.376,0,.194,.811,7.433),i(Mi,a*5.092,.808,0,.26,.11,7.49)}i(Hn,0,.554,-3.126,1.994,1.107,.753),i(Mi,0,1.152,-3.126,2.133,.11,.863);for(let a of[-1,1])i(Jn,0,.566+a*.268,-2.733,1.807,.46,.09),o($t,0,.566+a*.268,-2.641,.09);yh(n,-.666,1.2,-3.12),r($t,.537,1.592,-3.12,.067,.763),r($t,.537,1.251,-3.12,.261,.11),r($t,0,2.825,-3.43,.689,.182,.689,0,Math.PI/2),r(Ln,0,2.825,-3.33,.584,.077,.584,0,Math.PI/2),i($t,0,3.05,-3.25,.057,.47,.059),i($t,.144,2.743,-3.25,.341,.059,.059,-.45)}),rf(s,({tub:n,oval:i})=>{n(16761178,.537,1.947,-3.12,.199,.422,.369);for(let r of[-1,1])for(let o=0;o<5;o++)i(Ln,r*(2.507+.29*o),2.077+o*3%5*.249,-3.223,.054)}),{boards:e,exit:t}}function Bi(s){s.traverse(e=>{e.userData.jobArt&&(e.material.map?.dispose(),e.geometry.dispose(),e.material.dispose())}),s.clear()}function F0(s,e,t,n){let i=n?1:-1,r=n?2.14:.85,o=n?[-r,-1,0,1,r]:[-r,0,r];for(let a of[.86,.73,.59,.47,.36])for(let l=0;l<21;l++)for(let c=0;c<Math.max(1,l*7);c++){let h=c*2*Math.PI/(l*7||1),u=i*(4.04+l*.53*Math.sin(h)),f=(n?.31:-.62)+l*.53*Math.cos(h);if(Math.hypot(u,f)>s.radius||!o.every(p=>s.allowed(u+p*a,f,{r:1.48*a})))continue;let d=new B(u,0,f+1.61*a+.39);if(s.allowed(u,d.z,{r:.33})){t.position.set(u,0,f),t.scale.setScalar(a);for(let p of o)e.push({x:u+p*a,z:f,r:1.29*a+.25,footprint:1.45*a,lodging:!0});return e.push({x:u,z:d.z,r:0,footprint:.43,lodging:!0}),d}}}function hb(){let s=new Je,e=new Je,t=[];s.name="bunkhouse_room",s.add(e),s.visible=!1;let n={rect:[-5,-3.42,5,3.57],door:[0,3.04]},i=new xi(-1,1,1,-1,.1,80),r=new gi(16760688,8,8,1.6);r.position.set(.54,2.4,-2.45),s.add(r);function o(l,c,h,u){let f=Math.max(11.6/l,9.4/c)*h;i.left=-l*f/2,i.right=-i.left,i.top=c*f/2,i.bottom=-i.top,i.updateProjectionMatrix();let d=Math.max(0,1-h);i.position.set(u.x*d,14.5,16+u.z*d),i.lookAt(u.x*d,.92,u.z*d)}return{root:s,...U0(s),beds:e,layout:n,camera:i,frame:o,bunks:!0,night(l){r.intensity=6+5*l},door:new B(0,0,3.04),map:Wa(n,t),walls:t}}function ub(s,e,t,n,i){let{walls:r,beds:o}=s;Bi(o),r.length=0,r.push({x:0,z:-3.39,r:1.31});for(let a=0;a<e;a++){let l=(a%2?1:-1)*[2.14,3.94,2.91][a>>1],c=a<4?-1.82:1.76,h=new Je;h.name="bed_"+a,h.position.set(l,0,c),o.add(h);for(let f of[-.55,.55])r.push({x:l,z:c+f,r:1.09});Mh(h,a,!0);let u=t.find(f=>f.bed===a)?.pet;if(u){let f=window.POCO_PETS.types.get(u);of(h,window.POCO_PETS.find(i,u)?.name||f?.en||u)}else of(h,n.two("Free","Libre"))}}function B0({world:s,map:e,obstacles:t,eco:n,api:i,jobs:r}){let o=new Je;o.name="crew_buildings",s.add(o);let a,l,c,h,u,f,d;function p(m){let g=r.housing(),y=g.level+":"+g.tavern;if(y!==f||o.children.length&&!t.some(v=>v.lodging)){f=y;for(let v=t.length-1;v>=0;v--)t[v].lodging&&t.splice(v,1);Bi(o),l=c=u=h=null,g.level&&(h=O0(g.beds),h.name=g.node,c=F0(e,t,h,!1),c?(o.add(h),a||(a=hb())):Bi(h)),g.tavern&&(l=D0(),l.name="tavern",u=F0(e,t,l,!0),u?o.add(l):(Bi(l),l=null))}let M=g.beds+":"+m.map(v=>v.pet+"-"+v.bed).join(",");a&&M!==d&&(ub(a,g.beds,m,i,n),d=M)}function _(m){let g=m.intersectObject(o,!0)[0];if(g)return g.object.parent===l?"tavern":"bunkhouse"}return{layout:p,pick:_,get bar(){return l},get barDoor(){return u},get door(){return c},get room(){return a},stop(){Bi(o),a&&Bi(a.root)}}}function k0(s,e){let t=!!s.timeOfDay?.()?.isNight;function n({detail:i}){typeof i?.isNight!="boolean"||i.isNight===t||(t=i.isNight,e(t))}return window.addEventListener("poco:time-of-day",n),{get isNight(){return t},stop(){window.removeEventListener("poco:time-of-day",n)}}}var af=new WeakSet,Za=(s,e)=>new B(s,0,e);function z0(s){let{world:e,api:t,jobs:n,eco:i,pet:r,people:o,map:a,makePet:l,reduce:c,el:h,esc:u}=s,f=B0(s),d=new Je;d.name="night_crew",e.add(d);let p=document.createElement("div");p.className="work-voice crew-toast",p.setAttribute("role","status"),p.hidden=!0,h.append(p);let _=k0(t,N=>{N||(x=!1),!b&&!(N&&x)&&(M=!0)}),m=[],g=[],y="day",M=!0,v=0,b,w,x=!1,S="",T=!1,R=N=>{d.userData.phase=y=N,v=0};function I(){for(let N of g)N.fx?.dispose(),N.root.removeFromParent(),Bi(N.root);Bi(d),w=null,g=[],p.hidden=!0}function F(){m=n.beds(),f.layout(m);let N=JSON.stringify([m,n.housing().level,!!f.bar,f.door,f.barDoor]);N!==S&&(M=!0),S=N;let j=n.lastOuting();j&&!af.has(j)&&(M=!0),j||(x=!1)}function X(N){let j=f.door||Za(0,-.77),K=s.collector(),k;for(let te=1.42;te<=a.radius*2;te+=.66)for(let q=0;q<12;q++){let ae=(q+N)*Math.PI/6,Q=j.x+te*Math.sin(ae),ee=j.z+te*Math.cos(ae);if(!(K&&Math.hypot(Q-K.x,ee-K.z)<1.55)&&!(!a.allowed(Q,ee,{r:.64})||g.some(ge=>ge.outside&&Math.hypot(Q-ge.home.x,ee-ge.home.z)<=1.44))){if(ee>=j.z-.9&&!(ee<-.86&&Math.abs(Q)<3))return Za(Q,ee);k||(k=Za(Q,ee))}}return k||j.clone()}function C(){M=!1;let N=n.lastOuting(),j=f.bar&&N&&(!af.has(N)||b===N);b=j?N:null;let K=(_.isNight||x)&&(m.length>1||f.door),k=y==="sleep";if(I(),!m.length||!j&&!K){T=!0,R("day");return}j&&(af.add(b),w=new gi(16761470,5.6,5,1.6),w.position.copy(f.bar.position).add(new B(0,2.44,1.33)),d.add(w),p.innerHTML=u(b.toast.en)+(t.bilingual?"<small lang=es>"+u(b.toast.es)+"</small>":""));for(let[te,q]of m.entries()){let ae=new Je,Q=l(q.pet),ee=q.outside||!f.door;ae.name="crew_"+q.pet,ae.userData.outside=ee;let ge=ee?X(te):f.door,Se=o.find(le=>le.pet===q.pet);ae.position.copy(k?ge:Se?.root.position||r.position),ae.add(Q),d.add(ae);let Ce=j&&L0(ae,b.drink);Ce&&(Ce.visible=!1),g.push({root:ae,model:Q,mug:Ce,i:te,home:ge,outside:ee,slot:q.bed,arm:Q.getObjectByName("pet_arm"),gait:0,facing:0})}U(!!j,c||!j&&(!T||k)),T=!0}function U(N,j=!1){R(N?"walkOut":"walkHome");for(let K of g){let{root:k,i:te}=K,q=k.position;!N&&K.mug&&(K.mug.removeFromParent(),Bi(K.mug),K.mug=null),k.userData.action=y,k.scale.setScalar(.78),q.y=0;let ae=N?f.barDoor:K.home,Q=N||!b?q:f.barDoor;if(K.path=j?[]:_r(a,Q,ae).slice(),Q!==q&&(K.path.push(Q),K.leaping=!0,K.model.rotation.set(0,0,0),q.copy(K.seat),q.y=.61*f.bar.scale.x),K.delay=j?0:te*.14,N){let ee=f.bar.scale.x,ge=f.bar.position;K.seat=Za(ge.x+vh[te]*ee,ge.z),K.step=Za(K.seat.x,ge.z+1.57*ee),K.path.unshift(K.step)}j&&G(K,N)}N||(b=null,w?.removeFromParent(),w=null)}function V(N,j,K){let k=f.bar.scale.x;N.jump=Math.min(1,(N.jump||0)+j/.43);let te=K?N.jump:1-N.jump,q=N.root.position;q.lerpVectors(N.step,N.seat,te),q.y=k*(.61*te+1.19*Math.sin(Math.PI*te)),N.root.scale.setScalar(.78+(.707*k-.78)*te),N.model.position.y=0,!(N.jump<1)&&(N.jump=0,N.leaping=!1,K&&G(N,!0))}function G(N,j){let{root:K,model:k}=N;if(N.path=[],K.rotation.set(0,0,0),k.position.set(0,0,0),k.rotation.set(0,0,0),N.arm.rotation.z=-.48,j){let te=f.bar.scale.x;K.userData.action="sit",K.position.copy(N.seat).y=.61*te,K.scale.setScalar(.707*te),N.mug.visible=!0,N.mug.position.set(.26,.657,.65);return}K.userData.action="sleep",N.outside?(K.position.copy(N.home),K.scale.setScalar(.81),K.rotation.y=N.i%2?-.27:.27,Mh(K,N.i,!1)):(f.room.beds.children[N.slot].add(K),K.position.set(0,0,0),K.scale.setScalar(1)),k.scale.setScalar(.83),N0(k,m[N.i].pet),k.position.set(.033,N.outside?.134:.664,.306),k.rotation.set(-1.247,.06,N.i%2?.22:-.22,"YXZ"),N.fx=t.sleepEffect?.(K,N.outside?.98:1.51)}function W(N,j){let{root:K,model:k,mug:te,i:q}=N,ae=Math.round(vh[q]/.84)%2?1:-1,Q=y==="dance",ee=c?0:Math.sin(j*8+q*.84),ge=c?1:Math.pow(.5-.5*Math.cos(Math.min(v,3.6)*Math.PI/.9),2);K.userData.action=y,k.rotation.z=Q?ee*.218:ae*ge*.116,k.rotation.y=ae*(.14+ge*.22),k.position.y=Q?Math.abs(ee)*.18:Math.max(ee,0)*.049,N.arm.rotation.z=.51*ge,te.position.set(ae*(.283+.183*ge),.692+ge*.487+k.position.y,.636-.083*ge),te.rotation.y=ae>0?Math.PI:0,te.rotation.z=ge*.253}function D(N,j,K){if(M&&C(),y!=="day"&&!(K&&b))if(v+=j,y==="sleep")for(let k of g)k.outside!==K&&(c||(k.model.position.y=(k.outside?.134:.664)+.014*Math.sin(N*2.37+k.i)),k.fx?.tick(N));else if(y==="walkOut"||y==="walkHome"){let k=y==="walkOut",te=!1;for(let q of g)if(q.root.userData.action===y){if((q.delay-=j)>0){te=!0;continue}if(q.leaping||k&&!q.path.length){V(q,j,k),te=!0;continue}v<10&&yo(q,j,3.53)?(te=!0,q.model.position.y=.165*Math.abs(Math.sin(q.gait)),q.model.rotation.z=.09*Math.sin(q.gait)):G(q,k)}te||R(k?"toast":"sleep")}else{for(let k of g)W(k,N);y==="toast"&&v>3.95&&R("dance"),y==="dance"&&v>(c?.2:2.77)&&(x=!0,U(!1,c))}}function H(N,j){p.hidden=!!j||y!=="toast",p.hidden||N(g[0].root.position,1.59*f.bar.scale.x,p)}return{layout:F,tick:D,draw:H,sites:f,get active(){return y!=="day"},get managesPet(){return y!=="day"&&m.some(N=>N.pet===i.pets.active)},get focus(){return b&&y!=="walkOut"&&f.bar},stop(){_.stop(),I(),f.stop(),p.remove()}}}var H0={gardener:[["Hear that little fizz? The soil was thirsty.","\xBFOyes c\xF3mo burbujea? La tierra ten\xEDa sed."],["I count the sprouts on my way back.","De regreso cuento los brotes."],["A drink for the roots, a splash for my toes.","Ag\xFCita para las ra\xEDces y un chapuz\xF3n para mis patas."],["That tiny leaf was curled up yesterday!","\xA1Ayer esa hojita estaba enrollada!"]],farmhand:[["The hens know the sound of my scoop.","Las gallinas reconocen el ruido de mi pala."],["One of the eggs is still warm!","\xA1Uno de los huevos sigue calientito!"],["A little grain here, a little grain there.","Un poquito de grano aqu\xED y otro poquito all\xE1."],["I say good morning to every beak.","A cada piquito le doy los buenos d\xEDas."]],harvester:[["Give it a twist. There it goes!","Dale una vueltecita. \xA1Ya sali\xF3!"],["I save the soft ones for the top.","Los m\xE1s suavecitos van hasta arriba."],["Can you smell that basket from there?","\xBFTe llega el olor de la canasta hasta all\xE1?"],["One more row and it\u2019s back to the crate.","Una fila m\xE1s y regreso al caj\xF3n."]],fisher:[["Shh. See those little rings?","Silencio. \xBFVes esos circulitos?"],["That one leapt right over my hat!","\xA1Ese salt\xF3 por encima de mi sombrero!"],["I let the tiny ones swim home.","A los chiquitos los dejo volver a casa."],["A tug, a wiggle, then I reel it in.","Un jaloncito, un meneo y recojo el hilo."]],cook:[["Ready? Watch this flip!","\xBFTodo listo? \xA1Mira c\xF3mo le doy la vuelta!"],["The first pancake is always a funny shape.","El primer hot cake siempre sale chueco."],["I can hear the butter singing.","Oigo cantar a la mantequilla."],["I saved you the crispy edge.","Te guard\xE9 la orillita dorada."]],accountant:[["I check the numbers twice before I stamp.","Reviso las cuentas dos veces antes de sellar."],["My stamp makes the best little thump.","Me encanta c\xF3mo suena mi sello."],["Even a single carrot gets its own line.","Hasta una zanahoria tiene su propio rengl\xF3n."],["I keep the receipts in date order.","Guardo los recibos por fecha."]],happy:[["I\u2019ve got a spring in my step today!","\xA1Hoy ando de muy buen humor!"],["I like working with this crew.","Me gusta trabajar con este equipo."],["That carrot hit the spot.","Esa zanahoria me cay\xF3 de maravilla."]],hungry:[["My tummy is louder than the waves.","Mi panza suena m\xE1s fuerte que las olas."],["Could I have a carrot, please?","\xBFMe das una zanahoria, por favor?"],["Time for a snack before I work again.","Necesito comer algo antes de volver a trabajar."]],unpaid:[["We were short on carrots for my pay.","Nos faltaron zanahorias para mi sueldo."],["I\u2019m off today. Let\u2019s save up for tomorrow.","Hoy descanso. Vamos a ahorrar para ma\xF1ana."],["A lesson could help cover our wages.","Una lecci\xF3n nos ayudar\xEDa a pagar los sueldos."]],tired:[["Just stretching my paws for a bit.","Nom\xE1s estoy estirando las patitas."],["Whew! That was quite a trip.","\xA1Uf! Estuvo largo el recorrido."],["A moment in the shade sounds good.","Se antoja un ratito a la sombra."]],monday:[["Monday already? Better check the mail.","\xBFYa es lunes? Hay que revisar el correo."],["The otter brought the weekly bill.","La nutria trajo la cuenta de la semana."],["Have you seen that little gold badge?","\xBFViste esa plaquita dorada?"]],morning:[["The grass is still damp.","El pasto sigue h\xFAmedo."],["Up before the gulls today!","\xA1Hoy me levant\xE9 antes que las gaviotas!"]],day:[["The sunshine feels good on my back.","Qu\xE9 rico se siente el sol en la espalda."],["Those clouds look like little buns.","Esas nubes parecen panecitos."]],evening:[["Let\u2019s count stars after this.","Al rato contamos estrellas."],["The sea breeze is cooler now.","Ya refresc\xF3 la brisa del mar."]],lesson:[["You did a lesson! Teach me something?","\xA1Terminaste una lecci\xF3n! \xBFMe ense\xF1as algo?"],["I heard you\u2019ve been practicing. Nice work!","Me contaron que estuviste practicando. \xA1Muy bien!"],["You studied, I worked. What a team!","T\xFA estudiaste y yo trabaj\xE9. \xA1Qu\xE9 equipo!"]],collector:[["Good day! May I show you your bill?","\xA1Buen d\xEDa! \xBFTe muestro tu cuenta?"],["I kept the paperwork dry all the way here.","Cuid\xE9 que no se mojaran los papeles en el viaje."],["Would you like to check the figures together?","\xBFRevisamos las cuentas juntos?"]],late:[["Ahem. This bill is overdue.","Ejem. Esta cuenta ya se venci\xF3."],["That late fee is giving me a headache.","Ese recargo me da dolor de cabeza."],["Let\u2019s settle this before another trip.","Hay que pagar antes de mi pr\xF3xima visita."]],paid:[["Your accountant paid. Everything balances!","Tu contador ya pag\xF3. \xA1Todo cuadra!"],["A tidy ledger! I could hug your accountant.","\xA1Qu\xE9 cuentas tan claras! Abrazar\xEDa a tu contador."],["Please thank your accountant for me.","Dale las gracias a tu contador de mi parte."]]},bh=[[["How\u2019s your round going?","\xBFC\xF3mo va tu recorrido?"],["Nearly there! And yours?","\xA1Ya casi acabo! \xBFY t\xFA?"]],[["Race you home later?","\xBFAl rato echamos carreritas?"],["Last one back does the dishes!","\xA1Quien llegue al final lava los platos!"]],[["Save me a spot in the shade.","Gu\xE1rdame un lugar a la sombra."],["Right under the pink tree!","\xA1Debajo del \xE1rbol rosa!"]],[["Did you hear that gull?","\xBFO\xEDste esa gaviota?"],["I thought that was you!","\xA1Pens\xE9 que eras t\xFA!"]]];function lf(s,e,t){if(s.job==="collector"){let i=window.POCO_JOBS.tax();return i.late?"late":!i.total&&i.history[0]?.by==="accountant"?"paid":"collector"}let n=window.POCO_PETS;return n.mood(n.find(e,s.pet),t.today()).missed?"hungry":s.today==="broke"?"unpaid":s.off||s.root.userData.laps%3===2?"tired":"happy"}function cf(s,e,t){let n=lf(s,e,t),i=new Date,r=[s.job,n];s.job!=="collector"&&(i.getDay()===1&&r.push("monday"),e.day?.earned&&r.push("lesson"),r.push(i.getHours()<11?"morning":i.getHours()<18?"day":"evening"));let o=n!=="happy"?n:s.turns%2?r[1+Math.floor(s.turns/2)%(r.length-1)]:s.job;return s.turns++,s.counts[o]=(s.counts[o]||0)+1,H0[o][(s.counts[o]-1)%H0[o].length]}var G0={happy:["Happy","Feliz"],hungry:["Hungry","Con hambre"],tired:["Tired","Con sue\xF1o"],unpaid:["Unpaid","Sin pago"],collector:["Tax collector","Recaudador"],late:["Overdue","Vencido"],paid:["Paid","Pagado"]};function V0({el:s,eco:e,api:t,esc:n,jobs:i}){let r=document.createElement("dialog"),o=document.createElement("div"),{two:a,bilingual:l}=t,c=window.POCO_PETS;r.className="work-card",r.setAttribute("aria-labelledby","crew-title"),o.className="work-voice",o.setAttribute("role","status"),o.hidden=!0,s.append(r,o);let h,u,f=0,d=0,p=([x,S])=>{o.innerHTML=n(x)+(l?"<small lang=es>"+n(S)+"</small>":""),o.hidden=!1},_=(x,S,T,R="")=>'<button type="button" data-work="'+x+'" '+R+">"+n(a(S,T))+"</button>",m=()=>_("back","Cancel","Cancelar");function g(){let x=h,S=lf(x,e,t),T=x.job==="collector",R=T?a(...G0.collector):a(x.en,x.es),I=a(...G0[S]),F=T||S==="hungry"?"":" \xB7 "+a("Fed","Ya comi\xF3"),X=i.report(1)[0],C=X?.date===t.today()&&X.lines.slice().reverse().find(D=>D.pet===x.pet&&D.job===x.job),U=T&&i.tax().total,V=T?a(U+" carrots due",U+" zanahorias por pagar"):a(x.wage+" carrots/day",x.wage+" zanahorias al d\xEDa"),G=T?"":C?a(C.en,C.es):a("Waiting for the next shift","En espera del pr\xF3ximo turno"),W=_("talk","Talk","Platicar")+(T?_("bill","View bill","Ver cuenta"):_("feed","Feed","Alimentar")+_("change","Change job","Cambiar trabajo")+_("fire","Fire","Despedir"));r.innerHTML=`<header><img width="54" height="54" alt="" src="art/items/${T?"tax_collector":"job_"+n(x.job)}.png"><div><strong id="crew-title">${n(R)}</strong>
      <div class="work-stats">${n(T&&S==="collector"?V:I+F)}${T&&S==="collector"?"":"<br>"+n(V)}</div></div>
      <button type="button" data-work="close" aria-label="${a("Close","Cerrar")}">\xD7</button></header>
      ${G?"<p><b>"+a("Today","Hoy")+"</b> "+n(G)+"</p>":""}<div class="work-options">${W}</div>`,r.append(o)}function y(){h=null,o.hidden=!0,s.append(o),r.close(),s.classList.remove("talking-to-crew")}function M(x){h=x,u=null,delete o.dataset.chat,g(),p(cf(x,e,t)),s.classList.add("talking-to-crew"),r.showModal()}r.oncancel=x=>{x.preventDefault(),y()},r.onclick=x=>{let S=x.target.closest("button"),T=h;if(!T)return;if(!S){let F=r.getBoundingClientRect();(x.clientX<F.left||x.clientX>F.right||x.clientY<F.top||x.clientY>F.bottom)&&y();return}let R=S.dataset.work,I=r.querySelector(".work-options");if(R==="close")return y();if(R==="back")return g();if(R==="talk")return p(cf(T,e,t));if(R==="bill")return y(),i.taxPage();if(R==="feed"){let F=c.types.get(T.pet).meal,X=c.find(e,T.pet),{missed:C,reserve:U}=c.mood(X,t.today());if(!C&&U>=c.capacity(e))return p(["I\u2019m full. Thanks for checking!","Ya com\xED. \xA1Gracias por preguntar!"]);if(e.carrots<F)return p(["We need a few more carrots.","Nos faltan unas zanahorias."]);I.innerHTML=_("meal",(C?"Feed":"Stock a meal")+" \xB7 "+F+" carrots",(C?"Dar de comer":"Guardar comida")+" \xB7 "+F+" zanahorias")+m()}else if(R==="meal"){if(c.feed(e,T.pet,t.today(),1)){t.save(),g(),p(["Thanks for the carrots!","\xA1Gracias por las zanahorias!"]);let F=s.querySelector('[data-eco="warning"]');if(F){let X=c.warning(e,t.today(),a);X?F.textContent=X:F.remove()}}}else if(R==="fire")I.innerHTML=_("confirm","End this job?","\xBFTerminar este trabajo?")+m();else if(R==="confirm")y(),i.fire(T.pet);else if(R==="change"){let F=i.jobs.filter(X=>!i.why(X.id));if(!F.length)return p(["There are no open jobs right now.","Ahorita no hay vacantes."]);I.innerHTML=F.map(X=>_("assign",X.en+" \xB7 "+X.wage,X.es+" \xB7 "+X.wage,'data-role="'+n(X.id)+'"')).join("")+m()}else if(R==="assign"){let F=i.jobs.find(X=>X.id===S.dataset.role);I.innerHTML=_("start",F.en+" \xB7 Pay "+F.wage+" carrots now",F.es+" \xB7 Pagar "+F.wage+" zanahorias ahora",'data-role="'+n(F.id)+'"'+(e.carrots<F.wage?" disabled":""))+m()}else if(R==="start"){let F=S.dataset.role;if(i.why(F)||!i.team().workers.some(X=>X.pet===T.pet&&X.job===T.job))return y();y(),i.fire(T.pet)&&!i.hire(T.pet,F)&&i.page()}};function v(x,S){u=[x,S],f=4.8,d=(d+1)%bh.length,o.dataset.chat="first",p(bh[d][0])}function b(x,S,T){if(!h&&!u)return;if(u){if(f-=T,f<=0||S){u=null,o.hidden=!0,delete o.dataset.chat;return}f<2.4&&o.dataset.chat==="first"&&(o.dataset.chat="reply",p(bh[d][1]))}let R=h||u[f<2.4?1:0];x(R.root.position,R.job==="collector"?2.15:1.62,o)}function w(){u=null,delete o.dataset.chat,h&&y(),o.hidden=!0}return{open:M,reset:w,draw:b,banter:v,dialog:r,get active(){return h},get pair(){return u},stop(){w(),r.remove(),o.remove()}}}var db=(s,e)=>new B(s,0,e),W0={farmhand:[-3.8,1.8],gardener:[3.9,2.1],harvester:[-2.4,3.5],accountant:[-3.15,-.23],cook:[3.22,-.18]};function X0({world:s,api:e,eco:t,map:n,obstacles:i,dock:r,pet:o,makePet:a,reduce:l,el:c,esc:h,player:u,bBody:f}){let d=window.POCO_JOBS;if(!d)return;let p=new Je,_=[],m=[],g=new Set;p.name="crew",s.add(p);let y=V0({el:c,eco:t,api:e,esc:h,jobs:d}),M=d.beds&&z0({world:s,api:e,jobs:d,eco:t,pet:o,people:_,map:n,makePet:a,reduce:l,el:c,esc:h,obstacles:i,collector:()=>b?.destination}),v,b,w=!0,x=7,S=!1,T=d.onChange(({type:q})=>{q!=="seen"&&(w=!0,window.POCO_SHOP?.warning?.(c))}),R=window.POCO_CROPS?.onChange(({type:q})=>{["unlock","plot","harvest","day"].includes(q)&&(w=!0)}),I=document.createElement("button");I.type="button",I.hidden=!0,I.className="isl-btn tax-tag",I.title=e.two("Taxes","Impuestos"),I.setAttribute("aria-label",I.title),I.innerHTML=xr("taxes"),I.onclick=()=>d.taxPage(),c.append(I);function F(q,ae){let Q=b?.destination;return Q&&Math.abs(q-Q.x)<1.45&&ae<Q.z&&ae>Q.z-3.6?!1:m.every(ee=>Math.hypot(ee.x-q,ee.z-ae)>1.46)}function X(q,ae){let Q=db(q,ae);return m.push(Q),Q}function C(q,ae){return n.allowed(q,ae,{r:.61})&&F(q,ae)&&!i.some(Q=>!Q.layer&&Q.z>ae&&Q.z-ae<3.35&&Math.abs(Q.x-q)<(Q.field||Q.item?Q.footprint+.16:Q.r+.63))}function U(q,ae){let Q;for(let ee=0;ee<=8;ee++)for(let ge=0;ge<Math.max(1,8*ee);ge++){let Se=ge*Math.PI/(4*ee||1),Ce=q+Math.sin(Se)*ee*.68,le=ae+Math.cos(Se)*ee*.68;if(C(Ce,le))return X(Ce,le);!Q&&F(Ce,le)&&n.allowed(Ce,le,{r:.46})&&(Q=[Ce,le])}if(Q)return X(...Q)}function V({job:q,spot:ae}){if(ae==="dock")return X(r.x-.48,r.z-2.19);let Q=t.farm?.pens,ee=ae==="fields"?i.filter(ge=>ge.field):ae==="farm"?i.filter(ge=>ge.item&&Q?.[ge.item.id]):[];for(let ge of[.71,1.17,1.63])for(let Se of ee){let Ce=Se.footprint+ge;for(let le of[.56,-.56,0,1.1,-1.1,1.65,-1.65,2.2,-2.2,Math.PI]){let de=(Se.item?.rot||0)+le,ue=Se.x+Math.sin(de)*Ce,Ie=Se.z+Math.cos(de)*Ce;if(C(ue,Ie))return X(ue,Ie)}}return ae==="house"&&!C(...W0[q])?U(4.78,-.12):U(...W0[q])}function G(){for(let q=i.length-1;q>=0;q--)i[q].crew&&i.splice(q,1)}function W(){G(),y.reset(),p.traverse(q=>{q.userData.jobArt&&(q.geometry.dispose(),q.material.dispose())}),p.clear()}function D(){w=!1;let q=b?.root.position,ae=new Map(_.map(de=>[de.job,de.root.position]));_.length=m.length=0,g.clear(),W(),b=null,M?.layout();let Q=d.team(),ee=Q.workers.length&&Q.manager===t.pets.active?U(1.58,-.15):null;if(v=null,ee){let de=new Je;p.add(de),de.visible=!1,v={root:o,kit:de,anchor:ee,parts:ef(de,"manager"),path:[],gait:0,wait:1.5,index:0,visits:0}}let ge=d.collector()&&(C(-1.36,.68)?X(-1.36,.68):U(5.96,2.42));if(ge){let de=T0();b={...de,job:"collector",turns:0,counts:{},destination:ge,gait:0,facing:ge.x>0?-.28:.22},p.add(de.root)}let Se=R0({group:p,map:n,obstacles:i,eco:t,spot:U,visitor:ge,api:e}),Ce=new Set(d.working().map(de=>de.pet)),le=[];for(let de of Q.workers){let{pet:ue,job:Ie}=de;if(ue===t.pets.active||g.has(ue)||!window.POCO_PETS.find(t,ue))continue;let $e=!Ce.has(ue),qe=$e?U(-2.6,1.07):V({...de,spot:d.jobs.find(ut=>ut.id===Ie).spot});if(!qe)continue;let _t=new Je,Qe=a(ue);_t.name=($e?"off_":"worker_")+Ie,_t.scale.setScalar(.88),_t.add(Qe),p.add(_t);let Ee=!$e&&A0(_t,Ie),He=$e?{}:ef(_t,Ie),pt=$e?[{action:"rest",at:qe,seconds:2,yaw:0}]:Se(Ie,qe),$=ae.get(Ie),Nt=$&&n.clear($.x,$.z)?$:[.49,.28,.68,.85].map(ut=>qe.clone().multiplyScalar(ut)).find(ut=>n.clear(ut.x,ut.z)&&Math.hypot(ut.x-.65,ut.z-1.2)>1&&le.every(we=>ut.distanceToSquared(we)>1.15))||qe;le.push(Nt),_t.position.copy(l||$e?pt[0].at:Nt),_t.userData.laps=0;let dt={...de,root:_t,model:Qe,tool:Ee,parts:He,off:$e,stops:pt,gait:0,turns:0,counts:{},effects:Object.values(He),arm:Qe.getObjectByName("pet_arm")};_.push(dt),g.add(ue)}for(let de of _)nf(de,n,0),de.root.rotation.y=de.facing,$a(de,de.root.userData.action,0);if(b){let de=q||r;b.path=l?[]:_r(n,de,ge),b.root.position.copy(b.path.length?de:ge),b.root.rotation.y=b.facing}}function H(q,ae,Q){let ee=v;if(M?.managesPet)return ee&&(ee.kit.visible=!1),!0;if(!ee)return!1;if(ee.kit.visible=!1,!Q||u.position.lengthSq()>49||!_.length)return ee.target=null,ee.wait=0,ee.path.length=0,!1;if(l)return o.position.copy(ee.anchor),!0;if(ee.wait>0){if(ee.wait-=ae,f.position.y=.025*Math.abs(Math.sin(q*4)),ee.target){let Ce=ee.target.root.position;_o(o,Math.atan2(Ce.x-o.position.x,Ce.z-o.position.z),ae),ee.kit.visible=!0,ee.kit.position.copy(o.position),ee.kit.rotation.copy(o.rotation),ee.parts.clipboard.visible=!0,ee.parts.clipboard.position.set(.205,.48,.419),ee.parts.tick.visible=ee.wait<1.21,ee.parts.tick.position.set(.205,.512,.499),ee.parts.tick.scale.setScalar(Math.min(1,(1.22-ee.wait)*6))}return!0}!ee.path.length&&(!ee.target||ee.checked)&&(ee.target=_[ee.index++%_.length],ee.checked=!1,ee.repath=0);let ge=ee.target.root.position,Se=o.position.distanceTo(ge);return Se<1.53?(ee.wait=1.82,ee.checked=!0,ee.path.length=0,o.userData.checks=++ee.visits,!0):(ee.repath-=ae,ee.repath<=0&&(!ee.path.length||ee.path[0].distanceToSquared(ge)>2.25)&&(ee.path=_r(n,o.position,ge.clone()),ee.repath=1.3),!ee.path.length&&ee.repath>0&&Se>2.5&&(ee.target=null),yo(ee,ae,3.4)&&(f.position.y=.178*Math.abs(Math.sin(ee.gait))),!0)}function N(q,ae,Q,ee){Q&&p.visible&&G();let ge=!Q&&(w||!p.visible);if(ge&&D(),p.visible=!Q,!Q&&M){M.tick(q,ae,ee);for(let Ce of _)Ce.root.visible=!M.active}if(Q||ee)return ge;if(l&&(q=0),b){let Ce=y.active===b,le=!Ce&&yo(b,ae,3.3);Ce&&_o(b.root,0,ae),b.body.position.y=le?.116*Math.abs(Math.sin(b.gait)):.015*Math.sin(q*3),b.body.rotation.z=(le?.071:.023)*Math.sin(le?b.gait:q*2),b.bill.rotation.z=-.21+.24*Math.sin(q*4),b.bill.position.y=.63+.071*Math.sin(q*4)}let Se=y.active?.root.position;if(Se||S)for(let Ce of i)Ce.crew&&(Ce.prop.visible=!Se||Ce.z<=Se.z||Ce.z-Se.z>2||Math.abs(Ce.x-Se.x)>.85);if(S=!!Se,M?.active)return ge;x-=ae;for(let Ce=0;Ce<_.length;Ce++){let le=_[Ce],de=y.pair?.includes(le)&&y.pair[y.pair[0]===le?1:0];if(!(Se&&le!==y.active&&le.root.position.distanceToSquared(Se)<1.6)){if(le===y.active||de){let ue=de&&de.root.position;_o(le.root,ue?Math.atan2(ue.x-le.root.position.x,ue.z-le.root.position.z):0,ae),$a(le,"talk",q);continue}if(!(l||le.root.position.distanceToSquared(u.position)>324)){if(yo(le,ae,2.14+Ce*.087))$a(le,"walk",q);else if(le.root.userData.action=le.stop.action,le.elapsed+=ae,$a(le,le.stop.action,q),!le.off&&le.elapsed>=le.stop.seconds){let ue=(le.index+1)%le.stops.length;ue||le.root.userData.laps++,nf(le,n,ue)}if(x<=0&&!y.active&&!y.pair&&le.root.position.distanceToSquared(u.position)<64)for(let ue=0;ue<Ce;ue++){let Ie=le.root.position.distanceToSquared(_[ue].root.position);if(Ie>.85&&Ie<5.76&&!le.off&&!_[ue].off){y.banter(le,_[ue]),x=22;break}}}}}return ge}function j(q){if(!d.badge())return!1;let ae=d.report(1)[0]?.lines,Q=["accountant","harvester","gardener","farmhand","fisher","cook"].map(ee=>ae?.find(ge=>ge.job===ee&&ge.status==="worked")).find(Boolean)||ae?.[0];return Q?(q(h(Q.en)+" Tap me for the report.",h(Q.es)+" T\xF3came para ver el informe.",6500),!0):!1}function K(q){let ae,Q=1/0;for(let ge of b?[..._,b]:_){if(!ge.root.visible)continue;let Se=q.intersectObject(ge.model||ge.root,!0)[0];Se&&Se.distance<Q&&(ae=ge,Q=Se.distance)}let ee=q.intersectObject(o,!0)[0];return o.visible&&ee&&ee.distance<Q&&(v||d.badge())?(d.page(),!0):ae?(y.open(ae),!0):!1}function k(q,ae,Q){I.hidden=!!ae||!b||!!b.path.length,I.hidden||q(b.root.position,2.08,I),y.draw(q,ae,Q),M?.draw(q,ae)}function te(){M?.stop(),T(),R?.(),I.remove(),W(),y.stop()}return D(),{card:y,evening:M,get managesPet(){return!!M?.managesPet},patrol:H,working:g,free:F,tick:N,report:j,pick:K,draw:k,stop:te}}var fb={kitten:[["I saved you the sunny spot.","Te guard\xE9 el lugar soleado."],["That leaf moved first!","\xA1Esa hoja se movi\xF3 primero!"],["My purr sounds like a tiny boat.","Mi ronroneo suena como un barquito."]],puppy:[["I found our old footprints!","\xA1Encontr\xE9 nuestras huellas!"],["Race you to the door?","\xBFCorremos hasta la puerta?"],["My tail says hello too!","\xA1Mi cola tambi\xE9n te saluda!"]],fox:[["I can hear a beetle walking.","Oigo caminar a un escarabajo."],["I know a shortcut through the flowers.","Conozco un atajo entre las flores."],["Can you see my tail? I\u2019m hiding!","\xBFVes mi cola? \xA1Estoy jugando a las escondidas!"]],panda:[["I like my naps in pairs.","Me gustan las siestas de dos en dos."],["Let\u2019s have a picnic in the shade.","Hagamos un picnic a la sombra."],["I tried to hug a whole tree!","\xA1Intent\xE9 abrazar un \xE1rbol entero!"]],penguin:[["My best dance is a waddle.","Mi mejor baile es el balanceo."],["I brought you a smooth pebble.","Te traje una piedrita lisa."],["The waves are clapping for us!","\xA1Las olas nos aplauden!"]],hamster:[["I keep treasures in my cheeks.","Guardo tesoros en mis mejillas."],["I counted my steps. I lost count!","Cont\xE9 mis pasos. \xA1Perd\xED la cuenta!"],["A seed! Just my size.","\xA1Una semilla! Justo de mi tama\xF1o."]],frog:[["Listen! The pond is singing.","\xA1Escucha! El estanque canta."],["One hop or two?","\xBFUn salto o dos?"],["I practice my songs in the rain.","Practico mis canciones bajo la lluvia."]],duckling:[["Follow my little webbed feet!","\xA1Sigue mis patitas de pato!"],["A puddle is a tiny lake.","Un charco es un laguito."],["I quacked and the sea answered.","Hice cuac y el mar me contest\xF3."]],redpanda:[["My tail doubles as a blanket.","Mi cola tambi\xE9n sirve de manta."],["I can balance on one paw!","\xA1Puedo sostenerme en una patita!"],["Let\u2019s climb up to the breeze.","Subamos para sentir la brisa."]],koala:[["I dream in shades of green.","Sue\xF1o en tonos verdes."],["This branch is my armchair.","Esta rama es mi sill\xF3n."],["I woke up just for you!","\xA1Me despert\xE9 solo para verte!"]],dragon:[["My hiccups make sparks!","\xA1Mi hipo echa chispas!"],["I\u2019m guarding a treasure. It\u2019s a shell.","Cuido un tesoro. Es una concha."],["I warmed up the sand for us.","Calent\xE9 la arena para los dos."]],unicorn:[["A rainbow tickled my nose!","\xA1Un arco\xEDris me hizo cosquillas en la nariz!"],["My hooves can tap out a tune.","Mis cascos tocan una melod\xEDa."],["I caught a sunbeam on my horn.","Atrap\xE9 un rayo de sol con mi cuerno."]],cloudsheep:[["Do I look like that cloud?","\xBFMe parezco a esa nube?"],["Count me if you can\u2019t sleep.","Cu\xE9ntame si no puedes dormir."],["The wind just combed my wool!","\xA1El viento me pein\xF3 la lana!"]],starjelly:[["I glow when you\u2019re near.","Brillo cuando est\xE1s cerca."],["I float to the rhythm of the tide.","Floto al ritmo de la marea."],["I found my star in the sea.","Encontr\xE9 mi estrella en el mar."]],mushroom:[["My cap is an umbrella for ants.","Mi sombrero es un paraguas para hormigas."],["I grew a little in the rain!","\xA1Crec\xED un poquito con la lluvia!"],["The moss told me a secret.","El musgo me cont\xF3 un secreto."]]};function Mo(s,e,t){let n=(e.scene.getObjectByName("pet_"+s)||t?.scene.getObjectByName("pet_"+s)||e.scene.getObjectByName("pet_bunny")).clone();for(let i of n.children)i.name=i.userData.pivot||i.userData.name;return n}function Y0(s,e,t){let n=new Je,i=Mo(s,e);n.name="guide",n.position.set(-3.24,0,.1);let r={x:n.position.x,z:n.position.z,r:1.28},o=i.getObjectByName("pet_earL"),a=i.getObjectByName("pet_earR"),l=i.getObjectByName("pet_arm");i.position.y=.15,i.rotation.set(-.15,.32,0,"YXZ");let c=new ht(new Fn(1,24,12),new Ht({color:16758346}));c.scale.set(.83,.15,.74),c.position.y=.06,n.add(c,i);function h(f,d){let p=t?0:Math.sin(f*3);i.scale.y=.91+.018*p,o.rotation.z=.11+.08*p,a.rotation.z=-o.rotation.z,l.rotation.z=d&&!t?Math.sin(f*9)*.35:0}function u(f){let d=f.x-r.x,p=f.z-r.z,_=Math.hypot(d,p);_<r.r&&(f.x=r.x+(_?d/_:1)*r.r,f.z=r.z+p/(_||1)*r.r)}return{root:n,obstacle:r,tick:h,avoid:u}}function pb(s,e,t,n){if(!s.pets.stones)return;let i=window.ISLAND_CATALOG.items.find(o=>o.id==="memorial"),r=[];for(let o=-1;o<=4&&s.pets.stones;o++)for(let a of[-1.5,-2.5,2.5,3.5,-3.5,4.5,-4.5])!e.allowed(a,o,i)||!s.pets.stones||(r.push({id:i.id,uid:"stone"+Date.now().toString(36)+"-"+r.length,x:a,z:o,rot:0}),s.pets.stones--);s.pets.stones=0,s.placed.push(...r),r.length&&t.rebuild(),n.save()}function q0(s,e){let[t,n,i]={parrot:[.14,1.08,.294],ajo:[.21,1.02,.403],frog:[.25,1.268,.273],penguin:[.15,.977,.378],panda:[.15,.977,.38],puppy:[.15,.977,.38]}[e]||[.15,.974,.351];for(let r of[-1,1]){let o=new ht(new Fn(1,10,6),new Ht({color:5449798}));o.name="worried",o.position.set(r*t,n,i),o.scale.set(.064,.015,.018),o.rotation.z=-.48*r,s.add(o)}}function mb(s){let e=new no;e.moveTo(0,-.1),e.bezierCurveTo(-.22,.04,-.075,.17,0,.065),e.bezierCurveTo(.075,.17,.22,.04,0,-.1);let t=new ht(new xa(e,8),new Ht({color:16724090,side:fn}));return t.name="happy-heart",s.add(t),t}function $0({player:s,pet:e,obstacles:t,dock:n,el:i,esc:r,eco:o,api:a,bBody:l,earL:c,earR:h,arm:u,map:f,furniture:d,world:p,characters:_,extras:m,shade:g,reduce:y}){let M=window.POCO_PETS,{active:v,owned:b}=o.pets;pb(o,f,d,a);let w=D=>M.mood(D,a.today()).missed>0,x=w(M.find(o,v));x&&q0(l,v);let S=!x&&mb(l),T=new Je;T.name="resting",p.add(T);let R=D=>{let H=Mo(D,_,m);return H.traverse(g),H},I=X0({player:s,bBody:l,world:p,api:a,eco:o,map:f,pet:e,makePet:R,reduce:y,obstacles:t,dock:n,el:i,esc:r}),F=[];function X(){T.clear(),F=[];let D=[[-2.6,-.7],[2.9,-.55],[-4.1,-.16],[4.5,.35],[-2.9,1.45],[3.5,1.8]];for(let H of b){if(F.length>=Math.min(3,6-(I?.working.size||0)))break;if(H.id===v||I?.working.has(H.id))continue;let N=D.findIndex(([k,te])=>f.allowed(k,te,{r:.83})&&(!I||I.free(k,te)));if(N<0)break;let j=R(H.id),K=w(H);K&&q0(j,H.id),j.scale.multiplyScalar(.78),j.name="resting_"+H.id,T.add(j),F.push({model:j,sad:K,center:D.splice(N,1)[0]})}}X();let C=["duckling","penguin","dragon","starjelly","parrot"].includes(v),U=["frog","bunny","hamster","puppy"].includes(v),V=C?5:U?3.8:2.6;function G(D,H,N,j,K,k){if((I?.tick(D,K,j,k)||!j&&!T.visible)&&X(),T.visible=!j,F.forEach(({model:Q,sad:ee,center:ge},Se)=>{if(!Q.visible||a.bedtime&&(Q.userData.settled||(Q.position.set(ge[0],0,ge[1]),Q.userData.settled=!0),a.bedtime.rest(Q,Se+1)))return;let Ce=y?0:D*(ee?.35:.68)+Se*2,le=y?0:Math.abs(Math.sin(Ce*10));Q.position.set(ge[0]+.34*Math.sin(Ce),le*(ee?.022:.071),ge[1]+.16*Math.cos(Ce)),Q.rotation.y=Math.cos(Ce)*1.23,Q.rotation.x=ee?.18:0}),l.rotation.z=l.rotation.x=0,S&&(S.visible=!1),H||a.bedtime?.main)return;if(x){l.rotation.x=.17,l.position.y*=.25,c.rotation.x=h.rotation.x=-.57,u.rotation.z=-.97;return}let te=(D+1)%6,q=Math.sin(te*Math.PI*2),ae=te<2;N&&!y&&(l.rotation.z=ae?q*.113:Math.sin(D*V)*.044,v==="starjelly"?l.position.y=.15+.12*Math.sin(D*V):ae&&(l.position.y=Math.abs(q)*(U?.31:.104)),c.rotation.z=-(h.rotation.z=(C?.38:.14)*Math.sin(D*V*(ae?2:1))),ae&&(u.rotation.z=.15+q*.62)),(ae||y)&&(S.visible=!0,S.position.set(.51,1.33+(y?0:te*.19),.18),S.scale.setScalar(y?.85:Math.sin(te*Math.PI/2)))}function W(D){if(x)return D("I\u2019m hungry. Carrots, please!","Tengo hambre. \xA1Zanahorias, por favor!");if(I?.report(D))return;let H=fb[v];if(H)return D(...H[Math.floor(Math.random()*H.length)],4200);D("Welcome home!","\xA1Ya estamos en casa!",3200)}return{crew:I,greet:W,tick:G,speed:x?.55:1}}var Z0={read:["I found a story about a tiny boat.","Encontr\xE9 un cuento sobre un barquito."],cushion:["I curled up on a soft cushion.","Me acurruqu\xE9 en un coj\xEDn suave."],quilt:["I dreamed of stars under my quilt.","So\xF1\xE9 con estrellas bajo mi colcha."],sit:["I rested my paws and watched the clouds.","Descans\xE9 las patitas y mir\xE9 las nubes."],sleep:["I napped in the hammock. So comfy!","Dorm\xED en la hamaca. \xA1Qu\xE9 c\xF3moda!"],swing:["My ears flew up on the swing!","\xA1Mis orejas volaron en el columpio!"],bounce:["One more jump and I'll touch a cloud!","\xA1Un salto m\xE1s y toco una nube!"],slide:["Wheee! Can I go again?","\xA1Yuju! \xBFMe puedo lanzar otra vez?"],look:["I found a new favorite spot to sit and wonder.","Encontr\xE9 un rinc\xF3n para sentarme a so\xF1ar."],dance:["My little paws made up a new dance.","Mis patitas inventaron un baile."],splash:["I splashed water all the way up to my ears!","\xA1Me salpiqu\xE9 hasta las orejas!"],play:["The wind took my kite out to play!","\xA1El viento se llev\xF3 mi papalote a jugar!"],paint:["I painted a sunset the color of carrots.","Pint\xE9 un atardecer color zanahoria."],eat:["Crunch, crunch! The sweetest carrot ever.","\xA1Croc, croc! La zanahoria m\xE1s dulce de todas."]};function j0({player:s,pet:e,book:t,arm:n,earL:i,earR:r,bBody:o,api:a,visit:l,eco:c,furniture:h,map:u,reduce:f,turn:d}){let p=new B,_=new B,m=e.scale.clone();t&&(o.add(t),t.position.set(0,.34,.39),t.rotation.x=-.57);let g,y=0,M=null,v,b,w,x;function S(C=!1){if(y=0,C||(x=null),t&&(t.visible=!1),g&&(g.visible=!1),!!M){if(M.def.use==="swing"&&M.anim&&(M.anim.rotation.x=M.rx),e.rotation.x=e.rotation.z=e.position.y=o.position.y=n.rotation.z=0,e.scale.copy(m),C&&e.position.distanceTo(s.position)>4){let U=v?.length?v[v.length-1]:M.approach,V=U&&u.clear(U.x,U.z)?U:e.position;x=u.route(V,s.position.clone()),V!==e.position&&x.push(V)}M=null}}function T(C,U){if(l)return;let V=c.diary||(c.diary=[]),G=c.pets?.active;if(V.some(K=>K.id===C&&(!K.pet||K.pet===G)))return;let W=u.rect&&{sleep:"quilt",sit:"cushion"}[U],[D,H]=Z0[W||U],N=new Date,j=new Date(N.getTime()-N.getTimezoneOffset()*6e4).toISOString().slice(0,10);V.push({date:j,id:C,en:D,es:H,pet:G}),a.save(),a.toast(a.two("New diary page","Nueva p\xE1gina del diario"))}function R(C){let{def:U,root:V,anim:G,rx:W}=M,D=f?0:Math.sin(C*4),H=Math.abs(D),N=V.rotation.y,j=0,K=0,k=0,te=N;switch(n.rotation.z=e.rotation.x=e.rotation.z=0,U.use){case"sit":U.seat?(K=U.seat,k=.16):U.id==="bench"?K=.47:U.id!=="picnic"&&(k=U.r+.48,te+=Math.PI),e.scale.y=m.y*.85,e.rotation.x=-.12;break;case"sleep":if(u.rect){K=1.13,k=.49,te+=Math.PI/2,e.scale.y=m.y*.76,e.rotation.z=-1.43+D*.025;break}j=.6,K=.58,e.scale.y=m.y*.8,e.rotation.z=1.25+D*.025;break;case"read":k=1.32,e.rotation.x=.15+D*.05,n.rotation.z=-1.4+D*.12,t.visible=C>0,t.rotation.z=D*.055;break;case"swing":{let q=D*.47,ae=G?.position.y||2;G&&(G.rotation.x=W+q),K=ae-(ae-.55)*Math.cos(q),k=-(ae-.55)*Math.sin(q),e.rotation.x=q,e.scale.y=m.y*.81;break}case"bounce":K=.48+1.65*(1-(1-H)**2),n.rotation.z=H;break;case"slide":{let q=f?.5:Math.min(1,C/2.7);k=-.65+1.95*q,K=1.36*(1-q),e.rotation.x=-.22;break}case"splash":K=(U.id==="pond"?0:.48)+H*.27,n.rotation.z=D*.7;break;case"dance":k=U.r+.42,te+=f?0:C*2,K=H*.19,e.rotation.z=D*.18;break;case"play":k=U.r+.48,te+=Math.PI+D*.5,K=H*.38,n.rotation.z=H;break;case"look":k=U.r+.51,te+=Math.PI,e.rotation.x=-.22,e.rotation.z=D*.12;break;case"paint":k=U.r+.36,te+=Math.PI,n.rotation.z=D*.85;break;case"eat":k=U.r+.15,te+=Math.PI,e.rotation.x=.62+H*.18;break}return p.set(j,K,k).applyAxisAngle(I,N).add(V.position),te}let I=new B(0,1,0);function F(C,U){let V=C[C.length-1];_.subVectors(V,e.position);let G=_.length();return G<.12?C.pop():(e.position.addScaledVector(_,Math.min(1,U*5/G)),d(e,Math.atan2(_.x,_.z),U*12),o.position.y=f?0:Math.abs(Math.sin(y*11))*.23,y+=U),!0}function X(C,U,V){if(a.bedtime?.main)return(M||x)&&S(),o.position.y=0,i.rotation.x=r.rotation.x=-.54,n.rotation.z=-.34,y=0,a.bedtime.rest(e,0);if(V&&M&&S(!0),x?.length)return F(x,C),x.length||(y=0),!0;if(V)return y=0,!1;if(!M){if(y+=U,y<8||!h.entries.length)return!1;let G=h.entries.filter(H=>Z0[H.def.use]&&(H.def.use!=="read"||u.clear(H.item.x+Math.sin(H.root.rotation.y)*1.32,H.item.z+Math.cos(H.root.rotation.y)*1.32))),W=G.filter(H=>H!==w),D=W.length?W:G;if(M=D[Math.floor(Math.random()*D.length)],!M)return!1;!l&&c.farm?.pens[M.def.id]?.stock&&(g||(g=h.itemModel({id:"feed",cat:"farm",r:.3}),g.position.set(0,.12,.47),g.scale.setScalar(.84),o.add(g)),g.visible=!0),w=M,b=0,R(0),n.rotation.z=e.rotation.x=e.rotation.z=0,e.scale.copy(m),v=u.route(e.position,p.clone().setY(0)),M.approach=v[0],v.unshift(p.clone()),o.position.y=0}return v.length?F(v,C):(b||(T(M.def.id,M.def.use),l||a.note?.("use")),b+=U,g&&b>1.5&&(g.visible=!1),o.position.y=0,d(e,R(b),C*10),e.position.copy(p),i.rotation.x=r.rotation.x=M.def.use==="sleep"?-.9:0,b>=5.5&&S(!0),!0)}return{tick:X,stop:S,get active(){return M}}}var gb=[["goby","Bubble goby","Gobio burbuja"],["sardine","Silver sardine","Sardina plateada"],["minnow","Mint minnow","Charal de menta"],["puffer","Pufferfish","Pez globo"],["clownfish","Clownfish","Pez payaso"],["angel","Angelfish","Pez \xE1ngel"],["parrotfish","Parrotfish","Pez loro"],["tuna","Starry tuna","At\xFAn estrellado"],["koi","Cherry koi","Koi cereza"],["moonfish","Golden moonfish","Pez luna dorado"]].map(([s,e,t],n)=>({id:s,en:e,es:t,weight:10-n}));function xb(){let s=window.POCO_SHOP?.fish?.length?window.POCO_SHOP.fish:gb,e=s.map(n=>Number(n.weight??n.w)||{common:12,uncommon:6,rare:3,epic:2,legendary:1}[n.rarity]||12/Math.max(1,Number(n.rarity)||1)),t=Math.random()*e.reduce((n,i)=>n+i);for(let n=0;n<s.length;n++)if((t-=e[n])<=0)return s[n];return s[0]}function K0({el:s,scene:e,player:t,eco:n,api:i,reduce:r,pause:o,resume:a}){let{two:l}=i,c=document.createElement("div"),h=document.createElement("button");c.className="isle-cast",h.className="isle-bite",h.hidden=c.hidden=!0,h.textContent="!",h.setAttribute("aria-label",l("Catch","Atrapar")),s.append(c,h);let u=new Je,f=new ht(new Os(.013,.035,2.1,8),new an({color:9591610}));f.position.y=1.05,u.add(f),u.position.set(.35,.6,.21),t.add(u);let d=new ht(new Fn(.13,12,8),new an({color:16728406})),p=new ht(new Os(.009,.009,1,6),new an({color:16774863}));e.add(d,p),u.visible=d.visible=p.visible=!1;let _,m=0,g=0,y;function M(){clearTimeout(_),h.hidden=c.hidden=!0,u.visible=d.visible=p.visible=!1,m=0,s.classList.remove("isle-fishing"),t.rotation.y=y}function v(T){M(),a(),T&&i.toast(T)}function b(){if(!m||c.hidden)return;if(performance.now()>m)return w();let T=xb(),R=n.fish||(n.fish={});R[T.id]=(R[T.id]||0)+1,i.note?.("fish"),i.save(),v(l(`Caught! ${T.en}`,`\xA1Atrapado! ${T.es}`))}let w=()=>v(l("It got away!","\xA1Se escap\xF3!"));function x(){!c.hidden||!n.inv?.rod||(o(),s.classList.add("isle-fishing"),y=t.rotation.y,t.rotation.y=-Math.PI/2,g=performance.now(),u.visible=!0,c.hidden=!1,c.innerHTML=`<span>${l("Tap when you see !","Toca cuando veas !")}</span><button>${l("Cancel","Cancelar")}</button>`,c.querySelector("button").onclick=()=>v(),_=setTimeout(()=>{if(!s.isConnected)return M();h.hidden=!1,m=performance.now()+1e3,c.innerHTML=`<button>${l("Catch!","\xA1Atrapa!")}</button>`,c.querySelector("button").onclick=b,_=setTimeout(w,1e3)},2e3+Math.random()*4e3))}h.onclick=b;function S(T,R){R(t.position,1.85,h);let I=r?1.12:-.42+Math.min(1,(T-g)/400)*1.54;u.rotation.x=I,p.visible=d.visible=I>=1.11,d.position.set(t.position.x-.21-2.1*Math.sin(I),-.83+(r?0:Math.sin(T*.005)*.035),t.position.z+.35),p.scale.y=.6+2.1*Math.cos(I)-d.position.y,p.position.copy(d.position),p.position.y+=p.scale.y/2}return{cast:x,stop:M,tick:S,reel:b,get active(){return!c.hidden}}}var hf=/^[a-z][a-z0-9_]{0,23}$/;function J0(s){let e={};if(s&&typeof s=="object")for(let t in s)hf.test(t)&&typeof s[t]=="string"&&hf.test(s[t])&&(e[t]=s[t]);return e}function bo(s,e={}){let t=["girl","boy"].includes(s?.p)?s.p:e.p||"girl",n=typeof s?.pk=="string"&&hf.test(s.pk)?s.pk:e.pk??"bunny",i=s?.wear||e.wear||{};return{p:t,pk:n,wear:{player:J0(i.player),pet:J0(i.pet)}}}function Q0(s,e={}){let t=s?.wear||{};return bo({p:t.p,pk:t.pk,wear:t},{p:e.p,pk:null})}function Sh({look:s,characters:e,extras:t,shade:n,dress:i}){let r=e.scene.getObjectByName("player_"+s.p).clone();if(r.traverse(n),i&&i(r,"player",s.wear.player),r.userData.look=s,!s.pk)return{body:r,buddy:null,hop:null};let o=Mo(s.pk,e,t);o.name="pet",o.traverse(n);let a=new Je;return a.add(...o.children.slice()),o.add(a),o.rotation.order="YXZ",i&&i(o,"pet",s.wear.pet,s.pk),o.userData.look=s,{body:r,buddy:o,hop:a}}var _b='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 11.5 21 3l-6.5 18-3-7.5zM11.5 13.5 21 3"/></svg>',yb='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 21V4m0 0h12l-2.5 4.5L17 13H5"/></svg>',vb='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';function eg({el:s,api:e,tools:t,say:n,place:i}){let{two:r}=e,o=window.POCO_CHAT_RULES,a=window.POCO_CHAT;if(!o||!a)return null;let l=t.app("chat");l.classList.add("ch-open"),l.setAttribute("aria-expanded","false"),l.querySelector(".phone-tile").insertAdjacentHTML("beforeend",'<b class="ch-badge" hidden></b>');let c=document.createElement("section");c.className="ch-panel",c.hidden=!0,c.id="islMessages",l.setAttribute("aria-controls",c.id),c.setAttribute("aria-label",r("Chat","Platicar")),c.innerHTML=`<header><b>${r("Chat","Platicar")}</b><span class="ch-who"></span>
      <button type="button" class="ch-x" aria-label="${r("Close","Cerrar")}">${vb}</button></header>
    <ol class="ch-log" aria-live="polite"></ol>
    <form class="ch-say" autocomplete="off">
      <input type="text" maxlength="${o.MAX}" enterkeyhint="send" autocapitalize="sentences" spellcheck="true"
        aria-label="${r("Say something","Di algo")}" placeholder="${r("Say something\u2026","Di algo\u2026")}">
      <button type="submit" aria-label="${r("Send","Enviar")}">${_b}</button>
    </form>`,t.dialog.querySelector(".phone-display").append(c);let h=c.querySelector(".ch-log"),u=c.querySelector("form"),f=u.querySelector("input"),d=l.querySelector(".ch-badge"),p=c.querySelector(".ch-who");c.addEventListener("keydown",T=>T.stopPropagation());function _(T){T!==!c.hidden&&(T?t.panel(c,l,r("Chat","Platicar")):t.close(!0),T?(a.seen(),M(),h.scrollTop=h.scrollHeight,matchMedia("(pointer: coarse)").matches||f.focus({preventScroll:!0}),x()):f.blur())}l.addEventListener("click",()=>_(c.hidden)),c.querySelector(".ch-x").addEventListener("click",()=>_(!1));let m=[];u.addEventListener("submit",T=>{T.preventDefault();let R=o.clean(f.value);if(!R.ok){R.why==="long"&&e.toast?.(r(`Keep it under ${o.MAX} characters`,`M\xE1ximo ${o.MAX} caracteres`));return}let I=Date.now();if(m=m.filter(F=>I-F<6e4),m.length>=20||I-(m.at(-1)||0)<700){e.toast?.(r("Slow down a little","M\xE1s despacio"));return}m.push(I),f.value="",n(R.text),a.note({from:"me",name:r("You","T\xFA"),text:R.text})});let g=null;function y(T){let R=document.createElement("li");R.className="ch-line"+(T.from==="me"?" me":"")+(T.dm?" dm":"");let I=document.createElement("div"),F=document.createElement("b");F.textContent=T.name||r("Friend","Amistad");let X=document.createElement("time");if(X.textContent=o.clock(T.at),I.append(F),T.dm){let U=document.createElement("span");U.className="ch-tag",U.textContent=r("private","privado"),I.append(U)}I.append(X);let C=document.createElement("p");if(C.textContent=T.text,R.append(I,C),T.dm){let U=document.createElement("button");U.type="button",U.className="ch-go",U.textContent=r("Open messages","Abrir mensajes"),U.addEventListener("click",()=>a.page(T.from,T.name)),R.append(U)}else if(T.from!=="me"){let U=document.createElement("button");if(U.type="button",U.className="ch-flag",U.innerHTML=yb,U.setAttribute("aria-label",r("Report or mute","Reportar o silenciar")),U.title=U.getAttribute("aria-label"),U.addEventListener("click",()=>{g=g===T?null:T,M()}),R.append(U),g===T){let V=document.createElement("div");V.className="ch-ask";let G=(W,D)=>{let H=document.createElement("button");return H.type="button",H.textContent=W,H.addEventListener("click",D),H};V.append(G(r("Hide and report","Ocultar y reportar"),()=>{g=null,a.reportLive(Object.assign(T,{place:i})),e.toast?.(r("Reported","Reportado"))}),G(r(`Block ${T.name}`,`Bloquear a ${T.name}`),()=>{g=null,a.block(T.from,!0),e.toast?.(r("Blocked","Bloqueado"))}),G(r("Cancel","Cancelar"),()=>{g=null,M()})),R.append(V)}}return R}function M(){let T=a.log.filter(I=>I.from==="me"||!a.blocked(I.from)),R=h.scrollHeight-h.scrollTop-h.clientHeight<60;if(T.length)h.replaceChildren(...T.map(y));else{let I=document.createElement("li");I.className="ch-empty",I.textContent=r("Friends in the same place see what you say.","Tus amistades en el mismo lugar ven lo que dices."),h.replaceChildren(I)}R&&(h.scrollTop=h.scrollHeight)}function v(){c.hidden||a.seen();let T=a.log.filter(R=>R.fresh&&!R.dm&&!a.blocked(R.from)).length+a.unread();t.unread(T),d.hidden=!T,d.textContent=T>99?"99+":String(T),l.setAttribute("aria-label",T?r(`Chat, ${T} new`,`Platicar, ${T} nuevos`):r("Chat","Platicar"))}let b=a.listen(()=>{if(!s.isConnected)return S();v(),c.hidden||M()});M(),v(),a.poll();let w=window.visualViewport;function x(){if(!w||c.hidden)return;let T=Math.max(0,innerHeight-w.height-w.offsetTop);t.dialog.style.setProperty("--kb",T>60?T+"px":"0px"),T>60&&(h.scrollTop=h.scrollHeight)}w?.addEventListener("resize",x),w?.addEventListener("scroll",x);function S(){b(),w?.removeEventListener("resize",x),w?.removeEventListener("scroll",x),c.hidden||t.close(),l.remove(),c.remove()}return{heard(T,R,I){a.note({from:T,name:R,text:I,fresh:c.hidden,place:i})},here(T){p.textContent=T?r(`${T} here`,`${T} aqu\xED`):r("No friends here now","Nadie aqu\xED ahora")},stop:S,show:_,get open(){return!c.hidden}}}var df=(s,e=24)=>`<svg width="${e}" height="${e}" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`,ff=(s,e)=>`<circle cx="12" cy="12" r="9.5" fill="#ffd65e" stroke="#c98a12" stroke-width="1.4"/>${s}${e}`,uf={wave:['<path d="M9 13.5V6.2a1.4 1.4 0 0 1 2.8 0V11m0-5.6V4.4a1.4 1.4 0 0 1 2.8 0V11m0-5.2a1.4 1.4 0 0 1 2.8 0V12m0-3a1.4 1.4 0 0 1 2.8 0v5.2A7.3 7.3 0 0 1 12.9 21.5h-.6a7 7 0 0 1-5.4-2.6l-3.2-4.1a1.5 1.5 0 0 1 2.3-1.9L9 15.3" fill="#ffd9b8" stroke="#a5603a" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M3.5 7.5q.4-2.6 2.6-3.8M2 4.8Q3 2.4 5 1.5" fill="none" stroke="#e4007c" stroke-width="1.5" stroke-linecap="round"/>',"Wave","Saludar"],heart:['<path d="M12 21C8 18 2.2 14 2.2 8.3a5.3 5.3 0 0 1 9.8-2.9 5.3 5.3 0 0 1 9.8 2.9C21.8 14 16 18 12 21Z" fill="#ff5c93" stroke="#c4245c" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.4 7.6a2.4 2.4 0 0 1 2.2-1.9" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>',"Heart","Coraz\xF3n"],laugh:[ff('<path d="M7.4 10.2q1.6-2.1 3.2 0M13.4 10.2q1.6-2.1 3.2 0" fill="none" stroke="#5b3612" stroke-width="1.5" stroke-linecap="round"/>','<path d="M6.8 13h10.4a5.2 5.2 0 0 1-10.4 0Z" fill="#7a2e1d"/><path d="M9 16.4a4.2 3 0 0 0 6 0" fill="#ff8aa6"/>'),"Laugh","Re\xEDr"],wow:[ff('<circle cx="9" cy="9.8" r="1.5" fill="#5b3612"/><circle cx="15" cy="9.8" r="1.5" fill="#5b3612"/><path d="M7 6.6q2-1.3 3.6-.4M17 6.6q-2-1.3-3.6-.4" fill="none" stroke="#5b3612" stroke-width="1.2" stroke-linecap="round"/>','<ellipse cx="12" cy="15.6" rx="2.4" ry="3" fill="#7a2e1d"/>'),"Wow","Guau"]},tg=[["Hi!","\xA1Hola!"],["Come to my island!","\xA1Ven a mi isla!"],["Let's study!","\xA1A estudiar!"],["Good job!","\xA1Bien hecho!"],["Love you","Te quiero"]],Mb=df(ff('<circle cx="9" cy="10" r="1.3" fill="#5b3612"/><circle cx="15" cy="10" r="1.3" fill="#5b3612"/>','<path d="M7.8 13.6a4.6 4 0 0 0 8.4 0" fill="none" stroke="#5b3612" stroke-width="1.6" stroke-linecap="round"/>'),26),bb='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m1 2q6 0 6 6"/></svg>',Sb=220,wb=160,Tb=3e3,Vs=s=>String(s).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]),So=(s,e,t)=>typeof s=="number"&&Number.isFinite(s)?Math.max(e,Math.min(t,s)):null,ng=/^[a-z][a-z0-9_]{0,23}$/;function ig(s){let e=o=>Array.isArray(o)?o.slice(0,300).filter(a=>a&&ng.test(a.id)&&So(a.x,-60,60)!==null&&So(a.z,-60,60)!==null).map(a=>({id:a.id,uid:String(a.uid||"").slice(0,24),x:a.x,z:a.z,rot:So(a.rot,-10,10)||0})):null,t=o=>Array.isArray(o)?o.slice(0,12).map(a=>({color:["white","brown","gold"].includes(a?.color)?a.color:"white"})):[],n={},i=e(s.placed),r=e(s.indoor);(s.fields||s.land?.crops)&&(n.fields=jd(s.fields||s.land.crops)),i&&(n.placed=i),r&&(n.indoor=r);for(let o of["wall","floor"])(s[o]===null||typeof s[o]=="string"&&ng.test(s[o]))&&(n[o]=s[o]);return s.coop&&typeof s.coop=="object"&&(n.coop={eggs:t(s.coop.eggs),chickens:t(s.coop.chickens)}),n}function sg(s){let e=window.POCO_RT;if(!e?.on||!e.start())return null;let{el:t,api:n,scene:i,characters:r,shade:o,player:a,pet:l,home:c,visit:h,reduce:u,turn:f}=s,d=n.two,p=e.me(),_=c?h?.id||p:null,m=c?"home":n.world,g=()=>m==="home"?`home|${_}|${s.room()?1:0}`:m,y=L=>L?.w?L.w==="home"?`home|${L.o}|${L.in?1:0}`:L.w:"",M=n.eco,v=()=>({...bo(window.POCO_APP?.look?.()||s.look,s.look),p:s.look.p,pk:s.look.pk}),b=g(),w=JSON.stringify(v()),x,S=L=>{e.here(m==="home"?{w:"home",o:_,in:!!s.room()}:{w:m},L),x=e.where()};S(v());let T=document.createElement("div");T.className="mp-layer";let R=document.createElement("div");R.className="mp-bub",T.append(R);let I=document.createElement("div");I.className="mp-dock",I.hidden=!0,I.innerHTML=`<div class="mp-panel" id="islChat" hidden role="group">
      <div class="mp-emos">${Object.entries(uf).map(([L,[Z,ie,P]])=>`<button type="button" data-mp-emo="${L}" aria-label="${Vs(d(ie,P))}" title="${Vs(d(ie,P))}">${df(Z,30)}</button>`).join("")}</div>
      <div class="mp-says">${tg.map(([L,Z],ie)=>`<button type="button" data-mp-say="${ie}">${Vs(d(L,Z))}</button>`).join("")}</div>
    </div>
    <button type="button" class="mp-open" aria-controls="islChat" aria-expanded="false" aria-label="${Vs(d("Wave and quick replies","Saludos y respuestas"))}">${Mb}<span>Wave${n.bilingual?"<small>Saludar</small>":""}</span></button>`;let F=I.querySelector(".mp-panel"),X=I.querySelector(".mp-open"),{tools:C}=s,U=document.createElement("button");U.type="button",U.className="mp-chip",U.hidden=!0,t.append(T),C.bar.append(I,U),U.addEventListener("click",C.friends),X.addEventListener("click",()=>{F.hidden?C.panel(F,X,d("Wave","Saludar")):C.close(!0)});let V=window.POCO_CHAT_RULES,G=L=>!!window.POCO_CHAT?.blocked(L),W=null;try{W=eg({el:t,api:n,tools:C,place:m,say:L=>{e.send("chat",{t:L,key:b}),D(R,"txt",L)}})}catch(L){console.error("chat",L)}F.addEventListener("click",L=>{let Z=L.target.closest("[data-mp-emo], [data-mp-say]");if(Z){if(Z.dataset.mpEmo)e.send("emo",{k:Z.dataset.mpEmo,key:b}),D(R,"emo",Z.dataset.mpEmo);else{let ie=+Z.dataset.mpSay;e.send("say",{k:ie,key:b}),D(R,"say",ie)}C.close(!0)}});function D(L,Z,ie){if(Z==="txt"){L.textContent=ie,L.className="mp-bub on txt",clearTimeout(L.t),L.t=setTimeout(()=>L.classList.remove("on"),Math.min(9e3,3500+ie.length*60));return}if(Z==="emo"){if(!uf[ie])return;L.innerHTML=df(uf[ie][0],34),L.className="mp-bub on emo"+(ie==="wave"?" wave":"")}else{let P=tg[ie];if(!P)return;L.innerHTML=Vs(P[0])+(d("a","b")!=="a"?`<small lang="es">${Vs(P[1])}</small>`:""),L.className="mp-bub on say"}clearTimeout(L.t),L.t=setTimeout(()=>L.classList.remove("on"),Z==="emo"?2600:4200)}let H=new Map,N=null,j=0,K=new Map;function k(L,Z){let{body:ie,buddy:P,hop:se}=Sh({look:bo(Z),characters:r,extras:s.extras,shade:o,dress:s.dress}),re=ie.getObjectByName(ie.name+"_body"),ye=[];for(let Be of[ie,P])Be.traverse(Pe=>{Pe.isMesh&&(Pe.material=Pe.material.clone(),Pe.material.opacity=0,Pe.material.transparent=!0,Pe.castShadow=!0,Pe.userData.friend=L,ye.push(Pe.material))});ie.name="friend_"+L,P.name="friend_pet_"+L;let xe=document.createElement("button");xe.type="button",xe.className="mp-tag",xe.dataset.mp=L;let ve=document.createElement("div");return ve.className="mp-bub",T.append(xe,ve),i.add(ie,P),{id:L,look:JSON.stringify(Z),body:ie,buddy:P,hop:se,bodyPart:re,earL:P.getObjectByName("pet_earL"),earR:P.getObjectByName("pet_earR"),mats:ye,tag:xe,bub:ve,buf:[],alpha:0,gone:!1,t:0,idle:0}}function te(L){i.remove(L.body,L.buddy),L.tag.remove(),L.bub.remove(),clearTimeout(L.bub.t),L.mats.forEach(Z=>Z.dispose()),H.delete(L.id),N===L.id&&pt()}function q(L){let Z=e.online().find(ie=>ie.id===L);return Z&&y(Z.loc)===b?Z:null}function ae(L,Z){let ie=q(L);if(!ie)return null;let P=H.get(L),se=JSON.stringify({p:ie.loc.p,pk:ie.loc.pk,wear:ie.loc.wear});if(P&&P.look!==se){let re=P;P=k(L,{p:ie.loc.p,pk:ie.loc.pk,wear:s.dress?ie.loc.wear:null}),P.body.position.copy(re.body.position),P.body.rotation.y=re.body.rotation.y,P.buddy.position.copy(re.buddy.position),P.buf=re.buf,P.alpha=re.alpha;let ye=N;te(re),N=ye,P.look=se,H.set(L,P)}if(!P){if(!Z)return null;P=k(L,{p:ie.loc.p,pk:ie.loc.pk,wear:s.dress?ie.loc.wear:null}),P.look=se,P.body.position.set(Z.x,0,Z.z),P.body.rotation.y=Z.r,P.buddy.position.set(Z.x+.9,0,Z.z+.7),H.set(L,P)}return P.tag.textContent=ie.name||d("Friend","Amistad"),P}function Q({from:L,ev:Z,data:ie}){if(!(!ie||typeof ie!="object")){if(Z==="mv"){let P=So(ie.x,-80,80),se=So(ie.z,-80,80),re=So(ie.r,-50,50);if(P===null||se===null||typeof ie.k!="string")return;let ye={k:ie.k,x:P,z:se,r:re||0,m:!!ie.m,at:performance.now()};if(K.set(L,ye),ye.k!==b){let ve=H.get(L);ve&&(ve.gone=!0);return}let xe=H.get(L)||ae(L,ye);if(!xe)return;xe.gone=!1,xe.buf.push(ye),xe.buf.length>24&&xe.buf.shift()}else if(Z==="emo"||Z==="say"){let P=H.get(L);P&&!P.gone&&ie.key===b&&!G(L)&&D(P.bub,Z,Z==="emo"?String(ie.k):Number(ie.k))}else if(Z==="chat"){let P=H.get(L),se=V?.clean(ie.t);if(!P||P.gone||ie.key!==b||!se?.ok||G(L))return;D(P.bub,"txt",se.text),W?.heard(L,P.tag.textContent,se.text)}else if(Z==="decor"&&h&&L===_&&s.redecorate){let P=ig(ie);JSON.stringify(P)!==JSON.stringify(ig(h.eco))&&s.redecorate(P)}}}let ee=new Set,ge=-1e9,Se=new B(1e9,0,0),Ce=0,le=!1,de="";function ue(){if(!c||h||!M)return null;let L=window.POCO_CROPS?.publicView(M);return{placed:M.placed||[],indoor:M.indoor||[],wall:M.wall??null,floor:M.floor??null,coop:M.coop||{eggs:[],chickens:[]},fields:L}}function Ie(L){let Z=ue();if(!Z)return;let ie=JSON.stringify(Z);!L&&ie===de||ie.length>6e4||(de=ie,ee.size&&e.send("decor",Z))}function $e(){let L=new Set(e.online().filter(ie=>y(ie.loc)===b).map(ie=>ie.id)),Z=!1;L.forEach(ie=>{ee.has(ie)||(Z=!0)}),ee=L;for(let ie of[...H.values()])if(!L.has(ie.id))ie.gone=!0;else{let P=K.get(ie.id);P&&P.k===b&&(ie.gone=!1,ae(ie.id))}for(let ie of L){let P=K.get(ie);!H.has(ie)&&P&&P.k===b&&Q({from:ie,ev:"mv",data:P})}Z&&(ge=-1e9,Ie(!0)),qe(),W?.here(ee.size)}function qe(){let L=e.online().length;U.hidden=!L,U.innerHTML=`<i class="mp-dot"></i>${bb}<b>${L}</b>`,U.setAttribute("aria-label",d(`${L} ${L===1?"friend":"friends"} online`,`${L} en l\xEDnea`)),U.title=U.getAttribute("aria-label")}let _t=e.listen(L=>{L.type==="msg"?Q(L):L.type==="presence"&&$e()});$e();let Qe=()=>{if(!t.isConnected)return;let L=JSON.stringify(v());L!==w&&(w=L,S(v())),Ie(!1)},Ee=window.POCO_APP?.onSave;Ee?.push(Qe),de=JSON.stringify(ue());function He(L){let Z=H.get(L);!Z||Z.gone||(N=L,j=0,H.forEach(ie=>ie.tag.classList.toggle("following",ie.id===L)),n.toast?.(d(`Walking to ${Vs(Z.tag.textContent)}`,`Caminando hacia ${Vs(Z.tag.textContent)}`)))}function pt(){N=null,H.forEach(L=>L.tag.classList.remove("following"))}T.addEventListener("click",L=>{let Z=L.target.closest(".mp-tag");Z&&He(Z.dataset.mp)});function $(L){let Z=[...H.values()].filter(se=>!se.gone&&se.alpha>.5).map(se=>se.body),ie=Z.length&&L.intersectObjects(Z,!0)[0];if(!ie)return!1;let P=ie.object;for(;P&&!P.userData.friend;)P=P.parent;return P&&He(P.userData.friend),!!P}let Nt=new B,dt=new B,ut=new B,we=new B,Ut=new B,Ue=0,Ze=!1,O=e.pending,A=h&&s.world.getObjectByName("visit_host");function ne(L){Ue+=L;let Z=performance.now(),ie=g();if(ie!==b&&(b=ie,[...H.values()].forEach(te),S(),ge=-1e9,$e()),!Ze&&O&&c&&O.owner===_&&O.inside&&!s.busy()&&!s.room()&&(Ze=!0,e.pending=null,s.enterHouse?.()),ee.size&&!s.busy()){let se=a.position.distanceTo(Se)>.02||Math.abs(a.rotation.y-Ce)>.05;(se&&Z-ge>wb||!se&&le||Z-ge>Tb)&&(e.send("mv",{k:b,x:+a.position.x.toFixed(2),z:+a.position.z.toFixed(2),r:+a.rotation.y.toFixed(2),m:se?1:0}),ge=Z,Se.copy(a.position),Ce=a.rotation.y,le=se)}for(let se of H.values())_e(se,L,Z);if(N){let se=H.get(N);!se||se.gone?pt():(j-=L)<=0&&!s.busy()&&(j=.6,a.position.distanceTo(se.body.position)>1.7&&(Ut.subVectors(a.position,se.body.position).setY(0).normalize().multiplyScalar(1.1).add(se.body.position),s.navigate(Ut.clone())))}let P=[...H.values()].some(se=>!se.gone);I.hidden=!P,!P&&!F.hidden&&C.close(),A&&(A.visible=!ee.has(_))}function _e(L,Z,ie){if(L.alpha=Math.max(0,Math.min(1,L.alpha+(L.gone?-Z*3:Z*2.5))),L.gone&&L.alpha===0)return te(L);for(let Pe of L.mats)Pe.opacity=L.alpha,Pe.transparent=L.alpha<1,Pe.depthWrite=L.alpha>.5;L.tag.style.opacity=L.alpha;let P=L.buf,se=ie-Sb,re,ye,xe,ve;if(P.length){let Pe=P.length-1;for(;Pe>0&&P[Pe].at>se;)Pe--;let pe=P[Pe],Le=P[Pe+1];if(Le&&Math.hypot(Le.x-pe.x,Le.z-pe.z)<5){let Fe=Math.max(0,Math.min(1,(se-pe.at)/Math.max(1,Le.at-pe.at)));re=pe.x+(Le.x-pe.x)*Fe,ye=pe.z+(Le.z-pe.z)*Fe,xe=Le.r,ve=pe.m||Le.m}else{let Fe=Le&&Le.at<=se?Le:pe;re=Fe.x,ye=Fe.z,xe=Fe.r,ve=Fe.m}for(;P.length>2&&P[1].at<se;)P.shift()}if(re!==void 0){we.set(re-L.body.position.x,0,ye-L.body.position.z);let Pe=we.length();L.body.position.set(re,0,ye);let pe=Pe>.004;pe?f(L.body,Math.atan2(we.x,we.z),Z*12):f(L.body,xe,Z*6),L.t+=Z,pe||ve?L.bodyPart&&(L.bodyPart.position.y=u?0:Math.abs(Math.sin(L.t*13))*.12,L.bodyPart.rotation.z=Math.sin(L.t*13)*.08):L.bodyPart&&(L.bodyPart.position.y*=.8,L.bodyPart.rotation.z*=.8)}dt.set(Math.sin(L.body.rotation.y),0,Math.cos(L.body.rotation.y)),ut.set(dt.z,0,-dt.x),Nt.copy(L.body.position).addScaledVector(dt,-1.25).addScaledVector(ut,.75),s.guide?.avoid(Nt),we.subVectors(Nt,L.buddy.position).setY(0);let Be=we.length();Be>6?L.buddy.position.copy(Nt):Be>.25?(L.buddy.position.addScaledVector(we.normalize(),Math.min(Be*3.2,6.5)*Z),f(L.buddy,Math.atan2(we.x,we.z),Z*10),L.hop.position.y=u?0:Math.abs(Math.sin(Ue*11))*.28,L.earL&&(L.earL.rotation.x=L.earR.rotation.x=-.35+Math.abs(Math.sin(Ue*11))*.3)):(L.hop.position.y*=.8,f(L.buddy,Math.atan2(L.body.position.x-L.buddy.position.x,L.body.position.z-L.buddy.position.z),Z*4)),s.guide?.avoid(L.buddy.position)}function fe(){let L=!s.busy();if(T.style.display=L?"":"none",!!L){for(let Z of H.values())s.project(Z.body.position,s.room()?1.9:2.05,Z.tag),s.project(Z.body.position,s.room()?2.6:2.75,Z.bub);s.project(a.position,s.room()?1.85:2.4,R)}}function Me(){if(_t(),pt(),Ee){let L=Ee.indexOf(Qe);L>=0&&Ee.splice(L,1)}[...H.values()].forEach(te),T.remove(),I.remove(),U.remove(),W?.stop(),e.where()===x&&e.here(null)}let Te={tick:ne,draw:fe,pick:$,unfollow:pt,stop:Me,follow:He};return window.__mp={get key(){return b},get friends(){return[...H.values()].map(L=>({id:L.id,name:L.tag.textContent,x:+L.body.position.x.toFixed(2),z:+L.body.position.z.toFixed(2),alpha:+L.alpha.toFixed(2),gone:L.gone,bubble:L.bub.classList.contains("on")?L.bub.textContent||L.bub.querySelector("svg")&&"svg":""}))},get following(){return N},get here(){return[...ee]}},Te}var rg={radius:28.7,buildings:{vocab:{pos:[-17,-11],door:[-14.31,-9.26],r:2.4},grammar:{pos:[0,-20],door:[0,-17.5],r:2.4},reading:{pos:[17,-11],door:[14.73,-9.53],r:2.1},speaking:{pos:[-16,11],door:[-13.94,9.58],r:2.4},boards:{pos:[16,11],door:[14.1,9.7],r:2.4}},trees:[[-5.25,-8,1.93],[5.5,-8,1.93],[-10,-11,1.55],[10,-11,1.93],[-9,-18,1.93],[8,-19,1.93],[-4.6,-21,.68],[4.7,-21,.68],[-21,-11,1.93],[21,-11,1.93],[-18,-5,1.93],[18,-5,1.55],[-24,-3,1.93],[24,-3,1.93],[-18,4,1.55],[18,4,1.93],[-9,5,1.93],[9,5,1.93],[-6,13,1.93],[6,13,1.93],[-20,12,1.93],[20,12,1.93],[-13,17,1.93],[14,16,1.55],[-6,20,1.93],[7,20,1.93],[-2.46,-5.6,.13],[2.46,-5.6,.13],[-2.46,-13,.13],[2.46,-13,.13],[-.46,21,.13],[4.46,21,.13],[-16.46,5,.13],[-11.54,5,.13],[11.54,5,.13],[16.46,5,.13],[-4.6,-1.52,.14],[4.36,-1.28,.14],[-4,2.9,.14],[4,2.9,.14],[-2.2,-12,.14],[2.2,-12,.14],[11,-7,.14],[-11,-7,.14],[-11,7,.14],[11,7,.14],[11,12,.14],[-11,12,.14],[4,25,.14],[0,25,.14],[2.34,7,.14],[-2.34,7,.14],[5,16,.14],[-1,16,.14],[-13,-20.6,4],[13.7,-20.4,4.1],[-5,-25.5,3.2],[3.5,-25.8,3.1],[-24,7,3],[24,7,3],[-21,-2.67,.85],[21,-2.67,.85],[-10,14,.85],[10,14,.85],[-10,21,1.35],[-7.43,25.44,.12],[-3.43,26.04,.12],[7.57,25.44,.12],[11.57,23.44,.12],[-3.79,-3.25,.51],[3.87,-3.4,.51],[-3.65,6.6,.51],[3.78,6.64,.51],[-10,-2.63,.51],[10,-2.68,.51],[-10,2.28,.51],[10,2.4,.51],[-8.3,18.1,.51],[10,19,.51],[4.1,-13.64,.51],[-4.1,-13.6,.51],[19,-15,.51],[-19,-15,.51],[23,1,.51],[-23,1,.51],[0,-24.2,.51],[-15,19,.51],[14,19,.51],[15,-4.1,.51],[-4,16,.51],[4,18.7,.51],[25.5,2.07,.57],[20.09,16.51,.57],[6.5,-11.19,.57],[-2.03,13.87,.57],[-16.93,-15.89,.57],[25.27,.15,.57],[-19.66,-16.77,.57],[-1.02,19.29,.57],[-18.62,17.99,.57],[3.55,-10.96,.57],[-14.79,21.35,.57],[17.26,15.88,.57],[9.55,-23.95,.57],[-14.09,-15.12,.57],[-7.66,-21.79,.57],[10.58,16.51,.57],[-24.26,2.41,.57],[-11.59,-4.54,.57],[16.26,-2.24,.57],[-17.86,16.24,.57],[-5.74,6.94,.57],[17.86,-16.61,.57]],coast:30,streets:[[[0,0],[0,-16],[0,-18.5]],[[0,0],[0,10],[2,17],[2,28.3]],[[-21,0],[-11,0],[-6,1],[0,0],[10,0],[21,0]],[[-14,9],[-14,-9],[-7,-15],[0,-16],[7,-15],[14,-9],[14,9],[8,16],[2,17],[-7,16],[-14,9]],[[-23,-7],[-21,0],[-21,6],[-14,9],[-8,9],[0,10],[8,9],[14,9],[21,6],[21,0],[23,-7]],[[-12,22],[-6,23],[2,23],[10,23],[15,19]],[[0,0],[7.98,-5.16],[15.34,-9.92]],[[0,0],[-7.76,-5.02],[-14.92,-9.65]],[[0,0],[-7.56,5.2],[-14.53,9.99]],[[0,0],[7.64,5.25],[14.7,10.1]]],dock:[[2,28.2],[2,33.2]],boat:[5.2,31.4]};var og={radius:30.7,buildings:{pres:{pos:[-16,-11],door:[-13.73,-9.44],r:2.4},capus:{pos:[-5,-16],door:[-4.19,-13.42],r:2.4},capeu:{pos:[12,-12],door:[10.27,-10.27],r:2.4},flags:{pos:[-13,12],door:[-11.05,10.2],r:2.4},looks:{pos:[13,12],door:[11.31,10.44],r:2.4}},trees:[[-12.6,-14.5,1.36],[-12.6,-16.2,1.36],[-12.6,-17.9,1.36],[-12.6,-20.3,1.03],[-15.41,-13.6,.41],[-15.41,-16.4,.41],[-15.41,-19.2,.41],[-9.82,-13.6,.41],[-9.82,-16.4,.41],[-9.82,-19.2,.41],[-22.4,-7,1.91],[-22.4,-11,1.91],[-22.4,-15,1.91],[-7.9,-26.15,1.91],[-4.2,-25.9,1.91],[-.5,-27.68,1.91],[-7.97,-14.38,.21],[-2.44,-13.1,.21],[-16.57,-7.74,.21],[-13.76,-12.61,.21],[6.1,-13.85,1.93],[9.45,-15.96,1.93],[13.05,-16.09,1.93],[16.86,-14.58,1.93],[19.04,-11.35,1.93],[7.19,-21.9,1.93],[10.74,-22.3,1.93],[14.25,-21.84,1.93],[18,-20.53,1.93],[6.09,-17.16,1.4],[.45,-13.27,1.2],[2.85,-24.75,2.28],[5.46,-7.14,.33],[8.43,-7.14,.33],[11.6,-7.14,.33],[9.81,-4.43,1.89],[16.36,-7.63,1.89],[21.99,-4.23,1.89],[25.44,-5.66,1.89],[25.14,2.67,1.89],[24.58,6.19,1.89],[13.31,-2.21,1.38],[18.57,-2.63,1.38],[11.74,2.16,1.38],[20.03,3.03,1.38],[17.87,8.35,1.38],[9.03,-3.61,.51],[22.8,3.7,.51],[20.07,10.12,.51],[24.9,-10.78,.51],[27.9,.9,.51],[25,-14.3,2.42],[27.7,-10.61,1.77],[-9.45,26.7,1.54],[-.63,22.83,.21],[4.63,22.83,.21],[-.63,25.19,.21],[4.63,25.19,.21],[-.63,27.55,.21],[4.63,27.55,.21],[-.63,29.91,.21],[4.63,29.91,.21],[-6.16,24,1.86],[-3.06,27.24,1.86],[7.93,25.7,1.86],[11.54,24.1,1.86],[14.89,22.5,1.86],[18.23,19.89,1.86],[-9.24,22.9,.44],[-14.56,22.7,.52],[-16.97,19.55,.59],[-12.36,16.19,.44],[6.7,21.94,.52],[10.11,21.54,.59],[15.73,18.49,.44],[10.03,13.64,.52],[-16.91,12.4,1.31],[-16.63,8.9,1.31],[16.36,11.73,1.31],[17.86,16.63,1.31],[2.65,-4.21,1.27],[-6.66,-.94,.85],[4.84,-2.18,.85],[-1.8,4.93,.85],[4.2,5,.85],[-9,-4,.85],[-14.83,-4.5,.85],[8.64,15,.85],[-6.11,15,.85],[-7.01,-4.05,.14],[-3.71,-7.17,.14],[7.5,-7.7,.14],[7.5,-12.16,.14],[-.88,17.91,.14],[4.88,17.91,.14],[22.16,1.71,.14],[22.16,-1.96,.14],[-20.43,-2.42,.14],[-14.97,-2.42,.14],[-4.93,-2.06,.21],[3.55,2.59,.21],[-8.19,-12.67,.21],[5.11,-8.47,.21],[14.26,2.28,.21],[4.15,19.3,.21],[-5.05,17.79,.21],[13.78,13.93,.21],[-5.24,2.39,.2],[5.33,2.45,.2],[-5.81,-4.25,.2],[4.26,-6.31,.2],[-10,-7.58,.2],[-15,-6.29,.2],[-7.29,-17.82,.2],[4.96,-12.07,.2],[4.46,-19.89,.2],[19.9,-8.13,.2],[-7.32,11,.2],[-11.46,18.24,.2],[-3,22.07,.2],[8.11,9.31,.2],[8.41,17,.2],[-13.71,.45,2.74],[-10.04,.45,2.74],[-27.26,-9,2.96],[-25.8,-3.3,2.98],[-27.7,2.6,3.62],[-26.6,8.6,3.48],[-23.14,15.64,3.1],[-18.6,-23.17,2.27],[-12.61,-26.4,2.42],[8.46,-27.46,3],[26.61,10.74,2.94],[22.33,17.29,3.23],[-21.17,-2.94,.39],[-21,.85,.44],[-22.05,4.83,.33],[-22.31,8.73,.46],[-19.9,-19.89,.43],[-14.29,-25,.43],[-1.3,-19.1,.35],[-3.95,-20.83,.43],[-7,9.8,.33],[-3.81,11.41,.41],[-2.56,15.49,.39],[4.71,10.39,.47],[-6.78,3.31,.34],[-14.31,3.48,.4],[-11.23,-4.53,.42],[-6.54,-2.91,.47],[7.16,-4.15,.4],[5.7,6.9,.39],[11.1,7.12,.41],[15.84,8.4,.45],[18.48,-17.91,.44],[-9.78,24,.38],[17.82,21.83,.44]],coast:32,streets:[[[0,0],[-4,-5],[-9,-10],[-13.73,-9.44]],[[-9,-10],[-6,-12],[-4.19,-13.42]],[[0,0],[0,-7],[3,-10],[9,-10],[10.27,-10.27]],[[0,-7],[-4,-8],[-9,-10]],[[9,-10],[13,-7],[16,-4],[16,0],[15,5],[11.31,10.44]],[[0,0],[7,0],[10,-1],[16,0],[22,0],[27,-2]],[[0,0],[-5,5],[-9,8],[-11.05,10.2]],[[-9,8],[-15,5],[-18,0],[-18,-5],[-13.73,-9.44]],[[7,0],[7,5],[11.31,10.44]],[[0,0],[1,7],[2,13],[2,21],[2,30.2]],[[-11.05,10.2],[-9,15],[-6,20],[2,21],[9,19],[13,16],[11.31,10.44]],[[-6,20],[-13,20],[-18,16],[-21,10],[-18,0]],[[16,-4],[21,-7],[22,-12],[18.6,-17.78],[13.6,-19.15],[6,-19.42],[3,-18],[-4.19,-13.42]],[[3,-10],[3,-18],[0,-23],[-6,-23],[-12.5,-22.8],[-16,-21.7],[-19,-16],[-18,-5]],[[15,5],[21,7],[21,13],[13,16]]],bounds:[[31.9,-0],[32.18,-2.11],[31.83,-4.19],[30.94,-6.15],[29.89,-8.01],[29.07,-9.87],[28.52,-11.81],[27.98,-13.8],[27.13,-15.67],[25.94,-17.33],[24.55,-18.84],[23.16,-20.31],[21.76,-21.76],[20.22,-23.06],[18.45,-24.05],[16.58,-24.82],[14.82,-25.66],[13.24,-26.86],[11.76,-28.39],[10.16,-29.93],[8.32,-31.04],[6.28,-31.58],[4.18,-31.72],[2.08,-31.7],[0,-31.63],[-2.05,-31.34],[-4.05,-30.73],[-5.94,-29.89],[-7.8,-29.12],[-9.73,-28.66],[-11.76,-28.38],[-13.78,-27.94],[-15.6,-27.01],[-17.12,-25.63],[-18.47,-24.08],[-19.86,-22.64],[-21.39,-21.39],[-22.98,-20.15],[-24.46,-18.77],[-25.79,-17.23],[-27.08,-15.64],[-28.47,-14.04],[-29.82,-12.35],[-30.82,-10.46],[-31.16,-8.35],[-30.89,-6.14],[-30.38,-4],[-30.05,-1.97],[-30.05,-0],[-30.17,1.98],[-30.12,3.97],[-29.82,5.93],[-29.43,7.89],[-29.08,9.87],[-28.71,11.89],[-28.07,13.84],[-26.98,15.58],[-25.57,17.09],[-24.17,18.55],[-23.01,20.18],[-22.04,22.04],[-20.98,23.93],[-19.59,25.53],[-17.83,26.69],[-15.89,27.52],[-13.92,28.22],[-11.95,28.84],[-9.93,29.25],[-8.02,29.92],[-6.04,30.38],[-4.04,30.71],[-2.03,30.91],[-0,30.98],[2.03,30.91],[4.04,30.71],[6.04,30.38],[8.02,29.92],[10.01,29.5],[11.95,28.85],[13.86,28.11],[15.65,27.1],[17.29,25.88],[18.91,24.65],[20.64,23.53],[22.42,22.42],[24,21.05],[25.11,19.27],[25.73,17.19],[26.11,15.07],[26.62,13.13],[27.41,11.35],[28.35,9.62],[29.2,7.82],[29.88,5.94],[30.51,4.02],[31.23,2.05]],dock:[[2,30.2],[2,35.2]],boat:[5.2,33.4]};var ag={radius:30.7,buildings:{vocab:{pos:[-22,-4],door:[-18.85,-3.43],r:2.4},grammar:{pos:[-12,-12],door:[-10.23,-10.23],r:2.4},reading:{pos:[14,-10],door:[11.8,-8.43],r:2.1},speaking:{pos:[-16,7],door:[-13.71,6],r:2.4},boards:{pos:[14,10],door:[12.13,8.66],r:2.4}},trees:[[0,0,1.66],[6.12,-1.18,1.42],[-4.45,-2.1,.82],[-4.4,2.1,.82],[2.9,-4.4,.82],[4.16,2.24,.82],[-2.46,5.8,.18],[2.55,5.84,.18],[-2.4,-13.65,3.16],[0,-13.65,3.16],[2.4,-13.65,3.16],[-3.31,-11.32,1.38],[3.31,-11.32,1.38],[-7.7,-3.35,2.18],[-15.48,-3.64,2.18],[-17.3,-11.83,2.18],[-21.94,-11.2,2.18],[-24.68,4.2,2.18],[7.8,-4.13,2.18],[16.48,-3.49,2.18],[21.86,-4.1,2.18],[22.84,-10,2.18],[20.33,-13.97,2.18],[-13.6,-20.58,2.18],[-9.36,-21.73,2.18],[-3.9,-21.46,2.18],[1,-21.54,2.18],[6.11,-22.14,2.18],[10.82,-21.69,2.18],[15.1,-19.52,2.18],[-7.68,2.86,2.18],[-12.62,2.74,2.18],[-18.87,2.72,2.18],[-6.67,10.11,2.18],[-17.67,11.66,2.18],[-22.37,10.47,2.18],[11.17,3.11,2.18],[15.58,3.18,2.18],[20.06,3.2,2.18],[23.88,6.23,2.18],[22.54,10.79,2.18],[5.9,8.47,1.45],[9.06,10.38,1.45],[17.96,10.91,1.45],[18.54,6.8,1.45],[-5.2,23.52,1.45],[7.96,23.46,1.45],[-11,10.7,1.33],[4.41,14.05,.18],[-.51,20.54,.18],[-20,16.65,1.97],[-18.64,16.75,1.97],[-17.27,16.89,1.97],[-15.91,17.05,1.97],[-14.55,17.22,1.97],[-7.45,17.69,1.97],[-6.27,17.64,1.97],[-5.09,17.56,1.97],[-3.91,17.45,1.97],[-2.73,17.31,1.97],[-1.55,17.16,1.97],[5.55,16.6,1.97],[6.85,16.63,1.97],[8.15,16.71,1.97],[9.45,16.82,1.97],[16.55,17.61,1.97],[17.7,17.67,1.97],[18.85,17.7,1.97],[20,17.69,1.97],[-25.1,-13.31,3.42],[-20.53,-19.09,3.78],[-13.76,-24.53,3.42],[-5.34,-26.7,4.26],[-27.12,-5.1,3.67],[-4.24,-6,.57],[-7.24,-15.67,.49],[-14.4,-15.41,.47],[-19.13,-6,.58],[-24.69,-1.15,.44],[-24.92,9.05,.52],[-25.94,13.95,.49],[-2.26,-18.1,.5],[-17.66,13.64,.51],[-3.94,25.59,.46],[-12,24.89,.46],[-16.42,22.76,.46],[-21.4,19.57,.46],[-24.05,15.93,.46],[-7.42,27.29,.24],[-11.45,25.78,.24],[-15.48,24.27,.24],[25.1,-13.31,3.42],[20.53,-19.09,3.78],[13.76,-24.53,3.42],[5.34,-26.7,4.26],[27.12,-5.1,3.67],[4.24,-6,.5],[7.24,-15.67,.57],[14.4,-15.41,.56],[19.13,-6,.45],[24.69,-1.15,.54],[25.94,13.95,.45],[2.26,-18.1,.54],[17.66,13.64,.53],[3.94,25.59,.46],[12,24.89,.46],[16.42,22.76,.46],[21.4,19.57,.46],[24.05,15.93,.46],[7.42,27.29,.24],[11.45,25.78,.24],[15.48,24.27,.24]],coast:32,streets:[[[0,0],[-7,-7],[-10.69,-10.69]],[[0,0],[7,-7],[12.33,-8.81]],[[0,0],[-5,6.54],[-14.31,6.26]],[[0,0],[7,6.1],[12.66,9.04]],[[-18,0],[-19.49,-3.54]],[[0,4],[2,11],[2,30.8]],[[0,0],[0,-10.5]],[[-24,0],[0,0],[24,0]],[[-19,13],[-11,13],[2,13],[13,13],[19,13]],[[-18,21.4],[-11,21.4],[2,21.4],[13,21.4],[18,21.4]],[[-11,21.4],[-11,13]],[[13,21.4],[13,13]],[[-19,13],[-21,8],[-19,0],[-18,-8],[-13,-17],[-7,-19],[0,-18]],[[-11,13],[-11,8],[-9.6,6.2]],[[-10,0],[-10,-8],[-7,-11],[-7,-19]],[[-18,-8],[-10,-8],[0,-7.8]],[[19,13],[21,8],[19,0],[18,-8],[13,-17],[7,-19],[0,-18]],[[11,13],[11,8],[9.6,6.2]],[[10,0],[10,-8],[7,-11],[7,-19]],[[18,-8],[10,-8],[0,-7.8]]],dock:[[2,30.2],[2,35.2]],boat:[5.2,33.4]};var lg={tiers:[{radius:7,bounds:[[7.446,-0],[7.485,-.491],[7.427,-.978],[7.282,-1.448],[7.069,-1.894],[6.816,-2.314],[6.548,-2.712],[6.285,-3.099],[6.037,-3.485],[5.803,-3.878],[5.575,-4.278],[5.337,-4.68],[5.07,-5.07],[4.763,-5.431],[4.408,-5.744],[4.006,-5.995],[3.567,-6.179],[3.105,-6.297],[2.636,-6.363],[2.171,-6.397],[1.72,-6.418],[1.282,-6.446],[.855,-6.491],[.43,-6.556],[0,-6.633],[-.439,-6.705],[-.889,-6.755],[-1.345,-6.763],[-1.8,-6.718],[-2.246,-6.615],[-2.676,-6.46],[-3.088,-6.262],[-3.486,-6.038],[-3.876,-5.801],[-4.267,-5.561],[-4.666,-5.32],[-5.073,-5.073],[-5.484,-4.809],[-5.883,-4.514],[-6.251,-4.177],[-6.564,-3.79],[-6.802,-3.354],[-6.952,-2.879],[-7.01,-2.379],[-6.986,-1.872],[-6.901,-1.373],[-6.782,-.893],[-6.658,-.436],[-6.554,-0],[-6.485,.425],[-6.453,.85],[-6.449,1.283],[-6.454,1.729],[-6.441,2.186],[-6.386,2.645],[-6.271,3.093],[-6.088,3.515],[-5.837,3.9],[-5.532,4.245],[-5.189,4.551],[-4.829,4.829],[-4.468,5.095],[-4.115,5.363],[-3.772,5.645],[-3.433,5.946],[-3.087,6.259],[-2.722,6.571],[-2.329,6.86],[-1.904,7.105],[-1.449,7.285],[-.973,7.389],[-.486,7.414],[-0,7.367],[.476,7.265],[.938,7.126],[1.386,6.968],[1.823,6.805],[2.254,6.642],[2.682,6.475],[3.104,6.294],[3.514,6.086],[3.902,5.839],[4.255,5.546],[4.565,5.205],[4.826,4.826],[5.042,4.422],[5.224,4.008],[5.39,3.601],[5.56,3.21],[5.754,2.838],[5.983,2.478],[6.247,2.121],[6.537,1.752],[6.83,1.359],[7.098,.935],[7.312,.479]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43]]},{radius:9.5,bounds:[[9.946,-0],[9.98,-.654],[9.906,-1.304],[9.734,-1.936],[9.484,-2.541],[9.184,-3.117],[8.858,-3.669],[8.527,-4.205],[8.202,-4.735],[7.882,-5.267],[7.559,-5.8],[7.216,-6.328],[6.838,-6.838],[6.411,-7.311],[5.93,-7.728],[5.395,-8.074],[4.817,-8.344],[4.211,-8.539],[3.593,-8.673],[2.975,-8.764],[2.367,-8.833],[1.77,-8.898],[1.181,-8.97],[.593,-9.051],[0,-9.133],[-.603,-9.2],[-1.216,-9.233],[-1.833,-9.215],[-2.447,-9.133],[-3.049,-8.983],[-3.632,-8.769],[-4.194,-8.504],[-4.736,-8.203],[-5.265,-7.88],[-5.789,-7.544],[-6.314,-7.2],[-6.841,-6.841],[-7.363,-6.458],[-7.866,-6.036],[-8.329,-5.566],[-8.729,-5.04],[-9.044,-4.46],[-9.261,-3.836],[-9.377,-3.183],[-9.401,-2.519],[-9.353,-1.86],[-9.26,-1.219],[-9.153,-.6],[-9.054,-0],[-8.979,.589],[-8.932,1.176],[-8.901,1.771],[-8.868,2.376],[-8.808,2.99],[-8.696,3.602],[-8.514,4.198],[-8.253,4.765],[-7.916,5.289],[-7.515,5.767],[-7.069,6.199],[-6.597,6.597],[-6.115,6.973],[-5.635,7.344],[-5.157,7.718],[-4.676,8.099],[-4.182,8.479],[-3.663,8.842],[-3.111,9.166],[-2.526,9.426],[-1.91,9.602],[-1.275,9.684],[-.634,9.672],[-0,9.576],[.617,9.418],[1.214,9.221],[1.792,9.009],[2.357,8.798],[2.917,8.594],[3.476,8.393],[4.036,8.183],[4.588,7.947],[5.123,7.668],[5.627,7.333],[6.085,6.939],[6.49,6.49],[6.843,6.001],[7.151,5.487],[7.431,4.965],[7.702,4.447],[7.983,3.937],[8.285,3.432],[8.611,2.923],[8.95,2.398],[9.282,1.846],[9.577,1.261],[9.807,.643]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43],[-6.46,4.68,.43],[8.48,.85,.48],[2.44,-7.68,.6]]},{radius:12,bounds:[[12.446,-0],[12.475,-.818],[12.384,-1.63],[12.186,-2.424],[11.899,-3.188],[11.551,-3.921],[11.168,-4.626],[10.769,-5.311],[10.367,-5.985],[9.961,-6.656],[9.542,-7.322],[9.096,-7.977],[8.606,-8.606],[8.06,-9.19],[7.451,-9.711],[6.784,-10.153],[6.067,-10.509],[5.317,-10.782],[4.549,-10.983],[3.779,-11.131],[3.014,-11.248],[2.258,-11.35],[1.507,-11.448],[.757,-11.546],[0,-11.633],[-.767,-11.695],[-1.542,-11.712],[-2.321,-11.667],[-3.094,-11.548],[-3.853,-11.35],[-4.589,-11.079],[-5.3,-10.747],[-5.986,-10.368],[-6.654,-9.958],[-7.311,-9.528],[-7.962,-9.079],[-8.609,-8.609],[-9.243,-8.106],[-9.85,-7.558],[-10.408,-6.954],[-10.894,-6.29],[-11.286,-5.566],[-11.571,-4.793],[-11.744,-3.987],[-11.816,-3.166],[-11.805,-2.348],[-11.739,-1.545],[-11.647,-.763],[-11.554,-0],[-11.474,.752],[-11.41,1.502],[-11.353,2.258],[-11.283,3.023],[-11.175,3.794],[-11.006,4.559],[-10.756,5.304],[-10.418,6.015],[-9.995,6.678],[-9.498,7.288],[-8.948,7.847],[-8.363,8.363],[-7.76,8.848],[-7.147,9.315],[-6.527,9.768],[-5.892,10.206],[-5.233,10.611],[-4.54,10.961],[-3.81,11.223],[-3.046,11.369],[-2.263,11.379],[-1.48,11.245],[-.72,10.983],[-0,10.621],[.669,10.206],[1.288,9.786],[1.871,9.407],[2.439,9.102],[3.016,8.884],[3.623,8.746],[4.271,8.661],[4.96,8.591],[5.676,8.494],[6.395,8.334],[7.091,8.086],[7.741,7.741],[8.329,7.304],[8.853,6.793],[9.321,6.228],[9.749,5.629],[10.157,5.009],[10.559,4.374],[10.961,3.721],[11.358,3.043],[11.731,2.333],[12.055,1.587],[12.301,.806]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43],[-6.46,4.68,.43],[8.48,.85,.48],[2.44,-7.68,.6],[-10.03,-5.3,.55],[8.6,-6.45,.61],[7.95,7.06,.42],[-2.37,-10.36,.52]]},{radius:14.5,bounds:[[14.946,-0],[14.969,-.981],[14.863,-1.957],[14.638,-2.912],[14.314,-3.835],[13.918,-4.725],[13.477,-5.582],[13.011,-6.416],[12.532,-7.235],[12.039,-8.044],[11.525,-8.844],[10.975,-9.625],[10.374,-10.374],[9.708,-11.07],[8.973,-11.694],[8.173,-12.232],[7.317,-12.674],[6.423,-13.024],[5.506,-13.293],[4.582,-13.499],[3.661,-13.662],[2.745,-13.802],[1.834,-13.927],[.92,-14.04],[0,-14.133],[-.93,-14.189],[-1.868,-14.191],[-2.808,-14.119],[-3.741,-13.963],[-4.656,-13.717],[-5.546,-13.389],[-6.405,-12.989],[-7.236,-12.533],[-8.043,-12.037],[-8.833,-11.511],[-9.611,-10.959],[-10.377,-10.377],[-11.123,-9.754],[-11.833,-9.08],[-12.487,-8.343],[-13.059,-7.54],[-13.529,-6.672],[-13.881,-5.75],[-14.112,-4.79],[-14.23,-3.813],[-14.257,-2.836],[-14.218,-1.872],[-14.142,-.927],[-14.054,-0],[-13.969,.916],[-13.889,1.829],[-13.805,2.746],[-13.698,3.67],[-13.543,4.597],[-13.315,5.515],[-12.998,6.41],[-12.583,7.265],[-12.073,8.067],[-11.482,8.81],[-10.827,9.495],[-10.129,10.129],[-9.404,10.723],[-8.66,11.286],[-7.897,11.819],[-7.108,12.312],[-6.284,12.744],[-5.418,13.079],[-4.508,13.281],[-3.567,13.313],[-2.617,13.155],[-1.686,12.806],[-.806,12.293],[-0,11.666],[.721,10.993],[1.363,10.35],[1.95,9.805],[2.52,9.406],[3.114,9.175],[3.769,9.099],[4.507,9.139],[5.332,9.235],[6.228,9.321],[7.163,9.336],[8.097,9.233],[8.991,8.991],[9.815,8.608],[10.555,8.099],[11.211,7.491],[11.796,6.81],[12.33,6.081],[12.832,5.315],[13.311,4.518],[13.765,3.688],[14.18,2.821],[14.532,1.913],[14.796,.97]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43],[-6.46,4.68,.43],[8.48,.85,.48],[2.44,-7.68,.6],[-10.03,-5.3,.55],[8.6,-6.45,.61],[7.95,7.06,.42],[-2.37,-10.36,.52],[-12.92,3.29,.49],[-8.43,-10.3,.62],[6.23,-11.62,.65],[12.91,-3.22,.53],[-7.1,10.81,.48]]}],trail:[[.15,-1.12,.43],[-.09,-.49,.43],[.36,.14,.43],[.28,.78,.43],[.85,1.41,.43],[.85,2.04,.43],[1.45,2.67,.43],[1.42,3.3,.43],[1.94,3.94,.43],[1.79,4.57,.43],[2.15,5.2,.43]],approach:[2,5.6],dock:[[2,11.2],[2,16.2]],boat:[5.2,14.4]};var ki={en:{file:"island.glb",layout:rg,pet:"art/cozy/bunny.png",star:!0,places:{grammar:{name:"Grammar Workshop",es:"el Taller de gram\xE1tica",tile:["Grammar","Gram\xE1tica"],tall:4.4,say:["Let's build some sentences.","Armemos unas oraciones."],what:["Build sentences and pick the right word.","Arma oraciones y elige la palabra correcta."]},translate:{bld:"reading",name:"Translate",es:"Traducir",at:"Translate",toEs:"a Traducir",tile:["Translate","Traducir"],tall:7,say:["Let's translate!","\xA1A traducir!"],what:["Read a short paragraph in English, then write it in Spanish.","Lee un p\xE1rrafo corto en ingl\xE9s y escr\xEDbelo en espa\xF1ol."]},speaking:{name:"Chat Caf\xE9",es:"el Caf\xE9 de charla",tile:["Speaking","Pronunciaci\xF3n"],tall:4.2,say:["Say it out loud!","\xA1Dilo en voz alta!"],what:["Listen, then say the phrase out loud.","Escucha y luego di la frase en voz alta."]},boards:{name:"Word Market",es:"el Mercado de palabras",tile:["Word boards","Tableros de palabras"],tall:3.6,say:["Match the words and pictures.","Une las palabras con los dibujos."],what:["Match each word to its picture.","Une cada palabra con su dibujo."]}},boat:["Sail to English Island","Navega a la isla de Ingl\xE9s"]},geo:{file:"geo.glb",layout:og,pet:"art/parrot.png",star:!1,places:{pres:{name:"Presidents' Hall",tile:["US Presidents"],tall:4.4,say:["Who was number 16?"],what:["Name the presidents in order, on the board."]},capus:{name:"The Capitol",tile:["US Capitals"],tall:4.4,say:["What's the capital of Texas?"],what:["Type the capital of each state, or tap it on the map."]},capeu:{name:"World Capitals",game:"world",tile:["World Capitals","Europe, Africa"],tall:5,say:["From Paris to Nairobi, how many capitals do you know?"],what:["Pick a continent and name each country's capital."]},flags:{name:"Flag Tower",tile:["Flags"],tall:5.8,say:["So many flags!"],what:["Name the flags of the world, region by region."]},looks:{name:"Twin Flags",tile:["Look-alike flags"],tall:3.4,say:["Can you spot the difference?"],what:["Tell apart the flags that look almost the same."]}},boat:["Sail to Geography Island","Navega a la isla de Geograf\xEDa"]},es:{file:"es.glb",layout:ag,star:!0,places:{grammar:{name:"Workshop",es:"El Taller",tile:["Grammar"],tall:4.3,say:["Let's put a sentence together."],what:["Build Spanish sentences and choose the right word."]},translate:{bld:"reading",name:"Translate",es:"Traducir",at:"Translate",tile:["Translate"],tall:4.5,say:["\xBFListo? Let's translate!"],what:["Read a short paragraph in Spanish, then write it in English."]},speaking:{name:"Caf\xE9",es:"La Cafeter\xEDa",tile:["Speaking"],tall:3.9,say:["\xA1Un caf\xE9, por favor!"],what:["Listen to Mexican Spanish, then say the phrase out loud."]},boards:{name:"Market",es:"El Mercado",tile:["Word boards"],tall:3.5,say:["How many words do you know?"],what:["Match Spanish words to pictures on a word board."]}},boat:["Sail to Spanish Island","Navega a la isla de Espa\xF1ol"]},home:{file:"home.glb",layout:lg,places:{},star:!1,boat:["Sail home","Volver a casa"]}},cg=new URL(".",import.meta.url).href,wh={},hg={},pf;function mf(s,e){if(wh[s])return wh[s];let t=pf||(pf=new hh().setDecoderPath(cg+"draco/")),n=new ah().setDRACOLoader(t);return wh[s]=n.loadAsync(cg+s,e).then(({scene:i})=>({scene:i})).catch(i=>{throw delete wh[s],pf===t&&(pf=null),i})}function ET(){try{let s=document.createElement("canvas");return!!(s.getContext("webgl2")||s.getContext("webgl"))}catch{return!1}}async function CT(s,e){let t=e.visit,n=t?ki.home:ki[e.world]||ki.en,i=n.places,r=n.layout,o=!!r.coast,a=n===ki.en,l=n===ki.es,c=bo(e.look,{p:["girl","boy"].includes(e.player)?e.player:a?"girl":"boy",pk:e.eco?.pets?.active||e.pet||"bunny",wear:e.eco?.wear}),h=c.p,u=n===ki.home,f=e.lang?e.lang==="bi":a,d=(z,he)=>f&&he?`${z} \xB7 ${he}`:z,p=matchMedia("(prefers-reduced-motion: reduce)").matches;s.classList.toggle("isl-es",l),s.innerHTML=`<div class="isl-load">${n.pet?`<img src="${n.pet}" alt="">`:""}<p>${d("Getting the island ready\u2026","Preparando la isla\u2026")}</p><progress aria-label="Loading" max="1" value="0"></progress></div>`;let _=u?t?.eco||e.eco:null,m=_?.land?.size??(_?.land?.islet?4:1),g=u&&(r.tiers[m-1]||r.tiers[0]),y=t?null:_?.pets,M=c.pk,v=t?Q0(t.eco,{p:h}):null,b=u?null:l?"ajo":a?"bunny":"parrot",w=c0();e={...e,two:d,bilingual:f,reduce:p,timeOfDay:w.read,photo(){N.render(k,de);let z=document.createElement("canvas");z.width=K.width,z.height=K.height;let he=z.getContext("2d");return he.fillStyle=e.timeOfDay().darkness>.5?"#"+k.fog.color.getHexString():ue?"#ffefd9":"#a6e6fa",he.fillRect(0,0,K.width,K.height),he.drawImage(K,0,0),z.toDataURL("image/png")}};let x=e.arrive||!!t,S=window.POCO_RT?.on&&window.POCO_CLOUD?.user(),T=z=>!["bunny","parrot","ajo"].includes(z),R=T(M)||v?.pk&&T(v.pk)||y?.owned.some(z=>T(z.id))||_?.inv?.memorial||_?.placed?.some(z=>z.id==="memorial"),I=_||S||Object.keys(c.wear.pet).length||Object.keys(c.wear.player).length,F=s.querySelector("progress"),X=2+ +!!I+ +!!(R||S),C={};function U(z){let he=me=>{C[z]=me,F.value=Object.values(C).reduce((je,Rt)=>je+Rt,0)/X};return mf(z,me=>{me.total&&he(.85*me.loaded/me.total)}).finally(()=>he(1))}let V,G,W,D,H;try{[V,G,W,D]=await Promise.all([U(n.file),U("characters.glb"),I&&U("items.glb").catch(()=>null),R?U("companions.glb"):S&&U("companions.glb").catch(()=>null)])}catch(z){e.fail(z);return}if(!s.isConnected)return;s.classList.toggle("isl-geo",e.world==="geo"),s.classList.toggle("isle",!!_),s.innerHTML=`<div class="isl-ui">
      <button class="isl-btn" data-w="exit" title="Back to the list">\u2039 ${d("List","Lista")}</button>
      <div class="isl-mid"><div class="isl-prog" id="islProg"></div><div class="isl-hud" id="islHud"></div></div>
      <div class="isl-zoom"><button class="isl-btn" data-w="zin" aria-label="Zoom in">+</button><button class="isl-btn" data-w="zout" aria-label="Zoom out">\u2212</button></div>
    </div>
    <div id="islLabels"></div>
    <div class="isl-bubble" id="islBub"></div>
    <section class="isl-sign" id="islCard" aria-live="polite" hidden></section>
    <p class="isl-help" id="islHelp">${u?d("Tap to walk or choose Ecocat to sail","Toca para caminar o elige Ecocat para navegar"):o?d("Tap to walk, hold to run","Toca para caminar, mant\xE9n para correr"):d("Tap the ground to walk, or tap a building","Toca el suelo para caminar, o toca un edificio")}</p>
    <div class="isl-fade" id="islFade"></div>`;let N=new sh({antialias:!0,alpha:!0}),j=p0(N);N.shadowMap.enabled=!0,N.shadowMap.type=dc,N.outputColorSpace=It,N.toneMapping=ri;let K=N.domElement;K.className="isl-cv",s.prepend(K);let k=new $o,te=u?"home":l?"es":a?"en":"geo",q=u?g.radius:r.coast||13,{sea:ae,clock:Q,haze:ee,bounce:ge,dark:Se}=a0(te,q,r.buildings?.grammar?.pos),Ce=d0(k,p);e.sleepEffect=Ce.sleepEffect,k.add(ae),k.fog=new Yo(ee,36,90);let le=new nn(36,1,.5,300),de=le,ue=null,Ie=!1,$e=new ba(16774652,ge,1.84);k.add($e);let qe=new lr(16773342,2.1);qe.position.set(-9,20,12),qe.castShadow=!0;let _t=o&&devicePixelRatio>1?1536:2048;qe.shadow.mapSize.set(_t,_t),Object.assign(qe.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60}),qe.shadow.bias=-8e-4,qe.shadow.normalBias=.03,qe.shadow.radius=4,k.add(qe,qe.target);let Qe=V.scene.clone(),Ee=G.scene.getObjectByName("player_"+h).clone(),He=Mo(M,G,D);He.name="pet",Qe.add(Ee,He);let pt=b&&Y0(b,G,p);pt&&Qe.add(pt.root);let $=z=>Qe.getObjectByName(z),Nt=new Map;function dt(z){if(!z.isMesh)return;let he=z.material,me=he.emissive&&he.emissive.r+he.emissive.g+he.emissive.b>0;Nt.has(he)||Nt.set(he,new an({name:he.name,color:he.color,vertexColors:he.vertexColors,emissive:me?he.emissive.clone().multiplyScalar(.35):0})),z.material=Nt.get(he),z.castShadow=!/^(island|paths|flowers|tufts|cloud|far)/.test(z.name),z.receiveShadow=!/^(cloud|marker)/.test(z.name)}Qe.traverse(dt),k.add(Qe);let ut=u0({style:te,layout:r,radius:q,scene:k,world:Qe,sky:$e,sun:qe,haze:ee,bounce:ge,dark:Se,tide:Q,el:s});y&&(e.bedtime=f0(e,He,p));let we=o&&r0(Qe,qe,p),Ut=$("marker"),Ue=$("boat"),Ze=He.getObjectByName("pet_earL"),O=He.getObjectByName("pet_earR"),A=He.getObjectByName("pet_arm"),ne=$(Ee.name+"_body"),_e=new Je;_e.add(...He.children.slice()),He.add(_e),He.rotation.order="YXZ",Ut.visible=n.star&&!t;let fe=["cloud1","cloud2","cloud3","cloud4"].map($).filter(Boolean);fe.forEach(z=>z.userData.x0=z.userData.x0??z.position.x);let Me={};Object.keys(i).forEach(z=>{let he=i[z].bld||z,me=$("bld_"+he),je=r.buildings[he];me.traverse(Rt=>Rt.userData.place=z),Me[z]={mesh:me,pos:new B(je.pos[0],0,je.pos[1]),door:new B(je.door[0],0,je.door[1]),r:z==="boards"||z==="looks"?2:je.r}}),Ue.traverse(z=>z.userData.place="boat");let Te=new B(r.boat[0],0,r.boat[1]),L=new B(r.dock[1][0],0,r.dock[1][1]-.7),Z=null,ie=!!x,P=["island","paths","dock"].map($).filter(Boolean);u&&($("cottage").traverse(z=>z.userData.place="cottage"),P.push($("boardwalk")),r.tiers.forEach((z,he)=>{let me=he+1;$("land_"+me).visible=z.radius<=g.radius,$("shore_"+me).visible=z===g,z.radius<=g.radius&&P.push($("lawn_"+me))}));let se=()=>u?{}:Object.fromEntries(e.info().map(z=>[z.k,z])),re=se(),ye=["grammar","translate","speaking"],xe=()=>{if(n.star){for(let z of ye)if(re[z]&&!re[z].done)return z}return null},ve=x?L.clone():hg[e.world],Be=ve?ve.clone():new B(u?.65:0,0,u?1.2:2.6);Ee.position.copy(Be),Ee.rotation.y=ve?Math.atan2(-Be.x,-Be.z):0,u&&!x?He.position.set(Be.x+.75,0,Be.z-1.25):He.position.set(Be.x+1,0,Be.z+.8),Ue.position.copy(Te),Ue.rotation.y=Math.PI;let Pe=null,pe=null,Le={},Fe=null,be=1,ot=Ee.position.clone(),it=x?{dir:-1,t:0}:null,Nn=new B(0,12.5,14.5),Qn=z=>s.querySelector(z),zi=Qn("#islLabels"),_s=Qn("#islProg"),ja=Qn("#islHud"),Bt=Qn("#islBub"),Zt=Qn("#islCard"),Hi=Qn("#islHelp"),ui=Qn("#islFade");function yr(){if(re=se(),zi.innerHTML=Object.keys(i).map(z=>`<button class="isl-lab ${re[z]&&re[z].done?"done":""}" data-w="go" data-k="${z}">${re[z]&&re[z].done?'<i class="ck">\u2713</i>':""}${i[z].name}${l?`<small lang="es">${i[z].es}</small>`:""}</button>`).join("")+'<button class="isl-lab boat" data-w="go" data-k="boat">Ecocat</button>',ue?.bunks)_s.textContent=d("Bunkhouse","Dormitorio");else if(ue)_s.textContent=t?d(`Visiting ${t.name}\u2019s house`,`En casa de ${t.name}`):d("My house","Mi casa");else if(t)_s.textContent=d(`Visiting ${t.name}'s island`,`Visitando la isla de ${t.name}`);else if(u)_s.textContent=d("My island","Mi isla");else if(n.star){let z=ye.filter(he=>re[he]&&re[he].done).length;_s.innerHTML=`<b>${z}</b> ${d(`of ${ye.length} today`,`de ${ye.length} hoy`)}<span class="bar"><i style="width:${Math.round(z/ye.length*100)}%"></i></span>`}else _s.innerHTML="<b>Geography Island</b>"}yr();let ys=0;function Tn(z,he,me){Bt.innerHTML=`${z}${f&&he?`<small>${he}</small>`:""}`,Bt.classList.add("on"),clearTimeout(ys),ys=setTimeout(()=>Bt.classList.remove("on"),me||5200)}let vs=e.name?", "+Vi(e.name):"",Gi=z=>i[z].at||"the "+i[z].name,Ka=z=>i[z].toEs||i[z].es.replace(/^el /,"al ").replace(/^la /,"a la ");function vr(z=e.arrive){if(t||ue||Ie||Mt?.editing||pn?.active||it)return;if(H)return H.greet(Tn);if(u)return Tn(`Welcome home${vs}!`,"\xA1Ya estamos en casa!",3200);if(!n.star)return Tn(z?"Land ho! Welcome to Geography Island.":`Hi${vs}! Pick a game. Beat a best score?`,"",6e3);let he=xe();if(l)return Tn(z?"\xA1Hola! I'm Ajo. Welcome to Spanish Island.":he?`\xA1Hola${vs}! I'm Ajo. Follow the star to ${Gi(he)}.`:"\xA1Muy bien! You finished all three today. The Market is still open!");z?Tn("Land ho! Welcome to English Island.","\xA1Tierra a la vista! \xA1Llegamos a la isla de Ingl\xE9s!"):he?ve?Tn(`Welcome back! Next: ${Gi(he)}.`,`\xA1Hola otra vez! Ahora vamos ${Ka(he)}.`):Tn(`Hi${vs}! Let's go to ${Gi(he)}. Follow the star!`,`\xA1Hola! Vamos ${Ka(he)}. \xA1Sigue la estrella!`,7e3):Tn(`You did all 3 today${vs}! Bravo!`,"\xA1Hiciste las 3 hoy! El Mercado de palabras sigue abierto.")}let Mr=!it&&setTimeout(vr,500);function Vi(z){return String(z).replace(/[&<>"]/g,he=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[he])}let Ms=null;function Th(z){if(Si.close(),Fe=z,Zt.dataset.c=z,z==="bunkhouse")Zt.innerHTML=`<button class="btn cta" data-w="open" data-k="bunkhouse">${d("Enter bunkhouse","Entrar al dormitorio")}</button>`;else if(z==="cottage")Zt.innerHTML=`<button class="btn cta" data-w="open" data-k="cottage">${d("Go inside","Entrar")}</button>`;else if(z==="boat"){let he=Object.entries(ki).filter(([,me])=>t?me===ki.home:me!==n);Zt.innerHTML=`<div class="isl-stop"><b>Ecocat</b><span>${d("Where to?","\xBFAd\xF3nde vamos?")}</span></div>
        ${he.map(([me,je])=>`<button class="btn cta" data-w="sail" data-to="${me}">${je.boat[0]}${f?`<small>${je.boat[1]}</small>`:""}</button>`).join("")}
        ${!t&&_?.inv?.rod?`<button class="isl-btn" data-w="fish">${d("Fish","Pescar")}</button>`:""}`}else{let he=i[z],me=he.tile,je=re[he.game||z]||{},Rt=je.pics&&je.pics.length?`<span class="isl-fan">${je.pics.slice(0,3).map(en=>`<img src="${en}" alt="">`).join("")}</span>`:a?`<img class="isl-tic" src="art/cozy/${z==="boards"?"vocab":he.bld||z}.png" alt="">`:"",Et=l?he.name:je.title||me[0],et=l?he.es:he.game?me[1]:f?je.title?je.sub:me[1]||je.sub:"",nt=l?me[0]:he.name;Zt.innerHTML=`<div class="isl-stop">${Rt}<div>${Et!==nt?`<small class="isl-kicker">${Vi(nt)}</small>`:""}<b>${Vi(Et)}</b><span>${Vi(et||"")}</span></div></div>
        <p class="isl-what">${l&&je.title?`<b>${Vi(je.title)}</b> `:""}${he.what[0]}${f&&he.what[1]?`<small>${he.what[1]}</small>`:""}</p>
        <p class="isl-cs">${je.done?d("\u2713 Done today","Ya lo hiciste hoy"):Vi(je.status||"")}</p>
        <button class="btn cta" data-w="open" data-k="${z}"><span>${je.done?d("Play again","Otra vez"):d("Play","Jugar")}</span><small>${a&&z!=="boards"?"2 min":""}</small></button>
        <p class="isl-tip">${d(he.say[0],he.say[1])}</p>`,Tn(he.say[0],he.say[1],4e3)}Zt.insertAdjacentHTML("afterbegin",`<button type="button" class="isl-close" data-w="dismiss" aria-label="${d("Close","Cerrar")}">\xD7</button>`),To&&To.moveCompass(Zt.querySelector(".isl-stop")),Zt.hidden=!1,Zt.scrollTop=0,s.classList.add("isle-sign")}function Wi(){Fe&&(To&&To.moveCompass(),Fe=null,Zt.hidden=!0,s.classList.remove("isle-sign"))}function E(){Ms=Fe,Wi(),Bt.classList.remove("on")}let Y=()=>H?.crew?.evening?.sites,ce=z=>z==="boat"?L:z==="cottage"?dh:z==="bunkhouse"?Y().door:z==="outside"?ue.door||Va:Me[z].door,J=new Aa,oe=new Ne,Ae=[],Ge=!1;function Re(z,he,me=!1){Ge=o&&(me||!!he||Ee.position.distanceToSquared(z)>100),pe=he,Ae=Lt.route(Ee.position,z),Pe=Ae.pop()||null,Z=Ae.at(-1)||null,Hi.classList.add("gone")}function De(z,he){let me=K.getBoundingClientRect();return oe.set((z-me.left)/me.width*2-1,-((he-me.top)/me.height)*2+1),J.setFromCamera(oe,de),J}function We(z,he,me){if(it||Ie||pn?.active)return;if(De(z,he),Mt?.editing)return Mt.pick(J);if(Dn?.plots&&Qe.updateMatrixWorld(),pt&&pt.root.visible&&J.intersectObject(pt.root,!0).length)return Fe&&E(),clearTimeout(Mr),vr(!1);if(!ue&&H?.crew?.pick(J)){clearTimeout(Mr),H.crew.card.active&&(Fe&&E(),Pe=pe=Z=null,Le={},Bt.classList.remove("on"));return}let je=!ue&&Y()?.pick(J);if(je==="bunkhouse")return Ke(je);if(je==="tavern")return window.POCO_JOBS.page();if(!ue&&Dn?.pickPen(J)||Dn?.plots.pick(J)||ws?.pick(J))return;if(ws?.unfollow(),ue){if(ue.bunks&&J.intersectObject(ue.beds,!0).length)return window.POCO_JOBS.page();let nt=J.intersectObjects([ue.exit,ue.boards],!0)[0];nt&&ue.exit.getObjectById(nt.object.id)?Ke("outside"):nt&&Re(nt.point.clone().setY(0),null);return}let Rt=u?[$("cottage")]:Object.values(Me).map(nt=>nt.mesh).filter(nt=>nt.visible),Et=J.intersectObjects(Rt.concat([Ue],P),!0)[0];if(!Et)return;let et=Et.object.userData.place;if(et)return Ke(et);Re(Et.point.clone().setY(0),null,me)}function Ke(z){it||Ie||pn?.active||Mt?.editing||(ws?.unfollow(),z==="boat"&&(ie=!1),Re(ce(z).clone(),z),Ms=null,Wi())}let Ye=null,ke=null,lt,Ft,vt=new Map;K.addEventListener("pointerdown",z=>{if(pn?.active){pn.reel();return}if(Mt?.editing&&Mt.pan(De(z.clientX,z.clientY),!0),clearTimeout(lt),vt.set(z.pointerId,z),Ye={x:z.clientX,y:z.clientY,t:Date.now()},o&&vt.size===1&&(lt=setTimeout(()=>{We(Ye.x,Ye.y,!0),Ye=null},310)),vt.size===2){let[he,me]=[...vt.values()];ke={d:Math.hypot(he.clientX-me.clientX,he.clientY-me.clientY),z:be}}}),K.addEventListener("pointermove",z=>{if(vt.has(z.pointerId)&&(vt.set(z.pointerId,z),Ye&&Math.hypot(z.clientX-Ye.x,z.clientY-Ye.y)>=12&&clearTimeout(lt),Mt?.editing&&!ke&&Ye&&Math.hypot(z.clientX-Ye.x,z.clientY-Ye.y)>=12&&Mt.pan(De(z.clientX,z.clientY)),ke&&vt.size===2)){let[he,me]=[...vt.values()];be=Xt(ke.z*ke.d/Math.max(20,Math.hypot(he.clientX-me.clientX,he.clientY-me.clientY)))}});let Tt=z=>{if(clearTimeout(lt),vt.delete(z.pointerId),!vt.size){if(z.type==="pointerup"&&!ke&&Ye&&Math.hypot(z.clientX-Ye.x,z.clientY-Ye.y)<12&&Date.now()-Ye.t<600){let he=Ft&&Ye.t-Ft.t<360&&Math.hypot(Ye.x-Ft.x,Ye.y-Ft.y)<44;We(z.clientX,z.clientY,!!he),Ft=Ye}ke=Ye=null}};K.addEventListener("pointerup",Tt),K.addEventListener("pointercancel",Tt);let Xt=z=>ue?Math.min(1.4,Math.max(.46,z)):Math.min(u?3.3:o?3.6:1.6,Math.max(u?.36:.55,z));K.addEventListener("wheel",z=>{z.preventDefault(),be=Xt(be*Math.exp(Math.max(-50,Math.min(50,z.deltaY))*.004))},{passive:!1});function Ve(z){if(z==="boat")return Zt.querySelector('[data-w="sail"]')?.focus();if(z==="bunkhouse"&&Fe===z)return Ss(!0,null,!0);if(z==="cottage"&&Fe===z)return Ss(!0);u||(hg[e.world]=Me[z].door.clone(),e.open(i[z].game||z))}let hn=z=>{if(!s.isConnected||Si.open||Mt?.editing||pn?.active||document.querySelector("dialog[open], .msn-wrap"))return;let he=z.key.toLowerCase();if(Le.shift=z.shiftKey,he==="escape"&&Fe)return E();["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(he)?(Le[he]=!0,z.preventDefault()):he==="enter"&&Fe&&!it&&!z.target.closest?.("button")&&Ve(Fe)},bt=z=>{Le[z.key.toLowerCase()]=!1};addEventListener("keydown",hn),addEventListener("keyup",bt),s.addEventListener("click",z=>{let he=z.target.closest("[data-w]");if(!he)return;let me=he.dataset.w;Ie||(me==="dismiss"?E():me==="outside"?Ss(!1):me==="exit"?e.exit():me==="go"?Ke(he.dataset.k):me==="open"?Ve(he.dataset.k):me==="fish"&&Fe==="boat"?pn?.cast():me==="sail"?Xi(he.dataset.to):me==="zin"?be=Xt(be/1.25):me==="zout"&&(be=Xt(be*1.25)))});function Xi(z){it||Fe!=="boat"||(t?z!=="home":!ki[z]||ki[z]===n)||(ui.style.transition="",Wi(),Hi.classList.add("gone"),Pe=null,pe=null,di?.stop(),it={dir:1,t:0,to:z},Tn(a?"All aboard! Anchors up!":"All aboard!","\xA1Todos a bordo!",3e3))}let zt=Object.values(Me).map(z=>({x:z.pos.x,z:z.pos.z,r:o?Math.min(z.r+.35,z.pos.distanceTo(z.door)-.08):z.r+.35})).concat((u?g.colliders:r.trees).map(([z,he,me])=>({x:z,z:he,r:me+.3})));if(o&&r.buildings.vocab){let{pos:z,r:he}=r.buildings.vocab;zt.push({x:z[0],z:z[1],r:he})}pt&&zt.push(pt.obstacle);let bs=r.approach||r.dock[0],bi=r.dock[1],qi=z=>Math.abs(z.x-bs[0])<.75&&z.z>bs[1]-1.5&&z.z<bi[1]-.3;function yt(z){if(!Lt.shore(z.x,z.z))return z.copy(Ee.position);for(let he of zt){let me=z.x-he.x,je=z.z-he.z,Rt=Math.hypot(me,je);Rt<he.r&&(z.x=he.x+(Rt?me/Rt:1)*he.r,z.z=he.z+je/(Rt||1)*he.r)}return Lt.shore(z.x,z.z)||z.copy(Ee.position),z}let Gt=new B,qt=new B;function At(z,he,me){let je=he-z.rotation.y;je=Math.atan2(Math.sin(je),Math.cos(je)),z.rotation.y+=je*Math.min(1,me)}let Lt=Wa(r,zt,g),Mt,Dn,di,pn,Ss,br,gf,ws,xf=[],Ws=!1,wo=new Map((window.ISLAND_CATALOG?.items||[]).map(z=>[z.id,z]));if(_){let z=function(et,nt,en,jt=null){let wt=b0({scene:et,models:W?.scene,extras:D?.scene,player:Ee,pet:He,petKind:M,visit:t,own:{wear:c.wear},eco:_,map:nt,obstacles:en,catalog:wo,reduce:p,load:mf,api:e});xf.push(wt.plots);let Kt=j0({player:Ee,pet:He,book:jt?.book,arm:A,earL:Ze,earR:O,bBody:_e,api:e,visit:t,eco:_,furniture:wt,map:nt,reduce:p,turn:At});return{room:jt,map:nt,obst:en,furniture:wt,companion:Kt}},me=function(){Le={},Z=Pe=pe=null,di.stop(),Wi(),Hi.classList.add("gone"),Bt.classList.remove("on")},je=function(){ue&&!Lt.clear(Ee.position.x,Ee.position.z)&&Ee.position.copy(Va),yt(Ee.position)},he=z(Qe,Lt,zt);if({furniture:Dn,companion:di}=he,br=he.furniture.dress,t){let et=new Je,nt=Sh({look:v,characters:G,extras:D,shade:dt,dress:br});nt.body.position.set(-1.8,0,.4),nt.body.rotation.y=.55,nt.body.name="visit_host_player",et.add(nt.body),nt.buddy&&(nt.buddy.position.set(-.9,0,1.15),nt.buddy.rotation.y=.3,nt.buddy.name="visit_host_pet",et.add(nt.buddy)),et.name="visit_host",Qe.add(et)}!t&&Dn.entries.length!==(_.placed||[]).length&&(_.placed=Dn.entries.map(et=>et.item),e.save(),e.toast(d("Some items went back into My things","Algunos objetos volvieron a Mis cosas"))),y&&(H=$0({player:Ee,pet:He,obstacles:zt,dock:L,el:s,esc:Vi,eco:_,api:e,bBody:_e,earL:Ze,earR:O,arm:A,map:Lt,furniture:Dn,world:Qe,characters:G,extras:D,shade:dt,reduce:p})),t||(pn=K0({el:s,scene:k,player:Ee,eco:_,api:e,reduce:p,pause:me,resume:je})),Mt=w0({el:s,api:e,eco:_,visit:t,scene:k,furniture:Dn,catalog:wo,map:Lt,pause:me,resume:je});let Rt,Et;Ss=async(et,nt,en=!1)=>{if(Ie||Mt.editing||it||pn?.active||et===!!ue)return;Ie=!0,me();let jt=Qn("[data-w=exit], [data-w=outside]");s.classList.add("isle-changing");let wt=p||nt?0:260;ui.style.transition=`opacity ${wt}ms`,ui.style.opacity=1;try{let Kt=ue?.bunks?Y().door:dh,[$i]=await Promise.all([et&&!en&&!Rt&&mf("house.glb"),new Promise(mt=>setTimeout(mt,wt))]);if(!s.isConnected)return;if($i){let mt=$i.scene.clone();mt.traverse(Vn=>{dt(Vn),Vn.isMesh&&(Vn.material=Vn.material.clone())});let tn=m0(mt,wo,_),An=tn.layout.colliders.map(([Vn,tl,_g])=>({x:Vn,z:tl,r:_g+.3}));Rt=z(mt,Wa(tn.layout,An),An,tn),k.add(mt)}let Zi=et?Rt:he;if(en){let mt=Y().room;mt.root.parent||k.add(mt.root),Zi={...he,room:mt,map:mt.map,obst:mt.walls}}ue&&(ue.root.visible=!1),{room:ue,map:Lt,obst:zt,furniture:Dn,companion:di}=Zi,Mt.space(Zi),et&&(Et=be),be=et?1:Et,de=ue?.camera||le,Qe.visible=ae.visible=!et,ue&&(ue.root.visible=!0),(et?ue.root:Qe).add(Ee,He),$e.groundColor.set(et?16764858:ge),qe.position.set(et?6:-9,20,12),Ee.position.copy(et?ue.door||Va:Kt),Ee.rotation.y=et?1.15:0,He.position.copy(Ee.position),et?(He.position.x+=1.1,He.position.z-=.66,He.rotation.y=Ga):He.position.z+=.72,yt(He.position),ot.copy(Ee.position),Ws=!0,jt.dataset.w=et?"outside":"exit",jt.textContent=et?"\u2039 "+d("Go outside","Salir"):"\u2039 "+d("List","Lista"),jt.title=jt.textContent,s.classList.toggle("isle-room",et),yr(),nt&&Mt.open(nt)}catch(Kt){console.error(Kt),e.toast(d("The house couldn\u2019t load. Try again.","No se pudo cargar la casa. Int\xE9ntalo de nuevo."))}finally{ui.style.opacity=0,s.classList.remove("isle-changing"),Ie=!1}},gf=et=>{Object.assign(_,et);for(let nt of[he,Rt])nt&&(nt.companion.stop(),nt.furniture.rebuild());Rt?.room.paint()},!t&&e.place&&!it&&(wo.get(e.place)?.cat==="home"?Ss(!0,e.place):Mt.open(e.place))}else I&&(br=Kd({models:W?.scene,extras:D?.scene,catalog:wo,petKind:M}).dress,br(Ee,"player",c.wear.player),br(He,"pet",c.wear.pet));function ug(){if(it||Ie||pn?.active)return;Ie=!0,Le={},Pe=pe=Z=null,Wi(),Hi.classList.add("gone"),di?.stop();let z=p?0:420;ui.style.transition=`opacity ${z}ms`,ui.style.opacity=1,setTimeout(()=>{s.isConnected&&e.sail("home")},z+20)}let Si=Mt?Mt.tools:xh({el:s,api:e,home:ug}),To=!t&&o0(Si,u?{...r,radius:g.radius}:r,i,Ee,e,z=>ue?Ss(!1):Ke(z),xe);Si.dialog.addEventListener("close",()=>{Le={}}),t||e.hud?.(ja);try{ws=sg({el:s,api:e,tools:Si,scene:k,world:Qe,characters:G,extras:D,guide:pt,shade:dt,player:Ee,pet:He,petKind:M,who:h,look:c,home:u,visit:t,reduce:p,turn:At,project:Xs,dress:br,redecorate:gf,navigate:z=>Re(z,null),room:()=>ue,enterHouse:()=>Ss?.(!0),busy:()=>!!(Ie||it||Mt?.editing||pn?.active)})}catch(z){console.error("multiplayer",z)}let dg=new B(-.45,-.13,1.25),fg=new B(.5,-.13,1.5);function _f(){Ue.updateMatrixWorld(),Ue.localToWorld(Ee.position.copy(dg)),Ue.localToWorld(He.position.copy(fg)),Ee.rotation.y=He.rotation.y=Ue.rotation.y}let Ah=z=>z*z*(3-2*z);function pg(z){it.t+=z;let he=it.t;if(it.dir>0)Ue.rotation.y=Math.PI*(1-Ah(Math.min(1,he/1.6))),Ue.position.z=Te.z+Math.max(0,he-.8)**1.6*4,Ue.position.x=Te.x+Math.max(0,he-.8)*1.2,_f(),ui.style.opacity=Math.max(0,Math.min(1,(he-3.4)/.8)),he>4.3&&!it.done&&(it.done=!0,e.sail(it.to));else{let me=Math.min(1,he/3.2);Ue.rotation.y=Math.PI,Ue.position.set(Te.x+(1-Ah(me))*6,0,Te.z+(1-Ah(me))*28),_f(),ui.style.opacity=Math.max(0,1-he/.7),he>3.4&&(it=null,Ue.position.copy(Te),Ee.position.copy(L),He.position.set(L.x+.8,0,L.z+.6),Ee.rotation.y=Math.PI,vr(),e.place&&Mt?.open(e.place))}Ue.position.y=Math.sin(he*2.2)*.05,Ue.rotation.z=Math.sin(he*1.7)*.025}let yf=performance.now(),Qt=0,vf=!0,Ao=0,_n=0,Gn=0;function Mf(){let z=s.clientWidth||innerWidth,he=s.clientHeight||innerHeight;if(z===_n&&he===Gn)return;_n=z,Gn=he,N.setSize(z,he,!1),le.aspect=z/he,le.updateProjectionMatrix();let me=u?Math.max(1.15,Math.min(2.3,he/z*1.17))*(1+.045*(g.radius-7)):o?Math.min(1.7,Math.max(1.1,he/z)):l?Math.min(2.25,Math.max(1.3,he/z)):z<he?1.55:1;Nn.set(0,12.5,14.5).multiplyScalar(me)}Mf();let bf=new ResizeObserver(Mf);bf.observe(s);let wi=new B,Sf=Qn(".isl-ui"),wf=Si.bar.querySelector(".isle-alerts"),Ts={left:0,top:0,bottom:0};function mg(){Ts.left=Sf.firstElementChild.offsetLeft,Ts.top=Sf.offsetHeight,Ts.bottom=Si.bar.offsetTop-8-(wf?.offsetHeight?wf.offsetHeight+10:0)}function Eh(z,he,me){z._x===he&&z._y===me||(z._x=he,z._y=me,z.style.transform=`translate(${he}px, ${me}px) translate(-50%, -100%)`)}let As=0,Ja=0,Qa=0;function gg(z){let he=H?.crew?.card,me=he?.active?he.dialog.offsetHeight*.45:Fe?Math.max(0,(Gn-Zt.offsetTop-70)*.5):0;As===me&&(!As||le.view.fullWidth===_n&&le.view.fullHeight===Gn)||(As=p||Math.abs(me-As)<.5?me:As+(me-As)*(1-Math.exp(-10*z)),As?le.setViewOffset(_n,Gn,0,As,_n,Gn):le.clearViewOffset())}let Ch=[];function xg(z,he,me,je){let Rt=z.dataset.k==="boat",Et=z.offsetWidth,et=z.offsetHeight,nt=Et/2+Ts.left,en=Ts.bottom;if(Rt&&wi.z>1&&(he=_n,me=Gn),he=Math.max(nt,Math.min(_n-nt,he)),me=Math.max(je+et+6,Math.min(en,me)),me-et<je){z.style.visibility="hidden";return}for(let jt of Ch)if(Math.abs(he-jt._x)<(Et+jt.offsetWidth)/2+4&&me>jt._y-jt.offsetHeight-4&&me-et<jt._y+4){z.style.visibility="hidden";return}Eh(z,he,me),Ch.push(z)}function Xs(z,he,me){wi.copy(z),wi.y+=he,wi.project(de);let je=pt&&me===Bt,Rt=je||!o&&me.dataset.k==="boat"||wi.z<1&&Math.abs(wi.x)<1.2&&Math.abs(wi.y)<1.2;if(me.style.visibility!==(Rt?"":"hidden")&&(me.style.visibility=Rt?"":"hidden"),!Rt)return;let Et=(wi.x+1)/2*_n,et=(1-wi.y)/2*Gn,nt=Ts.top;if(je){let en=wi.z>1||Et<20||Et>_n-20||et<nt+6+Bt.offsetHeight||et>Ts.bottom;if(Bt.classList.toggle("detached",en),en)return Eh(Bt,_n/2,Ts.bottom-4);let jt=Bt.offsetWidth/2+8,wt=l?Math.min(74,Bt.offsetWidth/2-18):0,Kt=Math.min(_n-jt-wt,Math.max(jt+wt,Et));Bt.style.setProperty("--tail",Et-Kt+"px"),Et=Kt}if(me.classList.contains("work-voice")){let en=me.offsetWidth/2+8;Et=Math.max(en,Math.min(_n-en,Et)),et=Math.max(me.offsetHeight+8,Math.min(Gn-85,et))}if(me.parentNode===zi||me.classList.contains("mp-tag"))return xg(me,Et,et,nt);Eh(me,Et,et)}let el=new B,Tf=new B,Yi=new B;function Af(z){if(!vf)return;if(!K.isConnected)return Ef();let he=Math.min(.5,(z-yf)/1e3),me=Math.min(o&&!it?.09:_?.06:.05,he);yf=z,Qt+=me,w.refresh(z),e.bedtime?.refresh(Qt,me,Lt,Dn,!Ie&&!it&&!Mt.editing&&!pn?.active,H?.crew?.managesPet);let je=!1,Rt=0,Et=4.6*me,et=H?.crew?.card.active,nt=Ie||it||Mt?.editing||pn?.active||Si.open||!!et,en=!1;if(s.classList.toggle("isle-sailing",!!it),it)pg(me),ne.position.y*=.8,_e.position.y*=.8;else if(!nt){let wt=(Le.arrowright||Le.d?1:0)-(Le.arrowleft||Le.a?1:0),Kt=(Le.arrowdown||Le.s?1:0)-(Le.arrowup||Le.w?1:0);if(o&&(Et=me*(To.run||(wt||Kt?Le.shift:Ge)?11:6.2)),wt||Kt)Pe=pe=Z=null,ws?.unfollow(),qt.set(wt,0,Kt).normalize(),ue&&!ue.bunks&&qt.applyAxisAngle(Ee.up,Ga),je=!0,Hi.classList.add("gone");else if(Pe){for(;o&&Z&&Ee.position.distanceTo(Pe)<=Et;)Et-=Ee.position.distanceTo(Pe),Ee.position.copy(Pe),Pe=Ae.pop(),Z=Ae.at(-1)||null;qt.subVectors(Pe,Ee.position),qt.y=0;let mt=qt.length();Et=Math.min(Et,mt);let tn=mt<.01;if(tn&&Z)Pe=Ae.pop(),Z=Ae.at(-1)||null;else if(tn){if(Pe=null,pe&&!ue){let An=pe==="boat"?Te:pe==="bunkhouse"?ce(pe):u?$("cottage").position:Me[pe].pos;At(Ee,Math.atan2(An.x-Ee.position.x,An.z-Ee.position.z),1)}}else qt.divideScalar(mt),je=!0}if(je){Gt.copy(Ee.position).addScaledVector(qt,Et),yt(Gt);let mt=Gt.distanceTo(Ee.position)<.3*Et;Ee.position.copy(Gt),At(Ee,Math.atan2(qt.x,qt.z),me*12),mt&&Pe&&(Pe=Z=null),ne.position.y=Math.abs(Math.sin(Qt*13))*.12,ne.rotation.z=Math.sin(Qt*13)*.08}else ne.position.y*=.8,ne.rotation.z*=.8,ne.scale.y=1+Math.sin(Qt*2.4)*.012;let $i=u&&Ee.position.distanceTo(ue?ue.door||Va:dh);if($i>1.55&&(ue||!Y()?.door||Ee.position.distanceTo(Y().door)>1.1)&&(Ws=!1),ue)!Pe&&(pe==="outside"||!Ws&&$i<.6)&&Ss(!1);else{let mt=null,tn=1e9;if(u&&(!Ws||pe==="cottage")&&(mt="cottage",tn=$i),Y()?.door&&(!Ws||pe==="bunkhouse")){let Vn=Ee.position.distanceTo(Y().door);Vn<tn&&Vn<1.08&&(mt="bunkhouse",tn=Vn)}for(let Vn in Me){let tl=Ee.position.distanceTo(Me[Vn].door);tl<tn&&(tn=tl,mt=Vn)}let An=Ee.position.distanceTo(L);An>3.4&&(ie=!1),An<tn&&!ie&&(tn=An,mt="boat"),Ms&&(mt!==Ms||tn>(mt==="boat"?3.4:mt==="cottage"?1.7:5.2))&&(Ms=null),je&&Fe&&E(),!je&&!Pe&&mt!==Ms&&tn<(mt==="boat"?2.6:mt==="cottage"?1.28:4.2)&&mt!==Fe?Th(mt):Fe&&Ee.position.distanceTo(ce(Fe))>(Fe==="boat"?3.4:Fe==="cottage"?1.7:5.2)&&Wi()}let Zi=me*(H?.speed??1);if(en=H?.crew?.patrol(Qt,me,!ue&&!di.active&&!Bt.classList.contains("on")),!en&&(ue?.bunks||!di?.tick(Zi,he,je))){el.set(Math.sin(Ee.rotation.y),0,Math.cos(Ee.rotation.y)),Tf.set(el.z,0,-el.x),Yi.copy(Ee.position).addScaledVector(el,-1.25).addScaledVector(Tf,.75),ue&&Ws&&!je&&Yi.set(Ee.position.x+1.1,0,Ee.position.z-.66),qi(Ee.position)&&Yi.set(bs[0]+.38,0,Ee.position.z-1.42),yt(Yi);let mt=Gt.subVectors(Yi,He.position).setY(0);if(Rt=mt.length(),Rt>.25)He.position.addScaledVector(mt.normalize(),Math.min(Rt*(o?5:3.2),o?13:6.5)*Zi),pt?.avoid(He.position),At(He,Math.atan2(mt.x,mt.z),me*10),_e.position.y=p?0:Math.abs(Math.sin(Qt*11))*.28,Ze.rotation.x=O.rotation.x=-.35+Math.abs(Math.sin(Qt*11))*.3,Ao=0;else{Ao+=me;let tn=ue&&Ws||Bt.classList.contains("on")?de.position:Ee.position;At(He,Math.atan2(tn.x-He.position.x,tn.z-He.position.z),me*4);let An=Ao%4;_e.position.y=!p&&Ao>1&&An<.35?Math.sin(An/.35*Math.PI)*.2:_e.position.y*.8,Ze.rotation.x=O.rotation.x*=.9,Ze.rotation.z=.12+(An>2&&An<2.3?Math.sin((An-2)*21)*.3:0),O.rotation.z=-.12}}}pt?pt.tick(Qt,Bt.classList.contains("on")):di?.active||(A.rotation.z=Bt.classList.contains("on")&&!p?Math.sin(Qt*9)*.35:A.rotation.z*.9),H?.tick(Qt,nt||en||di.active,Ao>0,Mt.editing,me,!!ue);let jt=xe()||(re.boards?"boards":null);if(jt&&n.star){let wt=Me[jt].pos;Ut.position.set(wt.x*(!o&&l&&_n<Gn?.84:1),i[jt].tall+1.9+Math.sin(Qt*2.5)*.2,wt.z),Ut.rotation.y=Qt*1.8}if(fe.forEach((wt,Kt)=>wt.position.x=wt.userData.x0+Math.sin(Qt*.05+Kt*2)*4),!ue&&!p&&(Q.value=Qt),it||(Ue.position.y=Math.sin(Qt*1.6)*.04,Ue.rotation.z=Math.sin(Qt*1.3)*.015),Si.motion(je),Dn?.tick(Qt,me),_&&(Ee.visible=!Mt.editing,He.visible=Ee.visible&&(!H?.crew?.managesPet||!!it),He.visible||Bt.classList.remove("on")),ue)ue.frame(_n,Gn,be,Mt.editing?Mt.focus:Ee.position,Mt.height);else if(Mt?.editing)ot.copy(Mt.focus),de.position.set(ot.x,25*be,ot.z+7*be);else{let wt=!it&&H?.crew?.evening?.focus;Yi.copy(wt?wt.position:et?et.root.position:Ee.position),wt&&(Yi.y=.78),Ja+=((wt||et?1:0)-Ja)*(p?1:1-Math.exp(-6*me)),!wt&&!et&&di?.active&&!p&&Yi.lerp(He.position,.75).setY(0),ot.lerp(Yi,et?p?1:1-Math.exp(-8*me):o?1-Math.exp(-6*me):Math.min(1,me*3));let Kt=wt?wt.scale.x*Math.max(9.85,12.9*Gn/_n):10,$i=Ja>.001?be+(Kt/Nn.length()-be)*Ja:be;if(de.position.copy(ot).addScaledVector(Nn,$i),Qa+=((wt?.35:0)-Qa)*(p?1:1-Math.exp(-5*me)),Qa>.001){let Zi=Nn.length()*$i,mt=.7115-Qa;de.position.set(ot.x,ot.y+Zi*Math.sin(mt),ot.z+Zi*Math.cos(mt))}}if(ue||de.lookAt(ot.x,ot.y+.6,ot.z),o&&(we(ot,be,Qt,it,e.timeOfDay().isNight),k.fog.near=Nn.length()*be+8,k.fog.far=k.fog.near+43),ut(e.timeOfDay(),ue,_n,Gn),gg(me),j(z,he,nt||je||Rt>.25||di?.active),ws?.tick(me),Ce.draw(de),N.render(k,de),Ch.length=0,!nt&&!Fe&&mg(),ws?.draw(),H?.crew?.draw(Xs,nt||ue||Fe||Bt.classList.contains("on"),me),pn?.active&&pn.tick(z,Xs),zi.style.display=nt||ue?"none":"",!nt&&!ue&&!Fe){Xs(Te,7.2,zi.lastElementChild);for(let wt of zi.children){let Kt=wt.dataset.k;Kt!=="boat"&&Xs(Me[Kt].pos,i[Kt].tall+.5,wt)}}!nt&&!Fe&&Bt.classList.contains("on")&&(pt?Xs(pt.root.position,1.9,Bt):Xs(He.position,2+_e.position.y,Bt)),requestAnimationFrame(Af)}function Ef(){vf=!1,bf.disconnect(),removeEventListener("keydown",hn),removeEventListener("keyup",bt),clearTimeout(Mr),clearTimeout(ys),clearTimeout(lt),pn?.active&&pn.stop(),H?.crew?.stop(),ws?.stop(),Si.stop();for(let z of xf)z.dispose();k.remove(Qe),N.dispose(),N.forceContextLoss()}return window.__isl={get p(){return[Ee.position.x,Ee.position.z].map(z=>+z.toFixed(2))},get t(){return Pe&&[Pe.x,Pe.z]},get via(){return Z&&[Z.x,Z.z]},get goal(){return pe},get sailing(){return!!it}},requestAnimationFrame(Af),{refresh:yr,stop:Ef,timeOfDay:w.read}}export{CT as start,ET as supported};
