var ip=0,ru=1,sp=2;var _a=1,Ql=2,Kr=3,Ni=0,An=1,_n=2,er=0,jr=1,ou=2,au=3,lu=4,rp=5;var tr=100,op=101,ap=102,lp=103,cp=104,hp=200,up=201,dp=202,fp=203,cu=204,hu=205,pp=206,mp=207,gp=208,_p=209,xp=210,yp=211,vp=212,Mp=213,bp=214,bl=0,Sl=1,wl=2,Lr=3,Tl=4,Al=5,El=6,Rl=7,ec=0,Sp=1,wp=2,ni=0,uu=1,du=2,fu=3,pu=4,mu=5,gu=6,_u=7,Vh="attached",Tp="detached",xu=300,nr=301,Jr=302,tc=303,nc=304,bs=1e3,Jn=1001,Nr=1002,qt=1003,ic=1004;var ir=1005;var tn=1006,Qr=1007;var ii=1008;var Pn=1009,yu=1010,vu=1011,eo=1012,sc=1013,gi=1014,Xn=1015,_i=1016,rc=1017,oc=1018,sr=1020,Mu=35902,bu=35899,Su=1021,wu=1022,si=1023,Ji=1026,as=1027,ac=1028,lc=1029,Es=1030,cc=1031;var hc=1033,xa=33776,ya=33777,va=33778,Ma=33779,uc=35840,dc=35841,fc=35842,pc=35843,mc=36196,gc=37492,_c=37496,xc=37488,yc=37489,ba=37490,vc=37491,Mc=37808,bc=37809,Sc=37810,wc=37811,Tc=37812,Ac=37813,Ec=37814,Rc=37815,Cc=37816,Ic=37817,Pc=37818,Lc=37819,Nc=37820,Dc=37821,Oc=36492,Uc=36494,Fc=36495,Bc=36283,kc=36284,Sa=36285,zc=36286;var Vs=2300,Ws=2301,vl=2302,Wh=2303,Xh=2400,qh=2401,Yh=2402,Ap=2500;var Tu=0,wa=1,to=2,Ep=3200;var Ta=0,Rp=1,ls="",Rt="srgb",hn="srgb-linear",Uo="linear",wt="srgb";var Ml=7680;var Cp=519,Ip=512,Pp=513,Lp=514,Au=515,Np=516,Dp=517,Eu=518,Ru=519,Cu=35044;var Iu="300 es",Qn=2e3,Dr=2001;function V0(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function W0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Or(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Op(){let i=Or("canvas");return i.style.display="block",i}var of={},Ur=null;function Fo(...i){let e="THREE."+i.shift();Ur?Ur("log",e,...i):console.log(e,...i)}function Up(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ve(...i){i=Up(i);let e="THREE."+i.shift();if(Ur)Ur("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ze(...i){i=Up(i);let e="THREE."+i.shift();if(Ur)Ur("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Gs(...i){let e=i.join(" ");e in of||(of[e]=!0,Ve(...i))}function Fp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Bp={[bl]:bl,[wl]:El,[Tl]:Tl,[Lr]:Al,[Sl]:Sl,[El]:wl,[Rl]:Rl,[Al]:Lr},Ei=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],af=1234567,Lo=Math.PI/180,Xs=180/Math.PI;function xi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(fn[i&255]+fn[i>>8&255]+fn[i>>16&255]+fn[i>>24&255]+"-"+fn[e&255]+fn[e>>8&255]+"-"+fn[e>>16&15|64]+fn[e>>24&255]+"-"+fn[t&63|128]+fn[t>>8&255]+"-"+fn[t>>16&255]+fn[t>>24&255]+fn[n&255]+fn[n>>8&255]+fn[n>>16&255]+fn[n>>24&255]).toLowerCase()}function ht(i,e,t){return Math.max(e,Math.min(t,i))}function Pu(i,e){return(i%e+e)%e}function X0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function q0(i,e,t){return i!==e?(t-i)/(e-i):0}function No(i,e,t){return(1-t)*i+t*e}function Y0(i,e,t,n){return No(i,e,1-Math.exp(-t*n))}function $0(i,e=1){return e-Math.abs(Pu(i,e*2)-e)}function Z0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function K0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function j0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function J0(i,e){return i+Math.random()*(e-i)}function Q0(i){return i*(.5-Math.random())}function eg(i){i!==void 0&&(af=i);let e=af+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function tg(i){return i*Lo}function ng(i){return i*Xs}function ig(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function sg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Lu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function rg(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),d=r((n-e)/2),p=o((n-e)/2);switch(s){case"XYX":i.set(a*h,l*u,l*f,a*c);break;case"YZY":i.set(l*f,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*f,a*h,a*c);break;case"XZX":i.set(a*h,l*p,l*d,a*c);break;case"YXY":i.set(l*d,a*h,l*p,a*c);break;case"ZYZ":i.set(l*p,l*d,a*h,a*c);break;default:Ve("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Hc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nu(i,e){if(e.constructor===Float32Array)return i;let t=Hc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Du(i,e){if(e.constructor===Float32Array)return i;let t=Hc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Gc={DEG2RAD:Lo,RAD2DEG:Xs,generateUUID:xi,clamp:ht,euclideanModulo:Pu,mapLinear:X0,inverseLerp:q0,lerp:No,damp:Y0,pingpong:$0,smoothstep:Z0,smootherstep:K0,randInt:j0,randFloat:J0,randFloatSpread:Q0,seededRandom:eg,degToRad:tg,radToDeg:ng,isPowerOfTwo:ig,ceilPowerOfTwo:sg,floorPowerOfTwo:Lu,setQuaternionFromProperEuler:rg,normalize:Du,denormalize:Nu},zu=class zu{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};zu.prototype.isVector2=!0;var Le=zu,Hn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(u!==x||l!==f||c!==d||h!==p){let g=l*f+c*d+h*p+u*x;g<0&&(f=-f,d=-d,p=-p,x=-x,g=-g);let m=1-a;if(g<.9995){let y=Math.acos(g),M=Math.sin(y);m=Math.sin(m*y)/M,a=Math.sin(a*y)/M,l=l*m+f*a,c=c*m+d*a,h=h*m+p*a,u=u*m+x*a}else{l=l*m+f*a,c=c*m+d*a,h=h*m+p*a,u=u*m+x*a;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return e[t]=a*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-a*d,e[t+2]=c*p+h*d+a*f-l*u,e[t+3]=h*p-a*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),f=l(n/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Ve("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ht(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Hu=class Hu{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(lf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(lf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return mh.copy(this).projectOnVector(e),this.sub(mh)}reflect(e){return this.sub(mh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Hu.prototype.isVector3=!0;var F=Hu,mh=new F,lf=new Hn,Gu=class Gu{constructor(e,t,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],x=s[0],g=s[3],m=s[6],y=s[1],M=s[4],v=s[7],b=s[2],w=s[5],_=s[8];return r[0]=o*x+a*y+l*b,r[3]=o*g+a*M+l*w,r[6]=o*m+a*v+l*_,r[1]=c*x+h*y+u*b,r[4]=c*g+h*M+u*w,r[7]=c*m+h*v+u*_,r[2]=f*x+d*y+p*b,r[5]=f*g+d*M+p*w,r[8]=f*m+d*v+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,p=t*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return e[0]=u*x,e[1]=(s*c-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*l)*x,e[5]=(s*r-a*t)*x,e[6]=d*x,e[7]=(n*l-c*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return Gs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(gh.makeScale(e,t)),this}rotate(e){return Gs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(gh.makeRotation(-e)),this}translate(e,t){return Gs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(gh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Gu.prototype.isMatrix3=!0;var et=Gu,gh=new et,cf=new et().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hf=new et().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function og(){let i={enabled:!0,workingColorSpace:hn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===wt&&(s.r=ji(s.r),s.g=ji(s.g),s.b=ji(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===wt&&(s.r=Ir(s.r),s.g=Ir(s.g),s.b=Ir(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ls?Uo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[hn]:{primaries:e,whitePoint:n,transfer:Uo,toXYZ:cf,fromXYZ:hf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Rt},outputColorSpaceConfig:{drawingBufferColorSpace:Rt}},[Rt]:{primaries:e,whitePoint:n,transfer:wt,toXYZ:cf,fromXYZ:hf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Rt}}}),i}var rt=og();function ji(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ir(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var dr,Cl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{dr===void 0&&(dr=Or("canvas")),dr.width=e.width,dr.height=e.height;let s=dr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=dr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Or("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ji(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ji(t[n]/255)*255):t[n]=ji(t[n]);return{data:t,width:e.width,height:e.height}}else return Ve("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ag=0,Fr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ag++}),this.uuid=xi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(_h(s[o].image)):r.push(_h(s[o]))}else r=_h(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function _h(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Cl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ve("Texture: Unable to serialize Texture."),{})}var lg=0,xh=new F,nn=class i extends Ei{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Jn,s=Jn,r=tn,o=ii,a=si,l=Pn,c=i.DEFAULT_ANISOTROPY,h=ls){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:lg++}),this.uuid=xi(),this.name="",this.source=new Fr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Le(0,0),this.repeat=new Le(1,1),this.center=new Le(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new et,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(xh).x}get height(){return this.source.getSize(xh).y}get depth(){return this.source.getSize(xh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ve(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ve(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case bs:e.x=e.x-Math.floor(e.x);break;case Jn:e.x=e.x<0?0:1;break;case Nr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case bs:e.y=e.y-Math.floor(e.y);break;case Jn:e.y=e.y<0?0:1;break;case Nr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=xu;nn.DEFAULT_ANISOTROPY=1;var Vu=class Vu{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,v=(d+1)/2,b=(m+1)/2,w=(h+f)/4,_=(u+x)/4,S=(p+g)/4;return M>v&&M>b?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=w/n,r=_/n):v>b?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=w/s,r=S/s):b<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),n=_/r,s=S/r),this.set(n,s,r,t),this}let y=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this.w=ht(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this.w=ht(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Vu.prototype.isVector4=!0;var Ct=Vu,Il=class extends Ei{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Ct(0,0,e,t),this.scissorTest=!1,this.viewport=new Ct(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new nn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Fr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gn=class extends Il{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Bo=class extends nn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=qt,this.minFilter=qt,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Pl=class extends nn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=qt,this.minFilter=qt,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Jl=class Jl{constructor(e,t,n,s,r,o,a,l,c,h,u,f,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,u,f,d,p,x,g)}set(e,t,n,s,r,o,a,l,c,h,u,f,d,p,x,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Jl().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/fr.setFromMatrixColumn(e,0).length(),r=1/fr.setFromMatrixColumn(e,1).length(),o=1/fr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,p=a*h,x=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-x*c,t[9]=-a*l,t[2]=x-f*c,t[6]=p+d*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,x=c*u;t[0]=f+x*a,t[4]=p*a-d,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-p,t[6]=x+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,x=c*u;t[0]=f-x*a,t[4]=-o*u,t[8]=p+d*a,t[1]=d+p*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,d=o*u,p=a*h,x=a*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+x,t[1]=l*u,t[5]=x*c+f,t[9]=d*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,d=o*c,p=a*l,x=a*c;t[0]=l*h,t[4]=x-f*u,t[8]=p*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*l,d=o*c,p=a*l,x=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+x,t[5]=o*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cg,e,hg)}lookAt(e,t,n){let s=this.elements;return Bn.subVectors(e,t),Bn.lengthSq()===0&&(Bn.z=1),Bn.normalize(),gs.crossVectors(n,Bn),gs.lengthSq()===0&&(Math.abs(n.z)===1?Bn.x+=1e-4:Bn.z+=1e-4,Bn.normalize(),gs.crossVectors(n,Bn)),gs.normalize(),Wa.crossVectors(Bn,gs),s[0]=gs.x,s[4]=Wa.x,s[8]=Bn.x,s[1]=gs.y,s[5]=Wa.y,s[9]=Bn.y,s[2]=gs.z,s[6]=Wa.z,s[10]=Bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],y=n[3],M=n[7],v=n[11],b=n[15],w=s[0],_=s[4],S=s[8],A=s[12],C=s[1],P=s[5],B=s[9],O=s[13],R=s[2],L=s[6],z=s[10],H=s[14],q=s[3],U=s[7],V=s[11],G=s[15];return r[0]=o*w+a*C+l*R+c*q,r[4]=o*_+a*P+l*L+c*U,r[8]=o*S+a*B+l*z+c*V,r[12]=o*A+a*O+l*H+c*G,r[1]=h*w+u*C+f*R+d*q,r[5]=h*_+u*P+f*L+d*U,r[9]=h*S+u*B+f*z+d*V,r[13]=h*A+u*O+f*H+d*G,r[2]=p*w+x*C+g*R+m*q,r[6]=p*_+x*P+g*L+m*U,r[10]=p*S+x*B+g*z+m*V,r[14]=p*A+x*O+g*H+m*G,r[3]=y*w+M*C+v*R+b*q,r[7]=y*_+M*P+v*L+b*U,r[11]=y*S+M*B+v*z+b*V,r[15]=y*A+M*O+v*H+b*G,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],x=e[7],g=e[11],m=e[15],y=l*d-c*f,M=a*d-c*u,v=a*f-l*u,b=o*d-c*h,w=o*f-l*h,_=o*u-a*h;return t*(x*y-g*M+m*v)-n*(p*y-g*b+m*w)+s*(p*M-x*b+m*_)-r*(p*v-x*w+g*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],x=e[13],g=e[14],m=e[15],y=t*a-n*o,M=t*l-s*o,v=t*c-r*o,b=n*l-s*a,w=n*c-r*a,_=s*c-r*l,S=h*x-u*p,A=h*g-f*p,C=h*m-d*p,P=u*g-f*x,B=u*m-d*x,O=f*m-d*g,R=y*O-M*B+v*P+b*C-w*A+_*S;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let L=1/R;return e[0]=(a*O-l*B+c*P)*L,e[1]=(s*B-n*O-r*P)*L,e[2]=(x*_-g*w+m*b)*L,e[3]=(f*w-u*_-d*b)*L,e[4]=(l*C-o*O-c*A)*L,e[5]=(t*O-s*C+r*A)*L,e[6]=(g*v-p*_-m*M)*L,e[7]=(h*_-f*v+d*M)*L,e[8]=(o*B-a*C+c*S)*L,e[9]=(n*C-t*B-r*S)*L,e[10]=(p*w-x*v+m*y)*L,e[11]=(u*v-h*w-d*y)*L,e[12]=(a*A-o*P-l*S)*L,e[13]=(t*P-n*A+s*S)*L,e[14]=(x*M-p*b-g*y)*L,e[15]=(h*b-u*M+f*y)*L,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,p=r*u,x=o*h,g=o*u,m=a*u,y=l*c,M=l*h,v=l*u,b=n.x,w=n.y,_=n.z;return s[0]=(1-(x+m))*b,s[1]=(d+v)*b,s[2]=(p-M)*b,s[3]=0,s[4]=(d-v)*w,s[5]=(1-(f+m))*w,s[6]=(g+y)*w,s[7]=0,s[8]=(p+M)*_,s[9]=(g-y)*_,s[10]=(1-(f+x))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=fr.set(s[0],s[1],s[2]).length(),a=fr.set(s[4],s[5],s[6]).length(),l=fr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),ui.copy(this);let c=1/o,h=1/a,u=1/l;return ui.elements[0]*=c,ui.elements[1]*=c,ui.elements[2]*=c,ui.elements[4]*=h,ui.elements[5]*=h,ui.elements[6]*=h,ui.elements[8]*=u,ui.elements[9]*=u,ui.elements[10]*=u,t.setFromRotationMatrix(ui),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,s,r,o,a=Qn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),p,x;if(l)p=r/(o-r),x=o*r/(o-r);else if(a===Qn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Dr)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Qn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),p,x;if(l)p=1/(o-r),x=o/(o-r);else if(a===Qn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===Dr)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Jl.prototype.isMatrix4=!0;var Qe=Jl,fr=new F,ui=new Qe,cg=new F(0,0,0),hg=new F(1,1,1),gs=new F,Wa=new F,Bn=new F,uf=new Qe,df=new Hn,Ri=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ht(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ht(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ht(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ht(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ve("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return uf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(uf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return df.setFromEuler(this),this.setFromQuaternion(df,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ri.DEFAULT_ORDER="XYZ";var Br=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},ug=0,ff=new F,pr=new Hn,Wi=new Qe,Xa=new F,yo=new F,dg=new F,fg=new Hn,pf=new F(1,0,0),mf=new F(0,1,0),gf=new F(0,0,1),_f={type:"added"},pg={type:"removed"},mr={type:"childadded",child:null},yh={type:"childremoved",child:null},kt=class i extends Ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ug++}),this.uuid=xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new Ri,n=new Hn,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qe},normalMatrix:{value:new et}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pr.setFromAxisAngle(e,t),this.quaternion.multiply(pr),this}rotateOnWorldAxis(e,t){return pr.setFromAxisAngle(e,t),this.quaternion.premultiply(pr),this}rotateX(e){return this.rotateOnAxis(pf,e)}rotateY(e){return this.rotateOnAxis(mf,e)}rotateZ(e){return this.rotateOnAxis(gf,e)}translateOnAxis(e,t){return ff.copy(e).applyQuaternion(this.quaternion),this.position.add(ff.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(pf,e)}translateY(e){return this.translateOnAxis(mf,e)}translateZ(e){return this.translateOnAxis(gf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Wi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Xa.copy(e):Xa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),yo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wi.lookAt(yo,Xa,this.up):Wi.lookAt(Xa,yo,this.up),this.quaternion.setFromRotationMatrix(Wi),s&&(Wi.extractRotation(s.matrixWorld),pr.setFromRotationMatrix(Wi),this.quaternion.premultiply(pr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(_f),mr.child=e,this.dispatchEvent(mr),mr.child=null):Ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(pg),yh.child=e,this.dispatchEvent(yh),yh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Wi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Wi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Wi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(_f),mr.child=e,this.dispatchEvent(mr),mr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yo,e,dg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yo,fg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};kt.DEFAULT_UP=new F(0,1,0);kt.DEFAULT_MATRIX_AUTO_UPDATE=!0;kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Je=class extends kt{constructor(){super(),this.isGroup=!0,this.type="Group"}},mg={type:"move"},kr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Je,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Je,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Je,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(mg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Je;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},kp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_s={h:0,s:0,l:0},qa={h:0,s:0,l:0};function vh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Rt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,rt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=rt.workingColorSpace){return this.r=e,this.g=t,this.b=n,rt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=rt.workingColorSpace){if(e=Pu(e,1),t=ht(t,0,1),n=ht(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=vh(o,r,e+1/3),this.g=vh(o,r,e),this.b=vh(o,r,e-1/3)}return rt.colorSpaceToWorking(this,s),this}setStyle(e,t=Rt){function n(r){r!==void 0&&parseFloat(r)<1&&Ve("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ve("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ve("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Rt){let n=kp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ve("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ji(e.r),this.g=ji(e.g),this.b=ji(e.b),this}copyLinearToSRGB(e){return this.r=Ir(e.r),this.g=Ir(e.g),this.b=Ir(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Rt){return rt.workingToColorSpace(pn.copy(this),e),Math.round(ht(pn.r*255,0,255))*65536+Math.round(ht(pn.g*255,0,255))*256+Math.round(ht(pn.b*255,0,255))}getHexString(e=Rt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=rt.workingColorSpace){rt.workingToColorSpace(pn.copy(this),t);let n=pn.r,s=pn.g,r=pn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=rt.workingColorSpace){return rt.workingToColorSpace(pn.copy(this),t),e.r=pn.r,e.g=pn.g,e.b=pn.b,e}getStyle(e=Rt){rt.workingToColorSpace(pn.copy(this),e);let t=pn.r,n=pn.g,s=pn.b;return e!==Rt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(_s),this.setHSL(_s.h+e,_s.s+t,_s.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(_s),e.getHSL(qa);let n=No(_s.h,qa.h,t),s=No(_s.s,qa.s,t),r=No(_s.l,qa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pn=new He;He.NAMES=kp;var ko=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new He(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},zo=class extends kt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ri,this.environmentIntensity=1,this.environmentRotation=new Ri,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},di=new F,Xi=new F,Mh=new F,qi=new F,gr=new F,_r=new F,xf=new F,bh=new F,Sh=new F,wh=new F,Th=new Ct,Ah=new Ct,Eh=new Ct,Ki=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),di.subVectors(e,t),s.cross(di);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){di.subVectors(s,t),Xi.subVectors(n,t),Mh.subVectors(e,t);let o=di.dot(di),a=di.dot(Xi),l=di.dot(Mh),c=Xi.dot(Xi),h=Xi.dot(Mh),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,qi)===null?!1:qi.x>=0&&qi.y>=0&&qi.x+qi.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,qi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,qi.x),l.addScaledVector(o,qi.y),l.addScaledVector(a,qi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Th.setScalar(0),Ah.setScalar(0),Eh.setScalar(0),Th.fromBufferAttribute(e,t),Ah.fromBufferAttribute(e,n),Eh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Th,r.x),o.addScaledVector(Ah,r.y),o.addScaledVector(Eh,r.z),o}static isFrontFacing(e,t,n,s){return di.subVectors(n,t),Xi.subVectors(e,t),di.cross(Xi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return di.subVectors(this.c,this.b),Xi.subVectors(this.a,this.b),di.cross(Xi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;gr.subVectors(s,n),_r.subVectors(r,n),bh.subVectors(e,n);let l=gr.dot(bh),c=_r.dot(bh);if(l<=0&&c<=0)return t.copy(n);Sh.subVectors(e,s);let h=gr.dot(Sh),u=_r.dot(Sh);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(n).addScaledVector(gr,o);wh.subVectors(e,r);let d=gr.dot(wh),p=_r.dot(wh);if(p>=0&&d<=p)return t.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(n).addScaledVector(_r,a);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return xf.subVectors(r,s),a=(u-h)/(u-h+(d-p)),t.copy(s).addScaledVector(xf,a);let m=1/(g+x+f);return o=x*m,a=f*m,t.copy(n).addScaledVector(gr,o).addScaledVector(_r,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wn=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(fi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(fi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=fi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,fi):fi.fromBufferAttribute(r,o),fi.applyMatrix4(e.matrixWorld),this.expandByPoint(fi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ya.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ya.copy(n.boundingBox)),Ya.applyMatrix4(e.matrixWorld),this.union(Ya)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,fi),fi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(vo),$a.subVectors(this.max,vo),xr.subVectors(e.a,vo),yr.subVectors(e.b,vo),vr.subVectors(e.c,vo),xs.subVectors(yr,xr),ys.subVectors(vr,yr),Bs.subVectors(xr,vr);let t=[0,-xs.z,xs.y,0,-ys.z,ys.y,0,-Bs.z,Bs.y,xs.z,0,-xs.x,ys.z,0,-ys.x,Bs.z,0,-Bs.x,-xs.y,xs.x,0,-ys.y,ys.x,0,-Bs.y,Bs.x,0];return!Rh(t,xr,yr,vr,$a)||(t=[1,0,0,0,1,0,0,0,1],!Rh(t,xr,yr,vr,$a))?!1:(Za.crossVectors(xs,ys),t=[Za.x,Za.y,Za.z],Rh(t,xr,yr,vr,$a))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,fi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(fi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Yi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Yi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Yi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Yi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Yi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Yi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Yi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Yi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Yi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Yi=[new F,new F,new F,new F,new F,new F,new F,new F],fi=new F,Ya=new wn,xr=new F,yr=new F,vr=new F,xs=new F,ys=new F,Bs=new F,vo=new F,$a=new F,Za=new F,ks=new F;function Rh(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ks.fromArray(i,r);let a=s.x*Math.abs(ks.x)+s.y*Math.abs(ks.y)+s.z*Math.abs(ks.z),l=e.dot(ks),c=t.dot(ks),h=n.dot(ks);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var jt=new F,Ka=new Le,gg=0,Xt=class extends Ei{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:gg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Cu,this.updateRanges=[],this.gpuType=Xn,this.version=0,this._normalizationScale=e!==void 0?Hc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ka.fromBufferAttribute(this,t),Ka.applyMatrix3(e),this.setXY(t,Ka.x,Ka.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix3(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix4(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyNormalMatrix(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.transformDirection(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Nu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Du(e,this.array)}};var Ho=class extends Xt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Go=class extends Xt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ut=class extends Xt{constructor(e,t,n){super(new Float32Array(e),t,n)}},_g=new wn,Mo=new F,Ch=new F,Cn=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):_g.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Mo.subVectors(e,this.center);let t=Mo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Mo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ch.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Mo.copy(e.center).add(Ch)),this.expandByPoint(Mo.copy(e.center).sub(Ch))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},xg=0,jn=new Qe,Ih=new kt,Mr=new F,kn=new wn,bo=new wn,an=new F,Ft=class i extends Ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xg++}),this.uuid=xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(V0(e)?Go:Ho)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new et().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return jn.makeRotationFromQuaternion(e),this.applyMatrix4(jn),this}rotateX(e){return jn.makeRotationX(e),this.applyMatrix4(jn),this}rotateY(e){return jn.makeRotationY(e),this.applyMatrix4(jn),this}rotateZ(e){return jn.makeRotationZ(e),this.applyMatrix4(jn),this}translate(e,t,n){return jn.makeTranslation(e,t,n),this.applyMatrix4(jn),this}scale(e,t,n){return jn.makeScale(e,t,n),this.applyMatrix4(jn),this}lookAt(e){return Ih.lookAt(e),Ih.updateMatrix(),this.applyMatrix4(Ih.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mr).negate(),this.translate(Mr.x,Mr.y,Mr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ut(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ve("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(an.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(an),an.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(an)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(kn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];bo.setFromBufferAttribute(a),this.morphTargetsRelative?(an.addVectors(kn.min,bo.min),kn.expandByPoint(an),an.addVectors(kn.max,bo.max),kn.expandByPoint(an)):(kn.expandByPoint(bo.min),kn.expandByPoint(bo.max))}kn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)an.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(an));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)an.fromBufferAttribute(a,c),l&&(Mr.fromBufferAttribute(e,c),an.add(Mr)),s=Math.max(s,n.distanceToSquared(an))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Xt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let A=0;A<n.count;A++)a[A]=new F,l[A]=new F;let h=new F,u=new F,f=new F,d=new Le,p=new Le,x=new Le,g=new F,m=new F;function y(A,C,P){c[A]=c[C]=c[P]=1,h.fromBufferAttribute(n,A),u.fromBufferAttribute(n,C),f.fromBufferAttribute(n,P),d.fromBufferAttribute(r,A),p.fromBufferAttribute(r,C),x.fromBufferAttribute(r,P),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let B=1/(p.x*x.y-x.x*p.y);isFinite(B)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(B),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(B),a[A].add(g),a[C].add(g),a[P].add(g),l[A].add(m),l[C].add(m),l[P].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let A=0,C=M.length;A<C;++A){let P=M[A],B=P.start,O=P.count;for(let R=B,L=B+O;R<L;R+=3)y(e.getX(R+0),e.getX(R+1),e.getX(R+2))}let v=new F,b=new F,w=new F,_=new F;function S(A){w.fromBufferAttribute(s,A),_.copy(w);let C=a[A];v.copy(C),v.sub(w.multiplyScalar(w.dot(C))).normalize(),b.crossVectors(_,C);let B=b.dot(l[A])<0?-1:1;o.setXYZW(A,v.x,v.y,v.z,B)}for(let A=0,C=n.count;A<C;++A)c[A]&&S(A);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Xt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new F,r=new F,o=new F,a=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),x=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,g),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)an.fromBufferAttribute(e,t),an.normalize(),e.setXYZ(t,an.x,an.y,an.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let m=0;m<h;m++)f[p++]=c[d++]}return new Xt(f,h,u)}if(this.index===null)return Ve("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,n);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Qi=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Cu,this.updateRanges=[],this.version=0,this.uuid=xi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=yf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=yf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function yf(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=xi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Sn=new F,Ci=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Hc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Sn.fromBufferAttribute(this,t),Sn.applyMatrix4(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sn.fromBufferAttribute(this,t),Sn.applyNormalMatrix(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sn.fromBufferAttribute(this,t),Sn.transformDirection(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Fo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Xt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Fo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Nu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Du(e,this.data.array)}},Ph=new F,yg=new F,vg=new et,zn=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Ph.subVectors(n,t).cross(yg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Ph),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||vg.getNormalMatrix(e),s=this.coplanarPoint(Ph).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Mg=0,mn=class extends Ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mg++}),this.uuid=xi(),this.name="",this.type="Material",this.blending=jr,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cu,this.blendDst=hu,this.blendEquation=tr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=Lr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Cp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ml,this.stencilZFail=Ml,this.stencilZPass=Ml,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ve(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ve(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new He().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new zn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Le().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Le().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},zr=class extends mn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new He(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},br,So=new F,Sr=new F,wr=new F,Tr=new Le,wo=new Le,zp=new Qe,ja=new F,To=new F,Ja=new F,vf=new Le,Lh=new Le,Mf=new Le,Vo=class extends kt{constructor(e=new zr){if(super(),this.isSprite=!0,this.type="Sprite",br===void 0){br=new Ft;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Qi(t,5);br.setIndex([0,1,2,0,2,3]),br.setAttribute("position",new Ci(n,3,0,!1)),br.setAttribute("uv",new Ci(n,2,3,!1))}this.geometry=br,this.material=e,this.center=new Le(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ze('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Sr.setFromMatrixScale(this.matrixWorld),zp.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),wr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Sr.multiplyScalar(-wr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Qa(ja.set(-.5,-.5,0),wr,o,Sr,s,r),Qa(To.set(.5,-.5,0),wr,o,Sr,s,r),Qa(Ja.set(.5,.5,0),wr,o,Sr,s,r),vf.set(0,0),Lh.set(1,0),Mf.set(1,1);let a=e.ray.intersectTriangle(ja,To,Ja,!1,So);if(a===null&&(Qa(To.set(-.5,.5,0),wr,o,Sr,s,r),Lh.set(0,1),a=e.ray.intersectTriangle(ja,Ja,To,!1,So),a===null))return;let l=e.ray.origin.distanceTo(So);l<e.near||l>e.far||t.push({distance:l,point:So.clone(),uv:Ki.getInterpolation(So,ja,To,Ja,vf,Lh,Mf,new Le),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Qa(i,e,t,n,s,r){Tr.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(wo.x=r*Tr.x-s*Tr.y,wo.y=s*Tr.x+r*Tr.y):wo.copy(Tr),i.copy(e),i.x+=wo.x,i.y+=wo.y,i.applyMatrix4(zp)}var $i=new F,Nh=new F,el=new F,tl=new F,Ss=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,$i)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=$i.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):($i.copy(this.origin).addScaledVector(this.direction,t),$i.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Nh.copy(e).add(t).multiplyScalar(.5),el.copy(t).sub(e).normalize(),tl.copy(this.origin).sub(Nh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(el),a=tl.dot(this.direction),l=-tl.dot(el),c=tl.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Nh).addScaledVector(el,f),d}intersectSphere(e,t){if(e.radius<0)return null;$i.subVectors(e.center,this.origin);let n=$i.dot(this.direction),s=$i.dot($i)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,$i)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,f=e.y-o.y,d=e.z-o.z,p=t.x-o.x,x=t.y-o.y,g=t.z-o.z,m=n.x-o.x,y=n.y-o.y,M=n.z-o.z,v=Math.abs(l),b=Math.abs(c),w=Math.abs(h),_,S,A,C,P,B,O,R,L,z,H,q;if(v>=b&&v>=w?(A=l,B=u,L=p,q=m,l>=0?(_=c,S=h,C=f,P=d,O=x,R=g,z=y,H=M):(_=h,S=c,C=d,P=f,O=g,R=x,z=M,H=y)):b>=w?(A=c,B=f,L=x,q=y,c>=0?(_=h,S=l,C=d,P=u,O=g,R=p,z=M,H=m):(_=l,S=h,C=u,P=d,O=p,R=g,z=m,H=M)):(A=h,B=d,L=g,q=M,h>=0?(_=l,S=c,C=u,P=f,O=p,R=x,z=m,H=y):(_=c,S=l,C=f,P=u,O=x,R=p,z=y,H=m)),A===0)return null;let U=_/A,V=S/A,G=1/A,se=C-U*B,le=P-V*B,$=O-U*L,ce=R-V*L,j=z-U*q,ue=H-V*q,ie=j*ce-ue*$,ne=se*ue-le*j,he=$*le-ce*se;if(s){if(ie<0||ne<0||he<0)return null}else if((ie<0||ne<0||he<0)&&(ie>0||ne>0||he>0))return null;let be=ie+ne+he;if(be===0)return null;let Ne=G*(ie*B+ne*L+he*q);return(be>0?Ne<0:Ne>0)?null:this.at(Ne/be,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Vt=class extends mn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.combine=ec,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bf=new Qe,zs=new Ss,nl=new Cn,Sf=new F,il=new F,sl=new F,rl=new F,Dh=new F,ol=new F,wf=new F,al=new F,_t=class extends kt{constructor(e=new Ft,t=new Vt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){ol.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Dh.fromBufferAttribute(u,e),o?ol.addScaledVector(Dh,h):ol.addScaledVector(Dh.sub(t),h))}t.add(ol)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),nl.copy(n.boundingSphere),nl.applyMatrix4(r),zs.copy(e.ray).recast(e.near),!(nl.containsPoint(zs.origin)===!1&&(zs.intersectSphere(nl,Sf)===null||zs.origin.distanceToSquared(Sf)>(e.far-e.near)**2))&&(bf.copy(r).invert(),zs.copy(e.ray).applyMatrix4(bf),!(n.boundingBox!==null&&zs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,zs)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],y=Math.max(g.start,d.start),M=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let v=y,b=M;v<b;v+=3){let w=a.getX(v),_=a.getX(v+1),S=a.getX(v+2);s=ll(this,m,e,n,c,h,u,w,_,S),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=a.getX(g),M=a.getX(g+1),v=a.getX(g+2);s=ll(this,o,e,n,c,h,u,y,M,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],y=Math.max(g.start,d.start),M=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let v=y,b=M;v<b;v+=3){let w=v,_=v+1,S=v+2;s=ll(this,m,e,n,c,h,u,w,_,S),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=g,M=g+1,v=g+2;s=ll(this,o,e,n,c,h,u,y,M,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function bg(i,e,t,n,s,r,o,a){let l;if(e.side===An?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===Ni,a),l===null)return null;al.copy(a),al.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(al);return c<t.near||c>t.far?null:{distance:c,point:al.clone(),object:i}}function ll(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,il),i.getVertexPosition(l,sl),i.getVertexPosition(c,rl);let h=bg(i,e,t,n,il,sl,rl,wf);if(h){let u=new F;Ki.getBarycoord(wf,il,sl,rl,u),s&&(h.uv=Ki.getInterpolatedAttribute(s,a,l,c,u,new Le)),r&&(h.uv1=Ki.getInterpolatedAttribute(r,a,l,c,u,new Le)),o&&(h.normal=Ki.getInterpolatedAttribute(o,a,l,c,u,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new F,materialIndex:0};Ki.getNormal(il,sl,rl,f.normal),h.face=f,h.barycoord=u}return h}var Ao=new Ct,Tf=new Ct,Af=new Ct,Sg=new Ct,Ef=new Qe,cl=new F,Oh=new Cn,Rf=new Qe,Uh=new Ss,Wo=class extends _t{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Vh,this.bindMatrix=new Qe,this.bindMatrixInverse=new Qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new wn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,cl),this.boundingBox.expandByPoint(cl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Cn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,cl),this.boundingSphere.expandByPoint(cl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Oh.copy(this.boundingSphere),Oh.applyMatrix4(s),e.ray.intersectsSphere(Oh)!==!1&&(Rf.copy(s).invert(),Uh.copy(e.ray).applyMatrix4(Rf),!(this.boundingBox!==null&&Uh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Uh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Ct,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Vh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Tp?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ve("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Tf.fromBufferAttribute(s.attributes.skinIndex,e),Af.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Ao.copy(t),t.set(0,0,0,0)):(Ao.set(t.x,t.y,t.z,1),t.set(0,0,0)),Ao.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Af.getComponent(r);if(o!==0){let a=Tf.getComponent(r);Ef.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Sg.copy(Ao).applyMatrix4(Ef),o)}}return t.isVector4&&(t.w=Ao.w),t.applyMatrix4(this.bindMatrixInverse)}},Hr=class extends kt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Gr=class extends nn{constructor(e=null,t=1,n=1,s,r,o,a,l,c=qt,h=qt,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Cf=new Qe,wg=new Qe,Xo=class i{constructor(e=[],t=[]){this.uuid=xi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ve("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Qe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:wg;Cf.multiplyMatrices(a,t[r]),Cf.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Gr(t,e,e,si,Xn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(Ve("Skeleton: No bone found with UUID:",r),o=new Hr),this.bones.push(o),this.boneInverses.push(new Qe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},es=class extends Xt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ar=new Qe,If=new Qe,hl=[],Pf=new wn,Tg=new Qe,Eo=new _t,Ro=new Cn,qs=class extends _t{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new es(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Tg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new wn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ar),Pf.copy(e.boundingBox).applyMatrix4(Ar),this.boundingBox.union(Pf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ar),Ro.copy(e.boundingSphere).applyMatrix4(Ar),this.boundingSphere.union(Ro)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Eo.geometry=this.geometry,Eo.material=this.material,Eo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ro.copy(this.boundingSphere),Ro.applyMatrix4(n),e.ray.intersectsSphere(Ro)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ar),If.multiplyMatrices(n,Ar),Eo.matrixWorld=If,Eo.raycast(e,hl);for(let o=0,a=hl.length;o<a;o++){let l=hl[o];l.instanceId=r,l.object=this,t.push(l)}hl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new es(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Gr(new Float32Array(s*this.count),s,this.count,ac,Xn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Hs=new Cn,Ag=new Le(.5,.5),ul=new F,ws=class{constructor(e=new zn,t=new zn,n=new zn,s=new zn,r=new zn,o=new zn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Qn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],g=r[10],m=r[11],y=r[12],M=r[13],v=r[14],b=r[15];if(s[0].setComponents(c-o,d-h,m-p,b-y).normalize(),s[1].setComponents(c+o,d+h,m+p,b+y).normalize(),s[2].setComponents(c+a,d+u,m+x,b+M).normalize(),s[3].setComponents(c-a,d-u,m-x,b-M).normalize(),n)s[4].setComponents(l,f,g,v).normalize(),s[5].setComponents(c-l,d-f,m-g,b-v).normalize();else if(s[4].setComponents(c-l,d-f,m-g,b-v).normalize(),t===Qn)s[5].setComponents(c+l,d+f,m+g,b+v).normalize();else if(t===Dr)s[5].setComponents(l,f,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Hs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Hs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Hs)}intersectsSprite(e){Hs.center.set(0,0,0);let t=Ag.distanceTo(e.center);return Hs.radius=.7071067811865476+t,Hs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Hs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(ul.x=s.normal.x>0?e.max.x:e.min.x,ul.y=s.normal.y>0?e.max.y:e.min.y,ul.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ul)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Lf=new Qe,Ll=class i{constructor(){this.coordinateSystem=Qn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Lf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ws),n[s].setFromProjectionMatrix(Lf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ws),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Vr=class extends mn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new He(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Nl=new F,Dl=new F,Nf=new Qe,Co=new Ss,dl=new Cn,Fh=new F,Df=new F,Ys=class extends kt{constructor(e=new Ft,t=new Vr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Nl.fromBufferAttribute(t,s-1),Dl.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Nl.distanceTo(Dl);e.setAttribute("lineDistance",new ut(n,1))}else Ve("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),dl.copy(n.boundingSphere),dl.applyMatrix4(s),dl.radius+=r,e.ray.intersectsSphere(dl)===!1)return;Nf.copy(s).invert(),Co.copy(e.ray).applyMatrix4(Nf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let x=d,g=p-1;x<g;x+=c){let m=h.getX(x),y=h.getX(x+1),M=fl(this,e,Co,l,m,y,x);M&&t.push(M)}if(this.isLineLoop){let x=h.getX(p-1),g=h.getX(d),m=fl(this,e,Co,l,x,g,p-1);m&&t.push(m)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let x=d,g=p-1;x<g;x+=c){let m=fl(this,e,Co,l,x,x+1,x);m&&t.push(m)}if(this.isLineLoop){let x=fl(this,e,Co,l,p-1,d,p-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function fl(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Nl.fromBufferAttribute(a,s),Dl.fromBufferAttribute(a,r),t.distanceSqToSegment(Nl,Dl,Fh,Df)>n)return;Fh.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Fh);if(!(c<e.near||c>e.far))return{distance:c,point:Df.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Of=new F,Uf=new F,qo=class extends Ys{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Of.fromBufferAttribute(t,s),Uf.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Of.distanceTo(Uf);e.setAttribute("lineDistance",new ut(n,1))}else Ve("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Yo=class extends Ys{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Wr=class extends mn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new He(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ff=new Qe,$h=new Ss,pl=new Cn,ml=new F,$o=class extends kt{constructor(e=new Ft,t=new Wr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),pl.copy(n.boundingSphere),pl.applyMatrix4(s),pl.radius+=r,e.ray.intersectsSphere(pl)===!1)return;Ff.copy(s).invert(),$h.copy(e.ray).applyMatrix4(Ff);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=f,x=d;p<x;p++){let g=c.getX(p);ml.fromBufferAttribute(u,g),Bf(ml,g,l,s,e,t,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let p=f,x=d;p<x;p++)ml.fromBufferAttribute(u,p),Bf(ml,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Bf(i,e,t,n,s,r,o){let a=$h.distanceSqToPoint(i);if(a<t){let l=new F;$h.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Zo=class extends nn{constructor(e=[],t=nr,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},$s=class extends nn{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ts=class extends nn{constructor(e,t,n=gi,s,r,o,a=qt,l=qt,c,h=Ji,u=1){if(h!==Ji&&h!==as)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Fr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ko=class extends ts{constructor(e,t=gi,n=nr,s,r,o=qt,a=qt,l,c=Ji){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},jo=class extends nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ii=class i extends Ft{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,t,e,o,r,0),p("z","y","x",1,-1,n,t,-e,o,r,1),p("x","z","y",1,1,e,n,t,s,o,2),p("x","z","y",1,-1,e,n,-t,s,o,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(h,3)),this.setAttribute("uv",new ut(u,2));function p(x,g,m,y,M,v,b,w,_,S,A){let C=v/_,P=b/S,B=v/2,O=b/2,R=w/2,L=_+1,z=S+1,H=0,q=0,U=new F;for(let V=0;V<z;V++){let G=V*P-O;for(let se=0;se<L;se++){let le=se*C-B;U[x]=le*y,U[g]=G*M,U[m]=R,c.push(U.x,U.y,U.z),U[x]=0,U[g]=0,U[m]=w>0?1:-1,h.push(U.x,U.y,U.z),u.push(se/_),u.push(1-V/S),H+=1}}for(let V=0;V<S;V++)for(let G=0;G<_;G++){let se=f+G+L*V,le=f+G+L*(V+1),$=f+(G+1)+L*(V+1),ce=f+(G+1)+L*V;l.push(se,le,ce),l.push(le,$,ce),q+=6}a.addGroup(d,q,A),d+=q,f+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Ts=class i extends Ft{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,x=[],g=n/2,m=0;y(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ut(u,3)),this.setAttribute("normal",new ut(f,3)),this.setAttribute("uv",new ut(d,2));function y(){let v=new F,b=new F,w=0,_=(t-e)/n;for(let S=0;S<=r;S++){let A=[],C=S/r,P=C*(t-e)+e;for(let B=0;B<=s;B++){let O=B/s,R=O*l+a,L=Math.sin(R),z=Math.cos(R);b.x=P*L,b.y=-C*n+g,b.z=P*z,u.push(b.x,b.y,b.z),v.set(L,_,z).normalize(),f.push(v.x,v.y,v.z),d.push(O,1-C),A.push(p++)}x.push(A)}for(let S=0;S<s;S++)for(let A=0;A<r;A++){let C=x[A][S],P=x[A+1][S],B=x[A+1][S+1],O=x[A][S+1];(e>0||A!==0)&&(h.push(C,P,O),w+=3),(t>0||A!==r-1)&&(h.push(P,B,O),w+=3)}c.addGroup(m,w,0),m+=w}function M(v){let b=p,w=new Le,_=new F,S=0,A=v===!0?e:t,C=v===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,g*C,0),f.push(0,C,0),d.push(.5,.5),p++;let P=p;for(let B=0;B<=s;B++){let R=B/s*l+a,L=Math.cos(R),z=Math.sin(R);_.x=A*z,_.y=g*C,_.z=A*L,u.push(_.x,_.y,_.z),f.push(0,C,0),w.x=L*.5+.5,w.y=z*.5*C+.5,d.push(w.x,w.y),p++}for(let B=0;B<s;B++){let O=b+B,R=P+B;v===!0?h.push(R,R+1,O):h.push(R+1,R,O),S+=3}c.addGroup(m,S,v===!0?1:2),m+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Vn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ve("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new Le:new F);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],o=[],a=new F,l=new Qe;for(let d=0;d<=e;d++){let p=d/e;s[d]=this.getTangentAt(p,new F)}r[0]=new F,o[0]=new F;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(ht(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(ht(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Xr=class extends Vn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new Le){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ol=class extends Xr{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Ou(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var kf=new F,zf=new F,Bh=new Ou,kh=new Ou,zh=new Ou,Ul=class extends Vn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(zf.subVectors(s[0],s[1]).add(s[0]),c=zf);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(kf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=kf),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),Bh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,g),kh.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,g),zh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(Bh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),kh.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),zh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Bh.calc(l),kh.calc(l),zh.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Hf(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,l=i*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*i+t}function Eg(i,e){let t=1-i;return t*t*e}function Rg(i,e){return 2*(1-i)*i*e}function Cg(i,e){return i*i*e}function Do(i,e,t,n){return Eg(i,e)+Rg(i,t)+Cg(i,n)}function Ig(i,e){let t=1-i;return t*t*t*e}function Pg(i,e){let t=1-i;return 3*t*t*i*e}function Lg(i,e){return 3*(1-i)*i*i*e}function Ng(i,e){return i*i*i*e}function Oo(i,e,t,n,s){return Ig(i,e)+Pg(i,t)+Lg(i,n)+Ng(i,s)}var Jo=class extends Vn{constructor(e=new Le,t=new Le,n=new Le,s=new Le){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Le){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Oo(e,s.x,r.x,o.x,a.x),Oo(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Fl=class extends Vn{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Oo(e,s.x,r.x,o.x,a.x),Oo(e,s.y,r.y,o.y,a.y),Oo(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Qo=class extends Vn{constructor(e=new Le,t=new Le){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Le){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Le){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bl=class extends Vn{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ea=class extends Vn{constructor(e=new Le,t=new Le,n=new Le){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Le){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Do(e,s.x,r.x,o.x),Do(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},kl=class extends Vn{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Do(e,s.x,r.x,o.x),Do(e,s.y,r.y,o.y),Do(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ta=class extends Vn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Le){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Hf(a,l.x,c.x,h.x,u.x),Hf(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Le().fromArray(s))}return this}},Gf=Object.freeze({__proto__:null,ArcCurve:Ol,CatmullRomCurve3:Ul,CubicBezierCurve:Jo,CubicBezierCurve3:Fl,EllipseCurve:Xr,LineCurve:Qo,LineCurve3:Bl,QuadraticBezierCurve:ea,QuadraticBezierCurve3:kl,SplineCurve:ta}),zl=class extends Vn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Gf[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Gf[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},na=class extends zl{constructor(e){super(),this.type="Path",this.currentPoint=new Le,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Qo(this.currentPoint.clone(),new Le(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new ea(this.currentPoint.clone(),new Le(e,t),new Le(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new Jo(this.currentPoint.clone(),new Le(e,t),new Le(n,s),new Le(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new ta(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,o,a,l),this}absellipse(e,t,n,s,r,o,a,l){let c=new Xr(e,t,n,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},qr=class extends na{constructor(e){super(e),this.uuid=xi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new na().fromJSON(s))}return this}};function Dg(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Hp(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=kg(i,e,r,t)),i.length>80*t){a=i[0],l=i[1];let h=a,u=l;for(let f=t;f<s;f+=t){let d=i[f],p=i[f+1];d<a&&(a=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return ia(r,o,t,a,l,c,0),o}function Hp(i,e,t,n,s){let r;if(s===Kg(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=Vf(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=Vf(o/n|0,i[o],i[o+1],r);return r&&Yr(r,r.next)&&(ra(r),r=r.next),r}function Zs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Yr(t,t.next)||Ht(t.prev,t,t.next)===0)){if(ra(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ia(i,e,t,n,s,r,o){if(!i)return;!o&&r&&Wg(i,n,s,r);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Ug(i,n,s,r):Og(i)){e.push(l.i,i.i,c.i),ra(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=Fg(Zs(i),e),ia(i,e,t,n,s,r,2)):o===2&&Bg(i,e,t,n,s,r):ia(Zs(i),e,t,n,s,r,1);break}}}function Og(i){let e=i.prev,t=i,n=i.next;if(Ht(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=Math.min(s,r,o),u=Math.min(a,l,c),f=Math.max(s,r,o),d=Math.max(a,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&Io(s,a,r,l,o,c,p.x,p.y)&&Ht(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Ug(i,e,t,n){let s=i.prev,r=i,o=i.next;if(Ht(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,f=o.y,d=Math.min(a,l,c),p=Math.min(h,u,f),x=Math.max(a,l,c),g=Math.max(h,u,f),m=Zh(d,p,e,t,n),y=Zh(x,g,e,t,n),M=i.prevZ,v=i.nextZ;for(;M&&M.z>=m&&v&&v.z<=y;){if(M.x>=d&&M.x<=x&&M.y>=p&&M.y<=g&&M!==s&&M!==o&&Io(a,h,l,u,c,f,M.x,M.y)&&Ht(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=d&&v.x<=x&&v.y>=p&&v.y<=g&&v!==s&&v!==o&&Io(a,h,l,u,c,f,v.x,v.y)&&Ht(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=m;){if(M.x>=d&&M.x<=x&&M.y>=p&&M.y<=g&&M!==s&&M!==o&&Io(a,h,l,u,c,f,M.x,M.y)&&Ht(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=y;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=g&&v!==s&&v!==o&&Io(a,h,l,u,c,f,v.x,v.y)&&Ht(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Fg(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Yr(n,s)&&Vp(n,t,t.next,s)&&sa(n,s)&&sa(s,n)&&(e.push(n.i,t.i,s.i),ra(t),ra(t.next),t=i=s),t=t.next}while(t!==i);return Zs(t)}function Bg(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Yg(o,a)){let l=Wp(o,a);o=Zs(o,o.next),l=Zs(l,l.next),ia(o,e,t,n,s,r,0),ia(l,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function kg(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,l=r<o-1?e[r+1]*n:i.length,c=Hp(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(qg(c))}s.sort(zg);for(let r=0;r<s.length;r++)t=Hg(s[r],t);return t}function zg(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Hg(i,e){let t=Gg(i,e);if(!t)return e;let n=Wp(t,i);return Zs(n,n.next),Zs(t,t.next)}function Gg(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(Yr(i,t))return t;do{if(Yr(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&Gp(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);sa(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&Vg(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function Vg(i,e){return Ht(i.prev,i,e.prev)<0&&Ht(e.next,i,i.next)<0}function Wg(i,e,t,n){let s=i;do s.z===0&&(s.z=Zh(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Xg(s)}function Xg(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function Zh(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function qg(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Gp(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Io(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&Gp(i,e,t,n,s,r,o,a)}function Yg(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!$g(i,e)&&(sa(i,e)&&sa(e,i)&&Zg(i,e)&&(Ht(i.prev,i,e.prev)||Ht(i,e.prev,e))||Yr(i,e)&&Ht(i.prev,i,i.next)>0&&Ht(e.prev,e,e.next)>0)}function Ht(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Yr(i,e){return i.x===e.x&&i.y===e.y}function Vp(i,e,t,n){let s=_l(Ht(i,e,t)),r=_l(Ht(i,e,n)),o=_l(Ht(t,n,i)),a=_l(Ht(t,n,e));return!!(s!==r&&o!==a||s===0&&gl(i,t,e)||r===0&&gl(i,n,e)||o===0&&gl(t,i,n)||a===0&&gl(t,e,n))}function gl(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function _l(i){return i>0?1:i<0?-1:0}function $g(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Vp(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function sa(i,e){return Ht(i.prev,i,i.next)<0?Ht(i,e,i.next)>=0&&Ht(i,i.prev,e)>=0:Ht(i,e,i.prev)<0||Ht(i,i.next,e)<0}function Zg(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Wp(i,e){let t=Kh(i.i,i.x,i.y),n=Kh(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Vf(i,e,t,n){let s=Kh(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ra(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Kh(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Kg(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var jh=class{static triangulate(e,t,n=2){return Dg(e,t,n)}},Pr=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];Wf(e),Xf(n,e);let o=e.length;t.forEach(Wf);for(let l=0;l<t.length;l++)s.push(o),o+=t[l].length,Xf(n,t[l]);let a=jh.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function Wf(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Xf(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Ks=class i extends Ft{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=e/a,f=t/l,d=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let y=m*f-o;for(let M=0;M<c;M++){let v=M*u-r;p.push(v,-y,0),x.push(0,0,1),g.push(M/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<a;y++){let M=y+c*m,v=y+c*(m+1),b=y+1+c*(m+1),w=y+1+c*m;d.push(M,v,w),d.push(v,b,w)}this.setIndex(d),this.setAttribute("position",new ut(p,3)),this.setAttribute("normal",new ut(x,3)),this.setAttribute("uv",new ut(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},oa=class i extends Ft{constructor(e=.5,t=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],u=e,f=(t-e)/s,d=new F,p=new Le;for(let x=0;x<=s;x++){for(let g=0;g<=n;g++){let m=r+g/n*o;d.x=u*Math.cos(m),d.y=u*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/t+1)/2,p.y=(d.y/t+1)/2,h.push(p.x,p.y)}u+=f}for(let x=0;x<s;x++){let g=x*(n+1);for(let m=0;m<n;m++){let y=m+g,M=y,v=y+n+1,b=y+n+2,w=y+1;a.push(M,v,w),a.push(v,b,w)}}this.setIndex(a),this.setAttribute("position",new ut(l,3)),this.setAttribute("normal",new ut(c,3)),this.setAttribute("uv",new ut(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},aa=class i extends Ft{constructor(e=new qr([new Le(0,.5),new Le(-.5,-.5),new Le(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new ut(s,3)),this.setAttribute("normal",new ut(r,3)),this.setAttribute("uv",new ut(o,2));function c(h){let u=s.length/3,f=h.extractPoints(t),d=f.shape,p=f.holes;Pr.isClockWise(d)===!1&&(d=d.reverse());for(let g=0,m=p.length;g<m;g++){let y=p[g];Pr.isClockWise(y)===!0&&(p[g]=y.reverse())}let x=Pr.triangulateShape(d,p);for(let g=0,m=p.length;g<m;g++){let y=p[g];d=d.concat(y)}for(let g=0,m=d.length;g<m;g++){let y=d[g];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let g=0,m=x.length;g<m;g++){let y=x[g],M=y[0]+u,v=y[1]+u,b=y[2]+u;n.push(M,v,b),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return jg(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];n.push(o)}return new i(n,e.curveSegments)}};function jg(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var ei=class i extends Ft{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new F,f=new F,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let y=[],M=m/n,v=o+M*a,b=e*Math.cos(v),w=Math.sqrt(e*e-b*b),_=0;m===0&&o===0?_=.5/t:m===n&&l===Math.PI&&(_=-.5/t);for(let S=0;S<=t;S++){let A=S/t,C=s+A*r;u.x=-w*Math.cos(C),u.y=b,u.z=w*Math.sin(C),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),g.push(A+_,1-M),y.push(c++)}h.push(y)}for(let m=0;m<n;m++)for(let y=0;y<t;y++){let M=h[m][y+1],v=h[m][y],b=h[m+1][y],w=h[m+1][y+1];(m!==0||o>0)&&d.push(M,v,w),(m!==n-1||l<Math.PI)&&d.push(v,b,w)}this.setIndex(d),this.setAttribute("position",new ut(p,3)),this.setAttribute("normal",new ut(x,3)),this.setAttribute("uv",new ut(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var la=class i extends Ft{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],u=[],f=new F,d=new F,p=new F;for(let x=0;x<=n;x++){let g=o+x/n*a;for(let m=0;m<=s;m++){let y=m/s*r;d.x=(e+t*Math.cos(g))*Math.cos(y),d.y=(e+t*Math.cos(g))*Math.sin(y),d.z=t*Math.sin(g),c.push(d.x,d.y,d.z),f.x=e*Math.cos(y),f.y=e*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(m/s),u.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=s;g++){let m=(s+1)*x+g-1,y=(s+1)*(x-1)+g-1,M=(s+1)*(x-1)+g,v=(s+1)*x+g;l.push(m,y,v),l.push(y,M,v)}this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(h,3)),this.setAttribute("uv",new ut(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function rr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(qf(s))s.isRenderTargetTexture?(Ve("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(qf(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function xn(i){let e={};for(let t=0;t<i.length;t++){let n=rr(i[t]);for(let s in n)e[s]=n[s]}return e}function qf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Jg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Uu(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:rt.workingColorSpace}var Xp={clone:rr,merge:xn},Qg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,e1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pi=class extends mn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Qg,this.fragmentShader=e1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=rr(e.uniforms),this.uniformsGroups=Jg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new He().setHex(s.value);break;case"v2":this.uniforms[n].value=new Le().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ct().fromArray(s.value);break;case"m3":this.uniforms[n].value=new et().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Qe().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Hl=class extends Pi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},js=class extends mn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ta,this.normalScale=new Le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Tn=class extends js{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Le(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ht(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new He(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new He(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new He(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Gs('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Gs('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var gn=class extends mn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ta,this.normalScale=new Le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.combine=ec,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Gl=class extends mn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ep,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Vl=class extends mn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ms(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Po(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function t1(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Yf(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function n1(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Li=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Wl=class extends Li{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xh,endingEnd:Xh}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case qh:r=e,a=2*t-n;break;case Yh:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case qh:o=e,l=2*n-t;break;case Yh:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-t)/(s-t),x=p*p,g=x*p,m=-f*g+2*f*x-f*p,y=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*p+1,M=(-1-d)*g+(1.5+d)*x+.5*p,v=d*g-d*x;for(let b=0;b!==a;++b)r[b]=m*o[h+b]+y*o[c+b]+M*o[l+b]+v*o[u+b];return r}},Xl=class extends Li{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},ql=class extends Li{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Yl=class extends Li{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-t)/(s-t),x=1-p;for(let g=0;g!==a;++g)r[g]=o[c+g]*x+o[l+g]*p;return r}let f=a*2,d=e-1;for(let p=0;p!==a;++p){let x=o[c+p],g=o[l+p],m=d*f+p*2,y=u[m],M=u[m+1],v=e*f+p*2,b=h[v],w=h[v+1],_=s1(n,t,y,b,s);r[p]=qp(_,x,M,w,g)}return r}};function qp(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function i1(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function s1(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=qp(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let l=i1(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var In=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ms(t,this.TimeBufferType),this.values=Ms(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ms(e.times,Array),values:Ms(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Po(e.settings)&&(n.settings={inTangents:Ms(e.settings.inTangents,Array),outTangents:Ms(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ql(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Xl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Wl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Yl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Vs:t=this.InterpolantFactoryMethodDiscrete;break;case Ws:t=this.InterpolantFactoryMethodLinear;break;case vl:t=this.InterpolantFactoryMethodSmooth;break;case Wh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ve("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vs;case this.InterpolantFactoryMethodLinear:return Ws;case this.InterpolantFactoryMethodSmooth:return vl;case this.InterpolantFactoryMethodBezier:return Wh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Po(this.settings)&&($f(this.settings.inTangents,e),$f(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Po(this.settings)&&(Zf(this.settings.inTangents,e),Zf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ze("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ze("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Ze("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ze("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&W0(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Ze("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===vl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let x=t[u+p];if(x!==t[f+p]||x!==t[d+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Po(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function $f(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Zf(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}In.prototype.ValueTypeName="";In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=Ws;var ns=class extends In{constructor(e,t,n){super(e,t,n)}};ns.prototype.ValueTypeName="bool";ns.prototype.ValueBufferType=Array;ns.prototype.DefaultInterpolation=Vs;ns.prototype.InterpolantFactoryMethodLinear=void 0;ns.prototype.InterpolantFactoryMethodSmooth=void 0;var ca=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};ca.prototype.ValueTypeName="color";var is=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};is.prototype.ValueTypeName="number";var $l=class extends Li{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Hn.slerpFlat(r,0,o,c-a,o,c,l);return r}},ss=class extends In{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new $l(this.times,this.values,this.getValueSize(),e)}};ss.prototype.ValueTypeName="quaternion";ss.prototype.InterpolantFactoryMethodSmooth=void 0;var rs=class extends In{constructor(e,t,n){super(e,t,n)}};rs.prototype.ValueTypeName="string";rs.prototype.ValueBufferType=Array;rs.prototype.DefaultInterpolation=Vs;rs.prototype.InterpolantFactoryMethodLinear=void 0;rs.prototype.InterpolantFactoryMethodSmooth=void 0;var As=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};As.prototype.ValueTypeName="vector";var ha=class{constructor(e="",t=-1,n=[],s=Ap){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=xi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(o1(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(In.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=t1(l);l=Yf(l,1,h),c=Yf(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new is(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function r1(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return is;case"vector":case"vector2":case"vector3":case"vector4":return As;case"color":return ca;case"quaternion":return ss;case"bool":case"boolean":return ns;case"string":return rs}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function o1(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=r1(i.type);if(i.times===void 0){let n=[],s=[];n1(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),Po(i.settings)&&(t.settings={inTangents:Ms(i.settings.inTangents,Float32Array),outTangents:Ms(i.settings.outTangents,Float32Array)}),t}var Ai={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Kf(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Kf(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Kf(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Zl=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Yp=new Zl,ti=class{constructor(e){this.manager=e!==void 0?e:Yp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ti.DEFAULT_MATERIAL_NAME="__DEFAULT";var Zi={},Jh=class extends Error{constructor(e,t){super(e),this.response=t}},os=class extends ti{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Ai.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Zi[e]!==void 0){Zi[e].push({onLoad:t,onProgress:n,onError:s});return}Zi[e]=[],Zi[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ve("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Zi[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,x=0,g=new ReadableStream({start(m){y();function y(){u.read().then(({done:M,value:v})=>{if(M)m.close();else{x+=v.byteLength;let b=new ProgressEvent("progress",{lengthComputable:p,loaded:x,total:d});for(let w=0,_=h.length;w<_;w++){let S=h[w];S.onProgress&&S.onProgress(b)}m.enqueue(v),y()}},M=>{m.error(M)})}}});return new Response(g)}else throw new Jh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(p=>d.decode(p))}}}).then(c=>{Ai.add(`file:${e}`,c);let h=Zi[e];delete Zi[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=Zi[e];if(h===void 0)throw this.manager.itemError(e),c;delete Zi[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Er=new WeakMap,Kl=class extends ti{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Ai.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=Er.get(o);u===void 0&&(u=[],Er.set(o,u)),u.push({onLoad:t,onError:s})}return o}let a=Or("img");function l(){h(),t&&t(this);let u=Er.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}Er.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),Ai.remove(`image:${e}`);let f=Er.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}Er.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Ai.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var ua=class extends ti{constructor(e){super(e)}load(e,t,n,s){let r=new nn,o=new Kl(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Js=class extends kt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},da=class extends Js{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Hh=new Qe,jf=new F,Jf=new F,$r=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Le(512,512),this.mapType=Pn,this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ws,this._frameExtents=new Le(1,1),this._viewportCount=1,this._viewports=[new Ct(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;jf.setFromMatrixPosition(e.matrixWorld),t.position.copy(jf),Jf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Jf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Hh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Hh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Dr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Hh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},xl=new F,yl=new Hn,Ti=new F,fa=class extends kt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=Qn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(xl,yl,Ti),Ti.x===1&&Ti.y===1&&Ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xl,yl,Ti.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(xl,yl,Ti),Ti.x===1&&Ti.y===1&&Ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xl,yl,Ti.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},vs=new F,Qf=new Le,ep=new Le,en=class extends fa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Xs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Lo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Xs*2*Math.atan(Math.tan(Lo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(vs.x,vs.y).multiplyScalar(-e/vs.z),vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(vs.x,vs.y).multiplyScalar(-e/vs.z)}getViewSize(e,t){return this.getViewBounds(e,Qf,ep),t.subVectors(ep,Qf)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Lo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Qh=class extends $r{constructor(){super(new en(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Xs*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},pa=class extends Js{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.target=new kt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Qh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},eu=class extends $r{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0}},pi=class extends Js{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new eu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},mi=class extends fa{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},tu=class extends $r{constructor(){super(new mi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Qs=class extends Js{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.target=new kt,this.shadow=new tu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Wn=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Gh=new WeakMap,ma=class extends ti{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ve("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ve("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Ai.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{Gh.has(o)===!0?(s&&s(Gh.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Ai.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Gh.set(l,c),Ai.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Ai.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Rr=-90,Cr=1,Zr=class extends kt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new en(Rr,Cr,e,t);s.layers=this.layers,this.add(s);let r=new en(Rr,Cr,e,t);r.layers=this.layers,this.add(r);let o=new en(Rr,Cr,e,t);o.layers=this.layers,this.add(o);let a=new en(Rr,Cr,e,t);a.layers=this.layers,this.add(a);let l=new en(Rr,Cr,e,t);l.layers=this.layers,this.add(l);let c=new en(Rr,Cr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Qn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Dr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},jl=class extends en{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Fu="\\[\\]\\.:\\/",a1=new RegExp("["+Fu+"]","g"),Bu="[^"+Fu+"]",l1="[^"+Fu.replace("\\.","")+"]",c1=/((?:WC+[\/:])*)/.source.replace("WC",Bu),h1=/(WCOD+)?/.source.replace("WCOD",l1),u1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Bu),d1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Bu),f1=new RegExp("^"+c1+h1+u1+d1+"$"),p1=["material","materials","bones","map"],nu=class{constructor(e,t,n){let s=n||Nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Nt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(a1,"")}static parseTrackName(e){let t=f1.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);p1.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ve("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ze("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ze("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ze("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ze("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ze("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Ze("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Nt.Composite=nu;Nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Nt.prototype.GetterByBindingType=[Nt.prototype._getValue_direct,Nt.prototype._getValue_array,Nt.prototype._getValue_arrayElement,Nt.prototype._getValue_toArray];Nt.prototype.SetterByBindingTypeAndVersioning=[[Nt.prototype._setValue_direct,Nt.prototype._setValue_direct_setNeedsUpdate,Nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_array,Nt.prototype._setValue_array_setNeedsUpdate,Nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_arrayElement,Nt.prototype._setValue_arrayElement_setNeedsUpdate,Nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_fromArray,Nt.prototype._setValue_fromArray_setNeedsUpdate,Nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var GM=new Float32Array(1);var tp=new Qe,ga=class{constructor(e,t,n=0,s=1/0){this.ray=new Ss(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Br,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ze("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return tp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(tp),this}intersectObject(e,t=!0,n=[]){return iu(e,this,n,t),n.sort(np),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)iu(e[s],this,n,t);return n.sort(np),n}};function np(i,e){return i.distance-e.distance}function iu(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)iu(r[o],e,t,!0)}}var Wu=class Wu{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Wu.prototype.isMatrix2=!0;var su=Wu;function ku(i,e,t,n){let s=m1(n);switch(t){case Su:return i*e;case ac:return i*e/s.components*s.byteLength;case lc:return i*e/s.components*s.byteLength;case Es:return i*e*2/s.components*s.byteLength;case cc:return i*e*2/s.components*s.byteLength;case wu:return i*e*3/s.components*s.byteLength;case si:return i*e*4/s.components*s.byteLength;case hc:return i*e*4/s.components*s.byteLength;case xa:case ya:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case va:case Ma:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case dc:case pc:return Math.max(i,16)*Math.max(e,8)/4;case uc:case fc:return Math.max(i,8)*Math.max(e,8)/2;case mc:case gc:case xc:case yc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _c:case ba:case vc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Mc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Sc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case wc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Tc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ac:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ec:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Rc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Cc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ic:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Pc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Lc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Nc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Dc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Oc:case Uc:case Fc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Bc:case kc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Sa:case zc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function m1(i){switch(i){case Pn:case yu:return{byteLength:1,components:1};case eo:case vu:case _i:return{byteLength:2,components:1};case rc:case oc:return{byteLength:2,components:4};case gi:case sc:case Xn:return{byteLength:4,components:1};case Mu:case bu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ve("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function mm(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function _1(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let x=u[d];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var x1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,y1=`#ifdef USE_ALPHAHASH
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
#endif`,v1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,M1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,b1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,S1=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,w1=`#ifdef USE_AOMAP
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
#endif`,T1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,A1=`#ifdef USE_BATCHING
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
#endif`,E1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,R1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,C1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,I1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,P1=`#ifdef USE_IRIDESCENCE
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
#endif`,L1=`#ifdef USE_BUMPMAP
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
#endif`,N1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,D1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,O1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,U1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,F1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,B1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,k1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,z1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,H1=`#define PI 3.141592653589793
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
} // validated`,G1=`vec3 transformedNormal = objectNormal;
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
#endif`,V1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,W1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,X1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,q1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Y1="gl_FragColor = linearToOutputTexel( gl_FragColor );",$1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Z1=`#ifdef USE_ENVMAP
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
#endif`,K1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,j1=`#ifdef USE_ENVMAP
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
#endif`,J1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Q1=`#ifdef USE_ENVMAP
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
#endif`,e_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,t_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,n_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,i_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,s_=`#ifdef USE_GRADIENTMAP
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
}`,r_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,o_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,a_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,l_=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,c_=`#ifdef USE_ENVMAP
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
#endif`,h_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,u_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,d_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,f_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,p_=`PhysicalMaterial material;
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
#endif`,m_=`uniform sampler2D dfgLUT;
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
}`,g_=`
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
#endif`,__=`#if defined( RE_IndirectDiffuse )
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
#endif`,x_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,y_=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,v_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,M_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,b_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,S_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,w_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,T_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,A_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,E_=`#if defined( USE_POINTS_UV )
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
#endif`,R_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,C_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,I_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,P_=`#if defined( USE_MORPHCOLORS )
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
#endif`,L_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N_=`#ifdef USE_MORPHTARGETS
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
#endif`,D_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,U_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,F_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,B_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,k_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,z_=`#ifdef USE_NORMALMAP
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
#endif`,H_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,G_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,V_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,W_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,X_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,q_=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Y_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Z_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,K_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,j_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,J_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Q_=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ex=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,tx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,nx=`float getShadowMask() {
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
}`,ix=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sx=`#ifdef USE_SKINNING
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
#endif`,rx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ox=`#ifdef USE_SKINNING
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
#endif`,ax=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,lx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,cx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,hx=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ux=`#ifdef USE_TRANSMISSION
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
#endif`,dx=`#ifdef USE_TRANSMISSION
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
#endif`,fx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,px=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,mx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,_x=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xx=`uniform sampler2D t2D;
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
}`,yx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vx=`uniform float backgroundBlurriness;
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
}`,Mx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sx=`#include <common>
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
}`,wx=`#if DEPTH_PACKING == 3200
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
}`,Tx=`#define DISTANCE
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
}`,Ax=`#define DISTANCE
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
}`,Ex=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Rx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cx=`uniform float scale;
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
}`,Ix=`uniform vec3 diffuse;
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
}`,Px=`#include <common>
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
}`,Lx=`uniform vec3 diffuse;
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
}`,Nx=`#define LAMBERT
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
}`,Dx=`#define LAMBERT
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
}`,Ox=`#define MATCAP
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
}`,Ux=`#define MATCAP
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
}`,Fx=`#define NORMAL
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
}`,Bx=`#define NORMAL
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
}`,kx=`#define PHONG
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
}`,zx=`#define PHONG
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
}`,Hx=`#define STANDARD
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
}`,Gx=`#define STANDARD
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
}`,Vx=`#define TOON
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
}`,Wx=`#define TOON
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
}`,Xx=`uniform float size;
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
}`,qx=`uniform vec3 diffuse;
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
}`,Yx=`#include <common>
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
}`,$x=`uniform vec3 color;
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
}`,Zx=`uniform float rotation;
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
}`,Kx=`uniform vec3 diffuse;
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
}`,ot={alphahash_fragment:x1,alphahash_pars_fragment:y1,alphamap_fragment:v1,alphamap_pars_fragment:M1,alphatest_fragment:b1,alphatest_pars_fragment:S1,aomap_fragment:w1,aomap_pars_fragment:T1,batching_pars_vertex:A1,batching_vertex:E1,begin_vertex:R1,beginnormal_vertex:C1,bsdfs:I1,iridescence_fragment:P1,bumpmap_pars_fragment:L1,clipping_planes_fragment:N1,clipping_planes_pars_fragment:D1,clipping_planes_pars_vertex:O1,clipping_planes_vertex:U1,color_fragment:F1,color_pars_fragment:B1,color_pars_vertex:k1,color_vertex:z1,common:H1,defaultnormal_vertex:G1,displacementmap_pars_vertex:V1,displacementmap_vertex:W1,emissivemap_fragment:X1,emissivemap_pars_fragment:q1,colorspace_fragment:Y1,colorspace_pars_fragment:$1,envmap_fragment:Z1,envmap_common_pars_fragment:K1,envmap_pars_fragment:j1,envmap_pars_vertex:J1,envmap_physical_pars_fragment:c_,envmap_vertex:Q1,fog_vertex:e_,fog_pars_vertex:t_,fog_fragment:n_,fog_pars_fragment:i_,gradientmap_pars_fragment:s_,lightmap_pars_fragment:r_,lights_lambert_fragment:o_,lights_lambert_pars_fragment:a_,lights_pars_begin:l_,lights_toon_fragment:h_,lights_toon_pars_fragment:u_,lights_phong_fragment:d_,lights_phong_pars_fragment:f_,lights_physical_fragment:p_,lights_physical_pars_fragment:m_,lights_fragment_begin:g_,lights_fragment_maps:__,lights_fragment_end:x_,lightprobes_pars_fragment:y_,logdepthbuf_fragment:v_,logdepthbuf_pars_fragment:M_,logdepthbuf_pars_vertex:b_,logdepthbuf_vertex:S_,map_fragment:w_,map_pars_fragment:T_,map_particle_fragment:A_,map_particle_pars_fragment:E_,metalnessmap_fragment:R_,metalnessmap_pars_fragment:C_,morphinstance_vertex:I_,morphcolor_vertex:P_,morphnormal_vertex:L_,morphtarget_pars_vertex:N_,morphtarget_vertex:D_,normal_fragment_begin:O_,normal_fragment_maps:U_,normal_pars_fragment:F_,normal_pars_vertex:B_,normal_vertex:k_,normalmap_pars_fragment:z_,clearcoat_normal_fragment_begin:H_,clearcoat_normal_fragment_maps:G_,clearcoat_pars_fragment:V_,iridescence_pars_fragment:W_,opaque_fragment:X_,packing:q_,premultiplied_alpha_fragment:Y_,project_vertex:$_,dithering_fragment:Z_,dithering_pars_fragment:K_,roughnessmap_fragment:j_,roughnessmap_pars_fragment:J_,shadowmap_pars_fragment:Q_,shadowmap_pars_vertex:ex,shadowmap_vertex:tx,shadowmask_pars_fragment:nx,skinbase_vertex:ix,skinning_pars_vertex:sx,skinning_vertex:rx,skinnormal_vertex:ox,specularmap_fragment:ax,specularmap_pars_fragment:lx,tonemapping_fragment:cx,tonemapping_pars_fragment:hx,transmission_fragment:ux,transmission_pars_fragment:dx,uv_pars_fragment:fx,uv_pars_vertex:px,uv_vertex:mx,worldpos_vertex:gx,background_vert:_x,background_frag:xx,backgroundCube_vert:yx,backgroundCube_frag:vx,cube_vert:Mx,cube_frag:bx,depth_vert:Sx,depth_frag:wx,distance_vert:Tx,distance_frag:Ax,equirect_vert:Ex,equirect_frag:Rx,linedashed_vert:Cx,linedashed_frag:Ix,meshbasic_vert:Px,meshbasic_frag:Lx,meshlambert_vert:Nx,meshlambert_frag:Dx,meshmatcap_vert:Ox,meshmatcap_frag:Ux,meshnormal_vert:Fx,meshnormal_frag:Bx,meshphong_vert:kx,meshphong_frag:zx,meshphysical_vert:Hx,meshphysical_frag:Gx,meshtoon_vert:Vx,meshtoon_frag:Wx,points_vert:Xx,points_frag:qx,shadow_vert:Yx,shadow_frag:$x,sprite_vert:Zx,sprite_frag:Kx},Ue={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new et}},envmap:{envMap:{value:null},envMapRotation:{value:new et},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new et}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new et}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new et},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new et},normalScale:{value:new Le(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new et},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new et}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new et}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new et}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0},uvTransform:{value:new et}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new Le(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}}},Oi={basic:{uniforms:xn([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.fog]),vertexShader:ot.meshbasic_vert,fragmentShader:ot.meshbasic_frag},lambert:{uniforms:xn([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,Ue.lights,{emissive:{value:new He(0)},envMapIntensity:{value:1}}]),vertexShader:ot.meshlambert_vert,fragmentShader:ot.meshlambert_frag},phong:{uniforms:xn([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,Ue.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ot.meshphong_vert,fragmentShader:ot.meshphong_frag},standard:{uniforms:xn([Ue.common,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.roughnessmap,Ue.metalnessmap,Ue.fog,Ue.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag},toon:{uniforms:xn([Ue.common,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.gradientmap,Ue.fog,Ue.lights,{emissive:{value:new He(0)}}]),vertexShader:ot.meshtoon_vert,fragmentShader:ot.meshtoon_frag},matcap:{uniforms:xn([Ue.common,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,{matcap:{value:null}}]),vertexShader:ot.meshmatcap_vert,fragmentShader:ot.meshmatcap_frag},points:{uniforms:xn([Ue.points,Ue.fog]),vertexShader:ot.points_vert,fragmentShader:ot.points_frag},dashed:{uniforms:xn([Ue.common,Ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ot.linedashed_vert,fragmentShader:ot.linedashed_frag},depth:{uniforms:xn([Ue.common,Ue.displacementmap]),vertexShader:ot.depth_vert,fragmentShader:ot.depth_frag},normal:{uniforms:xn([Ue.common,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,{opacity:{value:1}}]),vertexShader:ot.meshnormal_vert,fragmentShader:ot.meshnormal_frag},sprite:{uniforms:xn([Ue.sprite,Ue.fog]),vertexShader:ot.sprite_vert,fragmentShader:ot.sprite_frag},background:{uniforms:{uvTransform:{value:new et},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ot.background_vert,fragmentShader:ot.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new et}},vertexShader:ot.backgroundCube_vert,fragmentShader:ot.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ot.cube_vert,fragmentShader:ot.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ot.equirect_vert,fragmentShader:ot.equirect_frag},distance:{uniforms:xn([Ue.common,Ue.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ot.distance_vert,fragmentShader:ot.distance_frag},shadow:{uniforms:xn([Ue.lights,Ue.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:ot.shadow_vert,fragmentShader:ot.shadow_frag}};Oi.physical={uniforms:xn([Oi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new et},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new et},clearcoatNormalScale:{value:new Le(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new et},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new et},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new et},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new et},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new et},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new et},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new et},transmissionSamplerSize:{value:new Le},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new et},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new et},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new et},anisotropyVector:{value:new Le},anisotropyMap:{value:null},anisotropyMapTransform:{value:new et}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag};var Vc={r:0,b:0,g:0},jx=new Qe,gm=new et;gm.set(-1,0,0,0,1,0,0,0,1);function Jx(i,e,t,n,s,r){let o=new He(0),a=s===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let v=y.backgroundBlurriness>0;M=e.get(M,v)}return M}function p(y){let M=!1,v=d(y);v===null?g(o,a):v&&v.isColor&&(g(v,1),M=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?t.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(y,M){let v=d(M);v&&v.isCubeTexture?(c===void 0&&(c=new _t(new Ii(1,1,1),new Pi({name:"BackgroundCubeMaterial",uniforms:rr(Oi.backgroundCube.uniforms),vertexShader:Oi.backgroundCube.vertexShader,fragmentShader:Oi.backgroundCube.fragmentShader,side:An,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,w,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(jx.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(gm),c.material.toneMapped=rt.getTransfer(v.colorSpace)!==wt,(h!==v||u!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new _t(new Ks(2,2),new Pi({name:"BackgroundMaterial",uniforms:rr(Oi.background.uniforms),vertexShader:Oi.background.vertexShader,fragmentShader:Oi.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=rt.getTransfer(v.colorSpace)!==wt,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,M){y.getRGB(Vc,Uu(i)),t.buffers.color.setClear(Vc.r,Vc.g,Vc.b,M,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,g(o,a)},render:p,addToRenderList:x,dispose:m}}function Qx(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(P,B,O,R,L){let z=!1,H=u(P,R,O,B);r!==H&&(r=H,c(r.object)),z=d(P,R,O,L),z&&p(P,R,O,L),L!==null&&e.update(L,i.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,v(P,B,O,R),L!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(L).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function h(P){return i.deleteVertexArray(P)}function u(P,B,O,R){let L=R.wireframe===!0,z=n[B.id];z===void 0&&(z={},n[B.id]=z);let H=P.isInstancedMesh===!0?P.id:0,q=z[H];q===void 0&&(q={},z[H]=q);let U=q[O.id];U===void 0&&(U={},q[O.id]=U);let V=U[L];return V===void 0&&(V=f(l()),U[L]=V),V}function f(P){let B=[],O=[],R=[];for(let L=0;L<t;L++)B[L]=0,O[L]=0,R[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:O,attributeDivisors:R,object:P,attributes:{},index:null}}function d(P,B,O,R){let L=r.attributes,z=B.attributes,H=0,q=O.getAttributes();for(let U in q)if(q[U].location>=0){let G=L[U],se=z[U];if(se===void 0&&(U==="instanceMatrix"&&P.instanceMatrix&&(se=P.instanceMatrix),U==="instanceColor"&&P.instanceColor&&(se=P.instanceColor)),G===void 0||G.attribute!==se||se&&G.data!==se.data)return!0;H++}return r.attributesNum!==H||r.index!==R}function p(P,B,O,R){let L={},z=B.attributes,H=0,q=O.getAttributes();for(let U in q)if(q[U].location>=0){let G=z[U];G===void 0&&(U==="instanceMatrix"&&P.instanceMatrix&&(G=P.instanceMatrix),U==="instanceColor"&&P.instanceColor&&(G=P.instanceColor));let se={};se.attribute=G,G&&G.data&&(se.data=G.data),L[U]=se,H++}r.attributes=L,r.attributesNum=H,r.index=R}function x(){let P=r.newAttributes;for(let B=0,O=P.length;B<O;B++)P[B]=0}function g(P){m(P,0)}function m(P,B){let O=r.newAttributes,R=r.enabledAttributes,L=r.attributeDivisors;O[P]=1,R[P]===0&&(i.enableVertexAttribArray(P),R[P]=1),L[P]!==B&&(i.vertexAttribDivisor(P,B),L[P]=B)}function y(){let P=r.newAttributes,B=r.enabledAttributes;for(let O=0,R=B.length;O<R;O++)B[O]!==P[O]&&(i.disableVertexAttribArray(O),B[O]=0)}function M(P,B,O,R,L,z,H){H===!0?i.vertexAttribIPointer(P,B,O,L,z):i.vertexAttribPointer(P,B,O,R,L,z)}function v(P,B,O,R){x();let L=R.attributes,z=O.getAttributes(),H=B.defaultAttributeValues;for(let q in z){let U=z[q];if(U.location>=0){let V=L[q];if(V===void 0&&(q==="instanceMatrix"&&P.instanceMatrix&&(V=P.instanceMatrix),q==="instanceColor"&&P.instanceColor&&(V=P.instanceColor)),V!==void 0){let G=V.normalized,se=V.itemSize,le=e.get(V);if(le===void 0)continue;let $=le.buffer,ce=le.type,j=le.bytesPerElement,ue=ce===i.INT||ce===i.UNSIGNED_INT||V.gpuType===sc;if(V.isInterleavedBufferAttribute){let ie=V.data,ne=ie.isInterleavedBuffer===!0?ie.stride:ie.itemSize,he=V.offset;if(ie.isInstancedInterleavedBuffer||ie.isInstancedBufferAttribute){for(let be=0;be<U.locationSize;be++)m(U.location+be,ie.meshPerAttribute);P.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let be=0;be<U.locationSize;be++)g(U.location+be);i.bindBuffer(i.ARRAY_BUFFER,$);for(let be=0;be<U.locationSize;be++)M(U.location+be,se/U.locationSize,ce,G,ne*j,(he+se/U.locationSize*be)*j,ue)}else{if(V.isInstancedBufferAttribute){for(let ie=0;ie<U.locationSize;ie++)m(U.location+ie,V.meshPerAttribute);P.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let ie=0;ie<U.locationSize;ie++)g(U.location+ie);i.bindBuffer(i.ARRAY_BUFFER,$);for(let ie=0;ie<U.locationSize;ie++)M(U.location+ie,se/U.locationSize,ce,G,se*j,se/U.locationSize*ie*j,ue)}}else if(H!==void 0){let G=H[q];if(G!==void 0)switch(G.length){case 2:i.vertexAttrib2fv(U.location,G);break;case 3:i.vertexAttrib3fv(U.location,G);break;case 4:i.vertexAttrib4fv(U.location,G);break;default:i.vertexAttrib1fv(U.location,G)}}}}y()}function b(){A();for(let P in n){let B=n[P];for(let O in B){let R=B[O];for(let L in R){let z=R[L];for(let H in z)h(z[H].object),delete z[H];delete R[L]}}delete n[P]}}function w(P){if(n[P.id]===void 0)return;let B=n[P.id];for(let O in B){let R=B[O];for(let L in R){let z=R[L];for(let H in z)h(z[H].object),delete z[H];delete R[L]}}delete n[P.id]}function _(P){for(let B in n){let O=n[B];for(let R in O){let L=O[R];if(L[P.id]===void 0)continue;let z=L[P.id];for(let H in z)h(z[H].object),delete z[H];delete L[P.id]}}}function S(P){for(let B in n){let O=n[B],R=P.isInstancedMesh===!0?P.id:0,L=O[R];if(L!==void 0){for(let z in L){let H=L[z];for(let q in H)h(H[q].object),delete H[q];delete L[z]}delete O[R],Object.keys(O).length===0&&delete n[B]}}}function A(){C(),o=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:A,resetDefaultState:C,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function ey(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function ty(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==si&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let S=_===_i&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==Pn&&_!==Xn&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Ve("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ve("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,maxSamples:b,samples:w}}function ny(i){let e=this,t=null,n=0,s=!1,r=!1,o=new zn,a=new et,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=i.get(u);if(!s||p===null||p.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,M=y*4,v=m.clippingState||null;l.value=v,v=h(p,f,M,d);for(let b=0;b!==M;++b)v[b]=t[b];m.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,v=d;M!==x;++M,v+=4)o.copy(u[M]).applyMatrix4(y,a),o.normal.toArray(g,v),g[v+3]=o.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}var Ra=class extends Gn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Zo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ii(5,5,5),r=new Pi({name:"CubemapFromEquirect",uniforms:rr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:An,blending:er});r.uniforms.tEquirect.value=t;let o=new _t(s,r),a=t.minFilter;return t.minFilter===ii&&(t.minFilter=tn),new Zr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},$p=256,iy=3,sy=20,_m=256,xm=16,ry=3,oy=new F,ay=new He,Xc=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Zr(1,10,null),this._boxMesh=new _t(new Ii(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=oy}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(e.background=l.getClearColor(ay));let g=new Zr(n,s,h);return g.position.copy(a),g.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Kp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max($p,Lu(e))}_fromTexture(e,t){e.mapping===nr||e.mapping===Jr?this._setSize(e.image.length===0?$p:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Zp(e,!1,!1),n=Math.log2(e)-iy;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Zp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===nr||e.mapping===Jr?(this._cubemapMaterial===null&&(this._cubemapMaterial=jp()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Kp()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=ly(),this._integrationMaterial=cy());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/xm);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-ry)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(_m*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=hy());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Zp(i,e,t){return new Ra(i,{minFilter:ii,generateMipmaps:e,type:_i,colorSpace:hn,depthBuffer:t})}function Ca(i,e,t){return new Pi({name:i,uniforms:e,vertexShader:ot.cube_vert,fragmentShader:t,side:An,blending:er,depthTest:!1,depthWrite:!1})}function ly(){return Ca("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${_m}u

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
	`)}function cy(){return Ca("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:xm}},`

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
	`)}function hy(){return Ca("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${sy}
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
	`)}function Kp(){return Ca("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function jp(){return Ca("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function uy(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===tc||d===nc)if(e.has(f)){let p=e.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new Ra(p.height);return x.fromEquirectangularTexture(i,f),e.set(f,x),f.addEventListener("dispose",c),a(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===tc||d===nc,x=d===nr||d===Jr;if(p||x){let g=t.get(f),m=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return n===null&&(n=new Xc(i)),g=p?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let y=f.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new Xc(i)),g=p?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function a(f,d){return d===tc?f.mapping=nr:d===nc&&(f.mapping=Jr),f}function l(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function dy(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Gs("WebGLRenderer: "+n+" extension not supported."),s}}}function fy(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let x=r.get(p);x&&(e.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),t.memory.geometries++),x}function h(p){let x=p.attributes;for(let g in x)e.update(x[g],i.ARRAY_BUFFER)}function u(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=x!==null?x.array.length:g.array.length/3-1,M=g.count>=65535?Go:Ho,v=new M(Math.ceil(y/3)*6,1),b=v.array;if(x!==null){let _=x.array;m=x.version;for(let S=0,A=0;S<y;S+=3){let C=_[S+0],P=_[S+1],B=_[S+2];b[A++]=C,b[A++]=P,b[A++]=P,b[A++]=B,b[A++]=B,b[A++]=C}}else{m=g.version;for(let _=0,S=0;_<y;_+=3){let A=_+0,C=_+1,P=_+2;b[S++]=A,b[S++]=C,b[S++]=C,b[S++]=P,b[S++]=P,b[S++]=A}}v.version=m;let w=r.get(p);w&&e.remove(w),r.set(p,v)}function f(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function py(i,e,t){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,f){i.drawElements(n,f,r,u*o),t.update(f,n,1)}function c(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*o,d),t.update(f,n,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let x=0;for(let g=0;g<d;g++)x+=f[g];t.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function my(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:Ze("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function gy(i,e,t){let n=new WeakMap,s=new Ct;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let A=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",A)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;d===!0&&(M=1),p===!0&&(M=2),x===!0&&(M=3);let v=a.attributes.position.count*M,b=1;v>e.maxTextureSize&&(b=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let w=new Float32Array(v*b*4*u),_=new Bo(w,v,b,u);_.type=Xn,_.needsUpdate=!0;let S=M*4;for(let C=0;C<u;C++){let P=g[C],B=m[C],O=y[C],R=v*b*4*C;for(let L=0;L<P.count;L++){let z=L*S;d===!0&&(s.fromBufferAttribute(P,L),w[R+z+0]=s.x,w[R+z+1]=s.y,w[R+z+2]=s.z,w[R+z+3]=0),p===!0&&(s.fromBufferAttribute(B,L),w[R+z+4]=s.x,w[R+z+5]=s.y,w[R+z+6]=s.z,w[R+z+7]=0),x===!0&&(s.fromBufferAttribute(O,L),w[R+z+8]=s.x,w[R+z+9]=s.y,w[R+z+10]=s.z,w[R+z+11]=O.itemSize===4?s.w:1)}}f={count:u,texture:_,size:new Le(v,b)},n.set(a,f),a.addEventListener("dispose",A)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function _y(i,e,t,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var xy={[uu]:"LINEAR_TONE_MAPPING",[du]:"REINHARD_TONE_MAPPING",[fu]:"CINEON_TONE_MAPPING",[pu]:"ACES_FILMIC_TONE_MAPPING",[gu]:"AGX_TONE_MAPPING",[_u]:"NEUTRAL_TONE_MAPPING",[mu]:"CUSTOM_TONE_MAPPING"};function yy(i,e,t,n,s,r){let o=new Gn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Ft;h.setAttribute("position",new ut([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ut([0,2,0,0,2,0],2));let u=new Hl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new _t(h,u),d=new mi(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,y=null,M=[],v=!1;this.setSize=function(b,w){o.setSize(b,w),a!==null&&a.setSize(b,w),l!==null&&l.setSize(b,w);for(let _=0;_<M.length;_++){let S=M[_];S.setSize&&S.setSize(b,w)}},this.setEffects=function(b){M=b,v=M.length>0&&M[0].isRenderPass===!0;let w=o.width,_=o.height;M.length>0&&a===null&&(a=new Gn(w,_,{type:_i,depthBuffer:!1,stencilBuffer:!1}),l=new Gn(w,_,{type:_i,depthBuffer:!1,stencilBuffer:!1}));let S=s===!0&&M.some(A=>A.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&c===null&&(c=new ts(w,_),r===!0&&(c.format=as,c.type=sr)),o.dispose(),o.depthTexture=S?c:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let A=0;A<M.length;A++){let C=M[A];C.setSize&&C.setSize(w,_),S&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(b,w){if(g||b.toneMapping===ni&&M.length===0)return!1;if(y=w,w!==null){let _=w.width,S=w.height;(o.width!==_||o.height!==S)&&this.setSize(_,S)}return v===!1&&b.setRenderTarget(o),m=b.toneMapping,b.toneMapping=ni,!0},this.hasRenderPass=function(){return v},this.end=function(b,w){b.toneMapping=m,g=!0;let _=o,S=a;for(let A=0;A<M.length;A++){let C=M[A];C.enabled!==!1&&(C.render(b,S,_,w),C.needsSwap!==!1&&(_=S,S=S===a?l:a))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,u.defines={},rt.getTransfer(p)===wt&&(u.defines.SRGB_TRANSFER="");let A=xy[x];A&&(u.defines[A]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,b.setRenderTarget(y),b.render(f,d),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var ym=new nn,vm=new ts(1,1),Mm=new Ko(1),bm=new Bo,Sm=new Pl,wm=new Zo,Jp=[],Qp=[],em=new Float32Array(16),tm=new Float32Array(9),nm=new Float32Array(4);function io(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Jp[s];if(r===void 0&&(r=new Float32Array(s),Jp[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function sn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function rn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Yc(i,e){let t=Qp[e];t===void 0&&(t=new Int32Array(e),Qp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function vy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function My(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;i.uniform2fv(this.addr,e),rn(t,e)}}function by(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(sn(t,e))return;i.uniform3fv(this.addr,e),rn(t,e)}}function Sy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;i.uniform4fv(this.addr,e),rn(t,e)}}function wy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(sn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,n))return;nm.set(n),i.uniformMatrix2fv(this.addr,!1,nm),rn(t,n)}}function Ty(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(sn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,n))return;tm.set(n),i.uniformMatrix3fv(this.addr,!1,tm),rn(t,n)}}function Ay(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(sn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,n))return;em.set(n),i.uniformMatrix4fv(this.addr,!1,em),rn(t,n)}}function Ey(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ry(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;i.uniform2iv(this.addr,e),rn(t,e)}}function Cy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(sn(t,e))return;i.uniform3iv(this.addr,e),rn(t,e)}}function Iy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;i.uniform4iv(this.addr,e),rn(t,e)}}function Py(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Ly(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;i.uniform2uiv(this.addr,e),rn(t,e)}}function Ny(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(sn(t,e))return;i.uniform3uiv(this.addr,e),rn(t,e)}}function Dy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;i.uniform4uiv(this.addr,e),rn(t,e)}}function $c(i){return i.version===0&&(i.compareFunction=Ru,i.needsUpdate=!0),i}function Oy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=$c(vm):r=ym,t.setTexture2D(e||r,s)}function Uy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Sm,s)}function Fy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=$c(Mm):r=wm,t.setTextureCube(e||r,s)}function By(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||bm,s)}function ky(i){switch(i){case 5126:return vy;case 35664:return My;case 35665:return by;case 35666:return Sy;case 35674:return wy;case 35675:return Ty;case 35676:return Ay;case 5124:case 35670:return Ey;case 35667:case 35671:return Ry;case 35668:case 35672:return Cy;case 35669:case 35673:return Iy;case 5125:return Py;case 36294:return Ly;case 36295:return Ny;case 36296:return Dy;case 35678:case 36198:case 36298:case 36306:case 35682:return Oy;case 35679:case 36299:case 36307:return Uy;case 35680:case 36300:case 36308:case 36293:return Fy;case 36289:case 36303:case 36311:case 36292:return By}}function zy(i,e){i.uniform1fv(this.addr,e)}function Hy(i,e){let t=io(e,this.size,2);i.uniform2fv(this.addr,t)}function Gy(i,e){let t=io(e,this.size,3);i.uniform3fv(this.addr,t)}function Vy(i,e){let t=io(e,this.size,4);i.uniform4fv(this.addr,t)}function Wy(i,e){let t=io(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Xy(i,e){let t=io(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function qy(i,e){let t=io(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Yy(i,e){i.uniform1iv(this.addr,e)}function $y(i,e){i.uniform2iv(this.addr,e)}function Zy(i,e){i.uniform3iv(this.addr,e)}function Ky(i,e){i.uniform4iv(this.addr,e)}function jy(i,e){i.uniform1uiv(this.addr,e)}function Jy(i,e){i.uniform2uiv(this.addr,e)}function Qy(i,e){i.uniform3uiv(this.addr,e)}function ev(i,e){i.uniform4uiv(this.addr,e)}function tv(i,e,t){let n=this.cache,s=e.length,r=Yc(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=$c(vm):o=ym;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function nv(i,e,t){let n=this.cache,s=e.length,r=Yc(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Sm,r[o])}function iv(i,e,t){let n=this.cache,s=e.length,r=Yc(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=$c(Mm):o=wm;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function sv(i,e,t){let n=this.cache,s=e.length,r=Yc(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||bm,r[o])}function rv(i){switch(i){case 5126:return zy;case 35664:return Hy;case 35665:return Gy;case 35666:return Vy;case 35674:return Wy;case 35675:return Xy;case 35676:return qy;case 5124:case 35670:return Yy;case 35667:case 35671:return $y;case 35668:case 35672:return Zy;case 35669:case 35673:return Ky;case 5125:return jy;case 36294:return Jy;case 36295:return Qy;case 36296:return ev;case 35678:case 36198:case 36298:case 36306:case 35682:return tv;case 35679:case 36299:case 36307:return nv;case 35680:case 36300:case 36308:case 36293:return iv;case 36289:case 36303:case 36311:case 36292:return sv}}var Yu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ky(t.type)}},$u=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=rv(t.type)}},Zu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Xu=/(\w+)(\])?(\[|\.)?/g;function im(i,e){i.seq.push(e),i.map[e.id]=e}function ov(i,e,t){let n=i.name,s=n.length;for(Xu.lastIndex=0;;){let r=Xu.exec(n),o=Xu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){im(t,c===void 0?new Yu(a,i,e):new $u(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new Zu(a),im(t,u)),t=u}}}var no=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);ov(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function sm(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var av=37297,lv=0;function cv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var rm=new et;function hv(i){rt._getMatrix(rm,rt.workingColorSpace,i);let e=`mat3( ${rm.elements.map(t=>t.toFixed(4))} )`;switch(rt.getTransfer(i)){case Uo:return[e,"LinearTransferOETF"];case wt:return[e,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function om(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+cv(i.getShaderSource(e),a)}else return r}function uv(i,e){let t=hv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var dv={[uu]:"Linear",[du]:"Reinhard",[fu]:"Cineon",[pu]:"ACESFilmic",[gu]:"AgX",[_u]:"Neutral",[mu]:"Custom"};function fv(i,e){let t=dv[e];return t===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Wc=new F;function pv(){rt.getLuminanceCoefficients(Wc);let i=Wc.x.toFixed(4),e=Wc.y.toFixed(4),t=Wc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function mv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ea).join(`
`)}function gv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function _v(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Ea(i){return i!==""}function am(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function lm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var xv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ku(i){return i.replace(xv,yv)}function yv(i,e){let t=ot[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ku(t)}var vv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cm(i){return i.replace(vv,Mv)}function Mv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function hm(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var bv={[_a]:"SHADOWMAP_TYPE_PCF",[Kr]:"SHADOWMAP_TYPE_VSM"};function Sv(i){return bv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var wv={[Jr]:"ENVMAP_MODE_REFRACTION"};function Tv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":wv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Av={[ec]:"ENVMAP_BLENDING_MULTIPLY",[Sp]:"ENVMAP_BLENDING_MIX",[wp]:"ENVMAP_BLENDING_ADD"};function Ev(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Av[i.combine]||"ENVMAP_BLENDING_NONE"}function Rv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Sv(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Tv(t),u=Ev(t),f=mv(t),d=gv(r),p=s.createProgram(),x,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ea).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ea).join(`
`),g.length>0&&(g+=`
`)):(x=[hm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ea).join(`
`),g=[hm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ni?"#define TONE_MAPPING":"",t.toneMapping!==ni?ot.tonemapping_pars_fragment:"",t.toneMapping!==ni?fv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ot.colorspace_pars_fragment,uv("linearToOutputTexel",t.outputColorSpace),pv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ea).join(`
`)),o=Ku(o),o=am(o,t),o=lm(o,t),a=Ku(a),a=am(a,t),a=lm(a,t),o=cm(o),a=cm(a),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",t.glslVersion===Iu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Iu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+x+o,M=m+g+a,v=sm(s,s.VERTEX_SHADER,y),b=sm(s,s.FRAGMENT_SHADER,M);s.attachShader(p,v),s.attachShader(p,b),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function w(C){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(p)||"",B=s.getShaderInfoLog(v)||"",O=s.getShaderInfoLog(b)||"",R=P.trim(),L=B.trim(),z=O.trim(),H=!0,q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,v,b);else{let U=om(s,v,"vertex"),V=om(s,b,"fragment");Ze("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+R+`
`+U+`
`+V)}else R!==""?Ve("WebGLProgram: Program Info Log:",R):(L===""||z==="")&&(q=!1);q&&(C.diagnostics={runnable:H,programLog:R,vertexShader:{log:L,prefix:x},fragmentShader:{log:z,prefix:g}})}s.deleteShader(v),s.deleteShader(b),_=new no(s,p),S=_v(s,p)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let A=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=s.getProgramParameter(p,av)),A},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=lv++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=b,this}var Cv=0,ju=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ju(e),t.set(e,n)),n}},Ju=class{constructor(e){this.id=Cv++,this.code=e,this.usedTimes=0}};function Iv(i){return i===Es||i===ba||i===Sa}function Pv(i,e,t,n,s,r){let o=new Br,a=new ju,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,S,A,C,P,B){let O=C.fog,R=P.geometry,L=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?C.environment:null,z=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,H=e.get(_.envMap||L,z),q=f[_.type],U=n.precision;_.precision!==null&&(U=n.getMaxPrecision(_.precision),U!==_.precision&&Ve("WebGLProgram.getParameters:",_.precision,"not supported, using",U,"instead."));let V=R.morphAttributes.position||R.morphAttributes.normal||R.morphAttributes.color,G=V!==void 0?V.length:0,se=0;R.morphAttributes.position!==void 0&&(se=1),R.morphAttributes.normal!==void 0&&(se=2),R.morphAttributes.color!==void 0&&(se=3);let le,$,ce,j;if(q){let Ie=Oi[q];le=Ie.vertexShader,$=Ie.fragmentShader}else{le=_.vertexShader,$=_.fragmentShader;let Ie=a.getVertexShaderStage(_),Mt=a.getFragmentShaderStage(_);a.update(_,Ie,Mt),ce=Ie.id,j=Mt.id}let ue=i.getRenderTarget(),ie=i.state.buffers.depth.getReversed(),ne=P.isInstancedMesh===!0,he=P.isBatchedMesh===!0,be=!!_.map,Ne=!!_.matcap,oe=!!H,ye=oe&&H.isPMREMTexture===!0,we=!!_.aoMap,fe=!!_.lightMap,Ce=!!_.bumpMap&&_.wireframe===!1,Xe=!!_.normalMap,at=!!_.displacementMap,xt=!!_.emissiveMap,It=!!_.metalnessMap,Tt=!!_.roughnessMap,Dt=_.anisotropy>0,W=_.clearcoat>0,Ot=_.diffuseRoughness>0,ft=_.dispersion>0,nt=_.retroreflectivity>0,Se=_.iridescence>0,yt=_.sheen>0,We=_.transmission>0,Ge=Dt&&!!_.anisotropyMap,D=W&&!!_.clearcoatMap,T=W&&!!_.clearcoatNormalMap,K=W&&!!_.clearcoatRoughnessMap,ve=Ot&&!!_.diffuseRoughnessMap,pe=Se&&!!_.iridescenceMap,Ae=Se&&!!_.iridescenceThicknessMap,Te=yt&&!!_.sheenColorMap,N=yt&&!!_.sheenRoughnessMap,Y=!!_.specularMap,J=!!_.specularColorMap,I=!!_.specularIntensityMap,Z=We&&!!_.transmissionMap,Q=We&&!!_.thicknessMap,ge=!!_.gradientMap,de=!!_.alphaMap,_e=_.alphaTest>0,De=!!_.alphaHash,Ee=!!_.extensions,xe=ni;_.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(xe=i.toneMapping);let Oe=ye?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,qe={shaderID:q,shaderType:_.type,shaderName:_.name,vertexShader:le,fragmentShader:$,defines:_.defines,customVertexShaderID:ce,customFragmentShaderID:j,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:U,batching:he,batchingColor:he&&P._colorsTexture!==null,instancing:ne,instancingColor:ne&&P.instanceColor!==null,instancingMorph:ne&&P.morphTexture!==null,outputColorSpace:ue===null?i.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:rt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:be,matcap:Ne,envMap:oe,envMapMode:oe&&H.mapping,envMapPMREM:ye,envMapMaxLod:ye?Oe.length-1:null,envMapSize:ye?Oe[0].width:null,aoMap:we,lightMap:fe,bumpMap:Ce,normalMap:Xe,displacementMap:at,emissiveMap:xt,normalMapObjectSpace:Xe&&_.normalMapType===Rp,normalMapTangentSpace:Xe&&_.normalMapType===Ta,packedNormalMap:Xe&&_.normalMapType===Ta&&Iv(_.normalMap.format),metalnessMap:It,roughnessMap:Tt,anisotropy:Dt,anisotropyMap:Ge,clearcoat:W,clearcoatMap:D,clearcoatNormalMap:T,clearcoatRoughnessMap:K,diffuseRoughness:Ot,diffuseRoughnessMap:ve,dispersion:ft,retroreflection:nt,iridescence:Se,iridescenceMap:pe,iridescenceThicknessMap:Ae,sheen:yt,sheenColorMap:Te,sheenRoughnessMap:N,specularMap:Y,specularColorMap:J,specularIntensityMap:I,transmission:We,transmissionMap:Z,thicknessMap:Q,gradientMap:ge,opaque:_.transparent===!1&&_.blending===jr&&_.alphaToCoverage===!1,alphaMap:de,alphaTest:_e,alphaHash:De,combine:_.combine,mapUv:be&&d(_.map.channel),aoMapUv:we&&d(_.aoMap.channel),lightMapUv:fe&&d(_.lightMap.channel),bumpMapUv:Ce&&d(_.bumpMap.channel),normalMapUv:Xe&&d(_.normalMap.channel),displacementMapUv:at&&d(_.displacementMap.channel),emissiveMapUv:xt&&d(_.emissiveMap.channel),metalnessMapUv:It&&d(_.metalnessMap.channel),roughnessMapUv:Tt&&d(_.roughnessMap.channel),anisotropyMapUv:Ge&&d(_.anisotropyMap.channel),clearcoatMapUv:D&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ve&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:pe&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:Ae&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:N&&d(_.sheenRoughnessMap.channel),specularMapUv:Y&&d(_.specularMap.channel),specularColorMapUv:J&&d(_.specularColorMap.channel),specularIntensityMapUv:I&&d(_.specularIntensityMap.channel),transmissionMapUv:Z&&d(_.transmissionMap.channel),thicknessMapUv:Q&&d(_.thicknessMap.channel),alphaMapUv:de&&d(_.alphaMap.channel),vertexTangents:!!R.attributes.tangent&&(Xe||Dt),vertexNormals:!!R.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!R.attributes.color&&R.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!R.attributes.uv&&(be||de),fog:!!O,useFog:_.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||R.attributes.normal===void 0&&Xe===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ie,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:R.attributes.position!==void 0,morphTargets:R.morphAttributes.position!==void 0,morphNormals:R.morphAttributes.normal!==void 0,morphColors:R.morphAttributes.color!==void 0,morphTargetsCount:G,morphTextureStride:se,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:B.filter(Ie=>Ie.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:xe,decodeVideoTexture:be&&_.map.isVideoTexture===!0&&rt.getTransfer(_.map.colorSpace)===wt,decodeVideoTextureEmissive:xt&&_.emissiveMap.isVideoTexture===!0&&rt.getTransfer(_.emissiveMap.colorSpace)===wt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===_n,flipSided:_.side===An,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ee&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ee&&_.extensions.multiDraw===!0||he)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return qe.vertexUv1s=l.has(1),qe.vertexUv2s=l.has(2),qe.vertexUv3s=l.has(3),l.clear(),qe}function x(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let A in _.defines)S.push(A),S.push(_.defines[A]);return _.isRawShaderMaterial===!1&&(g(S,_),m(S,_),S.push(i.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function g(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function m(_,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function y(_){let S=f[_.type],A;if(S){let C=Oi[S];A=Xp.clone(C.uniforms)}else A=_.uniforms;return A}function M(_,S){let A=h.get(S);return A!==void 0?++A.usedTimes:(A=new Rv(i,S,_,s),c.push(A),h.set(S,A)),A}function v(_){if(--_.usedTimes===0){let S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function b(_){a.remove(_)}function w(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:M,releaseProgram:v,releaseShaderCache:b,programs:c,dispose:w}}function Lv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Nv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function um(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function dm(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,x,g,m){let y=i[e];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:g,group:m},i[e]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=o(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=g,y.group=m),e++,y}function l(f,d,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let M=a(f,d,p,x,g,m);p.transmission>0?n.push(M):p.transparent===!0?s.push(M):t.push(M)}function c(f,d,p,x,g,m){let y=a(f,d,p,x,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):t.unshift(y)}function h(f,d){t.length>1&&t.sort(f||Nv),n.length>1&&n.sort(d||um),s.length>1&&s.sort(d||um)}function u(){for(let f=e,d=i.length;f<d;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Dv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new dm,i.set(n,[o])):s>=r.length?(o=new dm,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Ov(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new He};break;case"SpotLight":t={position:new F,direction:new F,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function Uv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Le};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Le};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Le,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Fv=0;function Bv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function kv(i){let e=new Ov,t=Uv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);let s=new F,r=new Qe,o=new Qe;function a(c){let h=0,u=0,f=0;for(let B=0;B<9;B++)n.probe[B].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,y=0,M=0,v=0,b=0,w=0,_=0,S=0,A=0,C=0;c.sort(Bv);for(let B=0,O=c.length;B<O;B++){let R=c[B],L=R.color,z=R.intensity,H=R.distance,q=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===Es?q=R.shadow.map.texture:q=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)h+=L.r*z,u+=L.g*z,f+=L.b*z;else if(R.isLightProbe){for(let U=0;U<9;U++)n.probe[U].addScaledVector(R.sh.coefficients[U],z);C++}else if(R.isSunLight){let U=e.get(R);if(U.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let V=R.shadow,G=t.get(R);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[p]=G,n.sunShadowMap[p]=q;let se=V.getViewportCount();for(let le=0;le<se;le++)n.sunShadowMatrix[x+le]=V.getMatrix(le),n.sunShadowCascade[x+le]=V._cascadeData[le];x+=se,p++}n.sun[d]=U,d++}else if(R.isDirectionalLight){let U=e.get(R);if(U.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let V=R.shadow,G=t.get(R);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize=V.mapSize,n.directionalShadow[g]=G,n.directionalShadowMap[g]=q,n.directionalShadowMatrix[g]=R.shadow.matrix,b++}n.directional[g]=U,g++}else if(R.isSpotLight){let U=e.get(R);U.position.setFromMatrixPosition(R.matrixWorld),U.color.copy(L).multiplyScalar(z),U.distance=H,U.coneCos=Math.cos(R.angle),U.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),U.decay=R.decay,n.spot[y]=U;let V=R.shadow;if(R.map&&(n.spotLightMap[S]=R.map,S++,V.updateMatrices(R),R.castShadow&&A++),n.spotLightMatrix[y]=V.matrix,R.castShadow){let G=t.get(R);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize=V.mapSize,n.spotShadow[y]=G,n.spotShadowMap[y]=q,_++}y++}else if(R.isRectAreaLight){let U=e.get(R);U.color.copy(L).multiplyScalar(z),U.halfWidth.set(R.width*.5,0,0),U.halfHeight.set(0,R.height*.5,0),n.rectArea[M]=U,M++}else if(R.isPointLight){let U=e.get(R);if(U.color.copy(R.color).multiplyScalar(R.intensity),U.distance=R.distance,U.decay=R.decay,R.castShadow){let V=R.shadow,G=t.get(R);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize=V.mapSize,G.shadowCameraNear=V.camera.near,G.shadowCameraFar=V.camera.far,n.pointShadow[m]=G,n.pointShadowMap[m]=q,n.pointShadowMatrix[m]=R.shadow.matrix,w++}n.point[m]=U,m++}else if(R.isHemisphereLight){let U=e.get(R);U.skyColor.copy(R.color).multiplyScalar(z),U.groundColor.copy(R.groundColor).multiplyScalar(z),n.hemi[v]=U,v++}}M>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ue.LTC_FLOAT_1,n.rectAreaLTC2=Ue.LTC_FLOAT_2):(n.rectAreaLTC1=Ue.LTC_HALF_1,n.rectAreaLTC2=Ue.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let P=n.hash;(P.sunLength!==d||P.directionalLength!==g||P.pointLength!==m||P.spotLength!==y||P.rectAreaLength!==M||P.hemiLength!==v||P.numSunShadows!==p||P.numDirectionalShadows!==b||P.numPointShadows!==w||P.numSpotShadows!==_||P.numSpotMaps!==S||P.numLightProbes!==C)&&(n.sun.length=d,n.directional.length=g,n.spot.length=y,n.rectArea.length=M,n.point.length=m,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-A,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=C,P.sunLength=d,P.directionalLength=g,P.pointLength=m,P.spotLength=y,P.rectAreaLength=M,P.hemiLength=v,P.numSunShadows=p,P.numDirectionalShadows=b,P.numPointShadows=w,P.numSpotShadows=_,P.numSpotMaps=S,P.numLightProbes=C,n.version=Fv++)}function l(c,h){let u=0,f=0,d=0,p=0,x=0,g=0,m=h.matrixWorldInverse;for(let y=0,M=c.length;y<M;y++){let v=c[y];if(v.isSunLight){let b=n.sun[u];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(m),u++}else if(v.isDirectionalLight){let b=n.directional[f];b.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),f++}else if(v.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(m),b.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let b=n.rectArea[x];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),b.halfWidth.set(v.width*.5,0,0),b.halfHeight.set(0,v.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(m),d++}else if(v.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(m),g++}}}return{setup:a,setupView:l,state:n}}function fm(i){let e=new kv(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){n.push(u)}function l(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function zv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new fm(i),e.set(s,[a])):r>=o.length?(a=new fm(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Hv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Gv=`uniform sampler2D shadow_pass;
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
}`,Vv=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Wv=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],pm=new Qe,Aa=new F,qu=new F;function Xv(i,e,t){let n=new ws,s=new Le,r=new Le,o=new Ct,a=new Gl,l=new Vl,c={},h=t.maxTextureSize,u={[Ni]:An,[An]:Ni,[_n]:_n},f=new Pi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Le},radius:{value:4}},vertexShader:Hv,fragmentShader:Gv}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Ft;p.setAttribute("position",new Xt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new _t(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_a;let m=this.type;this.render=function(w,_,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===Ql&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=_a);let A=i.getRenderTarget(),C=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),B=i.state;B.setBlending(er),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let O=m!==this.type;O&&_.traverse(function(R){R.material&&(Array.isArray(R.material)?R.material.forEach(L=>L.needsUpdate=!0):R.material.needsUpdate=!0)});for(let R=0,L=w.length;R<L;R++){let z=w[R],H=z.shadow;if(H===void 0){Ve("WebGLShadowMap:",z,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let q=H.getFrameExtents();s.multiply(q),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/q.x),s.x=r.x*q.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/q.y),s.y=r.y*q.y,H.mapSize.y=r.y));let U=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=U,H.map===null||O===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Kr){if(z.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new Gn(s.x,s.y,{format:Es,type:_i,minFilter:tn,magFilter:tn,generateMipmaps:!1}),H.map.texture.name=z.name+".shadowMap",H.map.depthTexture=new ts(s.x,s.y,Xn),H.map.depthTexture.name=z.name+".shadowMapDepth",H.map.depthTexture.format=Ji,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=qt,H.map.depthTexture.magFilter=qt}else z.isPointLight?(H.map=new Ra(s.x),H.map.depthTexture=new Ko(s.x,gi)):(H.map=new Gn(s.x,s.y),H.map.depthTexture=new ts(s.x,s.y,gi)),H.map.depthTexture.name=z.name+".shadowMap",H.map.depthTexture.format=Ji,this.type===_a?(H.map.depthTexture.compareFunction=U?Eu:Au,H.map.depthTexture.minFilter=tn,H.map.depthTexture.magFilter=tn):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=qt,H.map.depthTexture.magFilter=qt);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let V=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();z.isPointLight!==!0&&H.updateMatrices(z,S);let G=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:S.layers;for(let se=0;se<V;se++){let le=H.getCamera(se);if(z.isPointLight){let $=H.camera,ce=H.matrix,j=z.distance||$.far;j!==$.far&&($.far=j,$.updateProjectionMatrix()),Aa.setFromMatrixPosition(z.matrixWorld),$.position.copy(Aa),qu.copy($.position),qu.add(Vv[se]),$.up.copy(Wv[se]),$.lookAt(qu),$.updateMatrixWorld(),ce.makeTranslation(-Aa.x,-Aa.y,-Aa.z),pm.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),H._frustum.setFromProjectionMatrix(pm,$.coordinateSystem,$.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,se),i.clear();else{se===0&&(i.setRenderTarget(H.map),i.clear());let $=H.getViewport(se);o.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),B.viewport(o)}n=H.getFrustum(se),v(_,S,le,z,G,this.type)}H.isPointLightShadow!==!0&&this.type===Kr&&y(H,S),H.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(A,C,P)};function y(w,_){let S=e.update(x);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new Gn(s.x,s.y,{format:Es,type:_i}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(_,null,S,f,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(_,null,S,d,x,null)}function M(w,_,S,A){let C=null,P=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)C=P;else if(C=S.isPointLight===!0?l:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let B=C.uuid,O=_.uuid,R=c[B];R===void 0&&(R={},c[B]=R);let L=R[O];L===void 0&&(L=C.clone(),R[O]=L,_.addEventListener("dispose",b)),C=L}if(C.visible=_.visible,C.wireframe=_.wireframe,A===Kr?C.side=_.shadowSide!==null?_.shadowSide:_.side:C.side=_.shadowSide!==null?_.shadowSide:u[_.side],C.alphaMap=_.alphaMap,C.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,C.map=_.map,C.clipShadows=_.clipShadows,C.clippingPlanes=_.clippingPlanes,C.clipIntersection=_.clipIntersection,C.displacementMap=_.displacementMap,C.displacementScale=_.displacementScale,C.displacementBias=_.displacementBias,C.wireframeLinewidth=_.wireframeLinewidth,C.linewidth=_.linewidth,S.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let B=i.properties.get(C);B.light=S}return C}function v(w,_,S,A,C,P){if(w.visible===!1)return;if(w.layers.test(C)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&P===Kr)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let R=e.update(w),L=w.material;if(Array.isArray(L)){let z=R.groups;for(let H=0,q=z.length;H<q;H++){let U=z[H],V=L[U.materialIndex];if(V&&V.visible){let G=M(w,V,A,P);w.onBeforeShadow(i,w,_,S,R,G,U),i.renderBufferDirect(S,null,R,G,w,U),w.onAfterShadow(i,w,_,S,R,G,U)}}}else if(L.visible){let z=M(w,L,A,P);w.onBeforeShadow(i,w,_,S,R,z,null),i.renderBufferDirect(S,null,R,z,w,null),w.onAfterShadow(i,w,_,S,R,z,null)}}let O=w.children;for(let R=0,L=O.length;R<L;R++)v(O[R],_,S,A,C,P)}function b(w){w.target.removeEventListener("dispose",b);for(let S in c){let A=c[S],C=w.target.uuid;C in A&&(A[C].dispose(),delete A[C])}}}function qv(i,e){function t(){let I=!1,Z=new Ct,Q=null,ge=new Ct(0,0,0,0);return{setMask:function(de){Q!==de&&!I&&(i.colorMask(de,de,de,de),Q=de)},setLocked:function(de){I=de},setClear:function(de,_e,De,Ee,xe){xe===!0&&(de*=Ee,_e*=Ee,De*=Ee),Z.set(de,_e,De,Ee),ge.equals(Z)===!1&&(i.clearColor(de,_e,De,Ee),ge.copy(Z))},reset:function(){I=!1,Q=null,ge.set(-1,0,0,0)}}}function n(){let I=!1,Z=!1,Q=null,ge=null,de=null;return{setReversed:function(_e){if(Z!==_e){let De=e.get("EXT_clip_control");_e?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT),Z=_e;let Ee=de;de=null,this.setClear(Ee)}},getReversed:function(){return Z},setTest:function(_e){_e?ie(i.DEPTH_TEST):ne(i.DEPTH_TEST)},setMask:function(_e){Q!==_e&&!I&&(i.depthMask(_e),Q=_e)},setFunc:function(_e){if(Z&&(_e=Bp[_e]),ge!==_e){switch(_e){case bl:i.depthFunc(i.NEVER);break;case Sl:i.depthFunc(i.ALWAYS);break;case wl:i.depthFunc(i.LESS);break;case Lr:i.depthFunc(i.LEQUAL);break;case Tl:i.depthFunc(i.EQUAL);break;case Al:i.depthFunc(i.GEQUAL);break;case El:i.depthFunc(i.GREATER);break;case Rl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ge=_e}},setLocked:function(_e){I=_e},setClear:function(_e){de!==_e&&(de=_e,Z&&(_e=1-_e),i.clearDepth(_e))},reset:function(){I=!1,Q=null,ge=null,de=null,Z=!1}}}function s(){let I=!1,Z=null,Q=null,ge=null,de=null,_e=null,De=null,Ee=null,xe=null;return{setTest:function(Oe){I||(Oe?ie(i.STENCIL_TEST):ne(i.STENCIL_TEST))},setMask:function(Oe){Z!==Oe&&!I&&(i.stencilMask(Oe),Z=Oe)},setFunc:function(Oe,qe,Ie){(Q!==Oe||ge!==qe||de!==Ie)&&(i.stencilFunc(Oe,qe,Ie),Q=Oe,ge=qe,de=Ie)},setOp:function(Oe,qe,Ie){(_e!==Oe||De!==qe||Ee!==Ie)&&(i.stencilOp(Oe,qe,Ie),_e=Oe,De=qe,Ee=Ie)},setLocked:function(Oe){I=Oe},setClear:function(Oe){xe!==Oe&&(i.clearStencil(Oe),xe=Oe)},reset:function(){I=!1,Z=null,Q=null,ge=null,de=null,_e=null,De=null,Ee=null,xe=null}}}let r=new t,o=new n,a=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,M=null,v=null,b=null,w=null,_=null,S=new He(0,0,0),A=0,C=!1,P=null,B=null,O=null,R=null,L=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,q=0,U=i.getParameter(i.VERSION);U.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(U)[1]),H=q>=1):U.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(U)[1]),H=q>=2);let V=null,G={},se=i.getParameter(i.SCISSOR_BOX),le=i.getParameter(i.VIEWPORT),$=new Ct().fromArray(se),ce=new Ct().fromArray(le);function j(I,Z,Q,ge){let de=new Uint8Array(4),_e=i.createTexture();i.bindTexture(I,_e),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let De=0;De<Q;De++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(Z,0,i.RGBA,1,1,ge,0,i.RGBA,i.UNSIGNED_BYTE,de):i.texImage2D(Z+De,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,de);return _e}let ue={};ue[i.TEXTURE_2D]=j(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=j(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=j(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=j(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ie(i.DEPTH_TEST),o.setFunc(Lr),Ce(!1),Xe(ru),ie(i.CULL_FACE),we(er);function ie(I){h[I]!==!0&&(i.enable(I),h[I]=!0)}function ne(I){h[I]!==!1&&(i.disable(I),h[I]=!1)}function he(I,Z){return f[I]!==Z?(i.bindFramebuffer(I,Z),f[I]=Z,I===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=Z),I===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=Z),!0):!1}function be(I,Z){let Q=p,ge=!1;if(I){Q=d.get(Z),Q===void 0&&(Q=[],d.set(Z,Q));let de=I.textures;if(Q.length!==de.length||Q[0]!==i.COLOR_ATTACHMENT0){for(let _e=0,De=de.length;_e<De;_e++)Q[_e]=i.COLOR_ATTACHMENT0+_e;Q.length=de.length,ge=!0}}else Q[0]!==i.BACK&&(Q[0]=i.BACK,ge=!0);ge&&i.drawBuffers(Q)}function Ne(I){return x!==I?(i.useProgram(I),x=I,!0):!1}let oe={[tr]:i.FUNC_ADD,[op]:i.FUNC_SUBTRACT,[ap]:i.FUNC_REVERSE_SUBTRACT};oe[lp]=i.MIN,oe[cp]=i.MAX;let ye={[hp]:i.ZERO,[up]:i.ONE,[dp]:i.SRC_COLOR,[cu]:i.SRC_ALPHA,[xp]:i.SRC_ALPHA_SATURATE,[gp]:i.DST_COLOR,[pp]:i.DST_ALPHA,[fp]:i.ONE_MINUS_SRC_COLOR,[hu]:i.ONE_MINUS_SRC_ALPHA,[_p]:i.ONE_MINUS_DST_COLOR,[mp]:i.ONE_MINUS_DST_ALPHA,[yp]:i.CONSTANT_COLOR,[vp]:i.ONE_MINUS_CONSTANT_COLOR,[Mp]:i.CONSTANT_ALPHA,[bp]:i.ONE_MINUS_CONSTANT_ALPHA};function we(I,Z,Q,ge,de,_e,De,Ee,xe,Oe){if(I===er){g===!0&&(ne(i.BLEND),g=!1);return}if(g===!1&&(ie(i.BLEND),g=!0),I!==rp){if(I!==m||Oe!==C){if((y!==tr||b!==tr)&&(i.blendEquation(i.FUNC_ADD),y=tr,b=tr),Oe)switch(I){case jr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ou:i.blendFunc(i.ONE,i.ONE);break;case au:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case lu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ze("WebGLState: Invalid blending: ",I);break}else switch(I){case jr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ou:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case au:Ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case lu:Ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ze("WebGLState: Invalid blending: ",I);break}M=null,v=null,w=null,_=null,S.set(0,0,0),A=0,m=I,C=Oe}return}de=de||Z,_e=_e||Q,De=De||ge,(Z!==y||de!==b)&&(i.blendEquationSeparate(oe[Z],oe[de]),y=Z,b=de),(Q!==M||ge!==v||_e!==w||De!==_)&&(i.blendFuncSeparate(ye[Q],ye[ge],ye[_e],ye[De]),M=Q,v=ge,w=_e,_=De),(Ee.equals(S)===!1||xe!==A)&&(i.blendColor(Ee.r,Ee.g,Ee.b,xe),S.copy(Ee),A=xe),m=I,C=!1}function fe(I,Z){I.side===_n?ne(i.CULL_FACE):ie(i.CULL_FACE);let Q=I.side===An;Z&&(Q=!Q),Ce(Q),I.blending===jr&&I.transparent===!1?we(er):we(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);let ge=I.stencilWrite;a.setTest(ge),ge&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),xt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ie(i.SAMPLE_ALPHA_TO_COVERAGE):ne(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(I){P!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),P=I)}function Xe(I){I!==ip?(ie(i.CULL_FACE),I!==B&&(I===ru?i.cullFace(i.BACK):I===sp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ne(i.CULL_FACE),B=I}function at(I){I!==O&&(H&&i.lineWidth(I),O=I)}function xt(I,Z,Q){I?(ie(i.POLYGON_OFFSET_FILL),(R!==Z||L!==Q)&&(R=Z,L=Q,o.getReversed()&&(Z=-Z,Q=-Q),i.polygonOffset(Z,Q))):ne(i.POLYGON_OFFSET_FILL)}function It(I){I?ie(i.SCISSOR_TEST):ne(i.SCISSOR_TEST)}function Tt(I){I===void 0&&(I=i.TEXTURE0+z-1),V!==I&&(i.activeTexture(I),V=I)}function Dt(I,Z,Q){Q===void 0&&(V===null?Q=i.TEXTURE0+z-1:Q=V);let ge=G[Q];ge===void 0&&(ge={type:void 0,texture:void 0},G[Q]=ge),(ge.type!==I||ge.texture!==Z)&&(V!==Q&&(i.activeTexture(Q),V=Q),i.bindTexture(I,Z||ue[I]),ge.type=I,ge.texture=Z)}function W(){let I=G[V];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Ot(){try{i.compressedTexImage2D(...arguments)}catch(I){Ze("WebGLState:",I)}}function ft(){try{i.compressedTexImage3D(...arguments)}catch(I){Ze("WebGLState:",I)}}function nt(){try{i.texSubImage2D(...arguments)}catch(I){Ze("WebGLState:",I)}}function Se(){try{i.texSubImage3D(...arguments)}catch(I){Ze("WebGLState:",I)}}function yt(){try{i.compressedTexSubImage2D(...arguments)}catch(I){Ze("WebGLState:",I)}}function We(){try{i.compressedTexSubImage3D(...arguments)}catch(I){Ze("WebGLState:",I)}}function Ge(){try{i.texStorage2D(...arguments)}catch(I){Ze("WebGLState:",I)}}function D(){try{i.texStorage3D(...arguments)}catch(I){Ze("WebGLState:",I)}}function T(){try{i.texImage2D(...arguments)}catch(I){Ze("WebGLState:",I)}}function K(){try{i.texImage3D(...arguments)}catch(I){Ze("WebGLState:",I)}}function ve(I){return u[I]!==void 0?u[I]:i.getParameter(I)}function pe(I,Z){u[I]!==Z&&(i.pixelStorei(I,Z),u[I]=Z)}function Ae(I){$.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),$.copy(I))}function Te(I){ce.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),ce.copy(I))}function N(I,Z){let Q=c.get(Z);Q===void 0&&(Q=new WeakMap,c.set(Z,Q));let ge=Q.get(I);ge===void 0&&(ge=i.getUniformBlockIndex(Z,I.name),i.uniformBlockBinding(Z,ge,ge),Q.set(I,ge))}function Y(I,Z,Q){let de=c.get(Z).get(I);l[de]!==Q&&(i.bindBufferBase(i.UNIFORM_BUFFER,de,Q),l[de]=Q)}function J(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},V=null,G={},f={},l={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,M=null,v=null,b=null,w=null,_=null,S=new He(0,0,0),A=0,C=!1,P=null,B=null,O=null,R=null,L=null,$.set(0,0,i.canvas.width,i.canvas.height),ce.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ie,disable:ne,bindFramebuffer:he,drawBuffers:be,useProgram:Ne,setBlending:we,setMaterial:fe,setFlipSided:Ce,setCullFace:Xe,setLineWidth:at,setPolygonOffset:xt,setScissorTest:It,activeTexture:Tt,bindTexture:Dt,unbindTexture:W,compressedTexImage2D:Ot,compressedTexImage3D:ft,texImage2D:T,texImage3D:K,pixelStorei:pe,getParameter:ve,updateUBOMapping:N,uniformBlockBinding:Y,texStorage2D:Ge,texStorage3D:D,texSubImage2D:nt,texSubImage3D:Se,compressedTexSubImage2D:yt,compressedTexSubImage3D:We,scissor:Ae,viewport:Te,reset:J}}function Yv(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Le,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(D=>p.delete(D)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(D,T){return g?new OffscreenCanvas(D,T):Or("canvas")}function y(D,T,K){let ve=1,pe=Ge(D);if((pe.width>K||pe.height>K)&&(ve=K/Math.max(pe.width,pe.height)),ve<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){let Ae=Math.floor(ve*pe.width),Te=Math.floor(ve*pe.height);f===void 0&&(f=m(Ae,Te));let N=T?m(Ae,Te):f;return N.width=Ae,N.height=Te,N.getContext("2d").drawImage(D,0,0,Ae,Te),Ve("WebGLRenderer: Texture has been resized from ("+pe.width+"x"+pe.height+") to ("+Ae+"x"+Te+")."),N}else return"data"in D&&Ve("WebGLRenderer: Image in DataTexture is too big ("+pe.width+"x"+pe.height+")."),D;return D}function M(D){return D.generateMipmaps}function v(D){i.generateMipmap(D)}function b(D){return D.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?i.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(D,T,K,ve,pe,Ae=!1){if(D!==null){if(i[D]!==void 0)return i[D];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let Te;ve&&(Te=e.get("EXT_texture_norm16"),Te||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let N=T;if(T===i.RED&&(K===i.FLOAT&&(N=i.R32F),K===i.HALF_FLOAT&&(N=i.R16F),K===i.UNSIGNED_BYTE&&(N=i.R8),K===i.UNSIGNED_SHORT&&Te&&(N=Te.R16_EXT),K===i.SHORT&&Te&&(N=Te.R16_SNORM_EXT)),T===i.RED_INTEGER&&(K===i.UNSIGNED_BYTE&&(N=i.R8UI),K===i.UNSIGNED_SHORT&&(N=i.R16UI),K===i.UNSIGNED_INT&&(N=i.R32UI),K===i.BYTE&&(N=i.R8I),K===i.SHORT&&(N=i.R16I),K===i.INT&&(N=i.R32I)),T===i.RG&&(K===i.FLOAT&&(N=i.RG32F),K===i.HALF_FLOAT&&(N=i.RG16F),K===i.UNSIGNED_BYTE&&(N=i.RG8),K===i.UNSIGNED_SHORT&&Te&&(N=Te.RG16_EXT),K===i.SHORT&&Te&&(N=Te.RG16_SNORM_EXT)),T===i.RG_INTEGER&&(K===i.UNSIGNED_BYTE&&(N=i.RG8UI),K===i.UNSIGNED_SHORT&&(N=i.RG16UI),K===i.UNSIGNED_INT&&(N=i.RG32UI),K===i.BYTE&&(N=i.RG8I),K===i.SHORT&&(N=i.RG16I),K===i.INT&&(N=i.RG32I)),T===i.RGB_INTEGER&&(K===i.UNSIGNED_BYTE&&(N=i.RGB8UI),K===i.UNSIGNED_SHORT&&(N=i.RGB16UI),K===i.UNSIGNED_INT&&(N=i.RGB32UI),K===i.BYTE&&(N=i.RGB8I),K===i.SHORT&&(N=i.RGB16I),K===i.INT&&(N=i.RGB32I)),T===i.RGBA_INTEGER&&(K===i.UNSIGNED_BYTE&&(N=i.RGBA8UI),K===i.UNSIGNED_SHORT&&(N=i.RGBA16UI),K===i.UNSIGNED_INT&&(N=i.RGBA32UI),K===i.BYTE&&(N=i.RGBA8I),K===i.SHORT&&(N=i.RGBA16I),K===i.INT&&(N=i.RGBA32I)),T===i.RGB&&(K===i.UNSIGNED_SHORT&&Te&&(N=Te.RGB16_EXT),K===i.SHORT&&Te&&(N=Te.RGB16_SNORM_EXT),K===i.UNSIGNED_INT_5_9_9_9_REV&&(N=i.RGB9_E5),K===i.UNSIGNED_INT_10F_11F_11F_REV&&(N=i.R11F_G11F_B10F)),T===i.RGBA){let Y=Ae?Uo:rt.getTransfer(pe);K===i.FLOAT&&(N=i.RGBA32F),K===i.HALF_FLOAT&&(N=i.RGBA16F),K===i.UNSIGNED_BYTE&&(N=Y===wt?i.SRGB8_ALPHA8:i.RGBA8),K===i.UNSIGNED_SHORT&&Te&&(N=Te.RGBA16_EXT),K===i.SHORT&&Te&&(N=Te.RGBA16_SNORM_EXT),K===i.UNSIGNED_SHORT_4_4_4_4&&(N=i.RGBA4),K===i.UNSIGNED_SHORT_5_5_5_1&&(N=i.RGB5_A1)}return(N===i.R16F||N===i.R32F||N===i.RG16F||N===i.RG32F||N===i.RGBA16F||N===i.RGBA32F)&&e.get("EXT_color_buffer_float"),N}function _(D,T){let K;return D?T===null||T===gi||T===sr?K=i.DEPTH24_STENCIL8:T===Xn?K=i.DEPTH32F_STENCIL8:T===eo&&(K=i.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===gi||T===sr?K=i.DEPTH_COMPONENT24:T===Xn?K=i.DEPTH_COMPONENT32F:T===eo&&(K=i.DEPTH_COMPONENT16),K}function S(D,T){return M(D)===!0||D.isFramebufferTexture&&D.minFilter!==qt&&D.minFilter!==tn?Math.log2(Math.max(T.width,T.height))+1:D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?T.mipmaps.length:1}function A(D){let T=new WeakRef(D);n.get(D).__ref=T,p.add(T),x.register(D,T,T)}function C(D){let T=n.get(D).__ref;T!==void 0&&(p.delete(T),x.unregister(T))}function P(D){O(D.target)}function B(D){R(D.target)}function O(D){D.removeEventListener("dispose",P),C(D),z(D),D.isVideoTexture&&h.delete(D),D.isHTMLTexture&&u.delete(D)}function R(D){D.removeEventListener("dispose",B),C(D),q(D)}function L(){for(let D of p){let T=D.deref();T!==void 0&&(T.isRenderTarget===!0?R(T):O(T))}p.clear(),u.clear()}function z(D){let T=n.get(D);if(T.__webglInit===void 0)return;let K=D.source,ve=d.get(K);if(ve){let pe=ve[T.__cacheKey];pe.usedTimes--,pe.usedTimes===0&&H(D),Object.keys(ve).length===0&&d.delete(K)}n.remove(D)}function H(D){let T=n.get(D);i.deleteTexture(T.__webglTexture);let K=D.source,ve=d.get(K);delete ve[T.__cacheKey],o.memory.textures--}function q(D){let T=n.get(D);T.__depthDisposeCallback&&T.__depthDisposeCallback();let K=D.depthTexture;if(K&&K.renderTarget===D&&O(K),D.isWebGLCubeRenderTarget)for(let pe=0;pe<6;pe++){if(Array.isArray(T.__webglFramebuffer[pe]))for(let Ae=0;Ae<T.__webglFramebuffer[pe].length;Ae++)i.deleteFramebuffer(T.__webglFramebuffer[pe][Ae]);else i.deleteFramebuffer(T.__webglFramebuffer[pe]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[pe])}else{if(Array.isArray(T.__webglFramebuffer))for(let pe=0;pe<T.__webglFramebuffer.length;pe++)i.deleteFramebuffer(T.__webglFramebuffer[pe]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let pe=0;pe<T.__webglColorRenderbuffer.length;pe++)T.__webglColorRenderbuffer[pe]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[pe]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let ve=D.textures;for(let pe=0,Ae=ve.length;pe<Ae;pe++){let Te=n.get(ve[pe]);Te.__webglTexture&&(i.deleteTexture(Te.__webglTexture),o.memory.textures--),n.remove(ve[pe])}n.remove(D)}let U=0;function V(){U=0}function G(){return U}function se(D){U=D}function le(){let D=U;return D>=s.maxTextures&&Ve("WebGLTextures: Trying to use "+(D+1)+" texture units while this GPU supports only "+s.maxTextures),U+=1,D}function $(D){let T=[];return T.push(D.wrapS),T.push(D.wrapT),T.push(D.wrapR||0),T.push(D.magFilter),T.push(D.minFilter),T.push(D.anisotropy),T.push(D.internalFormat),T.push(D.format),T.push(D.type),T.push(D.generateMipmaps),T.push(D.mipmapsAutoUpdate),T.push(D.premultiplyAlpha),T.push(D.flipY),T.push(D.unpackAlignment),T.push(D.colorSpace),T.join()}function ce(D,T){let K=n.get(D);if(D.isVideoTexture&&yt(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&K.__version!==D.version){let ve=D.image;if(ve===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(ve.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{fe(K,D,T);return}}else D.isExternalTexture&&(K.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,K.__webglTexture,i.TEXTURE0+T)}function j(D,T){let K=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&K.__version!==D.version){fe(K,D,T);return}else D.isExternalTexture&&(K.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,K.__webglTexture,i.TEXTURE0+T)}function ue(D,T){let K=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&K.__version!==D.version){fe(K,D,T);return}t.bindTexture(i.TEXTURE_3D,K.__webglTexture,i.TEXTURE0+T)}function ie(D,T){let K=n.get(D);if(D.version>0&&K.__version!==D.version){Ce(K,D,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture,i.TEXTURE0+T)}let ne={[bs]:i.REPEAT,[Jn]:i.CLAMP_TO_EDGE,[Nr]:i.MIRRORED_REPEAT},he={[qt]:i.NEAREST,[ic]:i.NEAREST_MIPMAP_NEAREST,[ir]:i.NEAREST_MIPMAP_LINEAR,[tn]:i.LINEAR,[Qr]:i.LINEAR_MIPMAP_NEAREST,[ii]:i.LINEAR_MIPMAP_LINEAR},be={[Ip]:i.NEVER,[Ru]:i.ALWAYS,[Pp]:i.LESS,[Au]:i.LEQUAL,[Lp]:i.EQUAL,[Eu]:i.GEQUAL,[Np]:i.GREATER,[Dp]:i.NOTEQUAL};function Ne(D,T){if(T.type===Xn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===tn||T.magFilter===Qr||T.magFilter===ir||T.magFilter===ii||T.minFilter===tn||T.minFilter===Qr||T.minFilter===ir||T.minFilter===ii)&&Ve("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(D,i.TEXTURE_WRAP_S,ne[T.wrapS]),i.texParameteri(D,i.TEXTURE_WRAP_T,ne[T.wrapT]),(D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY)&&i.texParameteri(D,i.TEXTURE_WRAP_R,ne[T.wrapR]),i.texParameteri(D,i.TEXTURE_MAG_FILTER,he[T.magFilter]),i.texParameteri(D,i.TEXTURE_MIN_FILTER,he[T.minFilter]),T.compareFunction&&(i.texParameteri(D,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(D,i.TEXTURE_COMPARE_FUNC,be[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===qt||T.minFilter!==ir&&T.minFilter!==ii||T.type===Xn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let K=e.get("EXT_texture_filter_anisotropic");i.texParameterf(D,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function oe(D,T){let K=!1;D.__webglInit===void 0&&(D.__webglInit=!0,T.addEventListener("dispose",P),A(T));let ve=T.source,pe=d.get(ve);pe===void 0&&(pe={},d.set(ve,pe));let Ae=$(T);if(Ae!==D.__cacheKey){pe[Ae]===void 0&&(pe[Ae]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,K=!0),pe[Ae].usedTimes++;let Te=pe[D.__cacheKey];Te!==void 0&&(pe[D.__cacheKey].usedTimes--,Te.usedTimes===0&&H(T)),D.__cacheKey=Ae,D.__webglTexture=pe[Ae].texture}return K}function ye(D,T,K){return Math.floor(Math.floor(D/K)/T)}function we(D,T,K,ve){let Ae=D.updateRanges;if(Ae.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,K,ve,T.data);else{Ae.sort((I,Z)=>I.start-Z.start);let Te=0;for(let I=1;I<Ae.length;I++){let Z=Ae[Te],Q=Ae[I],ge=Z.start+Z.count,de=ye(Q.start,T.width,4),_e=ye(Z.start,T.width,4);Q.start<=ge+1&&de===_e&&ye(Q.start+Q.count-1,T.width,4)===de?Z.count=Math.max(Z.count,Q.start+Q.count-Z.start):(++Te,Ae[Te]=Q)}Ae.length=Te+1;let N=t.getParameter(i.UNPACK_ROW_LENGTH),Y=t.getParameter(i.UNPACK_SKIP_PIXELS),J=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let I=0,Z=Ae.length;I<Z;I++){let Q=Ae[I],ge=Math.floor(Q.start/4),de=Math.ceil(Q.count/4),_e=ge%T.width,De=Math.floor(ge/T.width),Ee=de,xe=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,_e),t.pixelStorei(i.UNPACK_SKIP_ROWS,De),t.texSubImage2D(i.TEXTURE_2D,0,_e,De,Ee,xe,K,ve,T.data)}D.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,N),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Y),t.pixelStorei(i.UNPACK_SKIP_ROWS,J)}}function fe(D,T,K){let ve=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ve=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ve=i.TEXTURE_3D);let pe=oe(D,T),Ae=T.source;t.bindTexture(ve,D.__webglTexture,i.TEXTURE0+K);let Te=n.get(Ae);if(Ae.version!==Te.__version||pe===!0){if(t.activeTexture(i.TEXTURE0+K),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let xe=rt.getPrimaries(rt.workingColorSpace),Oe=T.colorSpace===ls?null:rt.getPrimaries(T.colorSpace),qe=T.colorSpace===ls||xe===Oe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,qe)}t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment);let Y=y(T.image,!1,s.maxTextureSize);Y=We(T,Y);let J=r.convert(T.format,T.colorSpace),I=r.convert(T.type),Z=w(T.internalFormat,J,I,T.normalized,T.colorSpace,T.isVideoTexture);Ne(ve,T);let Q,ge=T.mipmaps,de=T.isVideoTexture!==!0,_e=Te.__version===void 0||pe===!0,De=Ae.dataReady,Ee=S(T,Y);if(T.isDepthTexture)Z=_(T.format===as,T.type),_e&&(de?t.texStorage2D(i.TEXTURE_2D,1,Z,Y.width,Y.height):t.texImage2D(i.TEXTURE_2D,0,Z,Y.width,Y.height,0,J,I,null));else if(T.isDataTexture)if(ge.length>0){de&&_e&&t.texStorage2D(i.TEXTURE_2D,Ee,Z,ge[0].width,ge[0].height);for(let xe=0,Oe=ge.length;xe<Oe;xe++)Q=ge[xe],de?De&&t.texSubImage2D(i.TEXTURE_2D,xe,0,0,Q.width,Q.height,J,I,Q.data):t.texImage2D(i.TEXTURE_2D,xe,Z,Q.width,Q.height,0,J,I,Q.data);T.generateMipmaps=!1}else de?(_e&&t.texStorage2D(i.TEXTURE_2D,Ee,Z,Y.width,Y.height),De&&we(T,Y,J,I)):t.texImage2D(i.TEXTURE_2D,0,Z,Y.width,Y.height,0,J,I,Y.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){de&&_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ee,Z,ge[0].width,ge[0].height,Y.depth);for(let xe=0,Oe=ge.length;xe<Oe;xe++)if(Q=ge[xe],T.format!==si)if(J!==null)if(de){if(De)if(T.layerUpdates.size>0){let qe=ku(Q.width,Q.height,T.format,T.type);for(let Ie of T.layerUpdates){let Mt=Q.data.subarray(Ie*qe/Q.data.BYTES_PER_ELEMENT,(Ie+1)*qe/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,xe,0,0,Ie,Q.width,Q.height,1,J,Mt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,xe,0,0,0,Q.width,Q.height,Y.depth,J,Q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,xe,Z,Q.width,Q.height,Y.depth,0,Q.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else de?De&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,xe,0,0,0,Q.width,Q.height,Y.depth,J,I,Q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,xe,Z,Q.width,Q.height,Y.depth,0,J,I,Q.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{de&&_e&&t.texStorage2D(i.TEXTURE_2D,Ee,Z,ge[0].width,ge[0].height);for(let xe=0,Oe=ge.length;xe<Oe;xe++)Q=ge[xe],T.format!==si?J!==null?de?De&&t.compressedTexSubImage2D(i.TEXTURE_2D,xe,0,0,Q.width,Q.height,J,Q.data):t.compressedTexImage2D(i.TEXTURE_2D,xe,Z,Q.width,Q.height,0,Q.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):de?De&&t.texSubImage2D(i.TEXTURE_2D,xe,0,0,Q.width,Q.height,J,I,Q.data):t.texImage2D(i.TEXTURE_2D,xe,Z,Q.width,Q.height,0,J,I,Q.data)}else if(T.isDataArrayTexture)if(de){if(_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ee,Z,Y.width,Y.height,Y.depth),De)if(T.layerUpdates.size>0){let xe=ku(Y.width,Y.height,T.format,T.type);for(let Oe of T.layerUpdates){let qe=Y.data.subarray(Oe*xe/Y.data.BYTES_PER_ELEMENT,(Oe+1)*xe/Y.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Oe,Y.width,Y.height,1,J,I,qe)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,J,I,Y.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Z,Y.width,Y.height,Y.depth,0,J,I,Y.data);else if(T.isData3DTexture)de?(_e&&t.texStorage3D(i.TEXTURE_3D,Ee,Z,Y.width,Y.height,Y.depth),De&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,J,I,Y.data)):t.texImage3D(i.TEXTURE_3D,0,Z,Y.width,Y.height,Y.depth,0,J,I,Y.data);else if(T.isFramebufferTexture){if(_e)if(de)t.texStorage2D(i.TEXTURE_2D,Ee,Z,Y.width,Y.height);else{let xe=Y.width,Oe=Y.height;for(let qe=0;qe<Ee;qe++)t.texImage2D(i.TEXTURE_2D,qe,Z,xe,Oe,0,J,I,null),xe>>=1,Oe>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in i){let xe=i.canvas;if(xe.hasAttribute("layoutsubtree")||xe.setAttribute("layoutsubtree","true"),Y.parentNode!==xe){xe.appendChild(Y),u.add(T),xe.onpaint=Oe=>{let qe=Oe.changedElements;for(let Ie of u)qe.includes(Ie.image)&&(Ie.needsUpdate=!0)},xe.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,Y);else{let qe=i.RGBA,Ie=i.RGBA,Mt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,qe,Ie,Mt,Y)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ge.length>0){if(de&&_e){let xe=Ge(ge[0]);t.texStorage2D(i.TEXTURE_2D,Ee,Z,xe.width,xe.height)}for(let xe=0,Oe=ge.length;xe<Oe;xe++)Q=ge[xe],de?De&&t.texSubImage2D(i.TEXTURE_2D,xe,0,0,J,I,Q):t.texImage2D(i.TEXTURE_2D,xe,Z,J,I,Q);T.generateMipmaps=!1}else if(de){if(_e){let xe=Ge(Y);t.texStorage2D(i.TEXTURE_2D,Ee,Z,xe.width,xe.height)}De&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,J,I,Y)}else t.texImage2D(i.TEXTURE_2D,0,Z,J,I,Y);M(T)&&T.mipmapsAutoUpdate===!0&&v(ve),Te.__version=Ae.version,T.onUpdate&&T.onUpdate(T)}D.__version=T.version}function Ce(D,T,K){if(T.image.length!==6)return;let ve=oe(D,T),pe=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+K);let Ae=n.get(pe);if(pe.version!==Ae.__version||ve===!0){t.activeTexture(i.TEXTURE0+K);let Te=rt.getPrimaries(rt.workingColorSpace),N=T.colorSpace===ls?null:rt.getPrimaries(T.colorSpace),Y=T.colorSpace===ls||Te===N?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);let J=T.isCompressedTexture||T.image[0].isCompressedTexture,I=T.image[0]&&T.image[0].isDataTexture,Z=[];for(let Ie=0;Ie<6;Ie++)!J&&!I?Z[Ie]=y(T.image[Ie],!0,s.maxCubemapSize):Z[Ie]=I?T.image[Ie].image:T.image[Ie],Z[Ie]=We(T,Z[Ie]);let Q=Z[0],ge=r.convert(T.format,T.colorSpace),de=r.convert(T.type),_e=w(T.internalFormat,ge,de,T.normalized,T.colorSpace),De=T.isVideoTexture!==!0,Ee=Ae.__version===void 0||ve===!0,xe=pe.dataReady,Oe=S(T,Q);Ne(i.TEXTURE_CUBE_MAP,T);let qe;if(T.isDepthTexture){if(_e=_(T.format===as,T.type),Ee)if(De)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,_e,Q.width,Q.height);else for(let Ie=0;Ie<6;Ie++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,0,_e,Q.width,Q.height,0,ge,de,null)}else if(J){De&&Ee&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Oe,_e,Q.width,Q.height);for(let Ie=0;Ie<6;Ie++){qe=Z[Ie].mipmaps;for(let Mt=0;Mt<qe.length;Mt++){let it=qe[Mt];T.format!==si?ge!==null?De?xe&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt,0,0,it.width,it.height,ge,it.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt,_e,it.width,it.height,0,it.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):De?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt,0,0,it.width,it.height,ge,de,it.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt,_e,it.width,it.height,0,ge,de,it.data)}}}else{if(qe=T.mipmaps,De&&Ee){qe.length>0&&Oe++;let Ie=Ge(Z[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Oe,_e,Ie.width,Ie.height)}for(let Ie=0;Ie<6;Ie++)if(I){De?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,0,0,0,Z[Ie].width,Z[Ie].height,ge,de,Z[Ie].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,0,_e,Z[Ie].width,Z[Ie].height,0,ge,de,Z[Ie].data);for(let Mt=0;Mt<qe.length;Mt++){let Wt=qe[Mt].image[Ie].image;De?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt+1,0,0,Wt.width,Wt.height,ge,de,Wt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt+1,_e,Wt.width,Wt.height,0,ge,de,Wt.data)}}else{De?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,0,0,0,ge,de,Z[Ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,0,_e,ge,de,Z[Ie]);for(let Mt=0;Mt<qe.length;Mt++){let it=qe[Mt];De?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt+1,0,0,ge,de,it.image[Ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Mt+1,_e,ge,de,it.image[Ie])}}}M(T)&&T.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),Ae.__version=pe.version,T.onUpdate&&T.onUpdate(T)}D.__version=T.version}function Xe(D,T,K,ve,pe,Ae){let Te=r.convert(K.format,K.colorSpace),N=r.convert(K.type),Y=w(K.internalFormat,Te,N,K.normalized,K.colorSpace),J=n.get(T),I=n.get(K);if(I.__renderTarget=T,!J.__hasExternalTextures){let Z=Math.max(1,T.width>>Ae),Q=Math.max(1,T.height>>Ae);pe===i.TEXTURE_3D||pe===i.TEXTURE_2D_ARRAY?t.texImage3D(pe,Ae,Y,Z,Q,T.depth,0,Te,N,null):t.texImage2D(pe,Ae,Y,Z,Q,0,Te,N,null)}t.bindFramebuffer(i.FRAMEBUFFER,D),Se(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ve,pe,I.__webglTexture,0,nt(T)):(pe===i.TEXTURE_2D||pe>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&pe<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ve,pe,I.__webglTexture,Ae),t.bindFramebuffer(i.FRAMEBUFFER,null)}function at(D,T,K){if(i.bindRenderbuffer(i.RENDERBUFFER,D),T.depthBuffer){let ve=T.depthTexture,pe=ve&&ve.isDepthTexture?ve.type:null,Ae=_(T.stencilBuffer,pe),Te=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Se(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt(T),Ae,T.width,T.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt(T),Ae,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Ae,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Te,i.RENDERBUFFER,D)}else{let ve=T.textures;for(let pe=0;pe<ve.length;pe++){let Ae=ve[pe],Te=r.convert(Ae.format,Ae.colorSpace),N=r.convert(Ae.type),Y=w(Ae.internalFormat,Te,N,Ae.normalized,Ae.colorSpace);Se(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt(T),Y,T.width,T.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt(T),Y,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Y,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function xt(D,T,K){let ve=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,D),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let pe=n.get(T.depthTexture);pe.__renderTarget=T;let Ae=ve?T.depthTexture.image[0]:T.depthTexture.image;(!pe.__webglTexture||Ae.width!==T.width||Ae.height!==T.height)&&(Ae.width=T.width,Ae.height=T.height,T.depthTexture.needsUpdate=!0),ve?ie(T.depthTexture,0):ce(T.depthTexture,0);let Te=pe.__webglTexture,N=nt(T),Y=ve?i.TEXTURE_CUBE_MAP_POSITIVE_X+K:i.TEXTURE_2D,J=T.depthTexture.format===as?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(T.depthTexture.format===Ji)Se(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,Y,Te,0,N):i.framebufferTexture2D(i.FRAMEBUFFER,J,Y,Te,0);else if(T.depthTexture.format===as)Se(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,Y,Te,0,N):i.framebufferTexture2D(i.FRAMEBUFFER,J,Y,Te,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function It(D){let T=n.get(D),K=D.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==D.depthTexture){let ve=D.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ve){let pe=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ve.removeEventListener("dispose",pe)};ve.addEventListener("dispose",pe),T.__depthDisposeCallback=pe}T.__boundDepthTexture=ve}if(D.depthTexture&&!T.__autoAllocateDepthBuffer)if(K)for(let ve=0;ve<6;ve++)xt(T.__webglFramebuffer[ve],D,ve);else D.texture.mipmaps.length>0?xt(T.__webglFramebuffer[0],D,0):xt(T.__webglFramebuffer,D,0);else if(K){T.__webglDepthbuffer=[];for(let ve=0;ve<6;ve++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[ve]),T.__webglDepthbuffer[ve]===void 0)T.__webglDepthbuffer[ve]=i.createRenderbuffer(),at(T.__webglDepthbuffer[ve],D,!1);else{let pe=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ae=T.__webglDepthbuffer[ve];i.bindRenderbuffer(i.RENDERBUFFER,Ae),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,Ae)}}else if(D.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),at(T.__webglDepthbuffer,D,!1);else{let pe=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ae=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Ae),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,Ae)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(D,T,K){let ve=n.get(D);T!==void 0&&Xe(ve.__webglFramebuffer,D,D.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),K!==void 0&&It(D)}function Dt(D){let T=D.texture,K=n.get(D),ve=n.get(T);D.addEventListener("dispose",B),A(D);let pe=D.textures,Ae=D.isWebGLCubeRenderTarget===!0,Te=pe.length>1;if(Te||(ve.__webglTexture===void 0&&(ve.__webglTexture=i.createTexture()),ve.__version=T.version,o.memory.textures++),Ae){K.__webglFramebuffer=[];for(let N=0;N<6;N++)if(T.mipmaps.length>0){K.__webglFramebuffer[N]=[];for(let Y=0;Y<T.mipmaps.length;Y++)K.__webglFramebuffer[N][Y]=i.createFramebuffer()}else K.__webglFramebuffer[N]=i.createFramebuffer()}else{if(T.mipmaps.length>0){K.__webglFramebuffer=[];for(let N=0;N<T.mipmaps.length;N++)K.__webglFramebuffer[N]=i.createFramebuffer()}else K.__webglFramebuffer=i.createFramebuffer();if(Te)for(let N=0,Y=pe.length;N<Y;N++){let J=n.get(pe[N]);J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture(),o.memory.textures++)}if(D.samples>0&&Se(D)===!1){K.__webglMultisampledFramebuffer=i.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let N=0;N<pe.length;N++){let Y=pe[N];K.__webglColorRenderbuffer[N]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,K.__webglColorRenderbuffer[N]);let J=r.convert(Y.format,Y.colorSpace),I=r.convert(Y.type),Z=w(Y.internalFormat,J,I,Y.normalized,Y.colorSpace,D.isXRRenderTarget===!0),Q=nt(D);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,Z,D.width,D.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+N,i.RENDERBUFFER,K.__webglColorRenderbuffer[N])}i.bindRenderbuffer(i.RENDERBUFFER,null),D.depthBuffer&&(K.__webglDepthRenderbuffer=i.createRenderbuffer(),at(K.__webglDepthRenderbuffer,D,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Ae){t.bindTexture(i.TEXTURE_CUBE_MAP,ve.__webglTexture),Ne(i.TEXTURE_CUBE_MAP,T);for(let N=0;N<6;N++)if(T.mipmaps.length>0)for(let Y=0;Y<T.mipmaps.length;Y++)Xe(K.__webglFramebuffer[N][Y],D,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+N,Y);else Xe(K.__webglFramebuffer[N],D,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+N,0);M(T)?v(i.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}else if(Te){for(let N=0,Y=pe.length;N<Y;N++){let J=pe[N],I=n.get(J),Z=i.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(Z=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Z,I.__webglTexture),Ne(Z,J),Xe(K.__webglFramebuffer,D,J,i.COLOR_ATTACHMENT0+N,Z,0),M(J)&&v(Z)}t.unbindTexture()}else{let N=i.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(N=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(N,ve.__webglTexture),Ne(N,T),T.mipmaps.length>0)for(let Y=0;Y<T.mipmaps.length;Y++)Xe(K.__webglFramebuffer[Y],D,T,i.COLOR_ATTACHMENT0,N,Y);else Xe(K.__webglFramebuffer,D,T,i.COLOR_ATTACHMENT0,N,0);M(T)?v(N):T.mipmaps.length>0&&i.texParameteri(N,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}D.depthBuffer&&It(D)}function W(D){let T=D.textures;for(let K=0,ve=T.length;K<ve;K++){let pe=T[K];if(M(pe)&&pe.mipmapsAutoUpdate===!0){let Ae=b(D),Te=n.get(pe).__webglTexture;t.bindTexture(Ae,Te),v(Ae),t.unbindTexture()}}}let Ot=[];function ft(D){if(D.samples>0){if(Se(D)===!1){let T=D.textures,K=D.width,ve=D.height,pe=i.COLOR_BUFFER_BIT,Ae=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Te=n.get(D),N=T.length>1;if(N)for(let J=0;J<T.length;J++)t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer),D.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let J=0;J<T.length;J++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(pe|=i.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(pe|=i.STENCIL_BUFFER_BIT)),N){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Te.__webglColorRenderbuffer[J]);let I=n.get(T[J]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,I,0)}i.blitFramebuffer(0,0,K,ve,0,0,K,ve,pe,i.NEAREST),l===!0&&(Ot.length=0,Ot.push(i.COLOR_ATTACHMENT0+J),D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&Ot.push(Ae),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ot))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),N)for(let J=0;J<T.length;J++){t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,Te.__webglColorRenderbuffer[J]);let I=n.get(T[J]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.TEXTURE_2D,I,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&l){let T=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function nt(D){return Math.min(s.maxSamples,D.samples)}function Se(D){let T=n.get(D);return D.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function yt(D){let T=o.render.frame;h.get(D)!==T&&(h.set(D,T),D.update())}function We(D,T){let K=D.colorSpace,ve=D.format,pe=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||K!==hn&&K!==ls&&(rt.getTransfer(K)===wt?(ve!==si||pe!==Pn)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ze("WebGLTextures: Unsupported texture color space:",K)),T}function Ge(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(c.width=D.naturalWidth||D.width,c.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(c.width=D.displayWidth,c.height=D.displayHeight):(c.width=D.width,c.height=D.height),c}this.allocateTextureUnit=le,this.resetTextureUnits=V,this.getTextureUnits=G,this.setTextureUnits=se,this.setTexture2D=ce,this.setTexture2DArray=j,this.setTexture3D=ue,this.setTextureCube=ie,this.rebindTextures=Tt,this.setupRenderTarget=Dt,this.updateRenderTargetMipmap=W,this.updateMultisampleRenderTarget=ft,this.setupDepthRenderbuffer=It,this.setupFrameBufferTexture=Xe,this.useMultisampledRTT=Se,this.dispose=L}function $v(i,e){function t(n,s=ls){let r,o=rt.getTransfer(s);if(n===Pn)return i.UNSIGNED_BYTE;if(n===rc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===oc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Mu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===bu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===yu)return i.BYTE;if(n===vu)return i.SHORT;if(n===eo)return i.UNSIGNED_SHORT;if(n===sc)return i.INT;if(n===gi)return i.UNSIGNED_INT;if(n===Xn)return i.FLOAT;if(n===_i)return i.HALF_FLOAT;if(n===Su)return i.ALPHA;if(n===wu)return i.RGB;if(n===si)return i.RGBA;if(n===Ji)return i.DEPTH_COMPONENT;if(n===as)return i.DEPTH_STENCIL;if(n===ac)return i.RED;if(n===lc)return i.RED_INTEGER;if(n===Es)return i.RG;if(n===cc)return i.RG_INTEGER;if(n===hc)return i.RGBA_INTEGER;if(n===xa||n===ya||n===va||n===Ma)if(o===wt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===xa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===xa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===va)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ma)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===uc||n===dc||n===fc||n===pc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===uc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===dc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===fc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===pc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===mc||n===gc||n===_c||n===xc||n===yc||n===ba||n===vc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===mc||n===gc)return o===wt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===_c)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===xc)return r.COMPRESSED_R11_EAC;if(n===yc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ba)return r.COMPRESSED_RG11_EAC;if(n===vc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Mc||n===bc||n===Sc||n===wc||n===Tc||n===Ac||n===Ec||n===Rc||n===Cc||n===Ic||n===Pc||n===Lc||n===Nc||n===Dc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Mc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===bc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Sc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Tc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ac)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ec)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Rc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Cc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ic)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Pc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Lc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Nc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Dc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Oc||n===Uc||n===Fc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Oc)return o===wt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Uc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Fc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Bc||n===kc||n===Sa||n===zc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Bc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Sa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===zc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===sr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Zv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Kv=`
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

}`,Qu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new jo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Pi({vertexShader:Zv,fragmentShader:Kv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _t(new Ks(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ed=class extends Ei{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new Qu,m={},y=t.getContextAttributes(),M=null,v=null,b=[],w=[],_=new Le,S=null,A=null,C=new en;C.viewport=new Ct;let P=new en;P.viewport=new Ct;let B=[C,P],O=new jl,R=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let ce=b[$];return ce===void 0&&(ce=new kr,b[$]=ce),ce.getTargetRaySpace()},this.getControllerGrip=function($){let ce=b[$];return ce===void 0&&(ce=new kr,b[$]=ce),ce.getGripSpace()},this.getHand=function($){let ce=b[$];return ce===void 0&&(ce=new kr,b[$]=ce),ce.getHandSpace()};function z($){let ce=w.indexOf($.inputSource);if(ce===-1)return;let j=b[ce];j!==void 0&&(j.update($.inputSource,$.frame,c||o),j.dispatchEvent({type:$.type,data:$.inputSource}))}function H(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",q);for(let $=0;$<b.length;$++){let ce=w[$];ce!==null&&(w[$]=null,b[$].disconnect(ce))}R=null,L=null,g.reset();for(let $ in m)delete m[$];if(e.setRenderTarget(M),d=null,f=null,u=null,s=null,v=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(_.width,_.height,!1),A!==null){let $=A.camera;$.fov=A.fov,$.zoom=A.zoom,$.updateProjectionMatrix(),A=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",H),s.addEventListener("inputsourceschange",q),y.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let j=null,ue=null,ie=null;y.depth&&(ie=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,j=y.stencil?as:Ji,ue=y.stencil?sr:gi);let ne={colorFormat:t.RGBA8,depthFormat:ie,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ne),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),v=new Gn(f.textureWidth,f.textureHeight,{format:si,type:Pn,depthTexture:new ts(f.textureWidth,f.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,j),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let j={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,j),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Gn(d.framebufferWidth,d.framebufferHeight,{format:si,type:Pn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),le.setContext(s),le.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function q($){for(let ce=0;ce<$.removed.length;ce++){let j=$.removed[ce],ue=w.indexOf(j);ue>=0&&(w[ue]=null,b[ue].disconnect(j))}for(let ce=0;ce<$.added.length;ce++){let j=$.added[ce],ue=w.indexOf(j);if(ue===-1){for(let ne=0;ne<b.length;ne++)if(ne>=w.length){w.push(j),ue=ne;break}else if(w[ne]===null){w[ne]=j,ue=ne;break}if(ue===-1)break}let ie=b[ue];ie&&ie.connect(j)}}function U($,ce){ce===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(ce.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let ce=$.near,j=$.far;g.texture!==null&&(g.depthNear>0&&(ce=g.depthNear),g.depthFar>0&&(j=g.depthFar)),O.near=P.near=C.near=ce,O.far=P.far=C.far=j,(R!==O.near||L!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),R=O.near,L=O.far),O.layers.mask=$.layers.mask|6,C.layers.mask=O.layers.mask&-5,P.layers.mask=O.layers.mask&-3;let ue=$.parent,ie=O.cameras;U(O,ue);for(let ne=0;ne<ie.length;ne++)U(ie[ne],ue);O.projectionMatrix.copy(C.projectionMatrix),O.projectionMatrixInverse.copy(C.projectionMatrixInverse),A===null&&$.isPerspectiveCamera&&(A={camera:$,fov:$.fov,zoom:$.zoom}),V($,O,ue)};function V($,ce,j){j===null?$.matrix.copy(ce.matrixWorld):($.matrix.copy(j.matrixWorld),$.matrix.invert(),$.matrix.multiply(ce.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(ce.projectionMatrix),$.projectionMatrixInverse.copy(ce.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Xs*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function($){l=$,f!==null&&(f.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(O)},this.getCameraTexture=function($){return m[$]};let G=null;function se($,ce){if(h=ce.getViewerPose(c||o),p=ce,h!==null){let j=h.views;d!==null&&(e.setRenderTargetFramebuffer(v,d.framebuffer),e.setRenderTarget(v));let ue=!1;j.length!==O.cameras.length&&(O.cameras.length=0,ue=!0);for(let be=0;be<j.length;be++){let Ne=j[be],oe=null;if(d!==null)oe=d.getViewport(Ne);else{let we=u.getViewSubImage(f,Ne);oe=we.viewport,be===0&&(e.setRenderTargetTextures(v,we.colorTexture,we.depthStencilTexture),e.setRenderTarget(v))}let ye=B[be];ye===void 0&&(ye=new en,ye.layers.enable(be),ye.viewport=new Ct,B[be]=ye),ye.matrix.fromArray(Ne.transform.matrix),ye.matrix.decompose(ye.position,ye.quaternion,ye.scale),ye.projectionMatrix.fromArray(Ne.projectionMatrix),ye.projectionMatrixInverse.copy(ye.projectionMatrix).invert(),ye.viewport.set(oe.x,oe.y,oe.width,oe.height),be===0&&(O.matrix.copy(ye.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),ue===!0&&O.cameras.push(ye)}let ie=s.enabledFeatures;if(ie&&ie.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let be=u.getDepthInformation(j[0]);be&&be.isValid&&be.texture&&g.init(be,s.renderState)}if(ie&&ie.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let be=0;be<j.length;be++){let Ne=j[be].camera;if(Ne){let oe=m[Ne];oe||(oe=new jo,m[Ne]=oe);let ye=u.getCameraImage(Ne);oe.sourceTexture=ye}}}}for(let j=0;j<b.length;j++){let ue=w[j],ie=b[j];ue!==null&&ie!==void 0&&ie.update(ue,ce,c||o)}G&&G($,ce),ce.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ce}),p=null}let le=new mm;le.setAnimationLoop(se),this.setAnimationLoop=function($){G=$},this.dispose=function(){}}},jv=new Qe,Tm=new et;Tm.set(-1,0,0,0,1,0,0,0,1);function Jv(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Uu(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,M,v){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,y,M):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===An&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===An&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=e.get(m),M=y.envMap,v=y.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(jv.makeRotationFromEuler(v)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Tm),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=M*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===An&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Qv(i,e,t,n){let s={},r={};function o(y,M){let v=M.program;n.uniformBlockBinding(y,v,s[y.id])}function a(y,M){let v=s[y.id];v===void 0&&(p(y),v=l(y),s[y.id]=v,y.addEventListener("dispose",g));let b=M.program;n.updateUBOMapping(y,b);let w=e.render.frame;r[y.id]!==w&&(c(y),r[y.id]=w)}function l(y){let M=i.createBuffer(),v=y.__size,b=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,v,b),i.bindBuffer(i.UNIFORM_BUFFER,null),M}function c(y){let M=s[y.id],v=y.uniforms,b=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let w=0,_=v.length;w<_;w++){let S=v[w];if(Array.isArray(S))for(let A=0,C=S.length;A<C;A++)h(S[A],w,A,b);else h(S,w,0,b)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,M,v,b){if(f(y,M,v,b)===!0){let w=y.__offset,_=y.value;if(Array.isArray(_)){let S=0;for(let A=0;A<_.length;A++){let C=_[A],P=x(C,!0);u(C,y.__data,S),S+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,y.__data)}}function u(y,M,v){typeof y=="number"||typeof y=="boolean"?M[v]=y:y.isMatrix3?(M[v]=y.elements[0],M[v+1]=y.elements[1],M[v+2]=y.elements[2],M[v+3]=0,M[v+4]=y.elements[3],M[v+5]=y.elements[4],M[v+6]=y.elements[5],M[v+7]=0,M[v+8]=y.elements[6],M[v+9]=y.elements[7],M[v+10]=y.elements[8],M[v+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-v),v):y.toArray(M,v)}function f(y,M,v,b){let w=y.value,_=M+"_"+v;if(Array.isArray(w)){b[_]===void 0&&(b[_]=[]);let S=b[_],A=!1;for(let C=0;C<w.length;C++)d(w[C],S,C)===!0&&(A=!0);return A}return d(w,b,_)}function d(y,M,v){if(M[v]===void 0)return typeof y=="number"||typeof y=="boolean"?M[v]=y:ArrayBuffer.isView(y)?M[v]=y.slice():M[v]=y.clone(),!0;{let b=M[v];if(typeof y=="number"||typeof y=="boolean"){if(b!==y)return M[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(b.equals(y)===!1)return b.copy(y),!0}}return!1}function p(y){let M=y.uniforms,v=0,b=16;for(let _=0,S=M.length;_<S;_++){let A=Array.isArray(M[_])?M[_]:[M[_]];for(let C=0,P=A.length;C<P;C++){let B=A[C],O=Array.isArray(B.value)?B.value:[B.value],R=Array.isArray(M[_])||Array.isArray(B.value),L=v;for(let H=0,q=O.length;H<q;H++){let U=O[H],V=x(U,R),G=v%b,se=G%V.boundary,le=G+se;v+=se,le!==0&&b-le<V.storage&&(v+=b-le),H===0&&(L=v),v+=V.storage}let z=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new z((v-L)/Float32Array.BYTES_PER_ELEMENT),B.__offset=L}}let w=v%b;return w>0&&(v+=b-w),y.__size=v,y.__cache={},this}function x(y,M){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function g(y){let M=y.target;M.removeEventListener("dispose",g),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function m(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:o,update:a,dispose:m}}var eM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Di=null;function tM(){return Di===null&&(Di=new Gr(eM,16,16,Es,_i),Di.name="DFG_LUT",Di.minFilter=tn,Di.magFilter=tn,Di.wrapS=Jn,Di.wrapT=Jn,Di.generateMipmaps=!1,Di.needsUpdate=!0),Di}var qc=class{constructor(e={}){let{canvas:t=Op(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Pn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=d,g=new Set([hc,cc,lc]),m=new Set([Pn,gi,eo,sr,rc,oc]),y=new Uint32Array(4),M=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},b=null,w=null,_=[],S=[],A=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,P=!1,B=null,O=null,R=null,L=null;this._outputColorSpace=Rt;let z=0,H=0,q=null,U=-1,V=null,G=new Ct,se=new Ct,le=null,$=new He(0),ce=0,j=t.width,ue=t.height,ie=1,ne=null,he=null,be=new Ct(0,0,j,ue),Ne=new Ct(0,0,j,ue),oe=!1,ye=new ws,we=new Ll,fe=!1,Ce=!1,Xe=new Qe,at=new F,xt=new Ct,It={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Tt=!1;function Dt(){return q===null?ie:1}let W=n;function Ot(E,X){return t.getContext(E,X)}let ft,nt,Se,yt,We,Ge,D,T,K,ve,pe,Ae,Te,N,Y,J,I,Z,Q,ge,de,_e,De;try{let E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Oe,!1),t.addEventListener("webglcontextrestored",qe,!1),t.addEventListener("webglcontextcreationerror",Ie,!1),W===null){let X="webgl2";if(W=Ot(X,E),W===null)throw Ot(X)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ee()}catch(E){throw t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",qe,!1),t.removeEventListener("webglcontextcreationerror",Ie,!1),Ze("WebGLRenderer: "+E.message),E}function Ee(){ft=new dy(W),ft.init(),de=new $v(W,ft),nt=new ty(W,ft,e,de),Se=new qv(W,ft),nt.reversedDepthBuffer&&f&&Se.buffers.depth.setReversed(!0),O=W.createFramebuffer(),R=W.createFramebuffer(),L=W.createFramebuffer(),yt=new my(W),We=new Lv,Ge=new Yv(W,ft,Se,We,nt,de,yt),D=new uy(C),T=new _1(W),_e=new Qx(W,T),K=new fy(W,T,yt,_e),ve=new _y(W,K,T,_e,yt),Z=new gy(W,nt,Ge),Y=new ny(We),pe=new Pv(C,D,ft,nt,_e,Y),Ae=new Jv(C,We),Te=new Dv,N=new zv(ft),I=new Jx(C,D,Se,ve,p,l),J=new Xv(C,ve,nt),De=new Qv(W,yt,nt,Se),Q=new ey(W,ft,yt),ge=new py(W,ft,yt),yt.programs=pe.programs,C.capabilities=nt,C.extensions=ft,C.properties=We,C.renderLists=Te,C.shadowMap=J,C.state=Se,C.info=yt}x!==Pn&&(A=new yy(x,t.width,t.height,a,s,r));let xe=new ed(C,W);this.xr=xe,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){let E=ft.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=ft.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(E){E!==void 0&&(ie=E,this.setSize(j,ue,!1))},this.getSize=function(E){return E.set(j,ue)},this.setSize=function(E,X,re=!0){if(xe.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}j=E,ue=X,t.width=Math.floor(E*ie),t.height=Math.floor(X*ie),re===!0&&(t.style.width=E+"px",t.style.height=X+"px"),A!==null&&A.setSize(t.width,t.height),this.setViewport(0,0,E,X)},this.getDrawingBufferSize=function(E){return E.set(j*ie,ue*ie).floor()},this.setDrawingBufferSize=function(E,X,re){j=E,ue=X,ie=re,t.width=Math.floor(E*re),t.height=Math.floor(X*re),this.setViewport(0,0,E,X)},this.setEffects=function(E){if(x===Pn){Ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let X=0;X<E.length;X++)if(E[X].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(G)},this.getViewport=function(E){return E.copy(be)},this.setViewport=function(E,X,re,ee){E.isVector4?be.set(E.x,E.y,E.z,E.w):be.set(E,X,re,ee),Se.viewport(G.copy(be).multiplyScalar(Dt()).round())},this.getScissor=function(E){return E.copy(Ne)},this.setScissor=function(E,X,re,ee){E.isVector4?Ne.set(E.x,E.y,E.z,E.w):Ne.set(E,X,re,ee),Se.scissor(se.copy(Ne).multiplyScalar(Dt()).round())},this.getScissorTest=function(){return oe},this.setScissorTest=function(E){Se.setScissorTest(oe=E)},this.setOpaqueSort=function(E){ne=E},this.setTransparentSort=function(E){he=E},this.getClearColor=function(E){return E.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(E=!0,X=!0,re=!0){let ee=0;if(E){let te=!1;if(q!==null){let Me=q.texture.format;te=g.has(Me)}if(te){let Me=q.texture.type,Fe=m.has(Me),Re=I.getClearColor(),Pe=I.getClearAlpha(),Be=Re.r,je=Re.g,st=Re.b;Fe?(y[0]=Be,y[1]=je,y[2]=st,y[3]=Pe,W.clearBufferuiv(W.COLOR,0,y)):(M[0]=Be,M[1]=je,M[2]=st,M[3]=Pe,W.clearBufferiv(W.COLOR,0,M))}else ee|=W.COLOR_BUFFER_BIT}X&&(ee|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),re&&(ee|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ee!==0&&W.clear(ee)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),B=E},this.dispose=function(){t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",qe,!1),t.removeEventListener("webglcontextcreationerror",Ie,!1),I.dispose(),Te.dispose(),N.dispose(),Ge.dispose(),We.dispose(),D.dispose(),ve.dispose(),K.dispose(),_e.dispose(),De.dispose(),pe.dispose(),xe.dispose(),xe.removeEventListener("sessionstart",hr),xe.removeEventListener("sessionend",vn),Dn.stop()};function Oe(E){E.preventDefault(),Fo("WebGLRenderer: Context Lost."),P=!0}function qe(){Fo("WebGLRenderer: Context Restored."),P=!1;let E=yt.autoReset,X=J.enabled,re=J.autoUpdate,ee=J.needsUpdate,te=J.type;Ee(),yt.autoReset=E,J.enabled=X,J.autoUpdate=re,J.needsUpdate=ee,J.type=te}function Ie(E){Ze("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Mt(E){let X=E.target;X.removeEventListener("dispose",Mt),it(X)}function it(E){Wt(E),We.remove(E)}function Wt(E){let X=We.get(E).programs;X!==void 0&&(X.forEach(function(re){pe.releaseProgram(re)}),E.isShaderMaterial&&pe.releaseShaderCache(E))}this.renderBufferDirect=function(E,X,re,ee,te,Me){X===null&&(X=It);let Fe=te.isMesh&&te.matrixWorld.determinantAffine()<0,Re=mo(E,X,re,ee,te);Se.setMaterial(ee,Fe);let Pe=re.index,Be=1;if(ee.wireframe===!0){if(Pe=K.getWireframeAttribute(re),Pe===void 0)return;Be=2}let je=re.drawRange,st=re.attributes.position,ke=je.start*Be,lt=(je.start+je.count)*Be;Me!==null&&(ke=Math.max(ke,Me.start*Be),lt=Math.min(lt,(Me.start+Me.count)*Be)),Pe!==null?(ke=Math.max(ke,0),lt=Math.min(lt,Pe.count)):st!=null&&(ke=Math.max(ke,0),lt=Math.min(lt,st.count));let zt=lt-ke;if(zt<0||zt===1/0)return;_e.setup(te,ee,Re,re,Pe);let Pt,mt=Q;if(Pe!==null&&(Pt=T.get(Pe),mt=ge,mt.setIndex(Pt)),te.isMesh)ee.wireframe===!0?(Se.setLineWidth(ee.wireframeLinewidth*Dt()),mt.setMode(W.LINES)):mt.setMode(W.TRIANGLES);else if(te.isLine){let $t=ee.linewidth;$t===void 0&&($t=1),Se.setLineWidth($t*Dt()),te.isLineSegments?mt.setMode(W.LINES):te.isLineLoop?mt.setMode(W.LINE_LOOP):mt.setMode(W.LINE_STRIP)}else te.isPoints?mt.setMode(W.POINTS):te.isSprite&&mt.setMode(W.TRIANGLES);if(te.isBatchedMesh)if(ft.get("WEBGL_multi_draw"))mt.renderMultiDraw(te._multiDrawStarts,te._multiDrawCounts,te._multiDrawCount);else{let $t=te._multiDrawStarts,ze=te._multiDrawCounts,ln=te._multiDrawCount,pt=Pe?T.get(Pe).bytesPerElement:1,Un=We.get(ee).currentProgram.getUniforms();for(let Ut=0;Ut<ln;Ut++)Un.setValue(W,"_gl_DrawID",Ut),mt.render($t[Ut]/pt,ze[Ut])}else if(te.isInstancedMesh)mt.renderInstances(ke,zt,te.count);else if(re.isInstancedBufferGeometry){let $t=re._maxInstanceCount!==void 0?re._maxInstanceCount:1/0,ze=Math.min(re.instanceCount,$t);mt.renderInstances(ke,zt,ze)}else mt.render(ke,zt)};function hs(E,X,re,ee){B!==null&&E.isNodeMaterial&&B.setObject(ee,E),fe===!0&&Y.setState(E,re,!1),E.transparent===!0&&E.side===_n&&E.forceSinglePass===!1?(E.side=An,E.needsUpdate=!0,Os(E,X,ee),E.side=Ni,E.needsUpdate=!0,Os(E,X,ee),E.side=_n):Os(E,X,ee)}this.compile=function(E,X,re=null){re===null&&(re=E),B!==null&&B.renderStart(E,X,re),w=N.get(re),w.init(X),S.push(w),re.traverseVisible(function(te){te.isLight&&te.layers.test(X.layers)&&(w.pushLight(te),te.castShadow&&w.pushShadow(te))}),E!==re&&E.traverseVisible(function(te){te.isLight&&te.layers.test(X.layers)&&(w.pushLight(te),te.castShadow&&w.pushShadow(te))}),w.setupLights(),B!==null&&B.updateLights(w.state.lightsArray),Ce=this.localClippingEnabled,fe=Y.init(this.clippingPlanes,Ce),fe===!0&&Y.setGlobalState(this.clippingPlanes,X),B!==null&&J.render(w.state.shadowsArray,re,X);let ee=new Set;return E.traverse(function(te){if(!(te.isMesh||te.isPoints||te.isLine||te.isSprite))return;let Me=te.material;if(Me)if(Array.isArray(Me))for(let Fe=0;Fe<Me.length;Fe++){let Re=Me[Fe];hs(Re,re,X,te),ee.add(Re)}else hs(Me,re,X,te),ee.add(Me)}),w=S.pop(),B!==null&&B.renderEnd(),ee},this.compileAsync=function(E,X,re=null){let ee=this.compile(E,X,re);return new Promise(te=>{function Me(){if(ee.forEach(function(Fe){let Pe=We.get(Fe).currentProgram;(Pe===void 0||Pe.isReady())&&ee.delete(Fe)}),ee.size===0){te(E);return}setTimeout(Me,10)}ft.get("KHR_parallel_shader_compile")!==null?Me():setTimeout(Me,10)})};let $n=null;function fo(E){$n&&$n(E)}function hr(){Dn.stop()}function vn(){Dn.start()}let Dn=new mm;Dn.setAnimationLoop(fo),typeof self<"u"&&Dn.setContext(self),this.setAnimationLoop=function(E){$n=E,xe.setAnimationLoop(E),E===null?Dn.stop():Dn.start()},xe.addEventListener("sessionstart",hr),xe.addEventListener("sessionend",vn),this.render=function(E,X){if(X!==void 0&&X.isCamera!==!0){Ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;B!==null&&B.renderStart(E,X);let re=xe.enabled===!0&&xe.isPresenting===!0,ee=A!==null&&(q===null||re)&&A.begin(C,q);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),xe.enabled===!0&&xe.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(xe.cameraAutoUpdate===!0&&xe.updateCamera(X),X=xe.getCamera()),E.isScene===!0&&E.onBeforeRender(C,E,X,q),w=N.get(E,S.length),w.init(X),w.state.textureUnits=Ge.getTextureUnits(),S.push(w),Xe.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),X.isArrayCamera?we.setFromArrayCamera(X):ye.setFromProjectionMatrix(Xe,Qn,X.reversedDepth),Ce=this.localClippingEnabled,fe=Y.init(this.clippingPlanes,Ce),b=Te.get(E,_.length),b.init(),_.push(b),this.info.render.frame++,xe.enabled===!0&&xe.isPresenting===!0){let Fe=C.xr.getDepthSensingMesh();Fe!==null&&Ds(Fe,X,-1/0,C.sortObjects)}Ds(E,X,0,C.sortObjects),b.finish(),B!==null&&B.updateLights(w.state.lightsArray),C.sortObjects===!0&&b.sort(ne,he),Tt=xe.enabled===!1||xe.isPresenting===!1||xe.hasDepthSensing()===!1,Tt&&I.addToRenderList(b,E),this.info.autoReset===!0&&this.info.reset(),fe===!0&&Y.beginShadows();let te=w.state.shadowsArray;if(J.render(te,E,X),fe===!0&&Y.endShadows(),(ee&&A.hasRenderPass())===!1){let Fe=b.opaque,Re=b.transmissive;if(w.setupLights(),X.isArrayCamera){let Pe=X.cameras;if(Re.length>0)for(let Be=0,je=Pe.length;Be<je;Be++){let st=Pe[Be];ur(Fe,Re,E,st)}Tt&&I.render(E);for(let Be=0,je=Pe.length;Be<je;Be++){let st=Pe[Be];po(b,E,st,st.viewport)}}else Re.length>0&&ur(Fe,Re,E,X),Tt&&I.render(E),po(b,E,X)}q!==null&&H===0&&(Ge.updateMultisampleRenderTarget(q),Ge.updateRenderTargetMipmap(q)),ee&&A.end(C),E.isScene===!0&&E.onAfterRender(C,E,X),_e.resetDefaultState(),U=-1,V=null,S.pop(),S.length>0?(w=S[S.length-1],Ge.setTextureUnits(w.state.textureUnits),fe===!0&&Y.setGlobalState(C.clippingPlanes,w.state.camera)):w=null,_.pop(),_.length>0?b=_[_.length-1]:b=null,B!==null&&B.renderEnd()};function Ds(E,X,re,ee){if(E.visible===!1)return;if(E.layers.test(X.layers)){if(E.isGroup)re=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(X);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let Fe=X.isArrayCamera?we:ye;if(!E.frustumCulled||E.intersectsFrustum(Fe)){ee&&xt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Xe);let Re=ve.update(E),Pe=E.material;Pe.visible&&b.push(E,Re,Pe,re,xt.z,null,X)}}else if(E.isMesh||E.isLine||E.isPoints){let Fe=X.isArrayCamera?we:ye;if(!E.frustumCulled||E.intersectsFrustum(Fe)){let Re=ve.update(E),Pe=E.material;if(ee&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),xt.copy(E.boundingSphere.center)):(Re.boundingSphere===null&&Re.computeBoundingSphere(),xt.copy(Re.boundingSphere.center)),xt.applyMatrix4(E.matrixWorld).applyMatrix4(Xe)),Array.isArray(Pe)){let Be=Re.groups;for(let je=0,st=Be.length;je<st;je++){let ke=Be[je],lt=Pe[ke.materialIndex];lt&&lt.visible&&b.push(E,Re,lt,re,xt.z,ke,X)}}else Pe.visible&&b.push(E,Re,Pe,re,xt.z,null,X)}}}let Me=E.children;for(let Fe=0,Re=Me.length;Fe<Re;Fe++)Ds(Me[Fe],X,re,ee)}function po(E,X,re,ee){let{opaque:te,transmissive:Me,transparent:Fe}=E;w.setupLightsView(re),fe===!0&&Y.setGlobalState(C.clippingPlanes,re),ee&&Se.viewport(G.copy(ee)),te.length>0&&us(te,X,re),Me.length>0&&us(Me,X,re),Fe.length>0&&us(Fe,X,re),Se.buffers.depth.setTest(!0),Se.buffers.depth.setMask(!0),Se.buffers.color.setMask(!0),Se.setPolygonOffset(!1)}function ur(E,X,re,ee){if((re.isScene===!0?re.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[ee.id]===void 0){let ke=ft.has("EXT_color_buffer_half_float")||ft.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[ee.id]=new Gn(1,1,{generateMipmaps:!0,type:ke?_i:Pn,minFilter:ii,samples:Math.max(4,nt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:rt.workingColorSpace})}let Me=w.state.transmissionRenderTarget[ee.id],Fe=ee.viewport||G;Me.setSize(Fe.z*C.transmissionResolutionScale,Fe.w*C.transmissionResolutionScale);let Re=C.getRenderTarget(),Pe=C.getActiveCubeFace(),Be=C.getActiveMipmapLevel();C.setRenderTarget(Me),C.getClearColor($),ce=C.getClearAlpha(),ce<1&&C.setClearColor(16777215,.5),C.clear(),Tt&&I.render(re);let je=C.toneMapping;C.toneMapping=ni;let st=ee.viewport;if(ee.viewport!==void 0&&(ee.viewport=void 0),w.setupLightsView(ee),fe===!0&&Y.setGlobalState(C.clippingPlanes,ee),us(E,re,ee),Ge.updateMultisampleRenderTarget(Me),Ge.updateRenderTargetMipmap(Me),ft.has("WEBGL_multisampled_render_to_texture")===!1){let ke=!1;for(let lt=0,zt=X.length;lt<zt;lt++){let Pt=X[lt],{object:mt,geometry:$t,material:ze,group:ln}=Pt;if(ze.side===_n&&mt.layers.test(ee.layers)){let pt=ze.side;ze.side=An,ze.needsUpdate=!0,Mi(mt,re,ee,$t,ze,ln),ze.side=pt,ze.needsUpdate=!0,ke=!0}}ke===!0&&(Ge.updateMultisampleRenderTarget(Me),Ge.updateRenderTargetMipmap(Me))}C.setRenderTarget(Re,Pe,Be),C.setClearColor($,ce),st!==void 0&&(ee.viewport=st),C.toneMapping=je}function us(E,X,re){let ee=X.isScene===!0?X.overrideMaterial:null;for(let te=0,Me=E.length;te<Me;te++){let Fe=E[te],{object:Re,geometry:Pe,group:Be}=Fe,je=Fe.material;je.allowOverride===!0&&ee!==null&&(je=ee),Re.layers.test(re.layers)&&Mi(Re,X,re,Pe,je,Be)}}function Mi(E,X,re,ee,te,Me){B!==null&&te.isNodeMaterial&&B.setObject(E,te),E.onBeforeRender(C,X,re,ee,te,Me),E.modelViewMatrix.multiplyMatrices(re.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),te.onBeforeRender(C,X,re,ee,E,Me),te.transparent===!0&&te.side===_n&&te.forceSinglePass===!1?(te.side=An,te.needsUpdate=!0,C.renderBufferDirect(re,X,ee,te,E,Me),te.side=Ni,te.needsUpdate=!0,C.renderBufferDirect(re,X,ee,te,E,Me),te.side=_n):C.renderBufferDirect(re,X,ee,te,E,Me),E.onAfterRender(C,X,re,ee,te,Me)}function zi(E){let X=0;for(let re of E)re.texture!==null&&X++;return X}function Os(E,X,re){X.isScene!==!0&&(X=It);let ee=We.get(E),te=w.state.lights,Me=w.state.shadowsArray,Fe=te.state.version,Re=pe.getParameters(E,te.state,Me,X,re,w.state.lightProbeGridArray),Pe=pe.getProgramCacheKey(Re),Be=ee.programs;ee.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?X.environment:null,ee.fog=X.fog;let je=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;ee.envMap=D.get(E.envMap||ee.environment,je),ee.envMapRotation=ee.environment!==null&&E.envMap===null?X.environmentRotation:E.envMapRotation,Be===void 0&&(E.addEventListener("dispose",Mt),Be=new Map,ee.programs=Be,ee.programVariants=new Map);let st=Be.get(Pe);if(st!==void 0){if(ee.currentProgram===st&&ee.lightsStateVersion===Fe)return li(E,Re),st}else Re.uniforms=pe.getUniforms(E),B!==null&&E.isNodeMaterial&&B.build(E,re,Re),E.onBeforeCompile(Re,C),st=pe.acquireProgram(Re,Pe),Be.set(Pe,st),ee.uniforms=Re.uniforms;let ke=ee.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(ke.clippingPlanes=Y.uniform),li(E,Re),ee.needsLights=ka(E),ee.lightsStateVersion=Fe,ee.needsLights&&(ke.ambientLightColor.value=te.state.ambient,ke.lightProbe.value=te.state.probe,ke.sunLights.value=te.state.sun,ke.sunLightShadows.value=te.state.sunShadow,ke.directionalLights.value=te.state.directional,ke.directionalLightShadows.value=te.state.directionalShadow,ke.spotLights.value=te.state.spot,ke.spotLightShadows.value=te.state.spotShadow,ke.rectAreaLights.value=te.state.rectArea,ke.ltc_1.value=te.state.rectAreaLTC1,ke.ltc_2.value=te.state.rectAreaLTC2,ke.pointLights.value=te.state.point,ke.pointLightShadows.value=te.state.pointShadow,ke.hemisphereLights.value=te.state.hemi,ke.sunShadowMatrix.value=te.state.sunShadowMatrix,ke.sunShadowCascade.value=te.state.sunShadowCascade,ke.directionalShadowMatrix.value=te.state.directionalShadowMatrix,ke.spotLightMatrix.value=te.state.spotLightMatrix,ke.spotLightMap.value=te.state.spotLightMap,ke.pointShadowMatrix.value=te.state.pointShadowMatrix),ee.numLightProbeGrids=zi(w.state.lightProbeGridArray),ee.currentProgram=st,ee.uniformsList=null,st}function ds(E,X,re,ee,te){let Me=We.get(E),Fe=Me.currentProgram.id+","+ee+","+te,Re=Me.programVariants.get(Fe);return Re===void 0?(Re=Os(E,X,re),Me.programVariants.set(Fe,Re)):(Me.currentProgram=Re,Me.uniformsList=null,Me.outputColorSpace=ee,Me.toneMapping=te),Re}function fs(E){if(E.uniformsList===null){let X=E.currentProgram.getUniforms();E.uniformsList=no.seqWithValue(X.seq,E.uniforms)}return E.uniformsList}function li(E,X){let re=We.get(E);re.outputColorSpace=X.outputColorSpace,re.batching=X.batching,re.batchingColor=X.batchingColor,re.instancing=X.instancing,re.instancingColor=X.instancingColor,re.instancingMorph=X.instancingMorph,re.skinning=X.skinning,re.morphTargets=X.morphTargets,re.morphNormals=X.morphNormals,re.morphColors=X.morphColors,re.morphTargetsCount=X.morphTargetsCount,re.numClippingPlanes=X.numClippingPlanes,re.numIntersection=X.numClipIntersection,re.vertexAlphas=X.vertexAlphas,re.vertexTangents=X.vertexTangents,re.toneMapping=X.toneMapping}function mo(E,X,re,ee,te){X.isScene!==!0&&(X=It),Ge.resetTextureUnits();let Me=X.fog,Fe=ee.isMeshStandardMaterial||ee.isMeshLambertMaterial||ee.isMeshPhongMaterial?X.environment:null,Re=q===null?C.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:rt.workingColorSpace,Pe=ee.isMeshStandardMaterial||ee.isMeshLambertMaterial&&!ee.envMap||ee.isMeshPhongMaterial&&!ee.envMap,Be=D.get(ee.envMap||Fe,Pe),je=ee.vertexColors===!0&&!!re.attributes.color&&re.attributes.color.itemSize===4,st=!!re.attributes.tangent&&(!!ee.normalMap||ee.anisotropy>0),ke=!!re.morphAttributes.position,lt=!!re.morphAttributes.normal,zt=!!re.morphAttributes.color,Pt=ni;ee.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(Pt=C.toneMapping);let mt=re.morphAttributes.position||re.morphAttributes.normal||re.morphAttributes.color,$t=mt!==void 0?mt.length:0,ze=We.get(ee),ln=w.state.lights;if(fe===!0&&(Ce===!0||E!==V)){let vt=E===V&&ee.id===U;Y.setState(ee,E,vt)}let pt=!1,Un=!1;ee.version===ze.__version?ze.needsLights&&ze.lightsStateVersion!==ln.state.version||te.isBatchedMesh&&ze.batching===!1||!te.isBatchedMesh&&ze.batching===!0||te.isBatchedMesh&&ze.batchingColor===!0&&te._colorsTexture===null||te.isBatchedMesh&&ze.batchingColor===!1&&te._colorsTexture!==null||te.isInstancedMesh&&ze.instancing===!1||!te.isInstancedMesh&&ze.instancing===!0||te.isSkinnedMesh&&ze.skinning===!1||!te.isSkinnedMesh&&ze.skinning===!0||te.isInstancedMesh&&ze.instancingColor===!0&&te.instanceColor===null||te.isInstancedMesh&&ze.instancingColor===!1&&te.instanceColor!==null||te.isInstancedMesh&&ze.instancingMorph===!0&&te.morphTexture===null||te.isInstancedMesh&&ze.instancingMorph===!1&&te.morphTexture!==null||ze.envMap!==Be||ee.fog===!0&&ze.fog!==Me||ze.numClippingPlanes!==void 0&&(ze.numClippingPlanes!==Y.numPlanes||ze.numIntersection!==Y.numIntersection)||ze.vertexAlphas!==je||ze.vertexTangents!==st||ze.morphTargets!==ke||ze.morphNormals!==lt||ze.morphColors!==zt||ze.morphTargetsCount!==$t||ze.numLightProbeGrids!==zi(w.state.lightProbeGridArray)?pt=!0:(ze.outputColorSpace!==Re||ze.toneMapping!==Pt)&&(Un=!0):(pt=!0,ze.__version=ee.version);let Ut=ze.currentProgram;(pt===!0||Un===!0)&&(Ut=Un===!0?ds(ee,X,te,Re,Pt):Os(ee,X,te),B&&ee.isNodeMaterial&&B.onUpdateProgram(ee,Ut,ze));let ci=!1,cn=!1,gt=!1,tt=Ut.getUniforms(),At=ze.uniforms;if(Se.useProgram(Ut.program)&&(ci=!0,cn=!0,gt=!0),ee.id!==U&&(U=ee.id,cn=!0),ci||V!==E){Se.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),tt.setValue(W,"projectionMatrix",E.projectionMatrix),tt.setValue(W,"viewMatrix",E.matrixWorldInverse);let Bt=tt.map.cameraPosition;Bt!==void 0&&Bt.setValue(W,at.setFromMatrixPosition(E.matrixWorld)),nt.logarithmicDepthBuffer&&tt.setValue(W,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(ee.isMeshPhongMaterial||ee.isMeshToonMaterial||ee.isMeshLambertMaterial||ee.isMeshBasicMaterial||ee.isMeshStandardMaterial||ee.isShaderMaterial)&&tt.setValue(W,"isOrthographic",E.isOrthographicCamera===!0),V!==E&&(V=E,cn=!0,gt=!0)}if(ze.needsLights&&(ln.state.sunShadowMap.length>0&&tt.setValue(W,"sunShadowMap",ln.state.sunShadowMap,Ge),ln.state.directionalShadowMap.length>0&&tt.setValue(W,"directionalShadowMap",ln.state.directionalShadowMap,Ge),ln.state.spotShadowMap.length>0&&tt.setValue(W,"spotShadowMap",ln.state.spotShadowMap,Ge),ln.state.pointShadowMap.length>0&&tt.setValue(W,"pointShadowMap",ln.state.pointShadowMap,Ge)),te.isSkinnedMesh){tt.setOptional(W,te,"bindMatrix"),tt.setOptional(W,te,"bindMatrixInverse");let vt=te.skeleton;vt&&(vt.boneTexture===null&&vt.computeBoneTexture(),tt.setValue(W,"boneTexture",vt.boneTexture,Ge))}te.isBatchedMesh&&(tt.setOptional(W,te,"batchingTexture"),tt.setValue(W,"batchingTexture",te._matricesTexture,Ge),tt.setOptional(W,te,"batchingIdTexture"),tt.setValue(W,"batchingIdTexture",te._indirectTexture,Ge),tt.setOptional(W,te,"batchingColorTexture"),te._colorsTexture!==null&&tt.setValue(W,"batchingColorTexture",te._colorsTexture,Ge));let Lt=re.morphAttributes;if((Lt.position!==void 0||Lt.normal!==void 0||Lt.color!==void 0)&&Z.update(te,re,Ut),(cn||ze.receiveShadow!==te.receiveShadow)&&(ze.receiveShadow=te.receiveShadow,tt.setValue(W,"receiveShadow",te.receiveShadow)),(ee.isMeshStandardMaterial||ee.isMeshLambertMaterial||ee.isMeshPhongMaterial)&&ee.envMap===null&&X.environment!==null&&(At.envMapIntensity.value=X.environmentIntensity),At.dfgLUT!==void 0&&(At.dfgLUT.value=tM()),cn){if(tt.setValue(W,"toneMappingExposure",C.toneMappingExposure),ze.needsLights&&On(At,gt),Me&&ee.fog===!0&&Ae.refreshFogUniforms(At,Me),Ae.refreshMaterialUniforms(At,ee,ie,ue,w.state.transmissionRenderTarget[E.id]),ze.needsLights&&ze.numLightProbeGrids>0){let vt=v,Bt=0;for(let Zn of w.state.lightProbeGridArray)Zn.texture!==null&&(vt.textures[Bt]=Zn.texture,vt.min[Bt]=Zn.boundingBox.min,vt.max[Bt]=Zn.boundingBox.max,vt.resolution[Bt]=Zn.resolution,Bt++);for(let Zn in vt)vt[Zn].length=Bt;At.probesSH.value=vt.textures,At.probesMin.value=vt.min,At.probesMax.value=vt.max,At.probesResolution.value=vt.resolution}no.upload(W,fs(ze),At,Ge)}if(ee.isShaderMaterial&&ee.uniformsNeedUpdate===!0&&(no.upload(W,fs(ze),At,Ge),ee.uniformsNeedUpdate=!1),ee.isSpriteMaterial&&tt.setValue(W,"center",te.center),tt.setValue(W,"modelViewMatrix",te.modelViewMatrix),tt.setValue(W,"normalMatrix",te.normalMatrix),tt.setValue(W,"modelMatrix",te.matrixWorld),ee.uniformsGroups!==void 0){let vt=ee.uniformsGroups;for(let Bt=0,Zn=vt.length;Bt<Zn;Bt++){let hi=vt[Bt];De.update(hi,Ut),De.bind(hi,Ut)}}return Ut}function On(E,X){E.ambientLightColor.needsUpdate=X,E.lightProbe.needsUpdate=X,E.sunLights.needsUpdate=X,E.sunLightShadows.needsUpdate=X,E.directionalLights.needsUpdate=X,E.directionalLightShadows.needsUpdate=X,E.pointLights.needsUpdate=X,E.pointLightShadows.needsUpdate=X,E.spotLights.needsUpdate=X,E.spotLightShadows.needsUpdate=X,E.rectAreaLights.needsUpdate=X,E.hemisphereLights.needsUpdate=X}function ka(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return q},this.setRenderTargetTextures=function(E,X,re){let ee=We.get(E);ee.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,ee.__autoAllocateDepthBuffer===!1&&(ee.__useRenderToTexture=!1),We.get(E.texture).__webglTexture=X,We.get(E.depthTexture).__webglTexture=ee.__autoAllocateDepthBuffer?void 0:re,ee.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,X){let re=We.get(E);re.__webglFramebuffer=X,re.__useDefaultFramebuffer=X===void 0},this.setRenderTarget=function(E,X=0,re=0){q=E,z=X,H=re;let ee=null,te=!1,Me=!1;if(E){let Re=We.get(E);if(Re.__useDefaultFramebuffer!==void 0){Se.bindFramebuffer(W.FRAMEBUFFER,Re.__webglFramebuffer),G.copy(E.viewport),se.copy(E.scissor),le=E.scissorTest,Se.viewport(G),Se.scissor(se),Se.setScissorTest(le),U=-1;return}else if(Re.__webglFramebuffer===void 0)Ge.setupRenderTarget(E);else if(Re.__hasExternalTextures)Ge.rebindTextures(E,We.get(E.texture).__webglTexture,We.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let je=E.depthTexture;if(Re.__boundDepthTexture!==je){if(je!==null&&We.has(je)&&(E.width!==je.image.width||E.height!==je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ge.setupDepthRenderbuffer(E)}}let Pe=E.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(Me=!0);let Be=We.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Be[X])?ee=Be[X][re]:ee=Be[X],te=!0):E.samples>0&&Ge.useMultisampledRTT(E)===!1?ee=We.get(E).__webglMultisampledFramebuffer:Array.isArray(Be)?ee=Be[re]:ee=Be,G.copy(E.viewport),se.copy(E.scissor),le=E.scissorTest}else G.copy(be).multiplyScalar(ie).floor(),se.copy(Ne).multiplyScalar(ie).floor(),le=oe;if(re!==0&&(ee=O),Se.bindFramebuffer(W.FRAMEBUFFER,ee)&&Se.drawBuffers(E,ee),Se.viewport(G),Se.scissor(se),Se.setScissorTest(le),te){let Re=We.get(E.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+X,Re.__webglTexture,re)}else if(Me){let Re=X;for(let Pe=0;Pe<E.textures.length;Pe++){let Be=We.get(E.textures[Pe]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+Pe,Be.__webglTexture,re,Re)}}else if(E!==null&&re!==0){let Re=We.get(E.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,Re.__webglTexture,re)}U=-1};function bi(E){let X=We.get(E);return(X.__readFormat!==E.format||X.__readType!==E.type)&&(X.__readFormat=E.format,X.__readType=E.type,X.__formatReadable=nt.textureFormatReadable(E.format),X.__typeReadable=nt.textureTypeReadable(E.type)),X}this.readRenderTargetPixels=function(E,X,re,ee,te,Me,Fe,Re=0){if(!(E&&E.isWebGLRenderTarget)){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pe=We.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Fe!==void 0&&(Pe=Pe[Fe],Array.isArray(Pe)&&(Pe=Pe[0])),Pe){Se.bindFramebuffer(W.FRAMEBUFFER,Pe);try{let Be=E.textures[Re],je=Be.format,st=Be.type;E.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Re);let ke=bi(Be);if(ke.__formatReadable===!1){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ke.__typeReadable===!1){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=E.width-ee&&re>=0&&re<=E.height-te&&W.readPixels(X,re,ee,te,de.convert(je),de.convert(st),Me)}finally{let Be=q!==null?We.get(q).__webglFramebuffer:null;Se.bindFramebuffer(W.FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(E,X,re,ee,te,Me,Fe,Re=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pe=We.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Fe!==void 0&&(Pe=Pe[Fe],Array.isArray(Pe)&&(Pe=Pe[0])),Pe)if(X>=0&&X<=E.width-ee&&re>=0&&re<=E.height-te){Se.bindFramebuffer(W.FRAMEBUFFER,Pe);let Be=E.textures[Re],je=Be.format,st=Be.type;E.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Re);let ke=bi(Be);if(ke.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ke.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let lt=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,lt),W.bufferData(W.PIXEL_PACK_BUFFER,Me.byteLength,W.STREAM_READ),W.readPixels(X,re,ee,te,de.convert(je),de.convert(st),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);let zt=q!==null?We.get(q).__webglFramebuffer:null;Se.bindFramebuffer(W.FRAMEBUFFER,zt);let Pt=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await Fp(W,Pt,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,lt),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,Me),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(lt),W.deleteSync(Pt),Me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,X=null,re=0){let ee=Math.pow(2,-re),te=Math.floor(E.image.width*ee),Me=Math.floor(E.image.height*ee),Fe=X!==null?X.x:0,Re=X!==null?X.y:0;Ge.setTexture2D(E,0),W.copyTexSubImage2D(W.TEXTURE_2D,re,0,0,Fe,Re,te,Me),Se.unbindTexture()},this.copyTextureToTexture=function(E,X,re=null,ee=null,te=0,Me=0){let Fe,Re,Pe,Be,je,st,ke,lt,zt,Pt=E.isCompressedTexture?E.mipmaps[Me]:E.image;if(re!==null)Fe=re.max.x-re.min.x,Re=re.max.y-re.min.y,Pe=re.isBox3?re.max.z-re.min.z:1,Be=re.min.x,je=re.min.y,st=re.isBox3?re.min.z:0;else{let tt=Math.pow(2,-te);Fe=Math.floor(Pt.width*tt),Re=Math.floor(Pt.height*tt),E.isDataArrayTexture?Pe=Pt.depth:E.isData3DTexture?Pe=Math.floor(Pt.depth*tt):Pe=1,Be=0,je=0,st=0}ee!==null?(ke=ee.x,lt=ee.y,zt=ee.z):(ke=0,lt=0,zt=0);let mt=de.convert(X.format),$t=de.convert(X.type),ze;X.isData3DTexture?(Ge.setTexture3D(X,0),ze=W.TEXTURE_3D):X.isDataArrayTexture||X.isCompressedArrayTexture?(Ge.setTexture2DArray(X,0),ze=W.TEXTURE_2D_ARRAY):(Ge.setTexture2D(X,0),ze=W.TEXTURE_2D),Se.activeTexture(W.TEXTURE0),Se.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,X.flipY),Se.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),Se.pixelStorei(W.UNPACK_ALIGNMENT,X.unpackAlignment);let ln=Se.getParameter(W.UNPACK_ROW_LENGTH),pt=Se.getParameter(W.UNPACK_IMAGE_HEIGHT),Un=Se.getParameter(W.UNPACK_SKIP_PIXELS),Ut=Se.getParameter(W.UNPACK_SKIP_ROWS),ci=Se.getParameter(W.UNPACK_SKIP_IMAGES);Se.pixelStorei(W.UNPACK_ROW_LENGTH,Pt.width),Se.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Pt.height),Se.pixelStorei(W.UNPACK_SKIP_PIXELS,Be),Se.pixelStorei(W.UNPACK_SKIP_ROWS,je),Se.pixelStorei(W.UNPACK_SKIP_IMAGES,st);let cn=E.isDataArrayTexture||E.isData3DTexture,gt=X.isDataArrayTexture||X.isData3DTexture;if(E.isDepthTexture){let tt=We.get(E),At=We.get(X),Lt=We.get(tt.__renderTarget),vt=We.get(At.__renderTarget);Se.bindFramebuffer(W.READ_FRAMEBUFFER,Lt.__webglFramebuffer),Se.bindFramebuffer(W.DRAW_FRAMEBUFFER,vt.__webglFramebuffer);for(let Bt=0;Bt<Pe;Bt++)cn&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,We.get(E).__webglTexture,te,st+Bt),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,We.get(X).__webglTexture,Me,zt+Bt)),W.blitFramebuffer(Be,je,Be+Fe,je+Re,ke,lt,ke+Fe,lt+Re,W.DEPTH_BUFFER_BIT,W.NEAREST);Se.bindFramebuffer(W.READ_FRAMEBUFFER,null),Se.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(te!==0||E.isRenderTargetTexture||We.has(E)){let tt=We.get(E),At=We.get(X);Se.bindFramebuffer(W.READ_FRAMEBUFFER,R),Se.bindFramebuffer(W.DRAW_FRAMEBUFFER,L);for(let Lt=0;Lt<Pe;Lt++)cn?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,tt.__webglTexture,te,st+Lt):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,tt.__webglTexture,te),gt?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,At.__webglTexture,Me,zt+Lt):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,At.__webglTexture,Me),te!==0?W.blitFramebuffer(Be,je,Be+Fe,je+Re,ke,lt,ke+Fe,lt+Re,W.COLOR_BUFFER_BIT,W.NEAREST):gt?W.copyTexSubImage3D(ze,Me,ke,lt,zt+Lt,Be,je,Fe,Re):W.copyTexSubImage2D(ze,Me,ke,lt,Be,je,Fe,Re);Se.bindFramebuffer(W.READ_FRAMEBUFFER,null),Se.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else gt?E.isDataTexture||E.isData3DTexture?W.texSubImage3D(ze,Me,ke,lt,zt,Fe,Re,Pe,mt,$t,Pt.data):X.isCompressedArrayTexture?W.compressedTexSubImage3D(ze,Me,ke,lt,zt,Fe,Re,Pe,mt,Pt.data):W.texSubImage3D(ze,Me,ke,lt,zt,Fe,Re,Pe,mt,$t,Pt):E.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,Me,ke,lt,Fe,Re,mt,$t,Pt.data):E.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,Me,ke,lt,Pt.width,Pt.height,mt,Pt.data):W.texSubImage2D(W.TEXTURE_2D,Me,ke,lt,Fe,Re,mt,$t,Pt);Se.pixelStorei(W.UNPACK_ROW_LENGTH,ln),Se.pixelStorei(W.UNPACK_IMAGE_HEIGHT,pt),Se.pixelStorei(W.UNPACK_SKIP_PIXELS,Un),Se.pixelStorei(W.UNPACK_SKIP_ROWS,Ut),Se.pixelStorei(W.UNPACK_SKIP_IMAGES,ci),Me===0&&X.generateMipmaps===!0&&X.mipmapsAutoUpdate===!0&&W.generateMipmap(ze),Se.unbindTexture()},this.initRenderTarget=function(E){We.get(E).__webglFramebuffer===void 0&&Ge.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Ge.setTextureCube(E,0):E.isData3DTexture?Ge.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Ge.setTexture2DArray(E,0):Ge.setTexture2D(E,0),Se.unbindTexture()},this.resetState=function(){z=0,H=0,q=null,Se.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=rt._getUnpackColorSpace()}};function Em(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new Ft;l.morphTargetsRelative=a;let c=0;for(let h=0;h<i.length;++h){let u=i[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0,u=[];for(let f=0;f<i.length;++f){let d=i[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=i[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Am(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let x=0;x<o[h].length;++x)d.push(o[h][x][f]);let p=Am(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function Am(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Xt(o,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<t;p++){let x=h.getComponent(f,p);a.setComponent(f+u,p,x)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function td(i,e){if(e===Tu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===to||e===wa){let t=i.getIndex();if(t===null){let r=[],o=i.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===to)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Rm(i){let e=new Map,t=new Map,n=i.clone();return Cm(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Cm(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Cm(i.children[n],e.children[n],t)}var Zc=class extends ti{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new ld(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new yd(t)}),this.register(function(t){return new vd(t)}),this.register(function(t){return new Md(t)}),this.register(function(t){return new dd(t)}),this.register(function(t){return new fd(t)}),this.register(function(t){return new pd(t)}),this.register(function(t){return new md(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new gd(t)}),this.register(function(t){return new ud(t)}),this.register(function(t){return new xd(t)}),this.register(function(t){return new _d(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new Kc(t,dt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Kc(t,dt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new bd(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Wn.extractUrlBase(e);o=Wn.resolveURL(c,this.path)}else o=Wn.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new os(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Dm){try{o[dt.KHR_BINARY_GLTF]=new Sd(e)}catch(u){s&&s(u);return}r=JSON.parse(o[dt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Id(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case dt.KHR_MATERIALS_UNLIT:o[u]=new od;break;case dt.KHR_DRACO_MESH_COMPRESSION:o[u]=new wd(r,this.dracoLoader);break;case dt.KHR_TEXTURE_TRANSFORM:o[u]=new Td;break;case dt.KHR_MESH_QUANTIZATION:o[u]=new Ad;break;default:f.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function nM(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Gt(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var dt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},rd=class{constructor(e){this.parser=e,this.name=dt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new He(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],hn);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Qs(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new pi(h),c.distance=u;break;case"spot":c=new pa(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Ui(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},od=class{constructor(){this.name=dt.KHR_MATERIALS_UNLIT}getMaterialType(){return Vt}extendParams(e,t,n){let s=[];e.color=new He(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],hn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Rt))}return Promise.all(s)}},ad=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},ld=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Le(r,r)}return Promise.all(s)}},cd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},hd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},ud=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},dd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_SHEEN}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new He(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],hn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Rt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},fd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},pd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_VOLUME}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new He().setRGB(r[0],r[1],r[2],hn),Promise.all(s)}},md=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_IOR}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},gd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new He().setRGB(r[0],r[1],r[2],hn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Rt)),Promise.all(s)}},_d=class{constructor(e){this.parser=e,this.name=dt.EXT_MATERIALS_BUMP}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},xd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Tn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},yd=class{constructor(e){this.parser=e,this.name=dt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},vd=class{constructor(e){this.parser=e,this.name=dt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Md=class{constructor(e){this.parser=e,this.name=dt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Kc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(d){return d.buffer}):o.ready.then(function(){let d=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(d),h,u,f,s.mode,s.filter),d})})}else return null}},bd=class{constructor(e){this.name=dt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==ri.TRIANGLES&&c.mode!==ri.TRIANGLE_STRIP&&c.mode!==ri.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let p of u){let x=new Qe,g=new F,m=new Hn,y=new F(1,1,1),M=new qs(p.geometry,p.material,f);for(let b=0;b<f;b++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,b),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,b),l.SCALE&&y.fromBufferAttribute(l.SCALE,b),M.setMatrixAt(b,x.compose(g,m,y));let v=null;for(let b in l)if(b==="_COLOR_0"){let w=l[b];M.instanceColor=new es(w.array,w.itemSize,w.normalized)}else if(b!=="TRANSLATION"&&b!=="ROTATION"&&b!=="SCALE"){if(v===null){let _=M.geometry;v=new Ft,v.name=_.name;for(let S in _.attributes)v.setAttribute(S,_.attributes[S]);for(let S in _.morphAttributes)v.morphAttributes[S]=_.morphAttributes[S];_.index!==null&&v.setIndex(_.index),v.morphTargetsRelative=_.morphTargetsRelative;for(let S of _.groups)v.addGroup(S.start,S.count,S.materialIndex);_.boundingBox!==null&&(v.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(v.boundingSphere=_.boundingSphere.clone()),v.drawRange.start=_.drawRange.start,v.drawRange.count=_.drawRange.count,v.userData=Object.assign({},_.userData),M.geometry=v}let w=l[b];v.setAttribute(b,new es(w.array,w.itemSize,w.normalized))}kt.prototype.copy.call(M,p),this.parser.assignFinalMaterial(M),d.push(M)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},Dm="glTF",Ia=12,Im={JSON:1313821514,BIN:5130562},Sd=class{constructor(e){this.name=dt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ia),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Dm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Ia,r=new DataView(e,Ia),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===Im.JSON){let c=new Uint8Array(e,Ia+o,a);this.content=n.decode(c)}else if(l===Im.BIN){let c=Ia+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},wd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=dt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=Rd[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Rd[h]||h.toLowerCase();if(o[h]!==void 0){let f=n.accessors[e.attributes[h]],d=so[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(d){for(let p in d.attributes){let x=d.attributes[p],g=l[p];g!==void 0&&(x.normalized=g)}u(d)},a,c,hn,f)})})}},Td=class{constructor(){this.name=dt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Ad=class{constructor(){this.name=dt.KHR_MESH_QUANTIZATION}},jc=class extends Li{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=s-t,u=(n-t)/h,f=u*u,d=f*u,p=e*c,x=p-c,g=-2*d+3*f,m=d-f,y=1-g,M=m-f+u;for(let v=0;v!==a;v++){let b=o[x+v+a],w=o[x+v+l]*h,_=o[p+v+a],S=o[p+v]*h;r[v]=y*b+M*w+g*_+m*S}return r}},iM=new Hn,Ed=class extends jc{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return iM.fromArray(r).normalize().toArray(r),r}},ri={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},so={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Pm={9728:qt,9729:tn,9984:ic,9985:Qr,9986:ir,9987:ii},Lm={33071:Jn,33648:Nr,10497:bs},nd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Rd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Rs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},sM={CUBICSPLINE:void 0,LINEAR:Ws,STEP:Vs},id={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function rM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new js({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ni})),i.DefaultMaterial}function or(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Ui(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function oM(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function aM(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function lM(i){let e,t=i.extensions&&i.extensions[dt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+sd(t.attributes):e=i.indices+":"+sd(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+sd(i.targets[n]);return e}function sd(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Cd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function cM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var hM=new Qe,Id=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new nM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?(this.textureLoader=new ua(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ma(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new os(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return or(r,a,s),Ui(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[dt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Wn.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=nd[s.type],a=so[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new Xt(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=nd[s.type],c=so[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,x,g;if(d&&d!==u){let m=Math.floor(f/d),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+m+":"+s.count,M=t.cache.get(y);M||(x=new c(a,m*d,s.count*d/h),M=new Qi(x,d/h),t.cache.add(y,M)),g=new Ci(M,l,f%d/h,p)}else a===null?x=new c(s.count*l):x=new c(a,f,s.count*l),g=new Xt(x,l,p);if(s.sparse!==void 0){let m=nd.SCALAR,y=so[s.sparse.indices.componentType],M=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,b=new y(o[1],M,s.sparse.count*m),w=new c(o[2],v,s.sparse.count*l);a!==null&&(g=new Xt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let _=0,S=b.length;_<S;_++){let A=b[_];if(g.setX(A,w[_*l]),l>=2&&g.setY(A,w[_*l+1]),l>=3&&g.setZ(A,w[_*l+2]),l>=4&&g.setW(A,w[_*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return h.magFilter=Pm[f.magFilter]||tn,h.minFilter=Pm[f.minFilter]||ii,h.wrapS=Lm[f.wrapS]||bs,h.wrapT=Lm[f.wrapT]||bs,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==qt&&h.minFilter!==tn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=n.getDependency("bufferView",o.bufferView).then(function(f){return new Promise(function(d,p){t.parse(f,d,p)})});else{if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(f){c=!0;let d=new Blob([f],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(f){return new Promise(function(d,p){let x=d;t.isImageBitmapLoader===!0&&(x=function(g){let m=new nn(g);m.needsUpdate=!0,d(m)}),t.load(Wn.resolveURL(f,r.path),x,void 0,p)})})}let u=h.then(function(f){return c===!0&&a.revokeObjectURL(l),Ui(f,o),f.userData.mimeType=o.mimeType||cM(o.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[dt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[dt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[dt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Wr,mn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Vr,mn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return js}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[dt.KHR_MATERIALS_UNLIT]){let u=s[dt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new He(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],hn),a.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,Rt)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=_n);let h=r.alphaMode||id.OPAQUE;if(h===id.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===id.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Vt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Le(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Vt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Vt){let u=r.emissiveFactor;a.emissive=new He().setRGB(u[0],u[1],u[2],hn)}return r.emissiveTexture!==void 0&&o!==Vt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Rt)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),Ui(u,r),t.associations.set(u,{materials:e}),r.extensions&&or(s,u,r),u})}createUniqueName(e){let t=Nt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[dt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return Nm(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=lM(c),u=s[h];if(u)o.push(u.promise);else{let f;c.extensions&&c.extensions[dt.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=Nm(new Ft,c,t),c.mode===ri.TRIANGLE_STRIP?f=f.then(d=>td(d,wa)):c.mode===ri.TRIANGLE_FAN&&(f=f.then(d=>td(d,to))),s[h]={primitive:c,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?rM(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,p=h.length;d<p;d++){let x=h[d],g=o[d],m,y=c[d];if(g.mode===ri.TRIANGLES||g.mode===ri.TRIANGLE_STRIP||g.mode===ri.TRIANGLE_FAN||g.mode===void 0){let M=r.isSkinnedMesh===!0,v=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");M&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=M&&v?new Wo(x,y):new _t(x,y),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(g.mode===ri.LINES)m=new qo(x,y);else if(g.mode===ri.LINE_STRIP)m=new Ys(x,y);else if(g.mode===ri.LINE_LOOP)m=new Yo(x,y);else if(g.mode===ri.POINTS)m=new $o(x,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&aM(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),Ui(m,r),g.extensions&&or(s,m,g),t.assignFinalMaterial(m),u.push(m)}for(let d=0,p=u.length;d<p;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&or(s,u[0],r),u[0];let f=new Je;r.extensions&&or(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,p=u.length;d<p;d++)f.add(u[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new en(Gc.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new mi(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Ui(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let f=new Qe;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Xo(a,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let d=s.channels[u],p=s.samplers[d.sampler],x=d.target,g=x.node,m=s.parameters!==void 0?s.parameters[p.input]:p.input,y=s.parameters!==void 0?s.parameters[p.output]:p.output;x.node!==void 0&&(o.push(this.getDependency("node",g)),a.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",y)),c.push(p),h.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],p=u[2],x=u[3],g=u[4],m=[];for(let M=0,v=f.length;M<v;M++){let b=f[M],w=d[M],_=p[M],S=x[M],A=g[M];if(b===void 0)continue;b.updateMatrix&&b.updateMatrix();let C=n._createAnimationTracks(b,w,_,S,A);if(C)for(let P=0;P<C.length;P++)m.push(C[P])}let y=new ha(r,void 0,m);return Ui(y,s),y})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,hM)});for(let d=0,p=u.length;d<p;d++)h.add(u[d]);if(h.userData.pivot!==void 0&&u.length>0){let d=h.userData.pivot,p=u[0];h.pivot=new F().fromArray(d),h.position.x-=d[0],h.position.y-=d[1],h.position.z-=d[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new Hr:c.length>1?h=new Je:c.length===1?h=c[0]:h=new kt,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),Ui(h,r),r.extensions&&or(n,h,r),r.matrix!==void 0){let u=new Qe;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Je;n.name&&(r.name=s.createUniqueName(n.name)),Ui(r,n),n.extensions&&or(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++){let f=l[h];f.parent!==null?r.add(Rm(f)):r.add(f)}let c=h=>{let u=new Map;for(let[f,d]of s.associations)(f instanceof mn||f instanceof nn)&&u.set(f,d);return h.traverse(f=>{let d=s.associations.get(f);d!=null&&u.set(f,d)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}Rs[r.path]===Rs.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let h;switch(Rs[r.path]){case Rs.weights:h=is;break;case Rs.rotation:h=ss;break;case Rs.translation:case Rs.scale:h=As;break;default:switch(n.itemSize){case 1:h=is;break;case 2:case 3:default:h=As;break}break}let u=s.interpolation!==void 0?sM[s.interpolation]:Ws,f=this._getArrayFromAccessor(n);for(let d=0,p=l.length;d<p;d++){let x=new h(l[d]+"."+Rs[r.path],t.array,f,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),o.push(x)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Cd(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof ss?Ed:jc;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function uM(i,e,t){let n=e.attributes,s=new wn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new F(l[0],l[1],l[2]),new F(c[0],c[1],c[2])),a.normalized){let h=Cd(so[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new F,l=new F;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,p=f.max;if(d!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(p[2]))),f.normalized){let x=Cd(so[f.componentType]);l.multiplyScalar(x)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Cn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Nm(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=Rd[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return rt.workingColorSpace!==hn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${rt.workingColorSpace}" not supported.`),Ui(i,e),uM(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?oM(i,e.targets,t):i})}var Pd=new WeakMap,dM=new URL("../libs/draco/draco_decoder.wasm",import.meta.url).toString(),fM=new URL("../libs/draco/draco_wasm_wrapper.js",import.meta.url).toString(),pM=new URL("../libs/draco/draco_decoder.js",import.meta.url).toString(),Dw={js:new URL("../libs/draco/gltf/draco_wasm_wrapper.js",import.meta.url).toString(),wasm:new URL("../libs/draco/gltf/draco_decoder.wasm",import.meta.url).toString()},Jc=class extends ti{constructor(e){super(e),this.decoderPaths={js:fM,wasm:dM,dep_js:pM},this.decoderConfig={},this.decoderBinary=null,this.decoderPending=null,this.workerLimit=4,this.workerPool=[],this.workerNextTaskID=1,this.workerSourceURL="",this.defaultAttributeIDs={position:"POSITION",normal:"NORMAL",color:"COLOR",uv:"TEX_COORD"},this.defaultAttributeTypes={position:"Float32Array",normal:"Float32Array",color:"Float32Array",uv:"Float32Array"}}setDecoderPath(e){let{decoderPaths:t}=this;return typeof e=="object"?(t.js=e.js,t.wasm=e.wasm,t.dep_js=null):(t.js=Wn.resolveURL("draco_wasm_wrapper.js",e),t.wasm=Wn.resolveURL("draco_decoder.wasm",e),t.dep_js=Wn.resolveURL("draco_decoder.js",e)),this}setDecoderConfig(e){return console.warn("THREE.DRACOLoader: setDecoderConfig to has been deprecated and will be removed in r194."),this.decoderConfig=e,this}setWorkerLimit(e){return this.workerLimit=e,this}load(e,t,n,s){let r=new os(this.manager);r.setPriority(this.priority),r.setCache(this.cache),r.setPath(this.path),r.setResponseType("arraybuffer"),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials),r.load(e,o=>{this.parse(o,t,s)},n,s)}parse(e,t,n=()=>{}){this.decodeDracoFile(e,t,null,null,Rt,n).catch(n)}decodeDracoFile(e,t,n,s,r=hn,o=()=>{}){let a={attributeIDs:n||this.defaultAttributeIDs,attributeTypes:s||this.defaultAttributeTypes,useUniqueIDs:!!n,vertexColorSpace:r};return this.decodeGeometry(e,a).then(t).catch(o)}decodeGeometry(e,t){let n=JSON.stringify(t);if(Pd.has(e)){let l=Pd.get(e);if(l.key===n)return l.promise;if(e.byteLength===0)throw new Error("THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred.")}let s,r=this.workerNextTaskID++,o=e.byteLength,a=this._getWorker(r,o).then(l=>(s=l,new Promise((c,h)=>{s._callbacks[r]={resolve:c,reject:h},s.postMessage({type:"decode",id:r,taskConfig:t,buffer:e},[e])}))).then(l=>this._createGeometry(l.geometry));return a.catch(()=>!0).then(()=>{s&&r&&this._releaseTask(s,r)}),Pd.set(e,{key:n,promise:a}),a}_createGeometry(e){let t=new Ft;e.index&&t.setIndex(new Xt(e.index.array,1));for(let n=0;n<e.attributes.length;n++){let{name:s,array:r,itemSize:o,stride:a,vertexColorSpace:l}=e.attributes[n],c;if(o===a)c=new Xt(r,o);else{let h=new Qi(r,a);c=new Ci(h,o,0)}s==="color"&&(this._assignVertexColorSpace(c,l),c.normalized=!(r instanceof Float32Array)),t.setAttribute(s,c)}return t}_assignVertexColorSpace(e,t){if(t!==Rt)return;let n=new He;for(let s=0,r=e.count;s<r;s++)n.fromBufferAttribute(e,s),rt.colorSpaceToWorking(n,Rt),e.setXYZ(s,n.r,n.g,n.b)}_loadLibrary(e,t){let n=new os(this.manager);return n.setPriority(this.priority),n.setCache(this.cache),n.setResponseType(t),n.setWithCredentials(this.withCredentials),new Promise((s,r)=>{n.load(e,s,void 0,r)})}preload(){return this._initDecoder(),this}_initDecoder(){if(this.decoderPending)return this.decoderPending;let e=typeof WebAssembly!="object"||this.decoderConfig.type==="js",t=[],{decoderPaths:n}=this;if(e){if(n.dep_js===null)throw new Error("THREE.DRACOLoader: WebAssembly is required when using a custom decoder paths.");t.push(this._loadLibrary(n.dep_js,"text"))}else t.push(this._loadLibrary(n.js,"text")),t.push(this._loadLibrary(n.wasm,"arraybuffer"));return this.decoderPending=Promise.all(t).then(s=>{let r=s[0];e||(this.decoderConfig.wasmBinary=s[1]);let o=mM.toString(),a=["/* draco decoder */",r,"","/* worker */",o.substring(o.indexOf("{")+1,o.lastIndexOf("}"))].join(`
`);this.workerSourceURL=URL.createObjectURL(new Blob([a]))}),this.decoderPending}_getWorker(e,t){return this._initDecoder().then(()=>{if(this.workerPool.length<this.workerLimit){let s=new Worker(this.workerSourceURL);s._callbacks={},s._taskCosts={},s._taskLoad=0,s.postMessage({type:"init",decoderConfig:this.decoderConfig}),s.onmessage=function(r){let o=r.data;switch(o.type){case"decode":s._callbacks[o.id].resolve(o);break;case"error":s._callbacks[o.id].reject(o);break;default:console.error('THREE.DRACOLoader: Unexpected message, "'+o.type+'"')}},this.workerPool.push(s)}else this.workerPool.sort(function(s,r){return s._taskLoad>r._taskLoad?-1:1});let n=this.workerPool[this.workerPool.length-1];return n._taskCosts[e]=t,n._taskLoad+=t,n})}_releaseTask(e,t){e._taskLoad-=e._taskCosts[t],delete e._callbacks[t],delete e._taskCosts[t]}debug(){console.log("Task load: ",this.workerPool.map(e=>e._taskLoad))}dispose(){for(let e=0;e<this.workerPool.length;++e)this.workerPool[e].terminate();return this.workerPool.length=0,this.workerSourceURL!==""&&URL.revokeObjectURL(this.workerSourceURL),this}};function mM(){let i,e;onmessage=function(o){let a=o.data;switch(a.type){case"init":i=a.decoderConfig,e=new Promise(function(h){i.onModuleLoaded=function(u){h({draco:u})},DracoDecoderModule(i)});break;case"decode":let l=a.buffer,c=a.taskConfig;e.then(h=>{let u=h.draco,f=new u.Decoder;try{let d=t(u,f,new Int8Array(l),c),p=d.attributes.map(x=>x.array.buffer);d.index&&p.push(d.index.array.buffer),self.postMessage({type:"decode",id:a.id,geometry:d},p)}catch(d){console.error(d),self.postMessage({type:"error",id:a.id,error:d.message})}finally{u.destroy(f)}});break}};function t(o,a,l,c){let h=c.attributeIDs,u=c.attributeTypes,f,d,p=a.GetEncodedGeometryType(l);if(p===o.TRIANGULAR_MESH)f=new o.Mesh,d=a.DecodeArrayToMesh(l,l.byteLength,f);else if(p===o.POINT_CLOUD)f=new o.PointCloud,d=a.DecodeArrayToPointCloud(l,l.byteLength,f);else throw new Error("THREE.DRACOLoader: Unexpected geometry type.");if(!d.ok()||f.ptr===0)throw new Error("THREE.DRACOLoader: Decoding failed: "+d.error_msg());let x={index:null,attributes:[]};for(let g in h){let m=self[u[g]],y,M;if(c.useUniqueIDs)M=h[g],y=a.GetAttributeByUniqueId(f,M);else{if(M=a.GetAttributeId(f,o[h[g]]),M===-1)continue;y=a.GetAttribute(f,M)}let v=s(o,a,f,g,m,y);g==="color"&&(v.vertexColorSpace=c.vertexColorSpace),x.attributes.push(v)}return p===o.TRIANGULAR_MESH&&(x.index=n(o,a,f)),o.destroy(f),x}function n(o,a,l){let h=l.num_faces()*3,u=h*4,f=o._malloc(u);a.GetTrianglesUInt32Array(l,u,f);let d=new Uint32Array(o.HEAPF32.buffer,f,h).slice();return o._free(f),{array:d,itemSize:1}}function s(o,a,l,c,h,u){let f=l.num_points(),d=u.num_components(),p=r(o,h),x=d*h.BYTES_PER_ELEMENT,g=Math.ceil(x/4)*4,m=g/h.BYTES_PER_ELEMENT,y=f*x,M=f*g,v=o._malloc(y);a.GetAttributeDataArrayForAllPoints(l,u,p,y,v);let b=new h(o.HEAPF32.buffer,v,y/h.BYTES_PER_ELEMENT),w;if(x===g)w=b.slice();else{w=new h(M/h.BYTES_PER_ELEMENT);let _=0;for(let S=0;S<f;S++){for(let A=0;A<d;A++)w[_+A]=b[S*d+A];_+=m}}return o._free(v),{name:c,count:f,itemSize:d,array:w,stride:m}}function r(o,a){switch(a){case Float32Array:return o.DT_FLOAT32;case Int8Array:return o.DT_INT8;case Int16Array:return o.DT_INT16;case Int32Array:return o.DT_INT32;case Uint8Array:return o.DT_UINT8;case Uint16Array:return o.DT_UINT16;case Uint32Array:return o.DT_UINT32}}}function Om(i,e,t){let n=[],s=new F,r=new F;for(let o of i.children){let a=o.name.startsWith("idle_"),l=o.name.startsWith("detail_");if(!a&&!l&&!/^(chunk_|bld_|dock|boat|guide)/.test(o.name))continue;let c=new wn().setFromObject(o);c.getCenter(s);let h=[];o.traverse(u=>{u.castShadow&&h.push(u)}),n.push({node:o,idle:a,y:o.position.y,yaw:o.rotation.y,meshes:h,x:s.x,z:s.z,radius:c.getSize(r).length()/2,range:l?12:a?17:32})}return(o,a,l,c)=>{let h=Math.round(o.x/4)*4,u=Math.round(o.z/4)*4;e.target.position.set(h,0,u),e.position.set(h-9,20,u+12);for(let f of n){let d=Math.hypot(f.x-o.x,f.z-o.z)-f.radius;if(f.node.visible=d<f.range*Math.max(1,a)||c&&f.node.name==="boat",!!f.node.visible){for(let p of f.meshes)p.castShadow=d<16;if(f.idle&&!t){let p=l*2+f.x;f.node.position.y=f.y+.105*Math.max(0,Math.sin(p))**5,f.node.rotation.y=f.yaw+.28*Math.sin(p*.6)}}}}}function Um(i,e,t,n,s,r,o){let{two:a}=s,l=i.app("map"),c=document.createElement("section"),h=a("Island map","Mapa de la isla");l.dataset.mapOpen="";let u=document.createElement("button");u.className="isl-compass",u.type="button",u.setAttribute("aria-label",h),u.append(l.querySelector("svg").cloneNode(!0));function f(b){b?b.append(u):u.remove()}let d=document.createElement("button");d.type="button",d.className="village-run",d.setAttribute("aria-pressed","false"),d.textContent=a("Always run","Correr siempre"),d.onclick=()=>d.setAttribute("aria-pressed",String(d.getAttribute("aria-pressed")!=="true"));let p=Math.max((e.coast||e.radius)+6,e.dock[1][1]+1),x=b=>(50+b*50/p).toFixed(2)+"%",g=e.tiers?["cottage","boat"]:[...Object.keys(t),"boat"],m=g.map(b=>b==="boat"?"Ecocat":b==="cottage"?a("House","Casa"):t[b].name),y=["#ba4756","#3565b0","#7d51a9","#17765f","#ac5a2b","#24617a"],M=e.bounds?`polygon points="${e.bounds.join(" ")}"`:`circle r="${e.radius}"`;c.className="village-map phone-view",c.hidden=!0,c.setAttribute("aria-label",h),c.innerHTML=`<div class="village-plan">
    <svg viewBox="${-p} ${-p} ${p*2} ${p*2}" aria-hidden="true">
      <${M} fill="#9dd184" stroke="#ffdc99" stroke-width="2"/>
      <g fill="none" stroke="#fff1c9" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
      ${(e.streets||[]).map(b=>`<polyline points="${b.join(" ")}"/>`).join("")}</g>
      <polyline points="${e.dock.join(" ")}" stroke="#a76c4c" stroke-width="2"/>
    </svg>
    ${g.map((b,w)=>{let[_,S]=b==="boat"?e.dock[1]:b==="cottage"?[0,-2.5]:e.buildings[t[b].bld||b].pos;return`<button data-trip="${b}" aria-label="${m[w]}" style="--stop:${y[w]};--x:${x(_)};--y:${x(S)}">${w+1}</button>`}).join("")}
    <span></span>
  </div>
  <p>${a("Choose a stop","Elige un lugar")}</p>
  <nav>${g.map((b,w)=>`<button data-trip="${b}"><i style="--stop:${y[w]}">${w+1}</i>${m[w]}</button>`).join("")}</nav>`,e.coast&&c.append(d);let v=c.querySelector("span");return l.onclick=u.onclick=()=>{v.style.left=x(n.position.x),v.style.top=x(n.position.z);for(let b of c.querySelectorAll("[data-trip]"))b.setAttribute("aria-current",String(b.dataset.trip===o()));i.panel(c,l,h),c.scrollTop=0},c.onclick=b=>{let w=b.target.closest("[data-trip]");w&&(i.close(),r(w.dataset.trip))},{moveCompass:f,get run(){return d.getAttribute("aria-pressed")==="true"}}}function Fm(i,e,t){let[n,s,r,o]={en:[9103322,6663917,14283775,13428147],home:[7726284,5545695,12839679,12969390],geo:[5825475,3383259,16773847,16766125],es:[6349023,5085414,16769242,16569274]}[i],a=[],l=[],c=[],h=72,u=2*Math.PI,f=[[.1,n],[e,12255210],[e+2,n],[e+9,s],[Math.max(32,e+16),9095410],[Math.max(65,e+40),r],[220,r]];for(let[O,R]of f){let L=new He(R);for(let z=0;z<h;z++){let H=u*z/h,q=O*(1+.025*Math.sin(H*7)+.04*Math.cos(H*3)),U=a.length/3,V=z===h-1?U-z:U+1;a.push(q*Math.cos(H),-.9,q*Math.sin(H)),l.push(L.r,L.g,L.b),U>=h&&c.push(U-h,V,U,U-h,V-h,V)}}let d=new Ft;d.setAttribute("position",new ut(a,3)),d.setAttribute("color",new ut(l,3)),d.setIndex(c),d.computeVertexNormals();let p=new _t(d,new gn({vertexColors:!0}));p.receiveShadow=!0;let x=[],g=[],m=[],y=[],M=new He,v,b,w;function _(O,R,L,z,H){v=[O,R,L],b=H,w=z}function S(O,...R){M.set(O);for(let L=2;L<R.length;L++){x.push(...R[0],...R[L-1],...R[L]);for(let z=0;z<3;z++)g.push(...v),m.push(M.r,M.g,M.b),y.push(w,b)}}for(let O=0;O<235;O++){let R=O*2.4,L=e+1.1+19*(O*137%235/235);_(Math.cos(R)*L,-.86,Math.sin(R)*L,0,O*4.2);let z=.23+.22*Math.sin(O)**2;S(O%3?13959167:11462655,[-z,0,0],[0,0,-.07],[z,0,0],[0,0,.07]),O%7===0&&S(16777215,[0,0,-.27],[.068,0,0],[0,0,.27],[-.068,0,0])}if(i!=="home")for(let O=0;O<144;O++){let R=u*O/144,L=e+.36+.25*Math.sin(7*R)+.21*Math.cos(3*R);_(L*Math.cos(R),-.85,L*Math.sin(R),1,R);let z=(H,q)=>[(L+q)*Math.cos(R+H)-v[0],0,(L+q)*Math.sin(R+H)-v[2]];S(O%4?16252927:13369339,z(-.023,-.69),z(.023,-.69),z(.023,0),z(0,.07),z(-.023,0))}for(let[O,R]of[[-2.7,2.5],[3.2,-2.2],[-2.8,-3.1],[3.6,4.5]]){_(O,.89,R,2,O+R);for(let L of[-1,1])S(O<0?16742553:16757279,[0,0,0],[.13*L,.04,-.155],[.19*L,.06,-.052],[.12*L,0,.05]),S(16772255,[0,0,0],[.13*L,0,.02],[.105*L,.036,.124],[.05*L,0,.1])}for(let O=0;O<3;O++){_(-1.5+O*1.54,2.35+O*.28,-e-3-Math.abs(O-1),3,O*.71);for(let R of[-1,1])S(16776692,[0,0,0],[.21*R,.13,0],[.48*R,.08,.06],[.2*R,.065,.105],[0,0,.12]),S(6456750,[.41*R,.098,.045],[.53*R,.047,.105],[.36*R,.055,.088])}if(i==="home"||i==="en")for(let O=0;O<5;O++){i==="home"?_(1.04,3.93,-4.19,4,O/5):_(t[0]-1.2,4.1,t[1]-.5,4,O/5);let R=[];for(let L=0;L<9;L++){let z=u*L/9;R.push([.21*Math.cos(z),.16*Math.sin(z),-.14*Math.sin(z)])}S(16775660,...R)}for(let O=0;e<=15&&O<45;O++){let R=O*2.4,L=e-1.6-O%3*.47,z=L*Math.cos(R),H=L*Math.sin(R);if(!(H>0&&Math.abs(z-2)<1.6)){_(z,.012,H,5,z*.95+H*.38);for(let q of[-1,0,1])S(q===0?7584355:8243566,[q*.06-.038,0,0],[q*.06+.038,0,0],[q*.19,.34-Math.abs(q)*.1,-.044])}}let A=new Ft;A.setAttribute("position",new ut(x,3)),A.setAttribute("anchor",new ut(g,3)),A.setAttribute("color",new ut(m,3)),A.setAttribute("motion",new ut(y,2));let C={value:0},P=new Vt({vertexColors:!0,side:_n});P.onBeforeCompile=O=>{O.uniforms.tide=C,O.vertexShader=`attribute vec3 anchor;
      attribute vec2 motion;
      uniform float tide;
      `+O.vertexShader.replace("#include <begin_vertex>",`
        float p = motion.y;
        vec3 q = position;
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
      `)};let B=new _t(A,P);return B.frustumCulled=!1,p.add(B),{sea:p,clock:C,haze:r,bounce:o}}function Bm(i){let e=Math.min(devicePixelRatio||1,2),t=e,n=0,s=0,r=-1/0;return i.setPixelRatio(t),i.shadowMap.autoUpdate=!1,(o,a,l)=>{if(e>1.25&&a>0&&(n=a>.042?n+1:0,s=a<.022?s+1:0,n>=8||s>=120)){let c=n?Math.max(1.25,t-.5):Math.min(e,t+.25);c!==t&&i.setPixelRatio(t=c),n=s=0}(l||o-r>=250)&&(i.shadowMap.needsUpdate=!0,r=o)}}var ar={rect:[-5,-4.5,5,4.5],door:[-3.65,2.25],colliders:[[-5,2.25,.73]],window:[-.85,-4.5,2.08],wallpaper:"#ffcfad"};var Qc=new F(0,0,-1.18),La=new F(ar.door[0],0,ar.door[1]),Pa=.62;function km(i,e,t){let n=i.getObjectByName("boards"),s=i.getObjectByName("outside"),r=i.getObjectByName("storybook");r.visible=!1;let o=[];i.traverse(d=>{if(!d.isMesh)return;let p=n.getObjectById(d.id)?"floor":d.material.name==="m"+ar.wallpaper?"wall":null;p&&o.push({type:p,material:d.material,base:d.material.color.clone()})});function a(){for(let{type:d,material:p,base:x}of o){let g=e.get(t[d]);p.color.copy(x),g?.finish===d&&(p.color.set(g.color),d==="floor"&&p.color.multiplyScalar(.68+x.g*.64))}}a();let l=new pi(16772028,5.5,6,1.5);l.position.set(ar.window[0],2.9,ar.window[1]+1.1),i.add(l);let c=new mi(-1,1,1,-1,.1,100),h=new F,u=new F(Math.sin(Pa),.82,Math.cos(Pa)).multiplyScalar(18);function f(d,p,x,g,m){let y=m?12:56,M=m||98,v=Math.max(14.85/d,12.85/Math.max(p*.55,p-y-M))*x;c.left=-d*v/2,c.right=-c.left,c.top=(p+y-M)*v/2,c.bottom=c.top-p*v,c.updateProjectionMatrix(),h.set(0,2.16,0);let b=m?1:Math.max(0,1-x)*1.25;h.x=g.x*b,h.z=g.z*b,c.position.copy(h).add(u),c.lookAt(h)}return{root:i,layout:ar,boards:n,exit:s,book:r,camera:c,frame:f,paint:a}}function zm(i,e,t,n){let r=Math.ceil(Math.max(i.coast,i.dock[1][1])/.4)+3,o=2*r+1,a=o*o,l=(m,y)=>(Math.round(y/.4)+r)*o+Math.round(m/.4)+r,c=m=>(m%o-r)*.4,h=m=>(Math.floor(m/o)-r)*.4,u=new Uint8Array(a),f=new Int32Array(a),d=new Int32Array(a);u.fill(1);let p=i.bounds;for(let m=1;m<o-1;++m){let y=(m-r)*.4,M=[];if(p){let _=p.at(-1);for(let S of p)_[1]>y!=S[1]>y&&M.push(_[0]+(y-_[1])*(S[0]-_[0])/(S[1]-_[1])),_=S;M.sort((S,A)=>S-A)}else if(Math.abs(y)<=i.radius){let _=Math.sqrt(i.radius**2-y**2);M.push(-_,_)}let v=m*o+r;for(let _=0;_<M.length;_+=2){let S=Math.ceil(M[_]/.4),A=Math.floor(M[_+1]/.4);u.fill(0,v+S,v+A+1)}let[b,w]=i.dock[0];if(y>=w-1)for(let _=l(b-1,y);_<=l(b+1,y);++_)t(c(_),y)&&(u[_]=0)}for(let{x:m,z:y,r:M}of e){let v=Math.ceil((M+.05)/.4),b=l(m,y);for(let w=-v;w<=v;++w)for(let _=-v;_<=v;++_){let S=b+w*o+_;(c(S)-m)**2+(h(S)-y)**2<(M+.05)**2&&(u[S]=1)}}function x(m,y){let M=y.x-m.x,v=y.z-m.z,b=M*M+v*v||1e-9;for(let w of e){let _=w.x-m.x,S=w.z-m.z,A=Math.max(0,Math.min(1,(_*M+S*v)/b));if((_-M*A)**2+(S-v*A)**2<w.r**2-1e-6)return!1}if(i.bounds||Math.max(m.z,y.z)>=i.dock[0][1]-1){let w=Math.ceil(Math.sqrt(b)/.12);for(let _=1;_<w;++_)if(!t(m.x+M*_/w,m.z+v*_/w))return!1}return!0}let g=[1,-1,o,-o,o+1,o-1,-o+1,-o-1];return(m,y)=>{let M=n(y.x,y.z);if(M&&x(m,y))return[y];let v=l(m.x,m.z);f.fill(-1),d[0]=f[v]=v;let b=1,w=v,_=1/0;for(let C=0;C<b;++C){let P=d[C],B=(c(P)-y.x)**2+(h(P)-y.z)**2;if(B<_&&(_=B,w=P),B<.09)break;for(let O of g){let R=P+O;if(!(u[R]||f[R]!==-1)){if(Math.abs(O)>1&&Math.abs(O)!==o){let L=O>0?o:-o;if(u[P+L]||u[R-L])continue}f[R]=P,d[b++]=R}}}let S=[],A=C=>C===v?m:new F(c(C),0,h(C));for(M&&_<.25&&x(y,A(w))&&S.push(y);w!==v;){let C=A(w);for(S.push(C),w=f[w];w!==v&&x(C,A(f[w]));)w=f[w]}return S}}function eh(i,e,[[t,n],[s,r]]){let o=s-t,a=r-n,l=Math.max(0,Math.min(1,((i-t)*o+(e-n)*a)/(o*o+a*a||1)));return Math.hypot(i-t-l*o,e-n-l*a)}function Na(i,e,t){let n=i.approach?[i.approach,i.dock[1]]:i.dock,s=t?.bounds||i.bounds,r=s?.map((d,p)=>[d,s[(p+1)%s.length]]),o=i.coast&&r&&Math.min(...r.map(d=>eh(0,0,d)));function a(d,p,x){if(i.rect){let[m,y,M,v]=i.rect;return d>=m+x&&d<=M-x&&p>=y+x&&p<=v-x}if(!r)return Math.hypot(d,p)+x<=i.radius;if(o&&d*d+p*p<(o-x)**2)return!0;let g=!1;for(let m of r){let[[y,M],[v,b]]=m;if(M>p!=b>p&&d<y+(p-M)*(v-y)/(b-M)&&(g=!g),x&&eh(d,p,m)<x)return!1}return g}function l(d,p,x,g){let m=x.r;if(i.rect){let[y,M,v,b]=i.rect;if(x.hang){let[w,,_]=i.window;if(d===y){if(p<M+m||p>b-m||Math.abs(p-i.door[1])<m+1.06)return!1}else if(p!==M||d<y+m||d>v-m||Math.abs(d-w)<m+_)return!1}else if(!a(d,p,m)||Math.hypot(d-i.door[0],p-i.door[1])<m+.72)return!1}else if(!t||!a(d,p,m)||eh(d,p,n)<m+1.2)return!1;for(let[y,M,v]of i.trail||[])if(Math.hypot(d-y,p-M)<m+v)return!1;for(let y of e)if(!(y.item&&y.item===g)&&y.layer===(x.hang?"wall":x.rug?"rug":void 0)&&Math.hypot(d-y.x,p-y.z)<m+(y.footprint??y.r))return!1;return!0}function c(d,p){return i.rect?a(d,p,.33):a(d,p,0)||eh(d,p,n)<=.72&&p<=i.dock[1][1]-.3}function h(d,p){if(!c(d,p))return!1;for(let x of e)if((d-x.x)**2+(p-x.z)**2<x.r**2)return!1;return!0}function u(d,p){let g=[d.clone().setY(0)],m=[-1],y=new Set,M=0,v=1/0;for(let w=0;w<g.length;w++){let _=g[w],S=_.distanceToSquared(p);if(S<v&&(v=S,M=w),S<.1)break;for(let A=-1;A<=1;A++)for(let C=-1;C<=1;C++){let P=Math.round(_.x/.4)+A,B=Math.round(_.z/.4)+C,O=P*1e3+B;if(y.has(O))continue;let R=P*.4,L=B*.4;if(!h(R,L)){y.add(O);continue}A&&C&&(!c(R,_.z)||!c(_.x,L))||(y.add(O),g.push(new F(P*.4,0,B*.4)),m.push(w))}}let b=[];for(v<.2&&h(p.x,p.z)&&c((p.x+g[M].x)/2,(p.z+g[M].z)/2)&&b.push(p);M>0;){let w=g[M];for(b.push(w),M=m[M];M>0;){let _=g[m[M]],S=Math.ceil(w.distanceTo(_)/.07),A=1;for(;A<S&&h(w.x+(_.x-w.x)*A/S,w.z+(_.z-w.z)*A/S);A++);if(A!==S)break;M=m[M]}}return b}let f=i.coast?zm(i,e,c,h):u;return{allowed:l,shore:c,clear:h,route:f,rect:i.rect,radius:t?.radius??i.radius}}var Da=new F;function oi(i,e,t,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;Da.copy(e),Da[n]=0,Da.normalize();let c=.5*o/(o+a),h=1-Da.angleTo(i)/l;return Math.sign(Da[t])===1?h*c:a/(o+a)+c+c*(1-h)}var th=class i extends Ii{constructor(e=1,t=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new F,c=new F,h=new F(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,x=new F,g=.5/o;for(let m=0,y=0;m<u.length;m+=3,y+=2)switch(l.fromArray(u,m),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),u[m+0]=h.x*Math.sign(l.x)+c.x*r,u[m+1]=h.y*Math.sign(l.y)+c.y*r,u[m+2]=h.z*Math.sign(l.z)+c.z*r,f[m+0]=c.x,f[m+1]=c.y,f[m+2]=c.z,Math.floor(m/p)){case 0:x.set(1,0,0),d[y+0]=oi(x,c,"z","y",r,n),d[y+1]=1-oi(x,c,"y","z",r,t);break;case 1:x.set(-1,0,0),d[y+0]=1-oi(x,c,"z","y",r,n),d[y+1]=1-oi(x,c,"y","z",r,t);break;case 2:x.set(0,1,0),d[y+0]=1-oi(x,c,"x","z",r,e),d[y+1]=oi(x,c,"z","x",r,n);break;case 3:x.set(0,-1,0),d[y+0]=1-oi(x,c,"x","z",r,e),d[y+1]=1-oi(x,c,"z","x",r,n);break;case 4:x.set(0,0,1),d[y+0]=1-oi(x,c,"x","y",r,e),d[y+1]=1-oi(x,c,"y","x",r,t);break;case 5:x.set(0,0,-1),d[y+0]=oi(x,c,"x","y",r,e),d[y+1]=1-oi(x,c,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};var nh={white:"#fffaf2",brown:"#b77246",gold:"#ffcb41"},Hm={chicken:1.28,duck:1.15,rabbit:.85,cow:1.45,sheep:1.16,goat:1.11,pig:1.08,bee:.85};function Gm(i,e){let t=i==null,n=document.createElement("canvas");n.width=t?96:160,n.height=96;let s=n.getContext("2d");if(s.fillStyle=e?"#ffdf96":"#fffaf0",s.strokeStyle="#804d3c",s.lineWidth=5,s.beginPath(),s.roundRect(5,5,n.width-10,73,35),s.fill(),s.stroke(),t){s.fillStyle="#663645";for(let a of[32,64])s.beginPath(),s.arc(a,33,6,0,7),s.fill();s.beginPath(),s.arc(48,67,16,-2.7,-.45),s.stroke(),s.beginPath(),s.arc(28,87,7,0,7),s.fillStyle="white",s.fill()}else s.fillStyle="#539664",s.beginPath(),s.ellipse(34,40,13,23,.56,0,7),s.fill(),s.fillStyle="#603642",s.font="bold 54px sans-serif",s.fillText(i+"d",61,60);let r=new $s(n);r.colorSpace=Rt;let o=new Vo(new zr({map:r,depthWrite:!1}));return o.scale.set(t?.78:1.12,t?.78:.67,1),o}function Vm({group:i,model:e,map:t,eco:n,visit:s,dye:r,pastel:o,ball:a,reduce:l}){let c=[],h=[],u=[],f=window.ISLAND_CATALOG.items.filter(v=>v.animal),d=!1;function p(v,b,w){v.add(b),b.position.y=w,u.push(b)}function x(){for(let v of u)v.material.map.dispose(),v.material.dispose();u.length=c.length=h.length=0}function g(v,b){v.wait=2+Math.random()*3;let w=v.node.position;v.target.copy(w);for(let _=0;_<36;_++){let S=(Math.random()-.5)*(_<12?1.76:_<23?3.2:6.28)+v.root.rotation.y,A=v.r+.45+Math.random()*1.16,C=v.root.position.x+A*Math.sin(S),P=v.root.position.z+A*Math.cos(S);if(!(!t.clear(C,P)||c.some(B=>B!==v&&Math.hypot(C-B.target.x,P-B.target.z)<.9))){v.target.set(C,0,P),b&&(w.copy(v.target),v.kind==="bee"&&(w.y=.79));return}}}function m(v){let{root:b,def:w}=v,_=w.id,S=f.find(P=>P.needs===_);if(!S)return;h.push(v);let A=!s&&n.farm?.pens[_],C=A?.animals||(_==="coop"?n.coop?.chickens:Array.from({length:Math.min(S.max,n.coop?.counts?.[_]||0)},()=>({})))||[];if(_==="coop"&&(n.coop?.eggs||[]).slice(0,6).forEach((P,B)=>{b.add(o(a,nh.white,.12+B%3*.24,.17,.68+.22*Math.floor(B/3),.11,.16,.11))}),A){if(A.limit>1){let P=e(A.limit===7?"item_silo":"item_feeder");P&&(P.position.set(.19,_==="duckhouse"?.16:.02,w.r-.12),b.add(P))}C.length&&p(b,Gm(window.POCO_FARM.days(A),window.POCO_FARM.hungry(A)),_==="coop"||_==="barn"?2.3:1.86)}C.slice(0,S.max).forEach((P,B)=>{let O=S.animal,R=e("item_"+O)||new Je;O==="chicken"&&r(R,H=>H.name==="m#fff4df"||H.color.getHexString()==="fff4df",nh[P.color]||nh.white),!R.children.length&&!R.isMesh&&R.add(o(a,nh.white,0,.31,0,.27,.31,.33)),R.scale.setScalar(Hm[O]);let L=R.getObjectByName(O+"_anim"),z={node:R,kind:O,root:b,id:_,head:L,r:w.r,target:new F,phase:B*3.9+b.position.x,bounce:0};R.position.copy(b.position),R.rotation.y=Math.random()-.5,R.rotation.x=-.12,P.hunger&&p(R,Gm(null,P.hunger>=2),O==="chicken"?1.1:1.52),g(z,!0),i.add(R),c.push(z)})}function y(v,b){if(!(d||l))for(let w of c){let{node:_,head:S,kind:A,target:C}=w,P=_.position,B=v+w.phase;(w.wait-=b)<=0&&g(w,!1);let O=C.x-P.x,R=C.z-P.z,L=Math.hypot(O,R),z=L>.035,H=!z&&Math.sin(B*.39)>.84,q=Math.abs(Math.sin(B*7));if(z){_.rotation.y=Math.atan2(O,R);let U=Math.min(1,b*.69/L);t.clear(P.x+O*U,P.z+R*U)?(P.x+=O*U,P.z+=R*U):w.wait=0}P.y=A==="bee"?.79+.13*Math.sin(B*4):z?q*(A==="rabbit"?.24:.042):0,w.bounce>0&&(w.bounce-=b,P.y+=Math.abs(Math.sin(w.bounce*8))*.37),_.rotation.x=z?0:-.12,_.rotation.z=z?Math.sin(B*7)*.07:0,_.scale.y=Hm[A]*(H?.78+.03*Math.sin(B*3):1),S&&(S.rotation.x=A==="bee"?.45*Math.sin(B*27):H?.42:z?-.09:-.15+Math.max(0,Math.sin(B*(A==="chicken"?8:3))-.32)*1.12)}}function M(v,b){if(s||!window.POCO_SHOP||!h.length)return!1;let w=v.intersectObjects(h.map(S=>S.root),!0)[0],_=w&&h.find(S=>S.root.getObjectById(w.object.id));return _?(window.POCO_SHOP.pen(_.def.id,(S,A)=>{if(A||b(),A)for(let C of c)C.id===S&&(C.bounce=1.57);window.POCO_SHOP.warning(document.querySelector("#isl"))}),!0):!1}return{add:m,reset:x,tick:y,pick:M,edit(v){d=v;for(let b of c)b.node.visible=!v;for(let b of u)b.visible=!v}}}var Wm={cozy:16758951,home:16758951,garden:9690556,fun:12104183,farm:16764803,wear:16767884,pet:16226745};function Ld({models:i,extras:e,catalog:t,petKind:n}){let s=new ei(1,16,10),r=new th(2,1,1.3,2,.24),o=new Map;function a(p,x,g,m,y,M,v,b){o.has(x)||o.set(x,new gn({color:x}));let w=new _t(p,o.get(x));return w.position.set(g,m,y),w.scale.set(M,v,b),w.castShadow=w.receiveShadow=!0,w}function l(p){let x=(i?.getObjectByName(p)||e?.getObjectByName(p))?.clone();return x&&x.traverse(g=>{if(!g.isMesh)return;let m=g.material;o.has(m)||o.set(m,new gn({name:m.name,color:m.color,vertexColors:m.vertexColors,emissive:m.emissive,side:m.side})),g.material=o.get(m),g.castShadow=g.receiveShadow=!0}),x}function c(p){let x=l("item_"+p.id);if(x)return x;let g=new Je,m=new Je,y=p.r;m.name=p.id+"_anim";let M=p.id==="swing"?1.9:0;return m.position.y=M,m.add(a(r,Wm[p.cat],0,y*.28-M,0,y*.82,y*.56,y*.82)),g.add(m),g}function h(p,x,g){p.traverse(m=>{!m.isMesh||!x(m.material)||(m.material=m.material.clone(),m.material.color.set(g))})}let u=p=>({ptophat:[1,1,1,p,0],pbow:[1,1,1,p,.04]}),f={mushroom:u(.31),cloudsheep:u(.09),starjelly:u(.088),dragon:u(.055),unicorn:{...u(.045),ptophat:[1,1,1,.012,.025,.178]},frog:{pglasses:[1.6,1.08,.86,.246,.018]},panda:{pglasses:[1,1,1.12,0,0]},puppy:{pglasses:[1,1,1.12,0,0]},redpanda:{pglasses:[1,1,1.12,0,0]},penguin:{pglasses:[1,1,1.12,0,0]},parrot:{pglasses:[.82,1,.84,.14,0],ptophat:[.85,1,.85,-.025,0],pbow:[.85,1,1,-.09,.045],pbag:[1,1,1,.085,-.02],scarf:[.94,1,.94,.095,0]},ajo:{pglasses:[1.35,1,1.15,.04,0],ptophat:[1,1,1,.06,-.04],pbow:[1,1,1,-.018,.125],pbag:[1.1,1,1,.09,-.067],scarf:[1.06,1,1.06,-.048,0]}};function d(p,x,g,m=n){let y=p.getObjectByName(p.name+"_body");function M(v,b){let w=x==="pet"&&f[m]?.[b];if(w){let[_,S,A,C,P,B=0]=w;v.scale.set(_,S,A),v.position.set(B,C,P)}y.add(v)}for(let[v,b]of Object.entries(g||{})){let w=t.get(b);if(!w||w.who!==x||v!==w.slot)continue;if(w.color){if(v==="scarf"&&m!=="bunny"){let A=l("wear_scarf");A&&M(A,"scarf")}let S=x==="pet"?"#d63a6e":p.name==="player_boy"?"#00a091":"#ff8fb6";h(p,A=>A.name==="m"+S||"#"+A.color.getHexString()===S,w.color);continue}let _=l("wear_"+b);if(_)p.name==="player_boy"&&v==="head"&&(_.position.y-=.03),M(_,b);else{let S=x==="pet",A=Wm[w.cat];if(v==="head"&&y.add(a(s,A,0,S?1.24:1.43,0,.31,.13,.29)),v==="back"&&y.add(a(r,A,0,.57,-.32,.24,.45,.19)),v==="face")for(let C of[-.14,.14])y.add(a(s,8668543,C,S?.86:1.03,.35,.12,.09,.04))}}}return{dress:d,itemModel:c,model:l,dye:h,pastel:a,ball:s}}function Xm({scene:i,models:e,extras:t,player:n,pet:s,petKind:r,visit:o,own:a,eco:l,map:c,obstacles:h,catalog:u,reduce:f}){let{dress:d,itemModel:p,model:x,dye:g,pastel:m,ball:y}=Ld({models:e,extras:t,catalog:u,petKind:r}),M=new Je,v=[];i.add(M),c.rect||(d(n,"player",a?.wear?.player),d(s,"pet",a?.wear?.pet));let b=Vm({group:M,model:x,map:c,eco:l,visit:o,dye:g,pastel:m,ball:y,reduce:f}),w=new Je,_=[];i.add(w);function S(){let O=new Map;M.updateMatrixWorld();for(let{root:R,def:L}of v)L.anim!=="none"||L.id==="swing"||L.cat==="farm"||R.traverse(z=>{if(!z.isMesh)return;let H=z.geometry.uuid+z.material.uuid;O.has(H)||O.set(H,[]),O.get(H).push(z)});for(let R of O.values()){if(R.length<2)continue;let L=new qs(R[0].geometry,R[0].material,R.length);L.castShadow=L.receiveShadow=!0,R.forEach((z,H)=>{L.setMatrixAt(H,z.matrixWorld),_.push(z)}),w.add(L)}}function A(O){_.forEach(R=>R.visible=O),w.visible=!O,b.edit(O)}let C=h.length;function P(O=!1){for(let L of w.children)L.dispose();w.clear(),M.clear(),b.reset(),v.length=_.length=0,h.length=C;let R=c.rect?l.indoor??window.ISLAND_CATALOG.starter:l.placed;for(let L of Array.isArray(R)?R:[]){if(!L)continue;let z=u.get(L.id);if(!z?.r||z.cat==="home"!=!!c.rect||!Number.isFinite(L.x)||!Number.isFinite(L.z)||!c.allowed(L.x,L.z,z))continue;let H=p(z),q=H.getObjectByName(z.id+"_anim"),U=[];H.position.set(L.x,z.hang?2.55:0,L.z),H.rotation.y=z.hang?L.x===c.rect[0]?Math.PI/2:0:Number(L.rot)||0,q&&(z.anim==="glow"||z.anim==="flicker")&&q.traverse(G=>{G.isMesh&&(G.material=G.material.clone(),G.material.emissive.copy(G.material.color),U.push(G.material))}),v.push({item:L,root:H,def:z,anim:q,lights:U,y:q?.position.y,rz:q?.rotation.z,rx:q?.rotation.x,sy:q?.scale.y}),M.add(H);let V=z.hang?"wall":z.rug?"rug":void 0;h.push({x:L.x,z:L.z,r:V?0:z.r+.29,footprint:z.r,layer:V,item:L})}v.forEach(b.add),S(),A(O)}P();function B(O,R){if(!f){for(let L of v){let z=L.anim;if(!z)continue;let H=O+L.item.x;switch(L.def.anim){case"sway":z.rotation.z=L.rz+Math.sin(H*2)*.07;break;case"spin":L.def.id==="telescope"?z.rotation.y=O*.55:z.rotation.z=L.rz+O*.85;break;case"bob":z.position.y=L.y+Math.sin(H*2.4)*.055;break;case"flicker":z.scale.y=L.sy*(1+Math.sin(H*14)*.1);break}for(let q of L.lights)q.emissiveIntensity=.4+Math.sin(H*(L.def.anim==="glow"?2:14))*.25}b.tick(O,R)}}return{pickPen:O=>b.pick(O,P),entries:v,itemModel:p,editing:A,rebuild:P,tick:B,dress:d}}var _M={map:["#acf1dc","#156261",'<circle cx="16" cy="16" r="13"/><path fill="#ff7371" d="m24 6-12 7 7 6z"/><path fill="#53cdb9" d="m8 26 4-13 7 6z"/><circle cx="16" cy="16" r="2.5"/>'],missions:["#ffe098","#954127",'<path d="M7 27V4m-3 23h7"/><path fill="#ff7865" d="M7 6q5-4 11-1t9 0l-3 7 3 6q-4 2-9 0T7 19Z"/><path d="m12 11 3 3 6-6" stroke="white" fill="none"/>'],chat:["#a9e1ff","#245d99",'<path d="M16 4Q3 4 3 15q0 5 5 8l-1 5 8-3q14 1 14-10Q29 4 16 4Z"/><path stroke-width="4" d="M10 15h.1m5.9 0h.1m5.9 0h.1"/>'],friends:["#d6c5ff","#5d419c",'<path fill="#ffa4ae" d="M16 26q0-11 7-11t7 11Z"/><circle cx="22" cy="11" r="5" fill="#ffcb96"/><path d="M2 27q0-11 10-11t10 11Z"/><circle cx="12" cy="10" r="6"/><path d="M10 23h4" stroke="#ff7797"/>'],shop:["#ffbed0","#99365b",'<path d="M6 12h20v15H6z"/><path d="M13 27v-8h6v8" fill="#ffca7c"/><path fill="#fa8296" d="M3 12 7 5h18l4 7q0 7-9 2-4 5-8 0-9 5-9-2Z"/><path d="m14 6-2 7q4 6 8 0l-2-7" stroke-width="1.4"/>'],bag:["#fbd69c","#85442f",'<rect x="5" y="7" width="22" height="22" rx="7" fill="#f59b4b"/><path fill="none" d="M12 7q0-7 8-4v4"/><rect x="9" y="17" width="14" height="8" rx="3"/><path d="M13 12h6m-3 5v3"/>'],home:["#b5eed3","#20685a",'<path d="M6 14h20v13H6z"/><path d="M13 27v-8h6v8" fill="#84d9b4"/><path d="M2 15 16 3l14 12h-5L16 8l-9 7Z" fill="#fd8a72"/>'],decorate:["#b5eed3","#20685a",'<path d="M21 9h6v8H15v6" fill="none"/><rect x="4" y="4" width="19" height="10" rx="3" fill="#ff96af"/><path d="M8 8h10"/><rect x="12" y="20" width="6" height="9" rx="2" fill="#ffde8c"/>'],farm:["#d7ed91","#386535",'<path d="M16 28V15" fill="none"/><path fill="#66c973" d="M16 21Q3 21 3 8q13 0 13 13Z"/><path d="M16 16Q16 3 29 3q0 13-13 13Z"/><path d="M7 29q9-9 18 0" fill="#ffb574"/>'],taxes:["#92e0d5","#1b4b5c",'<path d="M6 3l3 2 4-2 3 2 3-2 4 2 3-2v25H6Z"/><path d="M11 10h10m-10 5h6m-6 5h3"/><circle cx="23" cy="23" r="6" fill="#ff866d"/><path d="m20 23 2 2 4-5" stroke="white" fill="none"/>'],pets:["#ffc5a9","#984631",'<path d="M16 25C-4 33 7 12 16 13s20 20 0 12Z"/><g fill="#ff9275"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/></g>'],trophy:["#ffe58c","#8a5017",'<path d="M9 8H3q0 9 9 9m10-9h7q0 9-9 9M16 20v6m-6 2h12"/><path d="M8 5h16q0 16-8 16T8 5Z" fill="#ffb137"/><path d="m16 7 1.4 3 3 .4-2.2 2.1.6 3-2.8-1.4-2.8 1.4.6-3-2.2-2.1 3-.4Z" stroke="none"/>'],diary:["#c4d6ff","#404f97",'<path d="M8 4h17v24H8q-3 0-3-3V7q0-3 3-3Z" fill="#95adff"/><path d="M25 23H8q-5 3 0 5h17"/><path d="M10 4v19m3-13h8m-8 4h5"/>'],wardrobe:["#edc8fb","#794086",'<path d="m3 8 8-4a5 5 0 0 0 10 0l8 4-3 8-4-2v14H10V14l-4 2Z"/><path d="M16 23c-10-6-2-10 0-6 2-4 10 0 0 6" fill="#ff8cac"/>'],camera:["#bce7ff","#325479",'<path d="M6 9h4l2-4h8l2 4h4q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V12q0-3 3-3Z"/><circle cx="16" cy="18" r="6" fill="#84c3ee"/><circle cx="14" cy="16" r="2" stroke="none"/><path d="M24 13h1"/>'],settings:["#d0d9ea","#465377",'<path d="M4 10h24M4 22h24"/><circle cx="11" cy="10" r="5"/><circle cx="21" cy="22" r="5" fill="#ffcc89"/>'],list:["#ffcbdc","#8d4469",'<rect x="5" y="4" width="22" height="24" rx="5"/><path d="M15 11h7m-7 5h7m-7 5h7m-12-10h.5m-.5 5h.5m-.5 5h.5"/>'],heart:["#ffbed0","#983652",'<path d="M16 28C-10 9 10-3 16 10 22-3 42 9 16 28Z" fill="#ff7c91"/>']};function lr(i){let[e,t,n]=_M[i];return`<i class="phone-tile" style="--tile:${e};--pen:${t}"><svg viewBox="0 0 32 32" width="34" height="34" fill="#fffdfa" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg></i>`}var qm=`<svg class="phone-sky" aria-hidden="true" viewBox="0 0 340 124" preserveAspectRatio="none">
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
</svg>`;var ih={map:["Map","Mapa"],missions:["Missions","Misiones"],chat:["Chat","Platicar"],friends:["Friends","Amigos"],shop:["Shop","Tienda"],bag:["Bag","Bolsa"],decorate:["Decorate","Decorar"],home:["My island","Mi isla"],farm:["Farm & Fields","Granja y huerto"],pets:["Companions","Mascotas"],trophy:["Trophies","Trofeos"],diary:["Diary","Diario"],wardrobe:["Wardrobe","Ropero"],camera:["Camera","C\xE1mara"],settings:["Settings","Ajustes"],taxes:["Taxes","Impuestos"],list:["List","Lista"],heart:["Leave a heart","Dejar coraz\xF3n"]},xM='<svg viewBox="0 0 28 28" width="23" height="23" aria-hidden="true"><path d="M17 11Q12 0 17 1Q20 1 19 8Q23 0 26 3Q28 6 21 9Q30 8 26 13L17 12" fill="#429660"/><path d="M3 25Q1 23 10 10C15 3 25 12 19 17Q5 27 3 25" fill="#fa8234" stroke="#d45d21"/><path d="m10 12 3 2m0 5 2 1m-9-2 2 1" stroke="#ffcc81" stroke-width="2" stroke-linecap="round"/></svg>',Nd='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>';function sh({el:i,api:e,eco:t,visit:n,decorate:s,home:r}){let{two:o,bilingual:a}=e,l=!n&&window.POCO_JOBS,c=l?["camera","taxes","settings","list"]:["camera","settings","list"],h=document.createElement("nav");h.setAttribute("aria-label",o("Island","Isla")),h.className="isle-tools",i.append(h),i.classList.add("isle-bar");let u={en:"English Island",geo:"Geography Island",es:"Spanish Island",home:n?"Island visit":"My island"}[e.world],f=n?lr("heart"):`<span class="isle-wallet" aria-label="${o("Carrots","Zanahorias")}">${xM}<b></b></span>`,d=oe=>`<button class="phone-app" type="button" data-eco="${oe}">${lr(oe)}<span>${ih[oe][0]}${a?`<small lang="es">${ih[oe][1]}</small>`:""}</span></button>`,p=n?["heart","chat","friends"]:["map","missions","chat","friends","shop","bag",s?"decorate":"home","farm","pets","trophy","diary","wardrobe"];h.innerHTML=`<button type="button" class="phone-peek" aria-haspopup="dialog" aria-controls="islandPhone" aria-expanded="false">
      ${f}<span class="phone-pull">${Nd}Apps</span>
      <span class="phone-lights">${n?"":lr("missions")}${lr("chat")}</span></button>
    <dialog id="islandPhone" class="isle-phone" aria-label="${o("Island phone","Tel\xE9fono de la isla")}">
      <div class="phone-toast" role="status"></div>
      <div class="phone-display">
        <header class="phone-handle">
          <button type="button" class="phone-back" aria-label="${o("Apps","Aplicaciones")}" hidden>${Nd}</button>
          ${f}<button type="button" class="phone-hide" aria-label="${o("Put away","Guardar")}">${Nd}</button>
          <strong></strong>
        </header>
        <div class="phone-menu">
          <div class="phone-banner">${qm}<time></time><b>${u}</b></div>
          <div class="phone-grid">${p.map(d).join("")}</div>
          <div class="phone-tray">${c.map(d).join("")}</div>
        </div>
      </div>
    </dialog>
    <div class="isle-alerts"></div>`;let x=h.querySelector(".phone-peek"),g=h.querySelector("dialog"),m=g.querySelector(".phone-display"),y=m.querySelector(".phone-menu"),M=m.querySelector(".phone-handle strong"),v=m.querySelector("time"),b=m.querySelector(".phone-back"),w=m.querySelector(".phone-hide"),_=oe=>y.querySelector('[data-eco="'+oe+'"]'),S=h.querySelector(".isle-alerts");if(!n&&e.petWarning){let oe=document.createElement("button");oe.dataset.eco="warning",oe.textContent=e.petWarning,s||oe.classList.add("guide-warning"),S.append(oe)}let A,C,P,B,O=!1,R=0,L=new Intl.DateTimeFormat([],{hour:"numeric",minute:"2-digit"});function z(){v.textContent=L.format(new Date)}function H(oe,ye,we){let fe=_(oe);fe&&(fe.classList.toggle("dot",!!ye),fe.title=ye?we:"",fe.setAttribute("aria-label",o(...ih[oe])+(ye?", "+we:"")))}function q(){if(!i.isConnected)return;let oe=Number(e.carrots?.()??t?.carrots)||0;for(let Tt of h.querySelectorAll(".isle-wallet b"))Tt.textContent=oe;let ye=!n&&e.dot?.(),we=e.eco||t,fe=!n&&e.today&&we?.pets?.owned?.some(Tt=>window.POCO_PETS?.mood(Tt,e.today()).missed),Ce=Object.values(we?.farm?.pens||{}),Xe=!n&&Ce.some(Tt=>Tt.animals.some(Dt=>Dt.hunger>0)),at=!n&&window.POCO_CROPS?.status()?.ready;H("missions",ye,o("Reward ready","Premio listo"));let xt=l&&l.badge(),It=l&&l.taxBadge();H("pets",fe||xt,[fe&&o("Time to feed","Hora de comer"),xt&&o("Daily report ready","Informe diario listo")].filter(Boolean).join(", ")),H("taxes",It,o("Tax bill due","Impuestos pendientes")),H("farm",Xe||at,Xe?o("Hungry animals","Animales con hambre"):o("Harvest ready","Cosecha lista")),x.classList.toggle("reward",!!ye),x.classList.toggle("care",!!(fe||Xe||at||xt||It)),x.setAttribute("aria-label",[o("Open phone","Abrir tel\xE9fono"),!n&&o(oe+" carrots",oe+" zanahorias"),R&&o(R+" new messages",R+" mensajes nuevos"),...Array.from(y.querySelectorAll(".dot"),Tt=>Tt.title)].filter(Boolean).join(", "))}function U(oe){R!==oe&&(R=oe,x.classList.toggle("unread",oe>0),q())}q(),addEventListener("poco:saved",q);let V=window.POCO_CROPS?.onChange(q),G=l?l.onChange(q):null;function se(){h.classList.remove("dim")}function le(oe){O!==oe&&h.classList.toggle("dim",oe&&!g.open),O=oe}i.addEventListener("pointerdown",se,!0),h.addEventListener("focusin",se);function $(){g.open||(se(),q(),z(),B=setInterval(z,15e3),x.setAttribute("aria-expanded","true"),i.classList.add("isle-popup"),g.showModal(),y.scrollTop=0,history.state?.islandPhone||history.pushState({islandPhone:!0},""))}function ce(oe=!0){let ye=C,we=P;A&&(A.hidden=!0),A=C=P=null,ye?.setAttribute("aria-expanded","false"),b.hidden=!0,y.hidden=!1,M.textContent="",m.classList.remove("phone-detail"),g.style.removeProperty("--kb"),we?.(),oe&&g.open&&ye?.focus({preventScroll:!0})}function j(oe=!1,ye=!1){g.open&&(ce(!1),clearInterval(B),g.close(),i.classList.remove("isle-popup"),x.setAttribute("aria-expanded","false"),oe&&x.focus({preventScroll:!0}),!ye&&history.state?.islandPhone&&history.back())}function ue(){g.open&&!history.state?.islandPhone&&j(!0,!0)}addEventListener("popstate",ue);function ie(oe,ye,we,fe){$(),ce(!1),A=oe,C=ye,P=fe,oe.parentElement!==m&&m.append(oe),m.classList.add("phone-detail"),y.hidden=!0,b.hidden=!1,M.textContent=we,ye.setAttribute("aria-expanded","true"),oe.hidden=!1,oe.scrollTop=0,b.focus({preventScroll:!0})}function ne(oe,ye){let we=document.createElement("section");return we.className="phone-view phone-"+oe,ie(we,_(oe),o(...ih[oe]),()=>{we.remove(),ye?.()}),we}function he(){window.POCO_FRIENDS?.phone?window.POCO_FRIENDS.phone(ne("friends")):(j(),e.friends?.())}g.addEventListener("cancel",oe=>{oe.preventDefault(),j(!0)}),g.addEventListener("click",oe=>{if(oe.target!==g)return;let ye=g.getBoundingClientRect();(oe.clientX<ye.left||oe.clientX>ye.right||oe.clientY<ye.top||oe.clientY>ye.bottom)&&j(!0)}),b.onclick=()=>ce(),w.onclick=()=>j(!0),x.onclick=$;function be(oe,ye){let we,fe=!1;oe.addEventListener("pointerdown",Ce=>{!Ce.isPrimary||Ce.button!==0||(fe=!1,we=Ce.clientY,Ce.target.setPointerCapture(Ce.pointerId))}),oe.addEventListener("pointermove",Ce=>{if(!ye||we==null||!Ce.isPrimary||e.reduce)return;let Xe=Math.max(0,Ce.clientY-we);Xe>4&&(g.style.translate="0 "+Xe+"px")}),oe.addEventListener("pointercancel",()=>{we=null,g.style.removeProperty("translate")}),oe.addEventListener("pointerup",Ce=>{if(we==null||!Ce.isPrimary)return;let Xe=(Ce.clientY-we)*(ye?1:-1);we=null,g.style.removeProperty("translate"),Xe>28&&(fe=!0,ye?j(!0):$())}),oe.addEventListener("click",Ce=>{fe&&Ce.detail&&(Ce.stopImmediatePropagation(),Ce.preventDefault()),fe=!1},!0)}be(x,!1),be(m.querySelector(".phone-handle"),!0),be(m.querySelector(".phone-banner"),!0),be(m.querySelector(".phone-grid"),!0),be(m.querySelector(".phone-tray"),!0),h.addEventListener("click",async oe=>{let ye=oe.target.closest("[data-eco]");if(!ye||ye.disabled)return;let we=ye.dataset.eco;if(!(we==="map"||ye.classList.contains("ch-open"))){if(we==="missions"){let fe=ne(we,()=>window.MISSIONS?.close());e.missions?.(fe,()=>{A===fe&&ce()});return}if(we==="friends")return he();if(we==="chat"){let fe=ne(we);fe.innerHTML=`<p>${o("Sign in to chat with friends on the island.","Entra para platicar con tus amigos en la isla.")}</p><button type="button" data-eco="friends">${o("Friends","Amigos")}</button>`;return}if(we==="camera"){let fe=ne(we),Ce=e.photo();fe.innerHTML=`<img alt="${u}"><a download="poco-island.png">${o("Save photo","Guardar foto")}</a>`,fe.querySelector("img").src=fe.querySelector("a").href=Ce;return}if(we==="pets"&&l){let fe=ne(we);fe.innerHTML=`<button data-eco="jobs">${o("Jobs & report","Trabajos e informe")}</button><button data-eco="care">${o("Care & feeding","Cuidado y comida")}</button>`;return}if(we==="farm"&&window.POCO_SHOP?.fields){let fe=ne(we);fe.innerHTML=`<button data-eco="animals">${o("Animals","Animales")}</button><button data-eco="fields">${o("Fields","Cultivos")}</button>`;return}switch(j(),we){case"animals":case"farm":window.POCO_SHOP.farm();break;case"fields":case"bag":case"wardrobe":case"diary":window.POCO_SHOP[we]();break;case"taxes":l.taxPage();break;case"jobs":l.page();break;case"pets":case"care":case"warning":e.pets();break;case"shop":e.shop();break;case"trophy":window.MEM.trophy();break;case"settings":e.settings();break;case"list":e.exit();break;case"decorate":s?.();break;case"home":r?.();break;case"heart":ye.disabled=!0;try{if(await n.heart()===!1){ye.disabled=!1;break}ye.querySelector("span").textContent=o("Heart left","Coraz\xF3n enviado")}catch{ye.disabled=!1,e.toast(o("Try again","Int\xE9ntalo de nuevo"))}break}}});function Ne(){j(),V?.(),G?.(),clearInterval(B),removeEventListener("popstate",ue),removeEventListener("poco:saved",q)}return{bar:h,app:_,dialog:g,panel:ie,menu:ce,close:j,stop:Ne,friends:he,refresh:q,unread:U,motion:le,get open(){return g.open}}}var ro=(i,e)=>`<button data-eco="${i}" type="button"><span>${e}</span></button>`,Dd=new zn(new F(0,1,0),0),yM=i=>Math.round(i*2)/2;function Ym({el:i,api:e,eco:t,visit:n,scene:s,furniture:r,catalog:o,map:a,pause:l,resume:c}){let{two:h}=e,u;function f(q){({furniture:r,map:a,room:u}=q)}let d=sh({el:i,api:e,eco:t,visit:n,decorate:()=>O()}),p=document.createElement("div");p.className="isle-drawer",p.hidden=!0,i.append(p);let x=new F,g=new F,m=new F,y=new Je,M=new Vt({transparent:!0,opacity:.67,depthWrite:!1}),v=new _t(new oa(.89,1,48),new Vt({depthTest:!1}));v.rotation.x=-Math.PI/2,v.position.y=.09,v.renderOrder=2;let b,w,_,S=!1,A=q=>(t.inv?.[q.id]||0)-r.entries.filter(U=>U.def===q).length;function C(){w&&(w.root.visible=!0),b=w=null,y.removeFromParent(),y.clear();let q=Array.from(o.values()).filter(U=>U.cat==="home"==!!u&&(U.r||U.finish)&&A(U)>0);p.innerHTML=`<div class="isle-row"><strong>${h("Decorate","Decorar")}</strong>${ro("done",h("Done","Listo"))}</div>
      <p>${h("Drag the map or tap an item","Arrastra el mapa o toca un objeto")}</p>
      <div class="isle-stock">${q.map(U=>ro(U.id,`<img width="40" height="40" src="art/items/${U.id}.png" alt="">${h(U.en,U.es)} <b>${U.finish?t[U.finish]===U.id?h("Remove","Quitar"):"":"\xD7"+A(U)}</b>`)).join("")||h("No spare items","No hay objetos guardados")}</div>`}function P(q,U){let V=u?se=>Math.round(se*4)/4:yM;if(q=V(q),U=V(U),b.hang){let[se,le]=a.rect;Math.abs(q-se)<Math.abs(U-le)?(q=se,y.rotation.y=Math.PI/2):(U=le,y.rotation.y=0)}y.position.set(q,b.hang?2.55:0,U),_=a.allowed(q,U,b,w?.item);let G=_?1691265:16134996;v.material.color.set(G),M.color.set(G),p.querySelector('[data-eco="place"]').disabled=!_,p.querySelector("p").textContent=b.hang?h("Tap a clear wall","Toca una pared libre"):_?h("Drag the map, tap to move","Arrastra el mapa y toca para mover"):h("Tap a clear spot","Toca un espacio libre")}function B(q,U){if(!q||q.cat==="home"!=!!u||!U&&A(q)<=0)return;if(q.finish){t[q.finish]=t[q.finish]===q.id?null:q.id,t[q.finish]&&e.note?.("place"),u.paint(),C(),e.save();return}if(!q.r)return;b=q,w=U,U&&(U.root.visible=!1),p.innerHTML=`<strong>${h(q.en,q.es)}</strong><p></p><div class="isle-row">${q.hang?"":ro("rotate",h("Rotate","Girar"))}${ro("place",h("Place","Colocar"))}${ro("cancel",h("Cancel","Cancelar"))}${U?ro("store",h("Put away","Guardar")):""}</div>`;let V=r.itemModel(q);V.traverse(G=>{G.isMesh&&(G.material=M,G.castShadow=!1)}),y.rotation.y=U?.root.rotation.y||0,v.rotation.x=q.hang?0:-Math.PI/2,v.position.set(0,q.hang?0:.09,q.hang?.3:0),v.scale.setScalar(q.r),y.add(V,v),s.add(y),q.hang&&!U?P(3,a.rect[1]):P(U?.item.x??x.x,U?.item.z??x.z)}function O(q){if(!n){if(u?.bunks)return window.POCO_JOBS.page();l(),r.editing(!0),x.set(0,0,u?0:1),i.classList.add("isle-edit"),p.hidden=!1,C(),q&&B(o.get(q))}}function R(){C(),p.hidden=!0,i.classList.remove("isle-edit"),r.editing(!1),c()}function L(q){if(q&&!w||!q&&!_)return;let U=u?t.indoor:t.placed;if(q)U.splice(U.indexOf(w.item),1);else{let{x:V,z:G}=y.position,se=y.rotation.y;w?Object.assign(w.item,{x:V,z:G,rot:se}):(U.push({id:b.id,uid:Date.now().toString(36)+Math.random().toString(36).slice(2,7),x:V,z:G,rot:se}),e.note?.("place"))}w=null,r.rebuild(!0),C(),e.save()}p.addEventListener("click",q=>{let U=q.target.closest("button")?.dataset.eco;switch(U){case"done":R();break;case"cancel":C();break;case"rotate":y.rotation.y=(y.rotation.y+Math.PI/2)%(Math.PI*2);break;case"place":L(!1);break;case"store":L(!0);break;default:b||B(o.get(U))}});function z(q){if(b?.hang){let se=q.intersectObject(u.root.getObjectByName("woodwork"),!0)[0];se&&P(se.point.x,se.point.z);return}if(!q.ray.intersectPlane(Dd,g))return;if(b)return P(g.x,g.z);let U=r.entries,V=q.intersectObjects(U.map(se=>se.root),!0)[0],G=U.find(se=>V&&se.root.getObjectById(V.object.id))||U.find(se=>g.distanceTo(se.root.position)<Math.max(.6,se.def.r));G&&B(G.def,G)}function H(q,U){if(U){S=!!q.ray.intersectPlane(Dd,m),u||m.sub(q.ray.origin);return}if(!S||!q.ray.intersectPlane(Dd,g))return;if(u){x.x=Math.max(-5,Math.min(5,x.x+m.x-g.x)),x.z=Math.max(-4.5,Math.min(4.5,x.z+m.z-g.z));return}g.sub(q.ray.origin);let V=a.radius+1;x.x=Math.max(-V,Math.min(V,x.x+m.x-g.x)),x.z=Math.max(-V,Math.min(V,x.z+m.z-g.z)),m.copy(g)}return{open:O,pick:z,pan:H,focus:x,space:f,tools:d,get height(){return p.offsetHeight},get editing(){return!p.hidden}}}function yn(i,e,t){let n=[];function s(o,a,l,c,h,u=0,f=0){o.rotateX(f).rotateZ(u).translate(l,c,h),o.deleteAttribute("uv");let d=new He(a),p=o.attributes.position.count,x=new ut(new Float32Array(3*p),3);for(let g=0;g<p;g++)x.setXYZ(g,d.r,d.g,d.b);o.setAttribute("color",x),n.push(o)}t({oval:(o,a,l,c,h,u=h,f=h,d=0)=>s(new ei(1,h>.28?18:10,10).scale(h,u,f),o,a,l,c,d),box:(o,a,l,c,h,u,f,d,p)=>s(new Ii(h,u,f),o,a,l,c,d,p),tub:(o,a,l,c,h,u,f=h,d,p)=>s(new Ts(h,f,u,16),o,a,l,c,d,p),loop:(o,a,l,c,h,u,f)=>s(new la(h,u,6,20),o,a,l,c,0,f)});let r=new _t(Em(n),new gn({vertexColors:!0}));return r.castShadow=r.receiveShadow=!0,r.name=e,r.userData.jobArt=!0,i.add(r),r}var rh=3481656,Cs=16773073,Oa=12478266,Fi=16758885,un=16759086,qn=1148292,ai=1521237,dn=16012624,En=10047790,vM=6676419,yi=16775657;function $m(){let i=new Je;i.name="tax_collector";let e=yn(i,"collector_coat",({oval:n,tub:s,loop:r,box:o})=>{n(Oa,0,.31,-.45,.18,.16,.53),n(qn,0,.57,0,.46,.52,.385),s(ai,0,.29,0,.394,.064,.38),n(Cs,0,.8,.28,.18,.23,.095),n(dn,0,.7,.37,.062,.12,.036);for(let a of[-1,1]){n(En,a*.2,.124,.052,.162,.129,.21),n(qn,a*.415,.585,0,.145,.272,.16,a*.34),n(Oa,a*.49,.42,.065,.119,.135,.13);for(let l of[.41,.555])n(un,a*.107,l,.37,.036);n(Oa,a*.52,1.55,0,.178,.186,.12),n(Fi,a*.54,1.57,.094,.106,.11,.042)}n(Oa,0,1.29,0,.65,.565,.535),n(Fi,0,1.15,.118,.63,.38,.45);for(let a of[-1,1]){n(16746345,a*.418,1.15,.446,.105,.054,.028),n(rh,a*.261,1.315,.504,.053,.078,.04),n(yi,a*.245,1.345,.539,.019),r(ai,a*.239,1.308,.534,.175,.023),n(Cs,a*.099,1.105,.521,.157,.114,.113);for(let l of[0,.064])o(rh,a*.465,1.097-l,.478,.18,.014,.013,a*(.11-l*5))}o(ai,0,1.32,.548,.128,.035,.028),n(rh,0,1.17,.604,.093,.058,.059),s(ai,0,1.725,0,.49,.139,.445),n(qn,0,1.84,-.023,.567,.182,.512),n(ai,0,1.714,.362,.438,.047,.24),n(un,0,1.845,.493,.103,.103,.032),o(Cs,0,1.845,.526,.085,.085,.014,.785)}),t=yn(e,"sealed_bill",({box:n,oval:s})=>{n(Cs,0,0,0,.42,.32,.045),n(yi,0,.043,.024,.42,.224,.012),n(dn,0,0,.039,.423,.045,.011),s(dn,0,0,.05,.072,.072,.021),s(un,0,0,.071,.034,.034,.012),s(Oa,.013,-.124,-.026,.106,.077,.093)});return t.position.set(.455,.57,.362),{root:i,body:e,bill:t}}function Zm(i,e){return yn(i,e+"_tool",({oval:n,loop:s,box:r,tub:o})=>{if(e==="gardener")s(qn,-.172,.045,0,.127,.036),o(vM,0,0,0,.153,.278,.173),o(qn,0,.143,0,.162,.033),o(qn,.249,.047,0,.034,.343,.063,-.99),o(un,.4,.151,0,.087,.066,.041,-.99),n(yi,0,0,.164,.059,.058,.013);else if(e==="farmhand"){r(En,-.196,0,0,.37,.062,.073),o(dn,.073,.009,0,.163,.141,.115);for(let a=0;a<7;a++)n(un,.073+.091*Math.sin(a),.091,.087*Math.cos(a),.042);n(Fi,.073,.119,0,.068)}else if(e==="harvester"){s(En,0,.067,0,.225,.023),o(Fi,0,0,0,.252,.217,.192);for(let a of[-.055,.04,.106])o(En,0,a,0,.23+a*.31,.025);for(let a of[-1,0,1])n(a===0?un:dn,a*.134,a?.15:.18,a?0:.087,.098),n(6140985,a*.134+.033,a?.248:.28,.045,.03,.065,.024,-.77)}else e==="fisher"?(o(En,0,.397,.53,.021,1.88,.046,0,.928),o(un,0,.079,.103,.047,.17,.05,0,.928),n(qn,.044,.037,.081,.071)):e==="accountant"?(o(ai,0,.12,0,.027,.32,.029,-.42),o(un,.07,-.039,0,.032,.076,.002,-.42),n(un,-.065,.27,0,.036)):e==="cook"&&(n(dn,0,0,0,.284,.25,.068),r(yi,0,.078,.047,.336,.286,.051),n(dn,0,.065,.076,.06,.06,.018),r(un,0,-.085,.067,.217,.079,.022),o(En,.31,.149,.034,.023,.34,.026,-.31),n(Fi,.377,.363,.034,.085,.116,.051,-.31))})}function Km(i,e){return e==="accountant"?yn(i,"ledger",({box:t,oval:n})=>{for(let s of[-.37,.37])t(En,s,.145,.527,.091,.29,.305);t(Fi,0,.321,.531,1,.089,.494),t(qn,0,.397,.54,.64,.081,.388);for(let s of[-1,1]){t(yi,s*.147,.445,.54,.28,.03,.344,-.07*s);for(let r=0;r<3;r++)t(ai,s*.148,.465,.446+r*.079,.171,.009,.012,-.07*s)}n(dn,-.41,.415,.561,.058)}):yn(i,e+"_station",({tub:t,loop:n,oval:s,box:r})=>{if(e==="well"){t(8956089,0,.23,.73,.38,.44,.43),t(5033978,0,.45,.73,.364,.025),n(Cs,0,.45,.73,.39,.053,Math.PI/2);for(let o of[-.34,.34])r(En,o,.72,.73,.062,.6,.062);r(dn,0,1.03,.73,.94,.1,.66),r(un,0,1.1,.73,.65,.06,.51)}else if(e==="board"){r(En,0,.55,.66,.106,1.1,.11),r(Fi,0,.99,.66,.86,.62,.125);for(let o of[-1,1]){r(qn,0,.99,.66+o*.072,.788,.54,.03),r(yi,0,.99,.66+o*.106,.43,.466,.043);for(let a=0;a<3;a++)r(ai,0,1.084-.082*a,.66+o*.136,.25,.022,.018);s(dn,.102,.852,.66+o*.134,.071,.071,.021)}}else if(e==="crate"){r(En,0,.17,.69,.75,.31,.5);for(let o of[.11,.272])r(Fi,0,o,.69,.81,.126,.543);for(let o of[-.22,0,.22])s(o?dn:un,o,.36,.7,.126)}else{let o=e==="stove";r(o?ai:qn,0,.23,.64,.848,.441,.49),r(o?4481397:Fi,0,.47,.64,.908,.062,.54);for(let a of[-.226,.226])s(un,a,.32,.38,.046);if(o)t(dn,0,.51,.64,.199,.04),n(un,0,.551,.64,.155,.029,Math.PI/2),r(dn,0,.16,.39,.442,.111,.026);else{r(Cs,0,.519,.64,.56,.032,.375);for(let a of[-.12,0,.12])s(a?dn:9160004,a,.58,.66,.069)}}})}function Od(i,e){let t={};function n(s,r){let o=t[s]=yn(i,e+"_"+s,r);return o.visible=o.castShadow=!1,o}if(e==="gardener"||e==="farmhand"||e==="fisher"){let s=e==="farmhand";n("spray",({oval:r})=>{for(let o=0;o<8;o++){let a=o/8;r(s?un:6347514,Math.sin(o*4)*.052,.16+1.12*a-1.42*a*a,.81*a,.036,s?.036:.056,.036)}})}return(e==="farmhand"||e==="harvester")&&(e==="farmhand"&&n("basket",({tub:s,loop:r,oval:o})=>{r(En,0,.084,0,.223,.025),s(Fi,0,0,0,.236,.189,.167),s(En,0,.089,0,.24,.026);for(let a of[-.084,.084])o(yi,a,.123,0,.071,.105,.071)}),n("produce",({oval:s})=>{let r=e==="farmhand";s(r?yi:dn,0,0,0,.108,r?.15:.112,.108),r||s(7454257,.038,.107,0,.035,.071,.028,-.83)})),e==="fisher"&&(n("line",({tub:s})=>s(ai,0,-.5,0,.009,1)),n("float",({oval:s,tub:r})=>{s(dn,0,0,0,.078,.122,.078),r(yi,0,0,0,.08,.055)}),n("fish",({oval:s,box:r})=>{s(5160921,0,0,0,.11,.132,.247),r(qn,0,0,-.252,.059,.182,.182,0,.785);for(let o of[-.078,.078])s(rh,o,.027,.119,.022);s(Cs,0,-.07,.048,.088,.066,.155)})),e==="cook"&&(n("pan",({tub:s,box:r})=>{s(ai,0,0,0,.238,.077,.202),r(En,0,-.01,-.307,.062,.053,.324)}),n("pancake",({tub:s,oval:r})=>{s(un,0,0,0,.181,.044),r(Cs,0,.024,0,.056,.016,.056)}),n("steam",({oval:s})=>{for(let r=0;r<4;r++)s(yi,Math.sin(r*5)*.128,r*.118,0,.046+r*.009)})),e==="accountant"&&n("stamp",({box:s,oval:r})=>{s(dn,0,0,0,.193,.062,.152),r(En,0,.102,0,.074,.1,.074)}),e==="manager"&&(n("clipboard",({box:s})=>{s(En,0,0,0,.407,.48,.04),s(yi,0,0,.03,.353,.429,.028),s(un,0,.203,.064,.192,.067,.064);for(let r of[-.124,-.072])s(ai,0,r,.051,.21,.018,.013)}),n("tick",({box:s})=>{s(qn,-.046,.013,0,.048,.112,.028,.78),s(qn,.039,.047,0,.048,.21,.028,-.72)})),t}var jm=(i,e)=>new F(i,0,e),Ua=(i,e)=>Math.atan2(e.x-i.x,e.z-i.z),Ud=(i,e,t)=>jm(i.x+Math.sin(e)*t,i.z+Math.cos(e)*t);function Jm({group:i,map:e,obstacles:t,eco:n,spot:s,visitor:r,api:o}){let a=window.POCO_CROPS?.farms().filter(g=>g.unlocked)||[],l=t.filter(g=>g.field).map((g,m)=>({...g,farm:a[m]})),c=t.filter(g=>g.item&&n.farm?.pens[g.item.id]),h=jm(0,-.48),u={},f=(g,m,y,M=0)=>({action:g,at:m,seconds:y,yaw:M});function d(g,m,y,M){if(u[g])return u[g];let v=g==="accountant"||g==="counter"?M:s(m,y)||M,b=(g==="board"||g==="well"?[-1.57,1.57,Math.PI,0]:[0,-1.57,1.57,Math.PI]).find(w=>{let _=Ud(v,w,.65);return e.allowed(_.x,_.z,{r:.35})});if(b!=null){let w=Km(i,g);w.position.copy(v),w.rotation.y=b;let _=Ud(v,b,.65);t.push({x:_.x,z:_.z,r:.48,crew:!0,prop:w})}return u[g]={at:v,yaw:b??0}}function p(g,m,y){for(let M of[0,.33,-.33,.77,-.77,1.47,-1.47,2.2,-2.2,Math.PI]){let v=Ud(g,m+M,g.footprint+.44);if(e.clear(v.x,v.z))return v}return y}function x(g,m){let y=[];for(let M of l){if(M.farm?.key==="pond")continue;let v=M.farm?.plots||[];for(let[b,w]of v.entries()){let _=v.length===4?2:Math.min(3,v.length),S=Math.floor(b/_),A=Math.ceil(v.length/_),C=(b%_-(_-1)/2)*.66,P=A>1?(S/(A-1)-.5)*1.48:0,B=p(M,C+P+(g==="gardener"?.32:-.32),m);y.push({...f(g==="gardener"?"water":"pick",B,1.85,Ua(B,M)),ready:w.ready})}}return g==="harvester"&&(y.reverse(),y.some(M=>M.ready))?y.filter(M=>M.ready):y.length?y:[f(g==="gardener"?"water":"pick",m,2.2,.24)]}return function(m,y){let M=f("deliver",h,1.25,Math.PI);if(m==="farmhand"){let _=[];for(let S of c){let A=p(S,(S.item.rot||0)+.45,y);_.push(f("scatter",A,2.3,Ua(A,S))),S.item.id==="coop"&&_.push(f("gather",A,1.86,Ua(A,S)))}return[..._.length?_:[f("scatter",y,2.3)],M]}if(m==="gardener"){let _=l.find(C=>C.farm?.key==="pond"),S=_&&p(_,0,y),A=_?{at:S,yaw:Ua(S,_)}:d("well",3.33,3.9,y);return[...x(m,y),f("refill",A.at,2.3,A.yaw)]}if(m==="harvester"){let _=d("crate",-1.8,5.3,y);return[...x(m,y),f("unload",_.at,1.64,_.yaw)]}if(m==="fisher")return[f("cast",y,1.23,-Math.PI/2),f("wait",y,2.5,-Math.PI/2),f("reel",y,2,-Math.PI/2),M];if(m==="cook"){let _=d("counter",y.x,y.z,y),S=d("stove",_.at.x+1.79,_.at.z,y);return[f("prep",_.at,2.6,_.yaw),f("flip",S.at,3.6,S.yaw)]}let v=d("accountant",y.x,y.z,y),w=new Date(o.today()+"T12:00").getDay()===1&&r?d("board",r.x-1.7,r.z+.67,y):null;return[f("write",v.at,3.5,v.yaw),f("stamp",v.at,1.6,v.yaw),w?f("check",w.at,2.4,w.yaw):M]}}function cr(i,e,t){if(e.distanceToSquared(t)<.0064)return[];let n=Math.ceil(e.distanceTo(t)/.12);for(let s=1;s<=n;s++){let r=s/n;if(!i.clear(e.x+(t.x-e.x)*r,e.z+(t.z-e.z)*r))return i.route(e,t)}return[t]}function Fd(i,e,t){let n=i.stop,s=i.stops[t];i.index=t,i.stop=s,i.elapsed=0,n&&!s.path&&(s.path=cr(e,i.root.position,s.at)),i.path=s.path?s.path.slice():cr(e,i.root.position,s.at),i.facing=s.yaw,i.root.userData.action=i.path.length?"walk":s.action}function oo(i,e,t){let n=e-i.rotation.y,s=Math.atan2(Math.sin(n),Math.cos(n));return i.rotation.y+=s*Math.min(1,t*12),Math.abs(s)}function ao(i,e,t){let{root:n,path:s}=i,r=s.at(-1);if(!r)return oo(n,i.facing,e),!1;let o=n.position,a=o.distanceTo(r),l=oo(n,Ua(o,r),e),c=Math.min(a,t*e*Math.max(.12,Math.cos(l)));return a<=c?(o.copy(r),s.pop()):o.lerp(r,c/a),i.gait+=c*6.7,!0}var Is=i=>Math.sin(Math.PI*i);function Ln(i,e,t,n){return i.visible=!0,i.position.set(e,t,n),i}function MM(i,e,t,n){let{parts:s,tool:r}=i,o=e==="cast",a=e==="reel",l=!o&&!a&&e!=="wait",c=a?Math.min(1,t*1.47):0,h=l?-.89:o?-.93*(1-t)+.23*Is(t):-.49*c+.033*Math.sin(n*5);if(r.position.set(.23,.499,.274),r.rotation.x=h,l){i.stop.action==="deliver"&&Ln(s.fish,-.2,.36,.39).rotation.set(.45,1.5,.22);return}let u=.499+.96*Math.cos(h)-1.28*Math.sin(h),f=.274+.96*Math.sin(h)+1.28*Math.cos(h),d=(u+.895)*(o?t*t:1-c)+.076;if(Ln(s.line,.23,u,f).scale.y=d,Ln(s.float,.23,u-d,f),a&&(Ln(s.fish,.23,u-d-.193,f).rotation.set(Math.sin(t*18)*.9,0,t*6.28),t<.4)){let x=Ln(s.spray,.23,-.91+Is(t/.4)*.38,f-.29);x.rotation.y=t*7}}function Fa(i,e,t){let{job:n,model:s,tool:r,parts:o,arm:a}=i,l=e==="walk",c=e==="talk",h=Math.min(1,i.elapsed/i.stop.seconds),u=Math.sin(l?i.gait:t*3.7),f=l?.164*Math.abs(u):.018*(1+u),d=["water","gather","pick","refill","unload","deliver"].includes(e)?Is(h):0;if(s.position.y=f,s.rotation.z=(l?.106:.042)*u,s.rotation.x=i.off?.15:.37*d,s.scale.y=1-.24*d,a.rotation.z=c?.42+.37*Math.sin(t*11):-.43+.21*u,!!r){for(let p of i.effects)p.visible=!1;if(r.visible=!c||n==="cook",r.rotation.set(0,0,0),r.position.set(.21,.421+f-.1*d,.38),!(c&&n!=="cook")){if(n==="fisher")return MM(i,e,h,t);if(n==="gardener")r.rotation.order="YXZ",r.rotation.y=-1.19,r.rotation.z=(e==="refill"?.69:-1.09)*d,e==="water"&&d>.43&&Ln(o.spray,.39,.18+.036*Math.sin(t*21),.686).scale.set(1,1,.71+.32*d);else if(n==="farmhand"){let p=e==="gather"||i.stop.action==="deliver";if(r.visible=!p,p&&Ln(o.basket,0,.366+f-.12*d,.441),e==="scatter"){let x=h*3%1;r.rotation.z=-.86*Is(x),r.position.y+=.182*Is(x),Ln(o.spray,.21-.36*x,.34+.24*Is(x)-.17*x,.511+.66*x).rotation.y=(x-.5)*1.33}}else if(n==="harvester")r.position.set(-.086,.37+f-.084*d,.422),r.rotation.z=u*.135;else if(n==="cook"){if(r.position.set(0,.36+f,.26),r.rotation.z=s.rotation.z,e==="prep"&&(a.rotation.z=-.93+.55*Math.sin(t*13),s.rotation.x=.14+.09*u,Ln(o.pancake,0,.61+.074*Math.abs(Math.sin(t*7)),.66)),e==="flip"){let p=h*2%1,x=Math.max(0,Math.sin(p*2*Math.PI)),g=Ln(o.pan,0,.696+.14*x,.676);g.rotation.x=-.38*Math.sin(p*2*Math.PI),Ln(o.pancake,0,g.position.y+.07+.81*x,.69).rotation.x=p<.5?p*4*Math.PI:0,Ln(o.steam,.212+.064*u,.74+t*.77%1*.33,.677).scale.setScalar(.52+.35*u)}}else if(n==="accountant")if(e==="write")r.position.set(.074+.111*Math.sin(t*4),.566+.018*Math.sin(t*24),.566+.088*Math.sin(t*7)),s.rotation.x=.132+.072*u;else if(e==="stamp"){r.visible=!1;let p=Math.abs(Math.cos(h*2*Math.PI));Ln(o.stamp,.11,.542+.36*p,.55),s.rotation.x=.22*(1-p),a.rotation.z=-.65+.63*p}else e==="check"&&(s.rotation.x=-.17+.16*u,r.rotation.z=.65*u);if(e==="gather"||e==="pick"||e==="unload"){let x=e==="unload"?1-h:h,g=Ln(o.produce,.24*Is(h),.33+.69*Is(h)+.15*x,1.17-.77*x);g.rotation.z=h*3.7}}}}var Yt=7550790,Nn=12147e3,vi=14517574,Yn=16758866,Ls=16764738,Rn=16772560,lo=555904,Bd=2341028,Ps=2569297,cs=15289683,Qm=[cs,lo,9794270,16749378,4361419,14309762,6731331];function kd(i,e){let t=yn(i,"lanterns",e);t.castShadow=t.receiveShadow=!1,t.material.dispose(),t.material=new Vt({vertexColors:!0})}function oh({tub:i,oval:e},t,n,s){i(Nn,t,n+.2,s,.29,.42,.2),i(Yn,t,n+.35,s,.31,.08);for(let r of[-1,1])e(Bd,t+r*.16,n+.58,s,.12,.31,.09,-r*.65);e(9226297,t,n+.67,s,.12,.35,.13),e(cs,t,n+1,s,.12)}function e0({tub:i,loop:e,oval:t},n,s,r,o){i(16093204,n,s,r,.129*o,.279*o,.12*o);for(let a of[-.138,.126])i(Rn,n,s+a*o,r,.134*o,.039*o);e(Yn,n+.143*o,s,r,.081*o,.027*o);for(let a of[-1,0,1])t(16775644,n+a*.079*o,s+(.18-.03*Math.abs(a))*o,r,.08*o,.07*o,.126*o)}function t0(i,e){return yn(i,e+"_mug",t=>{if(e==="beer")return e0(t,0,0,0,1);t.tub(e==="agua"?7462379:16736866,0,0,0,.124,.307,.101),t.box(Rn,.056,.202,0,.033,.234,.033,-.25)})}function n0(i,e){let[t,n,s]={frog:[.25,1.17,.31],ajo:[.21,.92,.436],parrot:[.16,.99,.32]}[e]||[.15,.87,["penguin","panda","redpanda","puppy"].includes(e)?.416:.382];yn(i,"sleep_mask",({oval:r,box:o})=>{o(Ps,0,n+.023,s,.35,.088,.07);for(let a of[-1,1]){r(lo,a*t,n,s,.172,.123,.071);for(let l of[-1,1])r(Rn,a*t+l*.034,n-.016,s+.071,.047,.011,.01,l*.36)}})}var ah=[0,-.84,.84,-1.68,1.68,-2.52,2.52];function i0(){let i=new Je;return i.name="cantina",yn(i,"taproom",e=>{let{box:t,tub:n,oval:s}=e;t(Yt,0,.025,0,6.46,.18,2.77);for(let r=-4;r<=4;r++)t(r%2?vi:13595971,0,.12,r*.304,6.48,.07,.296);t(lo,0,1.54,-1.19,6.12,2.89,.23),t(Ps,0,1.72,-1.05,5.64,1.87,.11);for(let r of[-1,1]){for(let o of[-1.13,.71]){t(Yt,3.03*r,1.71,o,.19,3.38,.19);for(let a of[.37,2.94,3.29])t(Yn,3.03*r,a,o,.26,.14,.26)}t(Nn,3.03*r,3.14,-.22,.22,.23,2.36),t(Yn,2.66*r,2.83,-1,.91,.14,.19,r*.74);for(let o of[1.04,1.76]){t(vi,r*1.9,o,-.91,2.15,.103,.4);for(let a=0;a<5;a++){let l=r*(1.16+a*.37),c=[Bd,cs,Yn,8632815][(a+(o>1?1:0))%4];n(c,l,o+.214,-.88,.078,.32),n(c,l,o+.403,-.88,.04,.18),n(Rn,l,o+.2,-.88,.083,.089)}}oh(e,3.02*r,.14,1.07)}for(let r=0;r<4;r++)t(r%2?cs:13579588,0,3.03+r*.121,-.32-r*.34,6.73,.16,.47,0,.32);t(Yn,0,3.01,-.115,6.8,.13,.15),n(Yt,0,2.19,-.943,.808,.17,.808,0,Math.PI/2),n(Nn,0,2.19,-.85,.72,.11,.72,0,Math.PI/2),e0(e,-.063,2.11,-.68,2.64),t(lo,0,.47,.76,5.88,.75,.53);for(let r=-8;r<=8;r++)t(r%2?Bd:Ls,r*.33,.472,1.036,.197,.197,.032,Math.PI/4);t(vi,0,.81,.76,6,.19,.63),t(Yt,0,.929,.76,6.12,.11,.69),t(Yn,0,.83,1.09,6.06,.043,.042),t(Yn,0,.245,1.076,5.97,.055,.08);for(let r of ah)n(Yt,r,.35,.014,.093,.39,.13),n(Ls,r,.5,.014,.301,.06),n(cs,r,.578,.014,.316,.119);for(let r=-6;r<=6;r++){let o=r*.48,a=2.71+.016*r*r;t(Ps,o,a,.665,.503,.033,.041,r*.063),n(Yt,o,a-.085,.67,.045,.158)}}),kd(i,({oval:e,loop:t})=>{t(Ls,0,2.19,-.79,.744,.038);for(let n=-6;n<=6;n++)e([16770434,16748408,16775613,7403501][(n+8)%4],n*.48,2.49+.016*n*n,.665,.099,.135,.099)}),i}function s0(i){let e=new Je;return e.name="bunkhouse",yn(e,"bunkhouse_cabin",t=>{let{box:n,tub:s,oval:r}=t;n(Yt,0,.14,0,3.56,.26,2.55),n(Rn,0,1.21,0,3.36,2.04,2.43);for(let o=0;o<4;o++)n(Nn,0,.326+o*.155,0,3.48,.14,2.49);n(Nn,0,2.25,0,3.49,.26,2.5);for(let o=0;o<8;o++)n(vi,0,2.42+o*.123,0,3.34-o*.42,.134,2.44);for(let o of[-1,1]){for(let a=0;a<6;a++)n(a%2?lo:1608850,o*(.175+a*.342),3.483-a*.211,0,.52,.207,3.08,-o*.55);n(Ps,o*1.035,2.894,1.529,2.48,.205,.117,-o*.55),n(Yn,o*1.027,2.866,1.603,2.45,.068,.046,-o*.55),n(Yt,o*1.59,1.25,1.23,.142,2.21,.15),n(Yt,o*1.103,1.48,1.235,.767,.98,.103),n(Nn,o*1.103,1.48,1.342,.058,.87,.077),n(Nn,o*1.103,1.48,1.342,.73,.055,.078),n(vi,o*1.103,.982,1.31,.85,.12,.279),oh(t,o*1.36,.02,1.41)}if(n(Ps,0,3.612,0,.19,.17,3.21),n(Yt,0,1.016,1.26,1.16,1.966,.136),n(lo,0,.998,1.34,.958,1.823,.089),r(Ls,.313,.906,1.435,.079),n(vi,0,.118,1.57,1.4,.19,.46),s(Ps,0,2.614,1.292,.47,.121,.47,0,Math.PI/2),i>=3&&(n(Nn,-1.19,3.19,-.54,.47,1.28,.5),n(Rn,-1.19,3.83,-.54,.6,.17,.61)),i>=5){for(let o of[-1,1])n(Yn,o*1.57,2.09,1.47,.125,.52,.117,o*.56);n(cs,0,2.108,1.592,3.79,.184,.74,0,.27)}}),kd(e,({box:t,tub:n,oval:s})=>{for(let r of[-1,1])t(i?16764258:8834009,r*1.103,1.48,1.305,.62,.83,.043);n(Ls,0,2.623,1.369,.297,.059,.297,0,Math.PI/2),n(Ps,.11,2.691,1.41,.263,.039,.263,0,Math.PI/2);for(let r=0;r<i;r++)s(Rn,(r-(i-1)/2)*.136,1.622,1.407,.05)}),e}function lh(i,e,t){let n=Qm[e%Qm.length];return yn(i,t?"bunk_"+e:"grass_blanket_"+e,({box:s,oval:r,tub:o})=>{if(t){s(Nn,0,.266,0,1.602,.276,2.117),s(vi,0,.665,-.99,1.565,1.034,.145),s(Yt,0,.452,1.008,1.59,.537,.133);for(let l of[-1,1])for(let c of[-.97,.977]){let h=c<0?1.264:.76;o(Nn,l*.751,h/2,c,.089,h),r(Ls,l*.751,h,c,.105)}s(Rn,0,.477,0,1.46,.249,1.92)}else s(n,0,.03,0,1.44,.059,1.85);let a=t?.6:.07;r(16775145,0,a+.12,-.54,.669,.171,.382),s(n,0,a+.06,.356,1.471,.14,1.12),r(n,0,a+.103,.29,.72,.29,.542);for(let l of[-1,1])s(Rn,0,a+.14,.796+l*.058,1.48,.03,.052);for(let l=-2;l<=2;l++)s(Ls,l*.243,a+.378-.022*l*l,.36,.096,.094,.096,.76)})}function zd(i,e){let t=document.createElement("canvas");t.width=384,t.height=98;let n=t.getContext("2d");n.fillStyle="#ffcf81",n.fillRect(0,0,384,98),n.fillStyle="#542839",n.fillRect(6,6,372,86),n.font="bold 64px system-ui",n.textAlign="center",n.fillStyle="#fff6d5",n.fillText(e,192,71,354);let s=new $s(t);s.colorSpace=Rt;let r=new _t(new Ks(1.44,.37),new Vt({map:s}));r.name="nameplate_"+e,r.userData.jobArt=!0,r.position.set(0,.575,1.101),r.rotation.x=-.38,i.add(r)}function r0(i){let e=yn(i,"floor",({box:n,tub:s})=>{n(Yt,0,-.244,0,10.46,.312,7.44);for(let r=-8;r<=8;r++)n(r%2?15047264:14782547,0,-.069,r*.43,10.4,.131,.421);n(cs,0,.02,.12,2.36,.045,6.84);for(let r of[-1,1])for(let o of[.93,1.056])n(Yn,r*o,.048,.12,.053,.016,6.78);for(let r=-3;r<=3;r++)s(Yn,0,.048,r*.9,.21,.022)}),t=yn(i,"outside",({box:n})=>{n(Nn,0,.06,3.439,2.39,.14,.566);for(let s of[-1,1])n(Rn,s*.17,.143,3.477,.438,.031,.092)});return yn(i,"pine_panelling",n=>{let{box:s,tub:r,oval:o}=n;s(4560024,0,1.88,-3.645,10.39,3.85,.22);for(let a=0;a<7;a++)s(a%2?vi:Nn,0,.107+.186*a,-3.494,10.38,.177,.18);for(let a of[1.412,3.748])s(Yt,0,a,-3.414,10.5,.17,.301);for(let a of[-1,1]){for(let l of[1.343,5.024])s(Nn,a*l,1.918,-3.43,.25,3.893,.33);s(Yt,a*3.127,2.536,-3.49,2.24,1.941,.188),s(Rn,a*3.127,2.536,-3.383,2.043,1.762,.09),s(Ps,a*3.127,2.536,-3.291,1.923,1.646,.109),s(Rn,a*3.127,2.536,-3.18,.074,1.734,.1),s(Rn,a*3.127,2.587,-3.18,1.954,.078,.109);for(let l of[-1,1])o(cs,a*3.127+l*1.03,2.96,-3.073,.314,.706,.19,-l*.311),o(cs,a*3.127+l*1.144,1.968,-3.075,.197,.386,.15,l*.26),o(Ls,a*3.127+l*1.156,2.337,-3.035,.159,.119,.18);s(vi,a*3.127,1.547,-3.14,2.764,.137,.546),oh(n,a*4.707,.01,-.277),s(Yt,a*5.092,.376,0,.194,.811,7.433),s(vi,a*5.092,.808,0,.26,.11,7.49)}s(Nn,0,.554,-3.126,1.994,1.107,.753),s(vi,0,1.152,-3.126,2.133,.11,.863);for(let a of[-1,1])s(Yn,0,.566+a*.268,-2.733,1.807,.46,.09),o(Yt,0,.566+a*.268,-2.641,.09);oh(n,-.666,1.2,-3.12),r(Yt,.537,1.592,-3.12,.067,.763),r(Yt,.537,1.251,-3.12,.261,.11),r(Yt,0,2.825,-3.43,.689,.182,.689,0,Math.PI/2),r(Rn,0,2.825,-3.33,.584,.077,.584,0,Math.PI/2),s(Yt,0,3.05,-3.25,.057,.47,.059),s(Yt,.144,2.743,-3.25,.341,.059,.059,-.45)}),kd(i,({tub:n,oval:s})=>{n(16761178,.537,1.947,-3.12,.199,.422,.369);for(let r of[-1,1])for(let o=0;o<5;o++)s(Rn,r*(2.507+.29*o),2.077+o*3%5*.249,-3.223,.054)}),{boards:e,exit:t}}function Bi(i){i.traverse(e=>{e.userData.jobArt&&(e.material.map?.dispose(),e.geometry.dispose(),e.material.dispose())}),i.clear()}function o0(i,e,t,n){let s=n?1:-1,r=n?2.14:.85,o=n?[-r,-1,0,1,r]:[-r,0,r];for(let a of[.86,.73,.59,.47,.36])for(let l=0;l<21;l++)for(let c=0;c<Math.max(1,l*7);c++){let h=c*2*Math.PI/(l*7||1),u=s*(4.04+l*.53*Math.sin(h)),f=(n?.31:-.62)+l*.53*Math.cos(h);if(Math.hypot(u,f)>i.radius||!o.every(p=>i.allowed(u+p*a,f,{r:1.48*a})))continue;let d=new F(u,0,f+1.61*a+.39);if(i.allowed(u,d.z,{r:.33})){t.position.set(u,0,f),t.scale.setScalar(a);for(let p of o)e.push({x:u+p*a,z:f,r:1.29*a+.25,footprint:1.45*a,lodging:!0});return e.push({x:u,z:d.z,r:0,footprint:.43,lodging:!0}),d}}}function bM(){let i=new Je,e=new Je,t=[];i.name="bunkhouse_room",i.add(e),i.visible=!1;let n={rect:[-5,-3.42,5,3.57],door:[0,3.04]},s=new mi(-1,1,1,-1,.1,80),r=new pi(16760688,8,8,1.6);r.position.set(.54,2.4,-2.45),i.add(r);function o(l,c,h,u){let f=Math.max(11.6/l,9.4/c)*h;s.left=-l*f/2,s.right=-s.left,s.top=c*f/2,s.bottom=-s.top,s.updateProjectionMatrix();let d=Math.max(0,1-h);s.position.set(u.x*d,14.5,16+u.z*d),s.lookAt(u.x*d,.92,u.z*d)}return{root:i,...r0(i),beds:e,layout:n,camera:s,frame:o,bunks:!0,night(l){r.intensity=6+5*l},door:new F(0,0,3.04),map:Na(n,t),walls:t}}function SM(i,e,t,n,s){let{walls:r,beds:o}=i;Bi(o),r.length=0,r.push({x:0,z:-3.39,r:1.31});for(let a=0;a<e;a++){let l=(a%2?1:-1)*[2.14,3.94,2.91][a>>1],c=a<4?-1.82:1.76,h=new Je;h.name="bed_"+a,h.position.set(l,0,c),o.add(h);for(let f of[-.55,.55])r.push({x:l,z:c+f,r:1.09});lh(h,a,!0);let u=t.find(f=>f.bed===a)?.pet;if(u){let f=window.POCO_PETS.types.get(u);zd(h,window.POCO_PETS.find(s,u)?.name||f?.en||u)}else zd(h,n.two("Free","Libre"))}}function a0({world:i,map:e,obstacles:t,eco:n,api:s,jobs:r}){let o=new Je;o.name="crew_buildings",i.add(o);let a,l,c,h,u,f,d;function p(g){let m=r.housing(),y=m.level+":"+m.tavern;if(y!==f||o.children.length&&!t.some(v=>v.lodging)){f=y;for(let v=t.length-1;v>=0;v--)t[v].lodging&&t.splice(v,1);Bi(o),l=c=u=h=null,m.level&&(h=s0(m.beds),h.name=m.node,c=o0(e,t,h,!1),c?(o.add(h),a||(a=bM())):Bi(h)),m.tavern&&(l=i0(),l.name="tavern",u=o0(e,t,l,!0),u?o.add(l):(Bi(l),l=null))}let M=m.beds+":"+g.map(v=>v.pet+"-"+v.bed).join(",");a&&M!==d&&(SM(a,m.beds,g,s,n),d=M)}function x(g){let m=g.intersectObject(o,!0)[0];if(m)return m.object.parent===l?"tavern":"bunkhouse"}return{layout:p,pick:x,get bar(){return l},get barDoor(){return u},get door(){return c},get room(){return a},stop(){Bi(o),a&&Bi(a.root)}}}function l0(i,e){let t=!!i.timeOfDay?.()?.isNight;function n({detail:s}){typeof s?.isNight!="boolean"||s.isNight===t||(t=s.isNight,e(t))}return window.addEventListener("poco:time-of-day",n),{get isNight(){return t},stop(){window.removeEventListener("poco:time-of-day",n)}}}var Hd=new WeakSet,Ba=(i,e)=>new F(i,0,e);function c0(i){let{world:e,api:t,jobs:n,eco:s,pet:r,people:o,map:a,makePet:l,reduce:c,el:h,esc:u}=i,f=a0(i),d=new Je;d.name="night_crew",e.add(d);let p=document.createElement("div");p.className="work-voice crew-toast",p.setAttribute("role","status"),p.hidden=!0,h.append(p);let x=l0(t,G=>{G||(_=!1),!b&&!(G&&_)&&(M=!0)}),g=[],m=[],y="day",M=!0,v=0,b,w,_=!1,S="",A=!1,C=G=>{d.userData.phase=y=G,v=0};function P(){for(let G of m)G.fx?.dispose(),G.root.removeFromParent(),Bi(G.root);Bi(d),w=null,m=[],p.hidden=!0}function B(){g=n.beds(),f.layout(g);let G=JSON.stringify([g,n.housing().level,!!f.bar,f.door,f.barDoor]);G!==S&&(M=!0),S=G;let se=n.lastOuting();se&&!Hd.has(se)&&(M=!0),se||(_=!1)}function O(G){let se=f.door||Ba(0,-.77),le=i.collector(),$;for(let ce=1.42;ce<=a.radius*2;ce+=.66)for(let j=0;j<12;j++){let ue=(j+G)*Math.PI/6,ie=se.x+ce*Math.sin(ue),ne=se.z+ce*Math.cos(ue);if(!(le&&Math.hypot(ie-le.x,ne-le.z)<1.55)&&!(!a.allowed(ie,ne,{r:.64})||m.some(he=>he.outside&&Math.hypot(ie-he.home.x,ne-he.home.z)<=1.44))){if(ne>=se.z-.9&&!(ne<-.86&&Math.abs(ie)<3))return Ba(ie,ne);$||($=Ba(ie,ne))}}return $||se.clone()}function R(){M=!1;let G=n.lastOuting(),se=f.bar&&G&&(!Hd.has(G)||b===G);b=se?G:null;let le=(x.isNight||_)&&(g.length>1||f.door),$=y==="sleep";if(P(),!g.length||!se&&!le){A=!0,C("day");return}se&&(Hd.add(b),w=new pi(16761470,5.6,5,1.6),w.position.copy(f.bar.position).add(new F(0,2.44,1.33)),d.add(w),p.innerHTML=u(b.toast.en)+(t.bilingual?"<small lang=es>"+u(b.toast.es)+"</small>":""));for(let[ce,j]of g.entries()){let ue=new Je,ie=l(j.pet),ne=j.outside||!f.door;ue.name="crew_"+j.pet,ue.userData.outside=ne;let he=ne?O(ce):f.door,be=o.find(oe=>oe.pet===j.pet);ue.position.copy($?he:be?.root.position||r.position),ue.add(ie),d.add(ue);let Ne=se&&t0(ue,b.drink);Ne&&(Ne.visible=!1),m.push({root:ue,model:ie,mug:Ne,i:ce,home:he,outside:ne,slot:j.bed,arm:ie.getObjectByName("pet_arm"),gait:0,facing:0})}L(!!se,c||!se&&(!A||$)),A=!0}function L(G,se=!1){C(G?"walkOut":"walkHome");for(let le of m){let{root:$,i:ce}=le,j=$.position;!G&&le.mug&&(le.mug.removeFromParent(),Bi(le.mug),le.mug=null),$.userData.action=y,$.scale.setScalar(.78),j.y=0;let ue=G?f.barDoor:le.home,ie=G||!b?j:f.barDoor;if(le.path=se?[]:cr(a,ie,ue).slice(),ie!==j&&(le.path.push(ie),le.leaping=!0,le.model.rotation.set(0,0,0),j.copy(le.seat),j.y=.61*f.bar.scale.x),le.delay=se?0:ce*.14,G){let ne=f.bar.scale.x,he=f.bar.position;le.seat=Ba(he.x+ah[ce]*ne,he.z),le.step=Ba(le.seat.x,he.z+1.57*ne),le.path.unshift(le.step)}se&&H(le,G)}G||(b=null,w?.removeFromParent(),w=null)}function z(G,se,le){let $=f.bar.scale.x;G.jump=Math.min(1,(G.jump||0)+se/.43);let ce=le?G.jump:1-G.jump,j=G.root.position;j.lerpVectors(G.step,G.seat,ce),j.y=$*(.61*ce+1.19*Math.sin(Math.PI*ce)),G.root.scale.setScalar(.78+(.707*$-.78)*ce),G.model.position.y=0,!(G.jump<1)&&(G.jump=0,G.leaping=!1,le&&H(G,!0))}function H(G,se){let{root:le,model:$}=G;if(G.path=[],le.rotation.set(0,0,0),$.position.set(0,0,0),$.rotation.set(0,0,0),G.arm.rotation.z=-.48,se){let ce=f.bar.scale.x;le.userData.action="sit",le.position.copy(G.seat).y=.61*ce,le.scale.setScalar(.707*ce),G.mug.visible=!0,G.mug.position.set(.26,.657,.65);return}le.userData.action="sleep",G.outside?(le.position.copy(G.home),le.scale.setScalar(.81),le.rotation.y=G.i%2?-.27:.27,lh(le,G.i,!1)):(f.room.beds.children[G.slot].add(le),le.position.set(0,0,0),le.scale.setScalar(1)),$.scale.setScalar(.83),n0($,g[G.i].pet),$.position.set(.033,G.outside?.134:.664,.306),$.rotation.set(-1.247,.06,G.i%2?.22:-.22,"YXZ"),G.fx=t.sleepEffect?.(le,G.outside?.98:1.51)}function q(G,se){let{root:le,model:$,mug:ce,i:j}=G,ue=Math.round(ah[j]/.84)%2?1:-1,ie=y==="dance",ne=c?0:Math.sin(se*8+j*.84),he=c?1:Math.pow(.5-.5*Math.cos(Math.min(v,3.6)*Math.PI/.9),2);le.userData.action=y,$.rotation.z=ie?ne*.218:ue*he*.116,$.rotation.y=ue*(.14+he*.22),$.position.y=ie?Math.abs(ne)*.18:Math.max(ne,0)*.049,G.arm.rotation.z=.51*he,ce.position.set(ue*(.283+.183*he),.692+he*.487+$.position.y,.636-.083*he),ce.rotation.y=ue>0?Math.PI:0,ce.rotation.z=he*.253}function U(G,se,le){if(M&&R(),y!=="day"&&!(le&&b))if(v+=se,y==="sleep")for(let $ of m)$.outside!==le&&(c||($.model.position.y=($.outside?.134:.664)+.014*Math.sin(G*2.37+$.i)),$.fx?.tick(G));else if(y==="walkOut"||y==="walkHome"){let $=y==="walkOut",ce=!1;for(let j of m)if(j.root.userData.action===y){if((j.delay-=se)>0){ce=!0;continue}if(j.leaping||$&&!j.path.length){z(j,se,$),ce=!0;continue}v<10&&ao(j,se,3.53)?(ce=!0,j.model.position.y=.165*Math.abs(Math.sin(j.gait)),j.model.rotation.z=.09*Math.sin(j.gait)):H(j,$)}ce||C($?"toast":"sleep")}else{for(let $ of m)q($,G);y==="toast"&&v>3.95&&C("dance"),y==="dance"&&v>(c?.2:2.77)&&(_=!0,L(!1,c))}}function V(G,se){p.hidden=!!se||y!=="toast",p.hidden||G(m[0].root.position,1.59*f.bar.scale.x,p)}return{layout:B,tick:U,draw:V,sites:f,get active(){return y!=="day"},get managesPet(){return y!=="day"&&g.some(G=>G.pet===s.pets.active)},get focus(){return b&&y!=="walkOut"&&f.bar},stop(){x.stop(),P(),f.stop(),p.remove()}}}var h0={gardener:[["Hear that little fizz? The soil was thirsty.","\xBFOyes c\xF3mo burbujea? La tierra ten\xEDa sed."],["I count the sprouts on my way back.","De regreso cuento los brotes."],["A drink for the roots, a splash for my toes.","Ag\xFCita para las ra\xEDces y un chapuz\xF3n para mis patas."],["That tiny leaf was curled up yesterday!","\xA1Ayer esa hojita estaba enrollada!"]],farmhand:[["The hens know the sound of my scoop.","Las gallinas reconocen el ruido de mi pala."],["One of the eggs is still warm!","\xA1Uno de los huevos sigue calientito!"],["A little grain here, a little grain there.","Un poquito de grano aqu\xED y otro poquito all\xE1."],["I say good morning to every beak.","A cada piquito le doy los buenos d\xEDas."]],harvester:[["Give it a twist. There it goes!","Dale una vueltecita. \xA1Ya sali\xF3!"],["I save the soft ones for the top.","Los m\xE1s suavecitos van hasta arriba."],["Can you smell that basket from there?","\xBFTe llega el olor de la canasta hasta all\xE1?"],["One more row and it\u2019s back to the crate.","Una fila m\xE1s y regreso al caj\xF3n."]],fisher:[["Shh. See those little rings?","Silencio. \xBFVes esos circulitos?"],["That one leapt right over my hat!","\xA1Ese salt\xF3 por encima de mi sombrero!"],["I let the tiny ones swim home.","A los chiquitos los dejo volver a casa."],["A tug, a wiggle, then I reel it in.","Un jaloncito, un meneo y recojo el hilo."]],cook:[["Ready? Watch this flip!","\xBFTodo listo? \xA1Mira c\xF3mo le doy la vuelta!"],["The first pancake is always a funny shape.","El primer hot cake siempre sale chueco."],["I can hear the butter singing.","Oigo cantar a la mantequilla."],["I saved you the crispy edge.","Te guard\xE9 la orillita dorada."]],accountant:[["I check the numbers twice before I stamp.","Reviso las cuentas dos veces antes de sellar."],["My stamp makes the best little thump.","Me encanta c\xF3mo suena mi sello."],["Even a single carrot gets its own line.","Hasta una zanahoria tiene su propio rengl\xF3n."],["I keep the receipts in date order.","Guardo los recibos por fecha."]],happy:[["I\u2019ve got a spring in my step today!","\xA1Hoy ando de muy buen humor!"],["I like working with this crew.","Me gusta trabajar con este equipo."],["That carrot hit the spot.","Esa zanahoria me cay\xF3 de maravilla."]],hungry:[["My tummy is louder than the waves.","Mi panza suena m\xE1s fuerte que las olas."],["Could I have a carrot, please?","\xBFMe das una zanahoria, por favor?"],["Time for a snack before I work again.","Necesito comer algo antes de volver a trabajar."]],unpaid:[["We were short on carrots for my pay.","Nos faltaron zanahorias para mi sueldo."],["I\u2019m off today. Let\u2019s save up for tomorrow.","Hoy descanso. Vamos a ahorrar para ma\xF1ana."],["A lesson could help cover our wages.","Una lecci\xF3n nos ayudar\xEDa a pagar los sueldos."]],tired:[["Just stretching my paws for a bit.","Nom\xE1s estoy estirando las patitas."],["Whew! That was quite a trip.","\xA1Uf! Estuvo largo el recorrido."],["A moment in the shade sounds good.","Se antoja un ratito a la sombra."]],monday:[["Monday already? Better check the mail.","\xBFYa es lunes? Hay que revisar el correo."],["The otter brought the weekly bill.","La nutria trajo la cuenta de la semana."],["Have you seen that little gold badge?","\xBFViste esa plaquita dorada?"]],morning:[["The grass is still damp.","El pasto sigue h\xFAmedo."],["Up before the gulls today!","\xA1Hoy me levant\xE9 antes que las gaviotas!"]],day:[["The sunshine feels good on my back.","Qu\xE9 rico se siente el sol en la espalda."],["Those clouds look like little buns.","Esas nubes parecen panecitos."]],evening:[["Let\u2019s count stars after this.","Al rato contamos estrellas."],["The sea breeze is cooler now.","Ya refresc\xF3 la brisa del mar."]],lesson:[["You did a lesson! Teach me something?","\xA1Terminaste una lecci\xF3n! \xBFMe ense\xF1as algo?"],["I heard you\u2019ve been practicing. Nice work!","Me contaron que estuviste practicando. \xA1Muy bien!"],["You studied, I worked. What a team!","T\xFA estudiaste y yo trabaj\xE9. \xA1Qu\xE9 equipo!"]],collector:[["Good day! May I show you your bill?","\xA1Buen d\xEDa! \xBFTe muestro tu cuenta?"],["I kept the paperwork dry all the way here.","Cuid\xE9 que no se mojaran los papeles en el viaje."],["Would you like to check the figures together?","\xBFRevisamos las cuentas juntos?"]],late:[["Ahem. This bill is overdue.","Ejem. Esta cuenta ya se venci\xF3."],["That late fee is giving me a headache.","Ese recargo me da dolor de cabeza."],["Let\u2019s settle this before another trip.","Hay que pagar antes de mi pr\xF3xima visita."]],paid:[["Your accountant paid. Everything balances!","Tu contador ya pag\xF3. \xA1Todo cuadra!"],["A tidy ledger! I could hug your accountant.","\xA1Qu\xE9 cuentas tan claras! Abrazar\xEDa a tu contador."],["Please thank your accountant for me.","Dale las gracias a tu contador de mi parte."]]},ch=[[["How\u2019s your round going?","\xBFC\xF3mo va tu recorrido?"],["Nearly there! And yours?","\xA1Ya casi acabo! \xBFY t\xFA?"]],[["Race you home later?","\xBFAl rato echamos carreritas?"],["Last one back does the dishes!","\xA1Quien llegue al final lava los platos!"]],[["Save me a spot in the shade.","Gu\xE1rdame un lugar a la sombra."],["Right under the pink tree!","\xA1Debajo del \xE1rbol rosa!"]],[["Did you hear that gull?","\xBFO\xEDste esa gaviota?"],["I thought that was you!","\xA1Pens\xE9 que eras t\xFA!"]]];function Gd(i,e,t){if(i.job==="collector"){let s=window.POCO_JOBS.tax();return s.late?"late":!s.total&&s.history[0]?.by==="accountant"?"paid":"collector"}let n=window.POCO_PETS;return n.mood(n.find(e,i.pet),t.today()).missed?"hungry":i.today==="broke"?"unpaid":i.off||i.root.userData.laps%3===2?"tired":"happy"}function Vd(i,e,t){let n=Gd(i,e,t),s=new Date,r=[i.job,n];i.job!=="collector"&&(s.getDay()===1&&r.push("monday"),e.day?.earned&&r.push("lesson"),r.push(s.getHours()<11?"morning":s.getHours()<18?"day":"evening"));let o=n!=="happy"?n:i.turns%2?r[1+Math.floor(i.turns/2)%(r.length-1)]:i.job;return i.turns++,i.counts[o]=(i.counts[o]||0)+1,h0[o][(i.counts[o]-1)%h0[o].length]}var u0={happy:["Happy","Feliz"],hungry:["Hungry","Con hambre"],tired:["Tired","Con sue\xF1o"],unpaid:["Unpaid","Sin pago"],collector:["Tax collector","Recaudador"],late:["Overdue","Vencido"],paid:["Paid","Pagado"]};function d0({el:i,eco:e,api:t,esc:n,jobs:s}){let r=document.createElement("dialog"),o=document.createElement("div"),{two:a,bilingual:l}=t,c=window.POCO_PETS;r.className="work-card",r.setAttribute("aria-labelledby","crew-title"),o.className="work-voice",o.setAttribute("role","status"),o.hidden=!0,i.append(r,o);let h,u,f=0,d=0,p=([_,S])=>{o.innerHTML=n(_)+(l?"<small lang=es>"+n(S)+"</small>":""),o.hidden=!1},x=(_,S,A,C="")=>'<button type="button" data-work="'+_+'" '+C+">"+n(a(S,A))+"</button>",g=()=>x("back","Cancel","Cancelar");function m(){let _=h,S=Gd(_,e,t),A=_.job==="collector",C=A?a(...u0.collector):a(_.en,_.es),P=a(...u0[S]),B=A||S==="hungry"?"":" \xB7 "+a("Fed","Ya comi\xF3"),O=s.report(1)[0],R=O?.date===t.today()&&O.lines.slice().reverse().find(U=>U.pet===_.pet&&U.job===_.job),L=A&&s.tax().total,z=A?a(L+" carrots due",L+" zanahorias por pagar"):a(_.wage+" carrots/day",_.wage+" zanahorias al d\xEDa"),H=A?"":R?a(R.en,R.es):a("Waiting for the next shift","En espera del pr\xF3ximo turno"),q=x("talk","Talk","Platicar")+(A?x("bill","View bill","Ver cuenta"):x("feed","Feed","Alimentar")+x("change","Change job","Cambiar trabajo")+x("fire","Fire","Despedir"));r.innerHTML=`<header><img width="54" height="54" alt="" src="art/items/${A?"tax_collector":"job_"+n(_.job)}.png"><div><strong id="crew-title">${n(C)}</strong>
      <div class="work-stats">${n(A&&S==="collector"?z:P+B)}${A&&S==="collector"?"":"<br>"+n(z)}</div></div>
      <button type="button" data-work="close" aria-label="${a("Close","Cerrar")}">\xD7</button></header>
      ${H?"<p><b>"+a("Today","Hoy")+"</b> "+n(H)+"</p>":""}<div class="work-options">${q}</div>`,r.append(o)}function y(){h=null,o.hidden=!0,i.append(o),r.close(),i.classList.remove("talking-to-crew")}function M(_){h=_,u=null,delete o.dataset.chat,m(),p(Vd(_,e,t)),i.classList.add("talking-to-crew"),r.showModal()}r.oncancel=_=>{_.preventDefault(),y()},r.onclick=_=>{let S=_.target.closest("button"),A=h;if(!A)return;if(!S){let B=r.getBoundingClientRect();(_.clientX<B.left||_.clientX>B.right||_.clientY<B.top||_.clientY>B.bottom)&&y();return}let C=S.dataset.work,P=r.querySelector(".work-options");if(C==="close")return y();if(C==="back")return m();if(C==="talk")return p(Vd(A,e,t));if(C==="bill")return y(),s.taxPage();if(C==="feed"){let B=c.types.get(A.pet).meal,O=c.find(e,A.pet),{missed:R,reserve:L}=c.mood(O,t.today());if(!R&&L>=c.capacity(e))return p(["I\u2019m full. Thanks for checking!","Ya com\xED. \xA1Gracias por preguntar!"]);if(e.carrots<B)return p(["We need a few more carrots.","Nos faltan unas zanahorias."]);P.innerHTML=x("meal",(R?"Feed":"Stock a meal")+" \xB7 "+B+" carrots",(R?"Dar de comer":"Guardar comida")+" \xB7 "+B+" zanahorias")+g()}else if(C==="meal"){if(c.feed(e,A.pet,t.today(),1)){t.save(),m(),p(["Thanks for the carrots!","\xA1Gracias por las zanahorias!"]);let B=i.querySelector('[data-eco="warning"]');if(B){let O=c.warning(e,t.today(),a);O?B.textContent=O:B.remove()}}}else if(C==="fire")P.innerHTML=x("confirm","End this job?","\xBFTerminar este trabajo?")+g();else if(C==="confirm")y(),s.fire(A.pet);else if(C==="change"){let B=s.jobs.filter(O=>!s.why(O.id));if(!B.length)return p(["There are no open jobs right now.","Ahorita no hay vacantes."]);P.innerHTML=B.map(O=>x("assign",O.en+" \xB7 "+O.wage,O.es+" \xB7 "+O.wage,'data-role="'+n(O.id)+'"')).join("")+g()}else if(C==="assign"){let B=s.jobs.find(O=>O.id===S.dataset.role);P.innerHTML=x("start",B.en+" \xB7 Pay "+B.wage+" carrots now",B.es+" \xB7 Pagar "+B.wage+" zanahorias ahora",'data-role="'+n(B.id)+'"'+(e.carrots<B.wage?" disabled":""))+g()}else if(C==="start"){let B=S.dataset.role;if(s.why(B)||!s.team().workers.some(O=>O.pet===A.pet&&O.job===A.job))return y();y(),s.fire(A.pet)&&!s.hire(A.pet,B)&&s.page()}};function v(_,S){u=[_,S],f=4.8,d=(d+1)%ch.length,o.dataset.chat="first",p(ch[d][0])}function b(_,S,A){if(!h&&!u)return;if(u){if(f-=A,f<=0||S){u=null,o.hidden=!0,delete o.dataset.chat;return}f<2.4&&o.dataset.chat==="first"&&(o.dataset.chat="reply",p(ch[d][1]))}let C=h||u[f<2.4?1:0];_(C.root.position,C.job==="collector"?2.15:1.62,o)}function w(){u=null,delete o.dataset.chat,h&&y(),o.hidden=!0}return{open:M,reset:w,draw:b,banter:v,dialog:r,get active(){return h},get pair(){return u},stop(){w(),r.remove(),o.remove()}}}var wM=(i,e)=>new F(i,0,e),f0={farmhand:[-3.8,1.8],gardener:[3.9,2.1],harvester:[-2.4,3.5],accountant:[-3.15,-.23],cook:[3.22,-.18]};function p0({world:i,api:e,eco:t,map:n,obstacles:s,dock:r,pet:o,makePet:a,reduce:l,el:c,esc:h,player:u,bBody:f}){let d=window.POCO_JOBS;if(!d)return;let p=new Je,x=[],g=[],m=new Set;p.name="crew",i.add(p);let y=d0({el:c,eco:t,api:e,esc:h,jobs:d}),M=d.beds&&c0({world:i,api:e,jobs:d,eco:t,pet:o,people:x,map:n,makePet:a,reduce:l,el:c,esc:h,obstacles:s,collector:()=>b?.destination}),v,b,w=!0,_=7,S=!1,A=d.onChange(({type:j})=>{j!=="seen"&&(w=!0,window.POCO_SHOP?.warning?.(c))}),C=window.POCO_CROPS?.onChange(({type:j})=>{["unlock","plot","harvest","day"].includes(j)&&(w=!0)}),P=document.createElement("button");P.type="button",P.hidden=!0,P.className="isl-btn tax-tag",P.title=e.two("Taxes","Impuestos"),P.setAttribute("aria-label",P.title),P.innerHTML=lr("taxes"),P.onclick=()=>d.taxPage(),c.append(P);function B(j,ue){let ie=b?.destination;return ie&&Math.abs(j-ie.x)<1.45&&ue<ie.z&&ue>ie.z-3.6?!1:g.every(ne=>Math.hypot(ne.x-j,ne.z-ue)>1.46)}function O(j,ue){let ie=wM(j,ue);return g.push(ie),ie}function R(j,ue){return n.allowed(j,ue,{r:.61})&&B(j,ue)&&!s.some(ie=>!ie.layer&&ie.z>ue&&ie.z-ue<3.35&&Math.abs(ie.x-j)<(ie.field||ie.item?ie.footprint+.16:ie.r+.63))}function L(j,ue){let ie;for(let ne=0;ne<=8;ne++)for(let he=0;he<Math.max(1,8*ne);he++){let be=he*Math.PI/(4*ne||1),Ne=j+Math.sin(be)*ne*.68,oe=ue+Math.cos(be)*ne*.68;if(R(Ne,oe))return O(Ne,oe);!ie&&B(Ne,oe)&&n.allowed(Ne,oe,{r:.46})&&(ie=[Ne,oe])}if(ie)return O(...ie)}function z({job:j,spot:ue}){if(ue==="dock")return O(r.x-.48,r.z-2.19);let ie=t.farm?.pens,ne=ue==="fields"?s.filter(he=>he.field):ue==="farm"?s.filter(he=>he.item&&ie?.[he.item.id]):[];for(let he of[.71,1.17,1.63])for(let be of ne){let Ne=be.footprint+he;for(let oe of[.56,-.56,0,1.1,-1.1,1.65,-1.65,2.2,-2.2,Math.PI]){let ye=(be.item?.rot||0)+oe,we=be.x+Math.sin(ye)*Ne,fe=be.z+Math.cos(ye)*Ne;if(R(we,fe))return O(we,fe)}}return ue==="house"&&!R(...f0[j])?L(4.78,-.12):L(...f0[j])}function H(){for(let j=s.length-1;j>=0;j--)s[j].crew&&s.splice(j,1)}function q(){H(),y.reset(),p.traverse(j=>{j.userData.jobArt&&(j.geometry.dispose(),j.material.dispose())}),p.clear()}function U(){w=!1;let j=b?.root.position,ue=new Map(x.map(ye=>[ye.job,ye.root.position]));x.length=g.length=0,m.clear(),q(),b=null,M?.layout();let ie=d.team(),ne=ie.workers.length&&ie.manager===t.pets.active?L(1.58,-.15):null;if(v=null,ne){let ye=new Je;p.add(ye),ye.visible=!1,v={root:o,kit:ye,anchor:ne,parts:Od(ye,"manager"),path:[],gait:0,wait:1.5,index:0,visits:0}}let he=d.collector()&&(R(-1.36,.68)?O(-1.36,.68):L(5.96,2.42));if(he){let ye=$m();b={...ye,job:"collector",turns:0,counts:{},destination:he,gait:0,facing:he.x>0?-.28:.22},p.add(ye.root)}let be=Jm({group:p,map:n,obstacles:s,eco:t,spot:L,visitor:he,api:e}),Ne=new Set(d.working().map(ye=>ye.pet)),oe=[];for(let ye of ie.workers){let{pet:we,job:fe}=ye;if(we===t.pets.active||m.has(we)||!window.POCO_PETS.find(t,we))continue;let Ce=!Ne.has(we),Xe=Ce?L(-2.6,1.07):z({...ye,spot:d.jobs.find(nt=>nt.id===fe).spot});if(!Xe)continue;let at=new Je,xt=a(we);at.name=(Ce?"off_":"worker_")+fe,at.scale.setScalar(.88),at.add(xt),p.add(at);let It=!Ce&&Zm(at,fe),Tt=Ce?{}:Od(at,fe),Dt=Ce?[{action:"rest",at:Xe,seconds:2,yaw:0}]:be(fe,Xe),W=ue.get(fe),Ot=W&&n.clear(W.x,W.z)?W:[.49,.28,.68,.85].map(nt=>Xe.clone().multiplyScalar(nt)).find(nt=>n.clear(nt.x,nt.z)&&Math.hypot(nt.x-.65,nt.z-1.2)>1&&oe.every(Se=>nt.distanceToSquared(Se)>1.15))||Xe;oe.push(Ot),at.position.copy(l||Ce?Dt[0].at:Ot),at.userData.laps=0;let ft={...ye,root:at,model:xt,tool:It,parts:Tt,off:Ce,stops:Dt,gait:0,turns:0,counts:{},effects:Object.values(Tt),arm:xt.getObjectByName("pet_arm")};x.push(ft),m.add(we)}for(let ye of x)Fd(ye,n,0),ye.root.rotation.y=ye.facing,Fa(ye,ye.root.userData.action,0);if(b){let ye=j||r;b.path=l?[]:cr(n,ye,he),b.root.position.copy(b.path.length?ye:he),b.root.rotation.y=b.facing}}function V(j,ue,ie){let ne=v;if(M?.managesPet)return ne&&(ne.kit.visible=!1),!0;if(!ne)return!1;if(ne.kit.visible=!1,!ie||u.position.lengthSq()>49||!x.length)return ne.target=null,ne.wait=0,ne.path.length=0,!1;if(l)return o.position.copy(ne.anchor),!0;if(ne.wait>0){if(ne.wait-=ue,f.position.y=.025*Math.abs(Math.sin(j*4)),ne.target){let Ne=ne.target.root.position;oo(o,Math.atan2(Ne.x-o.position.x,Ne.z-o.position.z),ue),ne.kit.visible=!0,ne.kit.position.copy(o.position),ne.kit.rotation.copy(o.rotation),ne.parts.clipboard.visible=!0,ne.parts.clipboard.position.set(.205,.48,.419),ne.parts.tick.visible=ne.wait<1.21,ne.parts.tick.position.set(.205,.512,.499),ne.parts.tick.scale.setScalar(Math.min(1,(1.22-ne.wait)*6))}return!0}!ne.path.length&&(!ne.target||ne.checked)&&(ne.target=x[ne.index++%x.length],ne.checked=!1,ne.repath=0);let he=ne.target.root.position,be=o.position.distanceTo(he);return be<1.53?(ne.wait=1.82,ne.checked=!0,ne.path.length=0,o.userData.checks=++ne.visits,!0):(ne.repath-=ue,ne.repath<=0&&(!ne.path.length||ne.path[0].distanceToSquared(he)>2.25)&&(ne.path=cr(n,o.position,he.clone()),ne.repath=1.3),!ne.path.length&&ne.repath>0&&be>2.5&&(ne.target=null),ao(ne,ue,3.4)&&(f.position.y=.178*Math.abs(Math.sin(ne.gait))),!0)}function G(j,ue,ie,ne){ie&&p.visible&&H();let he=!ie&&(w||!p.visible);if(he&&U(),p.visible=!ie,!ie&&M){M.tick(j,ue,ne);for(let Ne of x)Ne.root.visible=!M.active}if(ie||ne)return he;if(l&&(j=0),b){let Ne=y.active===b,oe=!Ne&&ao(b,ue,3.3);Ne&&oo(b.root,0,ue),b.body.position.y=oe?.116*Math.abs(Math.sin(b.gait)):.015*Math.sin(j*3),b.body.rotation.z=(oe?.071:.023)*Math.sin(oe?b.gait:j*2),b.bill.rotation.z=-.21+.24*Math.sin(j*4),b.bill.position.y=.63+.071*Math.sin(j*4)}let be=y.active?.root.position;if(be||S)for(let Ne of s)Ne.crew&&(Ne.prop.visible=!be||Ne.z<=be.z||Ne.z-be.z>2||Math.abs(Ne.x-be.x)>.85);if(S=!!be,M?.active)return he;_-=ue;for(let Ne=0;Ne<x.length;Ne++){let oe=x[Ne],ye=y.pair?.includes(oe)&&y.pair[y.pair[0]===oe?1:0];if(!(be&&oe!==y.active&&oe.root.position.distanceToSquared(be)<1.6)){if(oe===y.active||ye){let we=ye&&ye.root.position;oo(oe.root,we?Math.atan2(we.x-oe.root.position.x,we.z-oe.root.position.z):0,ue),Fa(oe,"talk",j);continue}if(!(l||oe.root.position.distanceToSquared(u.position)>324)){if(ao(oe,ue,2.14+Ne*.087))Fa(oe,"walk",j);else if(oe.root.userData.action=oe.stop.action,oe.elapsed+=ue,Fa(oe,oe.stop.action,j),!oe.off&&oe.elapsed>=oe.stop.seconds){let we=(oe.index+1)%oe.stops.length;we||oe.root.userData.laps++,Fd(oe,n,we)}if(_<=0&&!y.active&&!y.pair&&oe.root.position.distanceToSquared(u.position)<64)for(let we=0;we<Ne;we++){let fe=oe.root.position.distanceToSquared(x[we].root.position);if(fe>.85&&fe<5.76&&!oe.off&&!x[we].off){y.banter(oe,x[we]),_=22;break}}}}}return he}function se(j){if(!d.badge())return!1;let ue=d.report(1)[0]?.lines,ie=["accountant","harvester","gardener","farmhand","fisher","cook"].map(ne=>ue?.find(he=>he.job===ne&&he.status==="worked")).find(Boolean)||ue?.[0];return ie?(j(h(ie.en)+" Tap me for the report.",h(ie.es)+" T\xF3came para ver el informe.",6500),!0):!1}function le(j){let ue,ie=1/0;for(let he of b?[...x,b]:x){if(!he.root.visible)continue;let be=j.intersectObject(he.model||he.root,!0)[0];be&&be.distance<ie&&(ue=he,ie=be.distance)}let ne=j.intersectObject(o,!0)[0];return o.visible&&ne&&ne.distance<ie&&(v||d.badge())?(d.page(),!0):ue?(y.open(ue),!0):!1}function $(j,ue,ie){P.hidden=!!ue||!b||!!b.path.length,P.hidden||j(b.root.position,2.08,P),y.draw(j,ue,ie),M?.draw(j,ue)}function ce(){M?.stop(),A(),C?.(),P.remove(),q(),y.stop()}return U(),{card:y,evening:M,get managesPet(){return!!M?.managesPet},patrol:V,working:m,free:B,tick:G,report:se,pick:le,draw:$,stop:ce}}var TM={kitten:[["I saved you the sunny spot.","Te guard\xE9 el lugar soleado."],["That leaf moved first!","\xA1Esa hoja se movi\xF3 primero!"],["My purr sounds like a tiny boat.","Mi ronroneo suena como un barquito."]],puppy:[["I found our old footprints!","\xA1Encontr\xE9 nuestras huellas!"],["Race you to the door?","\xBFCorremos hasta la puerta?"],["My tail says hello too!","\xA1Mi cola tambi\xE9n te saluda!"]],fox:[["I can hear a beetle walking.","Oigo caminar a un escarabajo."],["I know a shortcut through the flowers.","Conozco un atajo entre las flores."],["Can you see my tail? I\u2019m hiding!","\xBFVes mi cola? \xA1Estoy jugando a las escondidas!"]],panda:[["I like my naps in pairs.","Me gustan las siestas de dos en dos."],["Let\u2019s have a picnic in the shade.","Hagamos un picnic a la sombra."],["I tried to hug a whole tree!","\xA1Intent\xE9 abrazar un \xE1rbol entero!"]],penguin:[["My best dance is a waddle.","Mi mejor baile es el balanceo."],["I brought you a smooth pebble.","Te traje una piedrita lisa."],["The waves are clapping for us!","\xA1Las olas nos aplauden!"]],hamster:[["I keep treasures in my cheeks.","Guardo tesoros en mis mejillas."],["I counted my steps. I lost count!","Cont\xE9 mis pasos. \xA1Perd\xED la cuenta!"],["A seed! Just my size.","\xA1Una semilla! Justo de mi tama\xF1o."]],frog:[["Listen! The pond is singing.","\xA1Escucha! El estanque canta."],["One hop or two?","\xBFUn salto o dos?"],["I practice my songs in the rain.","Practico mis canciones bajo la lluvia."]],duckling:[["Follow my little webbed feet!","\xA1Sigue mis patitas de pato!"],["A puddle is a tiny lake.","Un charco es un laguito."],["I quacked and the sea answered.","Hice cuac y el mar me contest\xF3."]],redpanda:[["My tail doubles as a blanket.","Mi cola tambi\xE9n sirve de manta."],["I can balance on one paw!","\xA1Puedo sostenerme en una patita!"],["Let\u2019s climb up to the breeze.","Subamos para sentir la brisa."]],koala:[["I dream in shades of green.","Sue\xF1o en tonos verdes."],["This branch is my armchair.","Esta rama es mi sill\xF3n."],["I woke up just for you!","\xA1Me despert\xE9 solo para verte!"]],dragon:[["My hiccups make sparks!","\xA1Mi hipo echa chispas!"],["I\u2019m guarding a treasure. It\u2019s a shell.","Cuido un tesoro. Es una concha."],["I warmed up the sand for us.","Calent\xE9 la arena para los dos."]],unicorn:[["A rainbow tickled my nose!","\xA1Un arco\xEDris me hizo cosquillas en la nariz!"],["My hooves can tap out a tune.","Mis cascos tocan una melod\xEDa."],["I caught a sunbeam on my horn.","Atrap\xE9 un rayo de sol con mi cuerno."]],cloudsheep:[["Do I look like that cloud?","\xBFMe parezco a esa nube?"],["Count me if you can\u2019t sleep.","Cu\xE9ntame si no puedes dormir."],["The wind just combed my wool!","\xA1El viento me pein\xF3 la lana!"]],starjelly:[["I glow when you\u2019re near.","Brillo cuando est\xE1s cerca."],["I float to the rhythm of the tide.","Floto al ritmo de la marea."],["I found my star in the sea.","Encontr\xE9 mi estrella en el mar."]],mushroom:[["My cap is an umbrella for ants.","Mi sombrero es un paraguas para hormigas."],["I grew a little in the rain!","\xA1Crec\xED un poquito con la lluvia!"],["The moss told me a secret.","El musgo me cont\xF3 un secreto."]]};function co(i,e,t){let n=(e.scene.getObjectByName("pet_"+i)||t?.scene.getObjectByName("pet_"+i)||e.scene.getObjectByName("pet_bunny")).clone();for(let s of n.children)s.name=s.userData.pivot||s.userData.name;return n}function g0(i,e,t){let n=new Je,s=co(i,e);n.name="guide",n.position.set(-3.24,0,.1);let r={x:n.position.x,z:n.position.z,r:1.28},o=s.getObjectByName("pet_earL"),a=s.getObjectByName("pet_earR"),l=s.getObjectByName("pet_arm");s.position.y=.15,s.rotation.set(-.15,.32,0,"YXZ");let c=new _t(new ei(1,24,12),new Vt({color:16758346}));c.scale.set(.83,.15,.74),c.position.y=.06,n.add(c,s);function h(f,d){let p=t?0:Math.sin(f*3);s.scale.y=.91+.018*p,o.rotation.z=.11+.08*p,a.rotation.z=-o.rotation.z,l.rotation.z=d&&!t?Math.sin(f*9)*.35:0}function u(f){let d=f.x-r.x,p=f.z-r.z,x=Math.hypot(d,p);x<r.r&&(f.x=r.x+(x?d/x:1)*r.r,f.z=r.z+p/(x||1)*r.r)}return{root:n,obstacle:r,tick:h,avoid:u}}function AM(i,e,t,n){if(!i.pets.stones)return;let s=window.ISLAND_CATALOG.items.find(o=>o.id==="memorial"),r=[];for(let o=-1;o<=4&&i.pets.stones;o++)for(let a of[-1.5,-2.5,2.5,3.5,-3.5,4.5,-4.5])!e.allowed(a,o,s)||!i.pets.stones||(r.push({id:s.id,uid:"stone"+Date.now().toString(36)+"-"+r.length,x:a,z:o,rot:0}),i.pets.stones--);i.pets.stones=0,i.placed.push(...r),r.length&&t.rebuild(),n.save()}function m0(i,e){let[t,n,s]={parrot:[.14,1.08,.294],ajo:[.21,1.02,.403],frog:[.25,1.268,.273],penguin:[.15,.977,.378],panda:[.15,.977,.38],puppy:[.15,.977,.38]}[e]||[.15,.974,.351];for(let r of[-1,1]){let o=new _t(new ei(1,10,6),new Vt({color:5449798}));o.name="worried",o.position.set(r*t,n,s),o.scale.set(.064,.015,.018),o.rotation.z=-.48*r,i.add(o)}}function EM(i){let e=new qr;e.moveTo(0,-.1),e.bezierCurveTo(-.22,.04,-.075,.17,0,.065),e.bezierCurveTo(.075,.17,.22,.04,0,-.1);let t=new _t(new aa(e,8),new Vt({color:16724090,side:_n}));return t.name="happy-heart",i.add(t),t}function _0({player:i,pet:e,obstacles:t,dock:n,el:s,esc:r,eco:o,api:a,bBody:l,earL:c,earR:h,arm:u,map:f,furniture:d,world:p,characters:x,extras:g,shade:m,reduce:y}){let M=window.POCO_PETS,{active:v,owned:b}=o.pets;AM(o,f,d,a);let w=U=>M.mood(U,a.today()).missed>0,_=w(M.find(o,v));_&&m0(l,v);let S=!_&&EM(l),A=new Je;A.name="resting",p.add(A);let C=U=>{let V=co(U,x,g);return V.traverse(m),V},P=p0({player:i,bBody:l,world:p,api:a,eco:o,map:f,pet:e,makePet:C,reduce:y,obstacles:t,dock:n,el:s,esc:r}),B=[];function O(){A.clear(),B=[];let U=[[-2.6,-.7],[2.9,-.55],[-4.1,-.16],[4.5,.35],[-2.9,1.45],[3.5,1.8]];for(let V of b){if(B.length>=Math.min(3,6-(P?.working.size||0)))break;if(V.id===v||P?.working.has(V.id))continue;let G=U.findIndex(([$,ce])=>f.allowed($,ce,{r:.83})&&(!P||P.free($,ce)));if(G<0)break;let se=C(V.id),le=w(V);le&&m0(se,V.id),se.scale.multiplyScalar(.78),se.name="resting_"+V.id,A.add(se),B.push({model:se,sad:le,center:U.splice(G,1)[0]})}}O();let R=["duckling","penguin","dragon","starjelly","parrot"].includes(v),L=["frog","bunny","hamster","puppy"].includes(v),z=R?5:L?3.8:2.6;function H(U,V,G,se,le,$){if((P?.tick(U,le,se,$)||!se&&!A.visible)&&O(),A.visible=!se,B.forEach(({model:ie,sad:ne,center:he},be)=>{if(!ie.visible)return;let Ne=y?0:U*(ne?.35:.68)+be*2,oe=y?0:Math.abs(Math.sin(Ne*10));ie.position.set(he[0]+.34*Math.sin(Ne),oe*(ne?.022:.071),he[1]+.16*Math.cos(Ne)),ie.rotation.y=Math.cos(Ne)*1.23,ie.rotation.x=ne?.18:0}),l.rotation.z=l.rotation.x=0,S&&(S.visible=!1),V)return;if(_){l.rotation.x=.17,l.position.y*=.25,c.rotation.x=h.rotation.x=-.57,u.rotation.z=-.97;return}let ce=(U+1)%6,j=Math.sin(ce*Math.PI*2),ue=ce<2;G&&!y&&(l.rotation.z=ue?j*.113:Math.sin(U*z)*.044,v==="starjelly"?l.position.y=.15+.12*Math.sin(U*z):ue&&(l.position.y=Math.abs(j)*(L?.31:.104)),c.rotation.z=-(h.rotation.z=(R?.38:.14)*Math.sin(U*z*(ue?2:1))),ue&&(u.rotation.z=.15+j*.62)),(ue||y)&&(S.visible=!0,S.position.set(.51,1.33+(y?0:ce*.19),.18),S.scale.setScalar(y?.85:Math.sin(ce*Math.PI/2)))}function q(U){if(_)return U("I\u2019m hungry. Carrots, please!","Tengo hambre. \xA1Zanahorias, por favor!");if(P?.report(U))return;let V=TM[v];if(V)return U(...V[Math.floor(Math.random()*V.length)],4200);U("Welcome home!","\xA1Ya estamos en casa!",3200)}return{crew:P,greet:q,tick:H,speed:_?.55:1}}var x0={read:["I found a story about a tiny boat.","Encontr\xE9 un cuento sobre un barquito."],cushion:["I curled up on a soft cushion.","Me acurruqu\xE9 en un coj\xEDn suave."],quilt:["I dreamed of stars under my quilt.","So\xF1\xE9 con estrellas bajo mi colcha."],sit:["I rested my paws and watched the clouds.","Descans\xE9 las patitas y mir\xE9 las nubes."],sleep:["I napped in the hammock. So comfy!","Dorm\xED en la hamaca. \xA1Qu\xE9 c\xF3moda!"],swing:["My ears flew up on the swing!","\xA1Mis orejas volaron en el columpio!"],bounce:["One more jump and I'll touch a cloud!","\xA1Un salto m\xE1s y toco una nube!"],slide:["Wheee! Can I go again?","\xA1Yuju! \xBFMe puedo lanzar otra vez?"],look:["I found a new favorite spot to sit and wonder.","Encontr\xE9 un rinc\xF3n para sentarme a so\xF1ar."],dance:["My little paws made up a new dance.","Mis patitas inventaron un baile."],splash:["I splashed water all the way up to my ears!","\xA1Me salpiqu\xE9 hasta las orejas!"],play:["The wind took my kite out to play!","\xA1El viento se llev\xF3 mi papalote a jugar!"],paint:["I painted a sunset the color of carrots.","Pint\xE9 un atardecer color zanahoria."],eat:["Crunch, crunch! The sweetest carrot ever.","\xA1Croc, croc! La zanahoria m\xE1s dulce de todas."]};function y0({player:i,pet:e,book:t,arm:n,earL:s,earR:r,bBody:o,api:a,visit:l,eco:c,furniture:h,map:u,reduce:f,turn:d}){let p=new F,x=new F,g=e.scale.clone();t&&(o.add(t),t.position.set(0,.34,.39),t.rotation.x=-.57);let m,y=0,M=null,v,b,w,_;function S(R=!1){if(y=0,R||(_=null),t&&(t.visible=!1),m&&(m.visible=!1),!!M){if(M.def.use==="swing"&&M.anim&&(M.anim.rotation.x=M.rx),e.rotation.x=e.rotation.z=e.position.y=o.position.y=n.rotation.z=0,e.scale.copy(g),R&&e.position.distanceTo(i.position)>4){let L=v?.length?v[v.length-1]:M.approach,z=L&&u.clear(L.x,L.z)?L:e.position;_=u.route(z,i.position.clone()),z!==e.position&&_.push(z)}M=null}}function A(R,L){if(l)return;let z=c.diary||(c.diary=[]),H=c.pets?.active;if(z.some(le=>le.id===R&&(!le.pet||le.pet===H)))return;let q=u.rect&&{sleep:"quilt",sit:"cushion"}[L],[U,V]=x0[q||L],G=new Date,se=new Date(G.getTime()-G.getTimezoneOffset()*6e4).toISOString().slice(0,10);z.push({date:se,id:R,en:U,es:V,pet:H}),a.save(),a.toast(a.two("New diary page","Nueva p\xE1gina del diario"))}function C(R){let{def:L,root:z,anim:H,rx:q}=M,U=f?0:Math.sin(R*4),V=Math.abs(U),G=z.rotation.y,se=0,le=0,$=0,ce=G;switch(n.rotation.z=e.rotation.x=e.rotation.z=0,L.use){case"sit":L.seat?(le=L.seat,$=.16):L.id==="bench"?le=.47:L.id!=="picnic"&&($=L.r+.48,ce+=Math.PI),e.scale.y=g.y*.85,e.rotation.x=-.12;break;case"sleep":if(u.rect){le=1.13,$=.49,ce+=Math.PI/2,e.scale.y=g.y*.76,e.rotation.z=-1.43+U*.025;break}se=.6,le=.58,e.scale.y=g.y*.8,e.rotation.z=1.25+U*.025;break;case"read":$=1.32,e.rotation.x=.15+U*.05,n.rotation.z=-1.4+U*.12,t.visible=R>0,t.rotation.z=U*.055;break;case"swing":{let j=U*.47,ue=H?.position.y||2;H&&(H.rotation.x=q+j),le=ue-(ue-.55)*Math.cos(j),$=-(ue-.55)*Math.sin(j),e.rotation.x=j,e.scale.y=g.y*.81;break}case"bounce":le=.48+1.65*(1-(1-V)**2),n.rotation.z=V;break;case"slide":{let j=f?.5:Math.min(1,R/2.7);$=-.65+1.95*j,le=1.36*(1-j),e.rotation.x=-.22;break}case"splash":le=(L.id==="pond"?0:.48)+V*.27,n.rotation.z=U*.7;break;case"dance":$=L.r+.42,ce+=f?0:R*2,le=V*.19,e.rotation.z=U*.18;break;case"play":$=L.r+.48,ce+=Math.PI+U*.5,le=V*.38,n.rotation.z=V;break;case"look":$=L.r+.51,ce+=Math.PI,e.rotation.x=-.22,e.rotation.z=U*.12;break;case"paint":$=L.r+.36,ce+=Math.PI,n.rotation.z=U*.85;break;case"eat":$=L.r+.15,ce+=Math.PI,e.rotation.x=.62+V*.18;break}return p.set(se,le,$).applyAxisAngle(P,G).add(z.position),ce}let P=new F(0,1,0);function B(R,L){let z=R[R.length-1];x.subVectors(z,e.position);let H=x.length();return H<.12?R.pop():(e.position.addScaledVector(x,Math.min(1,L*5/H)),d(e,Math.atan2(x.x,x.z),L*12),o.position.y=f?0:Math.abs(Math.sin(y*11))*.23,y+=L),!0}function O(R,L,z){if(z&&M&&S(!0),_?.length)return B(_,R),_.length||(y=0),!0;if(z)return y=0,!1;if(!M){if(y+=L,y<8||!h.entries.length)return!1;let H=h.entries.filter(V=>x0[V.def.use]&&(V.def.use!=="read"||u.clear(V.item.x+Math.sin(V.root.rotation.y)*1.32,V.item.z+Math.cos(V.root.rotation.y)*1.32))),q=H.filter(V=>V!==w),U=q.length?q:H;if(M=U[Math.floor(Math.random()*U.length)],!M)return!1;!l&&c.farm?.pens[M.def.id]?.stock&&(m||(m=h.itemModel({id:"feed",cat:"farm",r:.3}),m.position.set(0,.12,.47),m.scale.setScalar(.84),o.add(m)),m.visible=!0),w=M,b=0,C(0),n.rotation.z=e.rotation.x=e.rotation.z=0,e.scale.copy(g),v=u.route(e.position,p.clone().setY(0)),M.approach=v[0],v.unshift(p.clone()),o.position.y=0}return v.length?B(v,R):(b||(A(M.def.id,M.def.use),l||a.note?.("use")),b+=L,m&&b>1.5&&(m.visible=!1),o.position.y=0,d(e,C(b),R*10),e.position.copy(p),s.rotation.x=r.rotation.x=M.def.use==="sleep"?-.9:0,b>=5.5&&S(!0),!0)}return{tick:O,stop:S,get active(){return M}}}var RM=[["goby","Bubble goby","Gobio burbuja"],["sardine","Silver sardine","Sardina plateada"],["minnow","Mint minnow","Charal de menta"],["puffer","Pufferfish","Pez globo"],["clownfish","Clownfish","Pez payaso"],["angel","Angelfish","Pez \xE1ngel"],["parrotfish","Parrotfish","Pez loro"],["tuna","Starry tuna","At\xFAn estrellado"],["koi","Cherry koi","Koi cereza"],["moonfish","Golden moonfish","Pez luna dorado"]].map(([i,e,t],n)=>({id:i,en:e,es:t,weight:10-n}));function CM(){let i=window.POCO_SHOP?.fish?.length?window.POCO_SHOP.fish:RM,e=i.map(n=>Number(n.weight??n.w)||{common:12,uncommon:6,rare:3,epic:2,legendary:1}[n.rarity]||12/Math.max(1,Number(n.rarity)||1)),t=Math.random()*e.reduce((n,s)=>n+s);for(let n=0;n<i.length;n++)if((t-=e[n])<=0)return i[n];return i[0]}function v0({el:i,scene:e,player:t,eco:n,api:s,reduce:r,pause:o,resume:a}){let{two:l}=s,c=document.createElement("div"),h=document.createElement("button");c.className="isle-cast",h.className="isle-bite",h.hidden=c.hidden=!0,h.textContent="!",h.setAttribute("aria-label",l("Catch","Atrapar")),i.append(c,h);let u=new Je,f=new _t(new Ts(.013,.035,2.1,8),new gn({color:9591610}));f.position.y=1.05,u.add(f),u.position.set(.35,.6,.21),t.add(u);let d=new _t(new ei(.13,12,8),new gn({color:16728406})),p=new _t(new Ts(.009,.009,1,6),new gn({color:16774863}));e.add(d,p),u.visible=d.visible=p.visible=!1;let x,g=0,m=0,y;function M(){clearTimeout(x),h.hidden=c.hidden=!0,u.visible=d.visible=p.visible=!1,g=0,i.classList.remove("isle-fishing"),t.rotation.y=y}function v(A){M(),a(),A&&s.toast(A)}function b(){if(!g||c.hidden)return;if(performance.now()>g)return w();let A=CM(),C=n.fish||(n.fish={});C[A.id]=(C[A.id]||0)+1,s.note?.("fish"),s.save(),v(l(`Caught! ${A.en}`,`\xA1Atrapado! ${A.es}`))}let w=()=>v(l("It got away!","\xA1Se escap\xF3!"));function _(){!c.hidden||!n.inv?.rod||(o(),i.classList.add("isle-fishing"),y=t.rotation.y,t.rotation.y=-Math.PI/2,m=performance.now(),u.visible=!0,c.hidden=!1,c.innerHTML=`<span>${l("Tap when you see !","Toca cuando veas !")}</span><button>${l("Cancel","Cancelar")}</button>`,c.querySelector("button").onclick=()=>v(),x=setTimeout(()=>{if(!i.isConnected)return M();h.hidden=!1,g=performance.now()+1e3,c.innerHTML=`<button>${l("Catch!","\xA1Atrapa!")}</button>`,c.querySelector("button").onclick=b,x=setTimeout(w,1e3)},2e3+Math.random()*4e3))}h.onclick=b;function S(A,C){C(t.position,1.85,h);let P=r?1.12:-.42+Math.min(1,(A-m)/400)*1.54;u.rotation.x=P,p.visible=d.visible=P>=1.11,d.position.set(t.position.x-.21-2.1*Math.sin(P),-.83+(r?0:Math.sin(A*.005)*.035),t.position.z+.35),p.scale.y=.6+2.1*Math.cos(P)-d.position.y,p.position.copy(d.position),p.position.y+=p.scale.y/2}return{cast:_,stop:M,tick:S,reel:b,get active(){return!c.hidden}}}var Wd=/^[a-z][a-z0-9_]{0,23}$/;function M0(i){let e={};if(i&&typeof i=="object")for(let t in i)Wd.test(t)&&typeof i[t]=="string"&&Wd.test(i[t])&&(e[t]=i[t]);return e}function ho(i,e={}){let t=["girl","boy"].includes(i?.p)?i.p:e.p||"girl",n=typeof i?.pk=="string"&&Wd.test(i.pk)?i.pk:e.pk??"bunny",s=i?.wear||e.wear||{};return{p:t,pk:n,wear:{player:M0(s.player),pet:M0(s.pet)}}}function b0(i,e={}){let t=i?.wear||{};return ho({p:t.p,pk:t.pk,wear:t},{p:e.p,pk:null})}function hh({look:i,characters:e,extras:t,shade:n,dress:s}){let r=e.scene.getObjectByName("player_"+i.p).clone();if(r.traverse(n),s&&s(r,"player",i.wear.player),r.userData.look=i,!i.pk)return{body:r,buddy:null,hop:null};let o=co(i.pk,e,t);o.name="pet",o.traverse(n);let a=new Je;return a.add(...o.children.slice()),o.add(a),o.rotation.order="YXZ",s&&s(o,"pet",i.wear.pet,i.pk),o.userData.look=i,{body:r,buddy:o,hop:a}}var IM='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 11.5 21 3l-6.5 18-3-7.5zM11.5 13.5 21 3"/></svg>',PM='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 21V4m0 0h12l-2.5 4.5L17 13H5"/></svg>',LM='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';function S0({el:i,api:e,tools:t,say:n,place:s}){let{two:r}=e,o=window.POCO_CHAT_RULES,a=window.POCO_CHAT;if(!o||!a)return null;let l=t.app("chat");l.classList.add("ch-open"),l.setAttribute("aria-expanded","false"),l.querySelector(".phone-tile").insertAdjacentHTML("beforeend",'<b class="ch-badge" hidden></b>');let c=document.createElement("section");c.className="ch-panel",c.hidden=!0,c.id="islMessages",l.setAttribute("aria-controls",c.id),c.setAttribute("aria-label",r("Chat","Platicar")),c.innerHTML=`<header><b>${r("Chat","Platicar")}</b><span class="ch-who"></span>
      <button type="button" class="ch-x" aria-label="${r("Close","Cerrar")}">${LM}</button></header>
    <ol class="ch-log" aria-live="polite"></ol>
    <form class="ch-say" autocomplete="off">
      <input type="text" maxlength="${o.MAX}" enterkeyhint="send" autocapitalize="sentences" spellcheck="true"
        aria-label="${r("Say something","Di algo")}" placeholder="${r("Say something\u2026","Di algo\u2026")}">
      <button type="submit" aria-label="${r("Send","Enviar")}">${IM}</button>
    </form>`,t.dialog.querySelector(".phone-display").append(c);let h=c.querySelector(".ch-log"),u=c.querySelector("form"),f=u.querySelector("input"),d=l.querySelector(".ch-badge"),p=c.querySelector(".ch-who");c.addEventListener("keydown",A=>A.stopPropagation());function x(A){A!==!c.hidden&&(A?t.panel(c,l,r("Chat","Platicar")):t.close(!0),A?(a.seen(),M(),h.scrollTop=h.scrollHeight,matchMedia("(pointer: coarse)").matches||f.focus({preventScroll:!0}),_()):f.blur())}l.addEventListener("click",()=>x(c.hidden)),c.querySelector(".ch-x").addEventListener("click",()=>x(!1));let g=[];u.addEventListener("submit",A=>{A.preventDefault();let C=o.clean(f.value);if(!C.ok){C.why==="long"&&e.toast?.(r(`Keep it under ${o.MAX} characters`,`M\xE1ximo ${o.MAX} caracteres`));return}let P=Date.now();if(g=g.filter(B=>P-B<6e4),g.length>=20||P-(g.at(-1)||0)<700){e.toast?.(r("Slow down a little","M\xE1s despacio"));return}g.push(P),f.value="",n(C.text),a.note({from:"me",name:r("You","T\xFA"),text:C.text})});let m=null;function y(A){let C=document.createElement("li");C.className="ch-line"+(A.from==="me"?" me":"")+(A.dm?" dm":"");let P=document.createElement("div"),B=document.createElement("b");B.textContent=A.name||r("Friend","Amistad");let O=document.createElement("time");if(O.textContent=o.clock(A.at),P.append(B),A.dm){let L=document.createElement("span");L.className="ch-tag",L.textContent=r("private","privado"),P.append(L)}P.append(O);let R=document.createElement("p");if(R.textContent=A.text,C.append(P,R),A.dm){let L=document.createElement("button");L.type="button",L.className="ch-go",L.textContent=r("Open messages","Abrir mensajes"),L.addEventListener("click",()=>a.page(A.from,A.name)),C.append(L)}else if(A.from!=="me"){let L=document.createElement("button");if(L.type="button",L.className="ch-flag",L.innerHTML=PM,L.setAttribute("aria-label",r("Report or mute","Reportar o silenciar")),L.title=L.getAttribute("aria-label"),L.addEventListener("click",()=>{m=m===A?null:A,M()}),C.append(L),m===A){let z=document.createElement("div");z.className="ch-ask";let H=(q,U)=>{let V=document.createElement("button");return V.type="button",V.textContent=q,V.addEventListener("click",U),V};z.append(H(r("Hide and report","Ocultar y reportar"),()=>{m=null,a.reportLive(Object.assign(A,{place:s})),e.toast?.(r("Reported","Reportado"))}),H(r(`Block ${A.name}`,`Bloquear a ${A.name}`),()=>{m=null,a.block(A.from,!0),e.toast?.(r("Blocked","Bloqueado"))}),H(r("Cancel","Cancelar"),()=>{m=null,M()})),C.append(z)}}return C}function M(){let A=a.log.filter(P=>P.from==="me"||!a.blocked(P.from)),C=h.scrollHeight-h.scrollTop-h.clientHeight<60;if(A.length)h.replaceChildren(...A.map(y));else{let P=document.createElement("li");P.className="ch-empty",P.textContent=r("Friends in the same place see what you say.","Tus amistades en el mismo lugar ven lo que dices."),h.replaceChildren(P)}C&&(h.scrollTop=h.scrollHeight)}function v(){c.hidden||a.seen();let A=a.log.filter(C=>C.fresh&&!C.dm&&!a.blocked(C.from)).length+a.unread();t.unread(A),d.hidden=!A,d.textContent=A>99?"99+":String(A),l.setAttribute("aria-label",A?r(`Chat, ${A} new`,`Platicar, ${A} nuevos`):r("Chat","Platicar"))}let b=a.listen(()=>{if(!i.isConnected)return S();v(),c.hidden||M()});M(),v(),a.poll();let w=window.visualViewport;function _(){if(!w||c.hidden)return;let A=Math.max(0,innerHeight-w.height-w.offsetTop);t.dialog.style.setProperty("--kb",A>60?A+"px":"0px"),A>60&&(h.scrollTop=h.scrollHeight)}w?.addEventListener("resize",_),w?.addEventListener("scroll",_);function S(){b(),w?.removeEventListener("resize",_),w?.removeEventListener("scroll",_),c.hidden||t.close(),l.remove(),c.remove()}return{heard(A,C,P){a.note({from:A,name:C,text:P,fresh:c.hidden,place:s})},here(A){p.textContent=A?r(`${A} here`,`${A} aqu\xED`):r("No friends here now","Nadie aqu\xED ahora")},stop:S,show:x,get open(){return!c.hidden}}}var qd=(i,e=24)=>`<svg width="${e}" height="${e}" viewBox="0 0 24 24" aria-hidden="true">${i}</svg>`,Yd=(i,e)=>`<circle cx="12" cy="12" r="9.5" fill="#ffd65e" stroke="#c98a12" stroke-width="1.4"/>${i}${e}`,Xd={wave:['<path d="M9 13.5V6.2a1.4 1.4 0 0 1 2.8 0V11m0-5.6V4.4a1.4 1.4 0 0 1 2.8 0V11m0-5.2a1.4 1.4 0 0 1 2.8 0V12m0-3a1.4 1.4 0 0 1 2.8 0v5.2A7.3 7.3 0 0 1 12.9 21.5h-.6a7 7 0 0 1-5.4-2.6l-3.2-4.1a1.5 1.5 0 0 1 2.3-1.9L9 15.3" fill="#ffd9b8" stroke="#a5603a" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M3.5 7.5q.4-2.6 2.6-3.8M2 4.8Q3 2.4 5 1.5" fill="none" stroke="#e4007c" stroke-width="1.5" stroke-linecap="round"/>',"Wave","Saludar"],heart:['<path d="M12 21C8 18 2.2 14 2.2 8.3a5.3 5.3 0 0 1 9.8-2.9 5.3 5.3 0 0 1 9.8 2.9C21.8 14 16 18 12 21Z" fill="#ff5c93" stroke="#c4245c" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.4 7.6a2.4 2.4 0 0 1 2.2-1.9" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>',"Heart","Coraz\xF3n"],laugh:[Yd('<path d="M7.4 10.2q1.6-2.1 3.2 0M13.4 10.2q1.6-2.1 3.2 0" fill="none" stroke="#5b3612" stroke-width="1.5" stroke-linecap="round"/>','<path d="M6.8 13h10.4a5.2 5.2 0 0 1-10.4 0Z" fill="#7a2e1d"/><path d="M9 16.4a4.2 3 0 0 0 6 0" fill="#ff8aa6"/>'),"Laugh","Re\xEDr"],wow:[Yd('<circle cx="9" cy="9.8" r="1.5" fill="#5b3612"/><circle cx="15" cy="9.8" r="1.5" fill="#5b3612"/><path d="M7 6.6q2-1.3 3.6-.4M17 6.6q-2-1.3-3.6-.4" fill="none" stroke="#5b3612" stroke-width="1.2" stroke-linecap="round"/>','<ellipse cx="12" cy="15.6" rx="2.4" ry="3" fill="#7a2e1d"/>'),"Wow","Guau"]},w0=[["Hi!","\xA1Hola!"],["Come to my island!","\xA1Ven a mi isla!"],["Let's study!","\xA1A estudiar!"],["Good job!","\xA1Bien hecho!"],["Love you","Te quiero"]],NM=qd(Yd('<circle cx="9" cy="10" r="1.3" fill="#5b3612"/><circle cx="15" cy="10" r="1.3" fill="#5b3612"/>','<path d="M7.8 13.6a4.6 4 0 0 0 8.4 0" fill="none" stroke="#5b3612" stroke-width="1.6" stroke-linecap="round"/>'),26),DM='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m1 2q6 0 6 6"/></svg>',OM=220,UM=160,FM=3e3,Ns=i=>String(i).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]),uo=(i,e,t)=>typeof i=="number"&&Number.isFinite(i)?Math.max(e,Math.min(t,i)):null,T0=/^[a-z][a-z0-9_]{0,23}$/;function A0(i){let e=o=>Array.isArray(o)?o.slice(0,300).filter(a=>a&&T0.test(a.id)&&uo(a.x,-60,60)!==null&&uo(a.z,-60,60)!==null).map(a=>({id:a.id,uid:String(a.uid||"").slice(0,24),x:a.x,z:a.z,rot:uo(a.rot,-10,10)||0})):null,t=o=>Array.isArray(o)?o.slice(0,12).map(a=>({color:["white","brown","gold"].includes(a?.color)?a.color:"white"})):[],n={},s=e(i.placed),r=e(i.indoor);s&&(n.placed=s),r&&(n.indoor=r);for(let o of["wall","floor"])(i[o]===null||typeof i[o]=="string"&&T0.test(i[o]))&&(n[o]=i[o]);return i.coop&&typeof i.coop=="object"&&(n.coop={eggs:t(i.coop.eggs),chickens:t(i.coop.chickens)}),n}function E0(i){let e=window.POCO_RT;if(!e?.on||!e.start())return null;let{el:t,api:n,scene:s,characters:r,shade:o,player:a,pet:l,home:c,visit:h,reduce:u,turn:f}=i,d=n.two,p=e.me(),x=c?h?.id||p:null,g=c?"home":n.world,m=()=>g==="home"?`home|${x}|${i.room()?1:0}`:g,y=N=>N?.w?N.w==="home"?`home|${N.o}|${N.in?1:0}`:N.w:"",M=n.eco,v=()=>({...ho(window.POCO_APP?.look?.()||i.look,i.look),p:i.look.p,pk:i.look.pk}),b=m(),w=JSON.stringify(v()),_,S=N=>{e.here(g==="home"?{w:"home",o:x,in:!!i.room()}:{w:g},N),_=e.where()};S(v());let A=document.createElement("div");A.className="mp-layer";let C=document.createElement("div");C.className="mp-bub",A.append(C);let P=document.createElement("div");P.className="mp-dock",P.hidden=!0,P.innerHTML=`<div class="mp-panel" id="islChat" hidden role="group">
      <div class="mp-emos">${Object.entries(Xd).map(([N,[Y,J,I]])=>`<button type="button" data-mp-emo="${N}" aria-label="${Ns(d(J,I))}" title="${Ns(d(J,I))}">${qd(Y,30)}</button>`).join("")}</div>
      <div class="mp-says">${w0.map(([N,Y],J)=>`<button type="button" data-mp-say="${J}">${Ns(d(N,Y))}</button>`).join("")}</div>
    </div>
    <button type="button" class="mp-open" aria-controls="islChat" aria-expanded="false" aria-label="${Ns(d("Wave and quick replies","Saludos y respuestas"))}">${NM}<span>Wave${n.bilingual?"<small>Saludar</small>":""}</span></button>`;let B=P.querySelector(".mp-panel"),O=P.querySelector(".mp-open"),{tools:R}=i,L=document.createElement("button");L.type="button",L.className="mp-chip",L.hidden=!0,t.append(A),R.bar.append(P,L),L.addEventListener("click",R.friends),O.addEventListener("click",()=>{B.hidden?R.panel(B,O,d("Wave","Saludar")):R.close(!0)});let z=window.POCO_CHAT_RULES,H=N=>!!window.POCO_CHAT?.blocked(N),q=null;try{q=S0({el:t,api:n,tools:R,place:g,say:N=>{e.send("chat",{t:N,key:b}),U(C,"txt",N)}})}catch(N){console.error("chat",N)}B.addEventListener("click",N=>{let Y=N.target.closest("[data-mp-emo], [data-mp-say]");if(Y){if(Y.dataset.mpEmo)e.send("emo",{k:Y.dataset.mpEmo,key:b}),U(C,"emo",Y.dataset.mpEmo);else{let J=+Y.dataset.mpSay;e.send("say",{k:J,key:b}),U(C,"say",J)}R.close(!0)}});function U(N,Y,J){if(Y==="txt"){N.textContent=J,N.className="mp-bub on txt",clearTimeout(N.t),N.t=setTimeout(()=>N.classList.remove("on"),Math.min(9e3,3500+J.length*60));return}if(Y==="emo"){if(!Xd[J])return;N.innerHTML=qd(Xd[J][0],34),N.className="mp-bub on emo"+(J==="wave"?" wave":"")}else{let I=w0[J];if(!I)return;N.innerHTML=Ns(I[0])+(d("a","b")!=="a"?`<small lang="es">${Ns(I[1])}</small>`:""),N.className="mp-bub on say"}clearTimeout(N.t),N.t=setTimeout(()=>N.classList.remove("on"),Y==="emo"?2600:4200)}let V=new Map,G=null,se=0,le=new Map;function $(N,Y){let{body:J,buddy:I,hop:Z}=hh({look:ho(Y),characters:r,extras:i.extras,shade:o,dress:i.dress}),Q=J.getObjectByName(J.name+"_body"),ge=[];for(let De of[J,I])De.traverse(Ee=>{Ee.isMesh&&(Ee.material=Ee.material.clone(),Ee.material.opacity=0,Ee.material.transparent=!0,Ee.castShadow=!0,Ee.userData.friend=N,ge.push(Ee.material))});J.name="friend_"+N,I.name="friend_pet_"+N;let de=document.createElement("button");de.type="button",de.className="mp-tag",de.dataset.mp=N;let _e=document.createElement("div");return _e.className="mp-bub",A.append(de,_e),s.add(J,I),{id:N,look:JSON.stringify(Y),body:J,buddy:I,hop:Z,bodyPart:Q,earL:I.getObjectByName("pet_earL"),earR:I.getObjectByName("pet_earR"),mats:ge,tag:de,bub:_e,buf:[],alpha:0,gone:!1,t:0,idle:0}}function ce(N){s.remove(N.body,N.buddy),N.tag.remove(),N.bub.remove(),clearTimeout(N.bub.t),N.mats.forEach(Y=>Y.dispose()),V.delete(N.id),G===N.id&&Dt()}function j(N){let Y=e.online().find(J=>J.id===N);return Y&&y(Y.loc)===b?Y:null}function ue(N,Y){let J=j(N);if(!J)return null;let I=V.get(N),Z=JSON.stringify({p:J.loc.p,pk:J.loc.pk,wear:J.loc.wear});if(I&&I.look!==Z){let Q=I;I=$(N,{p:J.loc.p,pk:J.loc.pk,wear:i.dress?J.loc.wear:null}),I.body.position.copy(Q.body.position),I.body.rotation.y=Q.body.rotation.y,I.buddy.position.copy(Q.buddy.position),I.buf=Q.buf,I.alpha=Q.alpha;let ge=G;ce(Q),G=ge,I.look=Z,V.set(N,I)}if(!I){if(!Y)return null;I=$(N,{p:J.loc.p,pk:J.loc.pk,wear:i.dress?J.loc.wear:null}),I.look=Z,I.body.position.set(Y.x,0,Y.z),I.body.rotation.y=Y.r,I.buddy.position.set(Y.x+.9,0,Y.z+.7),V.set(N,I)}return I.tag.textContent=J.name||d("Friend","Amistad"),I}function ie({from:N,ev:Y,data:J}){if(!(!J||typeof J!="object")){if(Y==="mv"){let I=uo(J.x,-80,80),Z=uo(J.z,-80,80),Q=uo(J.r,-50,50);if(I===null||Z===null||typeof J.k!="string")return;let ge={k:J.k,x:I,z:Z,r:Q||0,m:!!J.m,at:performance.now()};if(le.set(N,ge),ge.k!==b){let _e=V.get(N);_e&&(_e.gone=!0);return}let de=V.get(N)||ue(N,ge);if(!de)return;de.gone=!1,de.buf.push(ge),de.buf.length>24&&de.buf.shift()}else if(Y==="emo"||Y==="say"){let I=V.get(N);I&&!I.gone&&J.key===b&&!H(N)&&U(I.bub,Y,Y==="emo"?String(J.k):Number(J.k))}else if(Y==="chat"){let I=V.get(N),Z=z?.clean(J.t);if(!I||I.gone||J.key!==b||!Z?.ok||H(N))return;U(I.bub,"txt",Z.text),q?.heard(N,I.tag.textContent,Z.text)}else if(Y==="decor"&&h&&N===x&&i.redecorate){let I=A0(J);JSON.stringify(I)!==JSON.stringify(A0(h.eco))&&i.redecorate(I)}}}let ne=new Set,he=-1e9,be=new F(1e9,0,0),Ne=0,oe=!1,ye="";function we(){return!c||h||!M?null:{placed:M.placed||[],indoor:M.indoor||[],wall:M.wall??null,floor:M.floor??null,coop:M.coop||{eggs:[],chickens:[]}}}function fe(N){let Y=we();if(!Y)return;let J=JSON.stringify(Y);!N&&J===ye||J.length>6e4||(ye=J,ne.size&&e.send("decor",Y))}function Ce(){let N=new Set(e.online().filter(J=>y(J.loc)===b).map(J=>J.id)),Y=!1;N.forEach(J=>{ne.has(J)||(Y=!0)}),ne=N;for(let J of[...V.values()])if(!N.has(J.id))J.gone=!0;else{let I=le.get(J.id);I&&I.k===b&&(J.gone=!1,ue(J.id))}for(let J of N){let I=le.get(J);!V.has(J)&&I&&I.k===b&&ie({from:J,ev:"mv",data:I})}Y&&(he=-1e9,fe(!0)),Xe(),q?.here(ne.size)}function Xe(){let N=e.online().length;L.hidden=!N,L.innerHTML=`<i class="mp-dot"></i>${DM}<b>${N}</b>`,L.setAttribute("aria-label",d(`${N} ${N===1?"friend":"friends"} online`,`${N} en l\xEDnea`)),L.title=L.getAttribute("aria-label")}let at=e.listen(N=>{N.type==="msg"?ie(N):N.type==="presence"&&Ce()});Ce();let xt=()=>{if(!t.isConnected)return;let N=JSON.stringify(v());N!==w&&(w=N,S(v())),fe(!1)},It=window.POCO_APP?.onSave;It?.push(xt),ye=JSON.stringify(we());function Tt(N){let Y=V.get(N);!Y||Y.gone||(G=N,se=0,V.forEach(J=>J.tag.classList.toggle("following",J.id===N)),n.toast?.(d(`Walking to ${Ns(Y.tag.textContent)}`,`Caminando hacia ${Ns(Y.tag.textContent)}`)))}function Dt(){G=null,V.forEach(N=>N.tag.classList.remove("following"))}A.addEventListener("click",N=>{let Y=N.target.closest(".mp-tag");Y&&Tt(Y.dataset.mp)});function W(N){let Y=[...V.values()].filter(Z=>!Z.gone&&Z.alpha>.5).map(Z=>Z.body),J=Y.length&&N.intersectObjects(Y,!0)[0];if(!J)return!1;let I=J.object;for(;I&&!I.userData.friend;)I=I.parent;return I&&Tt(I.userData.friend),!!I}let Ot=new F,ft=new F,nt=new F,Se=new F,yt=new F,We=0,Ge=!1,D=e.pending,T=h&&i.world.getObjectByName("visit_host");function K(N){We+=N;let Y=performance.now(),J=m();if(J!==b&&(b=J,[...V.values()].forEach(ce),S(),he=-1e9,Ce()),!Ge&&D&&c&&D.owner===x&&D.inside&&!i.busy()&&!i.room()&&(Ge=!0,e.pending=null,i.enterHouse?.()),ne.size&&!i.busy()){let Z=a.position.distanceTo(be)>.02||Math.abs(a.rotation.y-Ne)>.05;(Z&&Y-he>UM||!Z&&oe||Y-he>FM)&&(e.send("mv",{k:b,x:+a.position.x.toFixed(2),z:+a.position.z.toFixed(2),r:+a.rotation.y.toFixed(2),m:Z?1:0}),he=Y,be.copy(a.position),Ne=a.rotation.y,oe=Z)}for(let Z of V.values())ve(Z,N,Y);if(G){let Z=V.get(G);!Z||Z.gone?Dt():(se-=N)<=0&&!i.busy()&&(se=.6,a.position.distanceTo(Z.body.position)>1.7&&(yt.subVectors(a.position,Z.body.position).setY(0).normalize().multiplyScalar(1.1).add(Z.body.position),i.navigate(yt.clone())))}let I=[...V.values()].some(Z=>!Z.gone);P.hidden=!I,!I&&!B.hidden&&R.close(),T&&(T.visible=!ne.has(x))}function ve(N,Y,J){if(N.alpha=Math.max(0,Math.min(1,N.alpha+(N.gone?-Y*3:Y*2.5))),N.gone&&N.alpha===0)return ce(N);for(let Ee of N.mats)Ee.opacity=N.alpha,Ee.transparent=N.alpha<1,Ee.depthWrite=N.alpha>.5;N.tag.style.opacity=N.alpha;let I=N.buf,Z=J-OM,Q,ge,de,_e;if(I.length){let Ee=I.length-1;for(;Ee>0&&I[Ee].at>Z;)Ee--;let xe=I[Ee],Oe=I[Ee+1];if(Oe&&Math.hypot(Oe.x-xe.x,Oe.z-xe.z)<5){let qe=Math.max(0,Math.min(1,(Z-xe.at)/Math.max(1,Oe.at-xe.at)));Q=xe.x+(Oe.x-xe.x)*qe,ge=xe.z+(Oe.z-xe.z)*qe,de=Oe.r,_e=xe.m||Oe.m}else{let qe=Oe&&Oe.at<=Z?Oe:xe;Q=qe.x,ge=qe.z,de=qe.r,_e=qe.m}for(;I.length>2&&I[1].at<Z;)I.shift()}if(Q!==void 0){Se.set(Q-N.body.position.x,0,ge-N.body.position.z);let Ee=Se.length();N.body.position.set(Q,0,ge);let xe=Ee>.004;xe?f(N.body,Math.atan2(Se.x,Se.z),Y*12):f(N.body,de,Y*6),N.t+=Y,xe||_e?N.bodyPart&&(N.bodyPart.position.y=u?0:Math.abs(Math.sin(N.t*13))*.12,N.bodyPart.rotation.z=Math.sin(N.t*13)*.08):N.bodyPart&&(N.bodyPart.position.y*=.8,N.bodyPart.rotation.z*=.8)}ft.set(Math.sin(N.body.rotation.y),0,Math.cos(N.body.rotation.y)),nt.set(ft.z,0,-ft.x),Ot.copy(N.body.position).addScaledVector(ft,-1.25).addScaledVector(nt,.75),i.guide?.avoid(Ot),Se.subVectors(Ot,N.buddy.position).setY(0);let De=Se.length();De>6?N.buddy.position.copy(Ot):De>.25?(N.buddy.position.addScaledVector(Se.normalize(),Math.min(De*3.2,6.5)*Y),f(N.buddy,Math.atan2(Se.x,Se.z),Y*10),N.hop.position.y=u?0:Math.abs(Math.sin(We*11))*.28,N.earL&&(N.earL.rotation.x=N.earR.rotation.x=-.35+Math.abs(Math.sin(We*11))*.3)):(N.hop.position.y*=.8,f(N.buddy,Math.atan2(N.body.position.x-N.buddy.position.x,N.body.position.z-N.buddy.position.z),Y*4)),i.guide?.avoid(N.buddy.position)}function pe(){let N=!i.busy();if(A.style.display=N?"":"none",!!N){for(let Y of V.values())i.project(Y.body.position,i.room()?1.9:2.05,Y.tag),i.project(Y.body.position,i.room()?2.6:2.75,Y.bub);i.project(a.position,i.room()?1.85:2.4,C)}}function Ae(){if(at(),Dt(),It){let N=It.indexOf(xt);N>=0&&It.splice(N,1)}[...V.values()].forEach(ce),A.remove(),P.remove(),L.remove(),q?.stop(),e.where()===_&&e.here(null)}let Te={tick:K,draw:pe,pick:W,unfollow:Dt,stop:Ae,follow:Tt};return window.__mp={get key(){return b},get friends(){return[...V.values()].map(N=>({id:N.id,name:N.tag.textContent,x:+N.body.position.x.toFixed(2),z:+N.body.position.z.toFixed(2),alpha:+N.alpha.toFixed(2),gone:N.gone,bubble:N.bub.classList.contains("on")?N.bub.textContent||N.bub.querySelector("svg")&&"svg":""}))},get following(){return G},get here(){return[...ne]}},Te}var R0={radius:28.7,buildings:{vocab:{pos:[-17,-11],door:[-14.31,-9.26],r:2.4},grammar:{pos:[0,-20],door:[0,-17.5],r:2.4},reading:{pos:[17,-11],door:[14.73,-9.53],r:2.1},speaking:{pos:[-16,11],door:[-13.94,9.58],r:2.4},boards:{pos:[16,11],door:[14.1,9.7],r:2.4}},trees:[[-5.25,-8,1.93],[5.5,-8,1.93],[-10,-11,1.55],[10,-11,1.93],[-9,-18,1.93],[8,-19,1.93],[-4.6,-21,.68],[4.7,-21,.68],[-21,-11,1.93],[21,-11,1.93],[-18,-5,1.93],[18,-5,1.55],[-24,-3,1.93],[24,-3,1.93],[-18,4,1.55],[18,4,1.93],[-9,5,1.93],[9,5,1.93],[-6,13,1.93],[6,13,1.93],[-20,12,1.93],[20,12,1.93],[-13,17,1.93],[14,16,1.55],[-6,20,1.93],[7,20,1.93],[-2.46,-5.6,.13],[2.46,-5.6,.13],[-2.46,-13,.13],[2.46,-13,.13],[-.46,21,.13],[4.46,21,.13],[-16.46,5,.13],[-11.54,5,.13],[11.54,5,.13],[16.46,5,.13],[-4.6,-1.52,.14],[4.36,-1.28,.14],[-4,2.9,.14],[4,2.9,.14],[-2.2,-12,.14],[2.2,-12,.14],[11,-7,.14],[-11,-7,.14],[-11,7,.14],[11,7,.14],[11,12,.14],[-11,12,.14],[4,25,.14],[0,25,.14],[2.34,7,.14],[-2.34,7,.14],[5,16,.14],[-1,16,.14],[-13,-20.6,4],[13.7,-20.4,4.1],[-5,-25.5,3.2],[3.5,-25.8,3.1],[-24,7,3],[24,7,3],[-21,-2.67,.85],[21,-2.67,.85],[-10,14,.85],[10,14,.85],[-10,21,1.35],[-7.43,25.44,.12],[-3.43,26.04,.12],[7.57,25.44,.12],[11.57,23.44,.12],[-3.79,-3.25,.51],[3.87,-3.4,.51],[-3.65,6.6,.51],[3.78,6.64,.51],[-10,-2.63,.51],[10,-2.68,.51],[-10,2.28,.51],[10,2.4,.51],[-8.3,18.1,.51],[10,19,.51],[4.1,-13.64,.51],[-4.1,-13.6,.51],[19,-15,.51],[-19,-15,.51],[23,1,.51],[-23,1,.51],[0,-24.2,.51],[-15,19,.51],[14,19,.51],[15,-4.1,.51],[-4,16,.51],[4,18.7,.51],[25.5,2.07,.57],[20.09,16.51,.57],[6.5,-11.19,.57],[-2.03,13.87,.57],[-16.93,-15.89,.57],[25.27,.15,.57],[-19.66,-16.77,.57],[-1.02,19.29,.57],[-18.62,17.99,.57],[3.55,-10.96,.57],[-14.79,21.35,.57],[17.26,15.88,.57],[9.55,-23.95,.57],[-14.09,-15.12,.57],[-7.66,-21.79,.57],[10.58,16.51,.57],[-24.26,2.41,.57],[-11.59,-4.54,.57],[16.26,-2.24,.57],[-17.86,16.24,.57],[-5.74,6.94,.57],[17.86,-16.61,.57]],coast:30,streets:[[[0,0],[0,-16],[0,-18.5]],[[0,0],[0,10],[2,17],[2,28.3]],[[-21,0],[-11,0],[-6,1],[0,0],[10,0],[21,0]],[[-14,9],[-14,-9],[-7,-15],[0,-16],[7,-15],[14,-9],[14,9],[8,16],[2,17],[-7,16],[-14,9]],[[-23,-7],[-21,0],[-21,6],[-14,9],[-8,9],[0,10],[8,9],[14,9],[21,6],[21,0],[23,-7]],[[-12,22],[-6,23],[2,23],[10,23],[15,19]],[[0,0],[7.98,-5.16],[15.34,-9.92]],[[0,0],[-7.76,-5.02],[-14.92,-9.65]],[[0,0],[-7.56,5.2],[-14.53,9.99]],[[0,0],[7.64,5.25],[14.7,10.1]]],dock:[[2,28.2],[2,33.2]],boat:[5.2,31.4]};var C0={radius:30.7,buildings:{pres:{pos:[-16,-11],door:[-13.73,-9.44],r:2.4},capus:{pos:[-5,-16],door:[-4.19,-13.42],r:2.4},capeu:{pos:[12,-12],door:[10.27,-10.27],r:2.4},flags:{pos:[-13,12],door:[-11.05,10.2],r:2.4},looks:{pos:[13,12],door:[11.31,10.44],r:2.4}},trees:[[-12.6,-14.5,1.36],[-12.6,-16.2,1.36],[-12.6,-17.9,1.36],[-12.6,-20.3,1.03],[-15.41,-13.6,.41],[-15.41,-16.4,.41],[-15.41,-19.2,.41],[-9.82,-13.6,.41],[-9.82,-16.4,.41],[-9.82,-19.2,.41],[-22.4,-7,1.91],[-22.4,-11,1.91],[-22.4,-15,1.91],[-7.9,-26.15,1.91],[-4.2,-25.9,1.91],[-.5,-27.68,1.91],[-7.97,-14.38,.21],[-2.44,-13.1,.21],[-16.57,-7.74,.21],[-13.76,-12.61,.21],[6.1,-13.85,1.93],[9.45,-15.96,1.93],[13.05,-16.09,1.93],[16.86,-14.58,1.93],[19.04,-11.35,1.93],[7.19,-21.9,1.93],[10.74,-22.3,1.93],[14.25,-21.84,1.93],[18,-20.53,1.93],[6.09,-17.16,1.4],[.45,-13.27,1.2],[2.85,-24.75,2.28],[5.46,-7.14,.33],[8.43,-7.14,.33],[11.6,-7.14,.33],[9.81,-4.43,1.89],[16.36,-7.63,1.89],[21.99,-4.23,1.89],[25.44,-5.66,1.89],[25.14,2.67,1.89],[24.58,6.19,1.89],[13.31,-2.21,1.38],[18.57,-2.63,1.38],[11.74,2.16,1.38],[20.03,3.03,1.38],[17.87,8.35,1.38],[9.03,-3.61,.51],[22.8,3.7,.51],[20.07,10.12,.51],[24.9,-10.78,.51],[27.9,.9,.51],[25,-14.3,2.42],[27.7,-10.61,1.77],[-9.45,26.7,1.54],[-.63,22.83,.21],[4.63,22.83,.21],[-.63,25.19,.21],[4.63,25.19,.21],[-.63,27.55,.21],[4.63,27.55,.21],[-.63,29.91,.21],[4.63,29.91,.21],[-6.16,24,1.86],[-3.06,27.24,1.86],[7.93,25.7,1.86],[11.54,24.1,1.86],[14.89,22.5,1.86],[18.23,19.89,1.86],[-9.24,22.9,.44],[-14.56,22.7,.52],[-16.97,19.55,.59],[-12.36,16.19,.44],[6.7,21.94,.52],[10.11,21.54,.59],[15.73,18.49,.44],[10.03,13.64,.52],[-16.91,12.4,1.31],[-16.63,8.9,1.31],[16.36,11.73,1.31],[17.86,16.63,1.31],[2.65,-4.21,1.27],[-6.66,-.94,.85],[4.84,-2.18,.85],[-1.8,4.93,.85],[4.2,5,.85],[-9,-4,.85],[-14.83,-4.5,.85],[8.64,15,.85],[-6.11,15,.85],[-7.01,-4.05,.14],[-3.71,-7.17,.14],[7.5,-7.7,.14],[7.5,-12.16,.14],[-.88,17.91,.14],[4.88,17.91,.14],[22.16,1.71,.14],[22.16,-1.96,.14],[-20.43,-2.42,.14],[-14.97,-2.42,.14],[-4.93,-2.06,.21],[3.55,2.59,.21],[-8.19,-12.67,.21],[5.11,-8.47,.21],[14.26,2.28,.21],[4.15,19.3,.21],[-5.05,17.79,.21],[13.78,13.93,.21],[-5.24,2.39,.2],[5.33,2.45,.2],[-5.81,-4.25,.2],[4.26,-6.31,.2],[-10,-7.58,.2],[-15,-6.29,.2],[-7.29,-17.82,.2],[4.96,-12.07,.2],[4.46,-19.89,.2],[19.9,-8.13,.2],[-7.32,11,.2],[-11.46,18.24,.2],[-3,22.07,.2],[8.11,9.31,.2],[8.41,17,.2],[-13.71,.45,2.74],[-10.04,.45,2.74],[-27.26,-9,2.96],[-25.8,-3.3,2.98],[-27.7,2.6,3.62],[-26.6,8.6,3.48],[-23.14,15.64,3.1],[-18.6,-23.17,2.27],[-12.61,-26.4,2.42],[8.46,-27.46,3],[26.61,10.74,2.94],[22.33,17.29,3.23],[-21.17,-2.94,.39],[-21,.85,.44],[-22.05,4.83,.33],[-22.31,8.73,.46],[-19.9,-19.89,.43],[-14.29,-25,.43],[-1.3,-19.1,.35],[-3.95,-20.83,.43],[-7,9.8,.33],[-3.81,11.41,.41],[-2.56,15.49,.39],[4.71,10.39,.47],[-6.78,3.31,.34],[-14.31,3.48,.4],[-11.23,-4.53,.42],[-6.54,-2.91,.47],[7.16,-4.15,.4],[5.7,6.9,.39],[11.1,7.12,.41],[15.84,8.4,.45],[18.48,-17.91,.44],[-9.78,24,.38],[17.82,21.83,.44]],coast:32,streets:[[[0,0],[-4,-5],[-9,-10],[-13.73,-9.44]],[[-9,-10],[-6,-12],[-4.19,-13.42]],[[0,0],[0,-7],[3,-10],[9,-10],[10.27,-10.27]],[[0,-7],[-4,-8],[-9,-10]],[[9,-10],[13,-7],[16,-4],[16,0],[15,5],[11.31,10.44]],[[0,0],[7,0],[10,-1],[16,0],[22,0],[27,-2]],[[0,0],[-5,5],[-9,8],[-11.05,10.2]],[[-9,8],[-15,5],[-18,0],[-18,-5],[-13.73,-9.44]],[[7,0],[7,5],[11.31,10.44]],[[0,0],[1,7],[2,13],[2,21],[2,30.2]],[[-11.05,10.2],[-9,15],[-6,20],[2,21],[9,19],[13,16],[11.31,10.44]],[[-6,20],[-13,20],[-18,16],[-21,10],[-18,0]],[[16,-4],[21,-7],[22,-12],[18.6,-17.78],[13.6,-19.15],[6,-19.42],[3,-18],[-4.19,-13.42]],[[3,-10],[3,-18],[0,-23],[-6,-23],[-12.5,-22.8],[-16,-21.7],[-19,-16],[-18,-5]],[[15,5],[21,7],[21,13],[13,16]]],bounds:[[31.9,-0],[32.18,-2.11],[31.83,-4.19],[30.94,-6.15],[29.89,-8.01],[29.07,-9.87],[28.52,-11.81],[27.98,-13.8],[27.13,-15.67],[25.94,-17.33],[24.55,-18.84],[23.16,-20.31],[21.76,-21.76],[20.22,-23.06],[18.45,-24.05],[16.58,-24.82],[14.82,-25.66],[13.24,-26.86],[11.76,-28.39],[10.16,-29.93],[8.32,-31.04],[6.28,-31.58],[4.18,-31.72],[2.08,-31.7],[0,-31.63],[-2.05,-31.34],[-4.05,-30.73],[-5.94,-29.89],[-7.8,-29.12],[-9.73,-28.66],[-11.76,-28.38],[-13.78,-27.94],[-15.6,-27.01],[-17.12,-25.63],[-18.47,-24.08],[-19.86,-22.64],[-21.39,-21.39],[-22.98,-20.15],[-24.46,-18.77],[-25.79,-17.23],[-27.08,-15.64],[-28.47,-14.04],[-29.82,-12.35],[-30.82,-10.46],[-31.16,-8.35],[-30.89,-6.14],[-30.38,-4],[-30.05,-1.97],[-30.05,-0],[-30.17,1.98],[-30.12,3.97],[-29.82,5.93],[-29.43,7.89],[-29.08,9.87],[-28.71,11.89],[-28.07,13.84],[-26.98,15.58],[-25.57,17.09],[-24.17,18.55],[-23.01,20.18],[-22.04,22.04],[-20.98,23.93],[-19.59,25.53],[-17.83,26.69],[-15.89,27.52],[-13.92,28.22],[-11.95,28.84],[-9.93,29.25],[-8.02,29.92],[-6.04,30.38],[-4.04,30.71],[-2.03,30.91],[-0,30.98],[2.03,30.91],[4.04,30.71],[6.04,30.38],[8.02,29.92],[10.01,29.5],[11.95,28.85],[13.86,28.11],[15.65,27.1],[17.29,25.88],[18.91,24.65],[20.64,23.53],[22.42,22.42],[24,21.05],[25.11,19.27],[25.73,17.19],[26.11,15.07],[26.62,13.13],[27.41,11.35],[28.35,9.62],[29.2,7.82],[29.88,5.94],[30.51,4.02],[31.23,2.05]],dock:[[2,30.2],[2,35.2]],boat:[5.2,33.4]};var I0={radius:30.7,buildings:{vocab:{pos:[-22,-4],door:[-18.85,-3.43],r:2.4},grammar:{pos:[-12,-12],door:[-10.23,-10.23],r:2.4},reading:{pos:[14,-10],door:[11.8,-8.43],r:2.1},speaking:{pos:[-16,7],door:[-13.71,6],r:2.4},boards:{pos:[14,10],door:[12.13,8.66],r:2.4}},trees:[[0,0,1.66],[6.12,-1.18,1.42],[-4.45,-2.1,.82],[-4.4,2.1,.82],[2.9,-4.4,.82],[4.16,2.24,.82],[-2.46,5.8,.18],[2.55,5.84,.18],[-2.4,-13.65,3.16],[0,-13.65,3.16],[2.4,-13.65,3.16],[-3.31,-11.32,1.38],[3.31,-11.32,1.38],[-7.7,-3.35,2.18],[-15.48,-3.64,2.18],[-17.3,-11.83,2.18],[-21.94,-11.2,2.18],[-24.68,4.2,2.18],[7.8,-4.13,2.18],[16.48,-3.49,2.18],[21.86,-4.1,2.18],[22.84,-10,2.18],[20.33,-13.97,2.18],[-13.6,-20.58,2.18],[-9.36,-21.73,2.18],[-3.9,-21.46,2.18],[1,-21.54,2.18],[6.11,-22.14,2.18],[10.82,-21.69,2.18],[15.1,-19.52,2.18],[-7.68,2.86,2.18],[-12.62,2.74,2.18],[-18.87,2.72,2.18],[-6.67,10.11,2.18],[-17.67,11.66,2.18],[-22.37,10.47,2.18],[11.17,3.11,2.18],[15.58,3.18,2.18],[20.06,3.2,2.18],[23.88,6.23,2.18],[22.54,10.79,2.18],[5.9,8.47,1.45],[9.06,10.38,1.45],[17.96,10.91,1.45],[18.54,6.8,1.45],[-5.2,23.52,1.45],[7.96,23.46,1.45],[-11,10.7,1.33],[4.41,14.05,.18],[-.51,20.54,.18],[-20,16.65,1.97],[-18.64,16.75,1.97],[-17.27,16.89,1.97],[-15.91,17.05,1.97],[-14.55,17.22,1.97],[-7.45,17.69,1.97],[-6.27,17.64,1.97],[-5.09,17.56,1.97],[-3.91,17.45,1.97],[-2.73,17.31,1.97],[-1.55,17.16,1.97],[5.55,16.6,1.97],[6.85,16.63,1.97],[8.15,16.71,1.97],[9.45,16.82,1.97],[16.55,17.61,1.97],[17.7,17.67,1.97],[18.85,17.7,1.97],[20,17.69,1.97],[-25.1,-13.31,3.42],[-20.53,-19.09,3.78],[-13.76,-24.53,3.42],[-5.34,-26.7,4.26],[-27.12,-5.1,3.67],[-4.24,-6,.57],[-7.24,-15.67,.49],[-14.4,-15.41,.47],[-19.13,-6,.58],[-24.69,-1.15,.44],[-24.92,9.05,.52],[-25.94,13.95,.49],[-2.26,-18.1,.5],[-17.66,13.64,.51],[-3.94,25.59,.46],[-12,24.89,.46],[-16.42,22.76,.46],[-21.4,19.57,.46],[-24.05,15.93,.46],[-7.42,27.29,.24],[-11.45,25.78,.24],[-15.48,24.27,.24],[25.1,-13.31,3.42],[20.53,-19.09,3.78],[13.76,-24.53,3.42],[5.34,-26.7,4.26],[27.12,-5.1,3.67],[4.24,-6,.5],[7.24,-15.67,.57],[14.4,-15.41,.56],[19.13,-6,.45],[24.69,-1.15,.54],[25.94,13.95,.45],[2.26,-18.1,.54],[17.66,13.64,.53],[3.94,25.59,.46],[12,24.89,.46],[16.42,22.76,.46],[21.4,19.57,.46],[24.05,15.93,.46],[7.42,27.29,.24],[11.45,25.78,.24],[15.48,24.27,.24]],coast:32,streets:[[[0,0],[-7,-7],[-10.69,-10.69]],[[0,0],[7,-7],[12.33,-8.81]],[[0,0],[-5,6.54],[-14.31,6.26]],[[0,0],[7,6.1],[12.66,9.04]],[[-18,0],[-19.49,-3.54]],[[0,4],[2,11],[2,30.8]],[[0,0],[0,-10.5]],[[-24,0],[0,0],[24,0]],[[-19,13],[-11,13],[2,13],[13,13],[19,13]],[[-18,21.4],[-11,21.4],[2,21.4],[13,21.4],[18,21.4]],[[-11,21.4],[-11,13]],[[13,21.4],[13,13]],[[-19,13],[-21,8],[-19,0],[-18,-8],[-13,-17],[-7,-19],[0,-18]],[[-11,13],[-11,8],[-9.6,6.2]],[[-10,0],[-10,-8],[-7,-11],[-7,-19]],[[-18,-8],[-10,-8],[0,-7.8]],[[19,13],[21,8],[19,0],[18,-8],[13,-17],[7,-19],[0,-18]],[[11,13],[11,8],[9.6,6.2]],[[10,0],[10,-8],[7,-11],[7,-19]],[[18,-8],[10,-8],[0,-7.8]]],dock:[[2,30.2],[2,35.2]],boat:[5.2,33.4]};var P0={tiers:[{radius:7,bounds:[[7.446,-0],[7.485,-.491],[7.427,-.978],[7.282,-1.448],[7.069,-1.894],[6.816,-2.314],[6.548,-2.712],[6.285,-3.099],[6.037,-3.485],[5.803,-3.878],[5.575,-4.278],[5.337,-4.68],[5.07,-5.07],[4.763,-5.431],[4.408,-5.744],[4.006,-5.995],[3.567,-6.179],[3.105,-6.297],[2.636,-6.363],[2.171,-6.397],[1.72,-6.418],[1.282,-6.446],[.855,-6.491],[.43,-6.556],[0,-6.633],[-.439,-6.705],[-.889,-6.755],[-1.345,-6.763],[-1.8,-6.718],[-2.246,-6.615],[-2.676,-6.46],[-3.088,-6.262],[-3.486,-6.038],[-3.876,-5.801],[-4.267,-5.561],[-4.666,-5.32],[-5.073,-5.073],[-5.484,-4.809],[-5.883,-4.514],[-6.251,-4.177],[-6.564,-3.79],[-6.802,-3.354],[-6.952,-2.879],[-7.01,-2.379],[-6.986,-1.872],[-6.901,-1.373],[-6.782,-.893],[-6.658,-.436],[-6.554,-0],[-6.485,.425],[-6.453,.85],[-6.449,1.283],[-6.454,1.729],[-6.441,2.186],[-6.386,2.645],[-6.271,3.093],[-6.088,3.515],[-5.837,3.9],[-5.532,4.245],[-5.189,4.551],[-4.829,4.829],[-4.468,5.095],[-4.115,5.363],[-3.772,5.645],[-3.433,5.946],[-3.087,6.259],[-2.722,6.571],[-2.329,6.86],[-1.904,7.105],[-1.449,7.285],[-.973,7.389],[-.486,7.414],[-0,7.367],[.476,7.265],[.938,7.126],[1.386,6.968],[1.823,6.805],[2.254,6.642],[2.682,6.475],[3.104,6.294],[3.514,6.086],[3.902,5.839],[4.255,5.546],[4.565,5.205],[4.826,4.826],[5.042,4.422],[5.224,4.008],[5.39,3.601],[5.56,3.21],[5.754,2.838],[5.983,2.478],[6.247,2.121],[6.537,1.752],[6.83,1.359],[7.098,.935],[7.312,.479]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43]]},{radius:9.5,bounds:[[9.946,-0],[9.98,-.654],[9.906,-1.304],[9.734,-1.936],[9.484,-2.541],[9.184,-3.117],[8.858,-3.669],[8.527,-4.205],[8.202,-4.735],[7.882,-5.267],[7.559,-5.8],[7.216,-6.328],[6.838,-6.838],[6.411,-7.311],[5.93,-7.728],[5.395,-8.074],[4.817,-8.344],[4.211,-8.539],[3.593,-8.673],[2.975,-8.764],[2.367,-8.833],[1.77,-8.898],[1.181,-8.97],[.593,-9.051],[0,-9.133],[-.603,-9.2],[-1.216,-9.233],[-1.833,-9.215],[-2.447,-9.133],[-3.049,-8.983],[-3.632,-8.769],[-4.194,-8.504],[-4.736,-8.203],[-5.265,-7.88],[-5.789,-7.544],[-6.314,-7.2],[-6.841,-6.841],[-7.363,-6.458],[-7.866,-6.036],[-8.329,-5.566],[-8.729,-5.04],[-9.044,-4.46],[-9.261,-3.836],[-9.377,-3.183],[-9.401,-2.519],[-9.353,-1.86],[-9.26,-1.219],[-9.153,-.6],[-9.054,-0],[-8.979,.589],[-8.932,1.176],[-8.901,1.771],[-8.868,2.376],[-8.808,2.99],[-8.696,3.602],[-8.514,4.198],[-8.253,4.765],[-7.916,5.289],[-7.515,5.767],[-7.069,6.199],[-6.597,6.597],[-6.115,6.973],[-5.635,7.344],[-5.157,7.718],[-4.676,8.099],[-4.182,8.479],[-3.663,8.842],[-3.111,9.166],[-2.526,9.426],[-1.91,9.602],[-1.275,9.684],[-.634,9.672],[-0,9.576],[.617,9.418],[1.214,9.221],[1.792,9.009],[2.357,8.798],[2.917,8.594],[3.476,8.393],[4.036,8.183],[4.588,7.947],[5.123,7.668],[5.627,7.333],[6.085,6.939],[6.49,6.49],[6.843,6.001],[7.151,5.487],[7.431,4.965],[7.702,4.447],[7.983,3.937],[8.285,3.432],[8.611,2.923],[8.95,2.398],[9.282,1.846],[9.577,1.261],[9.807,.643]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43],[-6.46,4.68,.43],[8.48,.85,.48],[2.44,-7.68,.6]]},{radius:12,bounds:[[12.446,-0],[12.475,-.818],[12.384,-1.63],[12.186,-2.424],[11.899,-3.188],[11.551,-3.921],[11.168,-4.626],[10.769,-5.311],[10.367,-5.985],[9.961,-6.656],[9.542,-7.322],[9.096,-7.977],[8.606,-8.606],[8.06,-9.19],[7.451,-9.711],[6.784,-10.153],[6.067,-10.509],[5.317,-10.782],[4.549,-10.983],[3.779,-11.131],[3.014,-11.248],[2.258,-11.35],[1.507,-11.448],[.757,-11.546],[0,-11.633],[-.767,-11.695],[-1.542,-11.712],[-2.321,-11.667],[-3.094,-11.548],[-3.853,-11.35],[-4.589,-11.079],[-5.3,-10.747],[-5.986,-10.368],[-6.654,-9.958],[-7.311,-9.528],[-7.962,-9.079],[-8.609,-8.609],[-9.243,-8.106],[-9.85,-7.558],[-10.408,-6.954],[-10.894,-6.29],[-11.286,-5.566],[-11.571,-4.793],[-11.744,-3.987],[-11.816,-3.166],[-11.805,-2.348],[-11.739,-1.545],[-11.647,-.763],[-11.554,-0],[-11.474,.752],[-11.41,1.502],[-11.353,2.258],[-11.283,3.023],[-11.175,3.794],[-11.006,4.559],[-10.756,5.304],[-10.418,6.015],[-9.995,6.678],[-9.498,7.288],[-8.948,7.847],[-8.363,8.363],[-7.76,8.848],[-7.147,9.315],[-6.527,9.768],[-5.892,10.206],[-5.233,10.611],[-4.54,10.961],[-3.81,11.223],[-3.046,11.369],[-2.263,11.379],[-1.48,11.245],[-.72,10.983],[-0,10.621],[.669,10.206],[1.288,9.786],[1.871,9.407],[2.439,9.102],[3.016,8.884],[3.623,8.746],[4.271,8.661],[4.96,8.591],[5.676,8.494],[6.395,8.334],[7.091,8.086],[7.741,7.741],[8.329,7.304],[8.853,6.793],[9.321,6.228],[9.749,5.629],[10.157,5.009],[10.559,4.374],[10.961,3.721],[11.358,3.043],[11.731,2.333],[12.055,1.587],[12.301,.806]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43],[-6.46,4.68,.43],[8.48,.85,.48],[2.44,-7.68,.6],[-10.03,-5.3,.55],[8.6,-6.45,.61],[7.95,7.06,.42],[-2.37,-10.36,.52]]},{radius:14.5,bounds:[[14.946,-0],[14.969,-.981],[14.863,-1.957],[14.638,-2.912],[14.314,-3.835],[13.918,-4.725],[13.477,-5.582],[13.011,-6.416],[12.532,-7.235],[12.039,-8.044],[11.525,-8.844],[10.975,-9.625],[10.374,-10.374],[9.708,-11.07],[8.973,-11.694],[8.173,-12.232],[7.317,-12.674],[6.423,-13.024],[5.506,-13.293],[4.582,-13.499],[3.661,-13.662],[2.745,-13.802],[1.834,-13.927],[.92,-14.04],[0,-14.133],[-.93,-14.189],[-1.868,-14.191],[-2.808,-14.119],[-3.741,-13.963],[-4.656,-13.717],[-5.546,-13.389],[-6.405,-12.989],[-7.236,-12.533],[-8.043,-12.037],[-8.833,-11.511],[-9.611,-10.959],[-10.377,-10.377],[-11.123,-9.754],[-11.833,-9.08],[-12.487,-8.343],[-13.059,-7.54],[-13.529,-6.672],[-13.881,-5.75],[-14.112,-4.79],[-14.23,-3.813],[-14.257,-2.836],[-14.218,-1.872],[-14.142,-.927],[-14.054,-0],[-13.969,.916],[-13.889,1.829],[-13.805,2.746],[-13.698,3.67],[-13.543,4.597],[-13.315,5.515],[-12.998,6.41],[-12.583,7.265],[-12.073,8.067],[-11.482,8.81],[-10.827,9.495],[-10.129,10.129],[-9.404,10.723],[-8.66,11.286],[-7.897,11.819],[-7.108,12.312],[-6.284,12.744],[-5.418,13.079],[-4.508,13.281],[-3.567,13.313],[-2.617,13.155],[-1.686,12.806],[-.806,12.293],[-0,11.666],[.721,10.993],[1.363,10.35],[1.95,9.805],[2.52,9.406],[3.114,9.175],[3.769,9.099],[4.507,9.139],[5.332,9.235],[6.228,9.321],[7.163,9.336],[8.097,9.233],[8.991,8.991],[9.815,8.608],[10.555,8.099],[11.211,7.491],[11.796,6.81],[12.33,6.081],[12.832,5.315],[13.311,4.518],[13.765,3.688],[14.18,2.821],[14.532,1.913],[14.796,.97]],colliders:[[0,-3.5,1.7],[-1.2,-3,.88],[1.2,-3,.88],[-2.26,-2.32,.64],[2.26,-2.32,.64],[-3.55,-3,.59],[3.44,-3.32,.51],[-5.17,.88,.43],[-6.46,4.68,.43],[8.48,.85,.48],[2.44,-7.68,.6],[-10.03,-5.3,.55],[8.6,-6.45,.61],[7.95,7.06,.42],[-2.37,-10.36,.52],[-12.92,3.29,.49],[-8.43,-10.3,.62],[6.23,-11.62,.65],[12.91,-3.22,.53],[-7.1,10.81,.48]]}],trail:[[.15,-1.12,.43],[-.09,-.49,.43],[.36,.14,.43],[.28,.78,.43],[.85,1.41,.43],[.85,2.04,.43],[1.45,2.67,.43],[1.42,3.3,.43],[1.94,3.94,.43],[1.79,4.57,.43],[2.15,5.2,.43]],approach:[2,5.6],dock:[[2,11.2],[2,16.2]],boat:[5.2,14.4]};var ki={en:{file:"island.glb",layout:R0,pet:"art/cozy/bunny.png",star:!0,places:{grammar:{name:"Grammar Workshop",es:"el Taller de gram\xE1tica",tile:["Grammar","Gram\xE1tica"],tall:4.4,say:["Let's build some sentences.","Armemos unas oraciones."],what:["Build sentences and pick the right word.","Arma oraciones y elige la palabra correcta."]},translate:{bld:"reading",name:"Translate",es:"Traducir",at:"Translate",toEs:"a Traducir",tile:["Translate","Traducir"],tall:7,say:["Let's translate!","\xA1A traducir!"],what:["Read a short paragraph in English, then write it in Spanish.","Lee un p\xE1rrafo corto en ingl\xE9s y escr\xEDbelo en espa\xF1ol."]},speaking:{name:"Chat Caf\xE9",es:"el Caf\xE9 de charla",tile:["Speaking","Pronunciaci\xF3n"],tall:4.2,say:["Say it out loud!","\xA1Dilo en voz alta!"],what:["Listen, then say the phrase out loud.","Escucha y luego di la frase en voz alta."]},boards:{name:"Word Market",es:"el Mercado de palabras",tile:["Word boards","Tableros de palabras"],tall:3.6,say:["Match the words and pictures.","Une las palabras con los dibujos."],what:["Match each word to its picture.","Une cada palabra con su dibujo."]}},boat:["Sail to English Island","Navega a la isla de Ingl\xE9s"]},geo:{file:"geo.glb",layout:C0,pet:"art/parrot.png",star:!1,places:{pres:{name:"Presidents' Hall",tile:["US Presidents"],tall:4.4,say:["Who was number 16?"],what:["Name the presidents in order, on the board."]},capus:{name:"The Capitol",tile:["US Capitals"],tall:4.4,say:["What's the capital of Texas?"],what:["Type the capital of each state, or tap it on the map."]},capeu:{name:"World Capitals",game:"world",tile:["World Capitals","Europe, Africa"],tall:5,say:["From Paris to Nairobi, how many capitals do you know?"],what:["Pick a continent and name each country's capital."]},flags:{name:"Flag Tower",tile:["Flags"],tall:5.8,say:["So many flags!"],what:["Name the flags of the world, region by region."]},looks:{name:"Twin Flags",tile:["Look-alike flags"],tall:3.4,say:["Can you spot the difference?"],what:["Tell apart the flags that look almost the same."]}},boat:["Sail to Geography Island","Navega a la isla de Geograf\xEDa"]},es:{file:"es.glb",layout:I0,star:!0,places:{grammar:{name:"Workshop",es:"El Taller",tile:["Grammar"],tall:4.3,say:["Let's put a sentence together."],what:["Build Spanish sentences and choose the right word."]},translate:{bld:"reading",name:"Translate",es:"Traducir",at:"Translate",tile:["Translate"],tall:4.5,say:["\xBFListo? Let's translate!"],what:["Read a short paragraph in Spanish, then write it in English."]},speaking:{name:"Caf\xE9",es:"La Cafeter\xEDa",tile:["Speaking"],tall:3.9,say:["\xA1Un caf\xE9, por favor!"],what:["Listen to Mexican Spanish, then say the phrase out loud."]},boards:{name:"Market",es:"El Mercado",tile:["Word boards"],tall:3.5,say:["How many words do you know?"],what:["Match Spanish words to pictures on a word board."]}},boat:["Sail to Spanish Island","Navega a la isla de Espa\xF1ol"]},home:{file:"home.glb",layout:P0,places:{},star:!1,boat:["Sail home","Volver a casa"]}},L0=new URL(".",import.meta.url).href,uh={},N0={},$d;function D0(i,e){if(uh[i])return uh[i];let t=$d||($d=new Jc().setDecoderPath(L0+"draco/")),n=new Zc().setDRACOLoader(t);return uh[i]=n.loadAsync(L0+i,e).then(({scene:s})=>({scene:s})).catch(s=>{throw delete uh[i],$d===t&&($d=null),s})}function TT(){try{let i=document.createElement("canvas");return!!(i.getContext("webgl2")||i.getContext("webgl"))}catch{return!1}}async function AT(i,e){let t=e.visit,n=t?ki.home:ki[e.world]||ki.en,s=n.places,r=n.layout,o=!!r.coast,a=n===ki.en,l=n===ki.es,c=ho(e.look,{p:["girl","boy"].includes(e.player)?e.player:a?"girl":"boy",pk:e.eco?.pets?.active||e.pet||"bunny",wear:e.eco?.wear}),h=c.p,u=n===ki.home,f=e.lang?e.lang==="bi":a,d=(k,ae)=>f&&ae?`${k} \xB7 ${ae}`:k,p=matchMedia("(prefers-reduced-motion: reduce)").matches;i.classList.toggle("isl-es",l),i.innerHTML=`<div class="isl-load">${n.pet?`<img src="${n.pet}" alt="">`:""}<p>${d("Getting the island ready\u2026","Preparando la isla\u2026")}</p><progress aria-label="Loading" max="1" value="0"></progress></div>`;let x=u?t?.eco||e.eco:null,g=x?.land?.size??(x?.land?.islet?4:1),m=u&&(r.tiers[g-1]||r.tiers[0]),y=t?null:x?.pets,M=c.pk,v=t?b0(t.eco,{p:h}):null,b=u?null:l?"ajo":a?"bunny":"parrot";e={...e,two:d,bilingual:f,reduce:p,photo(){V.render(le,ne);let k=document.createElement("canvas");k.width=se.width,k.height=se.height;let ae=k.getContext("2d");return ae.fillStyle=he?"#ffefd9":"#a6e6fa",ae.fillRect(0,0,se.width,se.height),ae.drawImage(se,0,0),k.toDataURL("image/png")}};let w=e.arrive||!!t,_=window.POCO_RT?.on&&window.POCO_CLOUD?.user(),S=k=>!["bunny","parrot","ajo"].includes(k),A=S(M)||v?.pk&&S(v.pk)||y?.owned.some(k=>S(k.id))||x?.inv?.memorial||x?.placed?.some(k=>k.id==="memorial"),C=x||_||Object.keys(c.wear.pet).length||Object.keys(c.wear.player).length,P=i.querySelector("progress"),B=2+ +!!C+ +!!(A||_),O={};function R(k){let ae=me=>{O[k]=me,P.value=Object.values(O).reduce((Ye,Et)=>Ye+Et,0)/B};return D0(k,me=>{me.total&&ae(.85*me.loaded/me.total)}).finally(()=>ae(1))}let L,z,H,q,U;try{[L,z,H,q]=await Promise.all([R(n.file),R("characters.glb"),C&&R("items.glb").catch(()=>null),A?R("companions.glb"):_&&R("companions.glb").catch(()=>null)])}catch(k){e.fail(k);return}if(!i.isConnected)return;i.classList.toggle("isl-geo",e.world==="geo"),i.classList.toggle("isle",!!x),i.innerHTML=`<div class="isl-ui">
      <button class="isl-btn" data-w="exit" title="Back to the list">\u2039 ${d("List","Lista")}</button>
      <div class="isl-mid"><div class="isl-prog" id="islProg"></div><div class="isl-hud" id="islHud"></div></div>
      <div class="isl-zoom"><button class="isl-btn" data-w="zin" aria-label="Zoom in">+</button><button class="isl-btn" data-w="zout" aria-label="Zoom out">\u2212</button></div>
    </div>
    <div id="islLabels"></div>
    <div class="isl-bubble" id="islBub"></div>
    <section class="isl-sign" id="islCard" aria-live="polite" hidden></section>
    <p class="isl-help" id="islHelp">${u?d("Tap to walk or choose Ecocat to sail","Toca para caminar o elige Ecocat para navegar"):o?d("Tap to walk, hold to run","Toca para caminar, mant\xE9n para correr"):d("Tap the ground to walk, or tap a building","Toca el suelo para caminar, o toca un edificio")}</p>
    <div class="isl-fade" id="islFade"></div>`;let V=new qc({antialias:!0,alpha:!0}),G=Bm(V);V.shadowMap.enabled=!0,V.shadowMap.type=Ql,V.outputColorSpace=Rt,V.toneMapping=ni;let se=V.domElement;se.className="isl-cv",i.prepend(se);let le=new zo,{sea:$,clock:ce,haze:j,bounce:ue}=Fm(u?"home":l?"es":a?"en":"geo",u?m.radius:r.coast||13,r.buildings?.grammar?.pos);le.add($),le.fog=new ko(j,36,90);let ie=new en(36,1,.5,300),ne=ie,he=null,be=!1,Ne=new da(16774652,ue,1.84);le.add(Ne);let oe=new Qs(16773342,2.1);oe.position.set(-9,20,12),oe.castShadow=!0;let ye=o&&devicePixelRatio>1?1536:2048;oe.shadow.mapSize.set(ye,ye),Object.assign(oe.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60}),oe.shadow.bias=-8e-4,oe.shadow.normalBias=.03,oe.shadow.radius=4,le.add(oe,oe.target);let we=L.scene.clone(),fe=z.scene.getObjectByName("player_"+h).clone(),Ce=co(M,z,q);Ce.name="pet",we.add(fe,Ce);let Xe=b&&g0(b,z,p);Xe&&we.add(Xe.root);let at=k=>we.getObjectByName(k),xt=new Map;function It(k){if(!k.isMesh)return;let ae=k.material,me=ae.emissive&&ae.emissive.r+ae.emissive.g+ae.emissive.b>0;xt.has(ae)||xt.set(ae,new gn({name:ae.name,color:ae.color,vertexColors:ae.vertexColors,emissive:me?ae.emissive.clone().multiplyScalar(.35):0})),k.material=xt.get(ae),k.castShadow=!/^(island|paths|flowers|tufts|cloud|far)/.test(k.name),k.receiveShadow=!/^(cloud|marker)/.test(k.name)}we.traverse(It),le.add(we);let Tt=o&&Om(we,oe,p),Dt=at("marker"),W=at("boat"),Ot=Ce.getObjectByName("pet_earL"),ft=Ce.getObjectByName("pet_earR"),nt=Ce.getObjectByName("pet_arm"),Se=at(fe.name+"_body"),yt=new Je;yt.add(...Ce.children.slice()),Ce.add(yt),Ce.rotation.order="YXZ",Dt.visible=n.star&&!t;let We=["cloud1","cloud2","cloud3","cloud4"].map(at).filter(Boolean);We.forEach(k=>k.userData.x0=k.userData.x0??k.position.x);let Ge={};Object.keys(s).forEach(k=>{let ae=s[k].bld||k,me=at("bld_"+ae),Ye=r.buildings[ae];me.traverse(Et=>Et.userData.place=k),Ge[k]={mesh:me,pos:new F(Ye.pos[0],0,Ye.pos[1]),door:new F(Ye.door[0],0,Ye.door[1]),r:k==="boards"||k==="looks"?2:Ye.r}}),W.traverse(k=>k.userData.place="boat");let D=new F(r.boat[0],0,r.boat[1]),T=new F(r.dock[1][0],0,r.dock[1][1]-.7),K=null,ve=!!w,pe=["island","paths","dock"].map(at).filter(Boolean);u&&(at("cottage").traverse(k=>k.userData.place="cottage"),pe.push(at("boardwalk")),r.tiers.forEach((k,ae)=>{let me=ae+1;at("land_"+me).visible=k.radius<=m.radius,at("shore_"+me).visible=k===m,k.radius<=m.radius&&pe.push(at("lawn_"+me))}));let Ae=()=>u?{}:Object.fromEntries(e.info().map(k=>[k.k,k])),Te=Ae(),N=["grammar","translate","speaking"],Y=()=>{if(n.star){for(let k of N)if(Te[k]&&!Te[k].done)return k}return null},J=w?T.clone():N0[e.world],I=J?J.clone():new F(u?.65:0,0,u?1.2:2.6);fe.position.copy(I),fe.rotation.y=J?Math.atan2(-I.x,-I.z):0,u&&!w?Ce.position.set(I.x+.75,0,I.z-1.25):Ce.position.set(I.x+1,0,I.z+.8),W.position.copy(D),W.rotation.y=Math.PI;let Z=null,Q=null,ge={},de=null,_e=1,De=fe.position.clone(),Ee=w?{dir:-1,t:0}:null,xe=new F(0,12.5,14.5),Oe=k=>i.querySelector(k),qe=Oe("#islLabels"),Ie=Oe("#islProg"),Mt=Oe("#islHud"),it=Oe("#islBub"),Wt=Oe("#islCard"),hs=Oe("#islHelp"),$n=Oe("#islFade");function fo(){if(Te=Ae(),qe.innerHTML=Object.keys(s).map(k=>`<button class="isl-lab ${Te[k]&&Te[k].done?"done":""}" data-w="go" data-k="${k}">${Te[k]&&Te[k].done?'<i class="ck">\u2713</i>':""}${s[k].name}${l?`<small lang="es">${s[k].es}</small>`:""}</button>`).join("")+'<button class="isl-lab boat" data-w="go" data-k="boat">Ecocat</button>',he?.bunks)Ie.textContent=d("Bunkhouse","Dormitorio");else if(he)Ie.textContent=t?d(`Visiting ${t.name}\u2019s house`,`En casa de ${t.name}`):d("My house","Mi casa");else if(t)Ie.textContent=d(`Visiting ${t.name}'s island`,`Visitando la isla de ${t.name}`);else if(u)Ie.textContent=d("My island","Mi isla");else if(n.star){let k=N.filter(ae=>Te[ae]&&Te[ae].done).length;Ie.innerHTML=`<b>${k}</b> ${d(`of ${N.length} today`,`de ${N.length} hoy`)}<span class="bar"><i style="width:${Math.round(k/N.length*100)}%"></i></span>`}else Ie.innerHTML="<b>Geography Island</b>"}fo();let hr=0;function vn(k,ae,me){it.innerHTML=`${k}${f&&ae?`<small>${ae}</small>`:""}`,it.classList.add("on"),clearTimeout(hr),hr=setTimeout(()=>it.classList.remove("on"),me||5200)}let Dn=e.name?", "+Mi(e.name):"",Ds=k=>s[k].at||"the "+s[k].name,po=k=>s[k].toEs||s[k].es.replace(/^el /,"al ").replace(/^la /,"a la ");function ur(k=e.arrive){if(t||he||be||gt?.editing||Lt?.active||Ee)return;if(U)return U.greet(vn);if(u)return vn(`Welcome home${Dn}!`,"\xA1Ya estamos en casa!",3200);if(!n.star)return vn(k?"Land ho! Welcome to Geography Island.":`Hi${Dn}! Pick a game. Beat a best score?`,"",6e3);let ae=Y();if(l)return vn(k?"\xA1Hola! I'm Ajo. Welcome to Spanish Island.":ae?`\xA1Hola${Dn}! I'm Ajo. Follow the star to ${Ds(ae)}.`:"\xA1Muy bien! You finished all three today. The Market is still open!");k?vn("Land ho! Welcome to English Island.","\xA1Tierra a la vista! \xA1Llegamos a la isla de Ingl\xE9s!"):ae?J?vn(`Welcome back! Next: ${Ds(ae)}.`,`\xA1Hola otra vez! Ahora vamos ${po(ae)}.`):vn(`Hi${Dn}! Let's go to ${Ds(ae)}. Follow the star!`,`\xA1Hola! Vamos ${po(ae)}. \xA1Sigue la estrella!`,7e3):vn(`You did all 3 today${Dn}! Bravo!`,"\xA1Hiciste las 3 hoy! El Mercado de palabras sigue abierto.")}let us=!Ee&&setTimeout(ur,500);function Mi(k){return String(k).replace(/[&<>"]/g,ae=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[ae])}let zi=null;function Os(k){if(Si.close(),de=k,Wt.dataset.c=k,k==="bunkhouse")Wt.innerHTML=`<button class="btn cta" data-w="open" data-k="bunkhouse">${d("Enter bunkhouse","Entrar al dormitorio")}</button>`;else if(k==="cottage")Wt.innerHTML=`<button class="btn cta" data-w="open" data-k="cottage">${d("Go inside","Entrar")}</button>`;else if(k==="boat"){let ae=Object.entries(ki).filter(([,me])=>t?me===ki.home:me!==n);Wt.innerHTML=`<div class="isl-stop"><b>Ecocat</b><span>${d("Where to?","\xBFAd\xF3nde vamos?")}</span></div>
        ${ae.map(([me,Ye])=>`<button class="btn cta" data-w="sail" data-to="${me}">${Ye.boat[0]}${f?`<small>${Ye.boat[1]}</small>`:""}</button>`).join("")}
        ${!t&&x?.inv?.rod?`<button class="isl-btn" data-w="fish">${d("Fish","Pescar")}</button>`:""}`}else{let ae=s[k],me=ae.tile,Ye=Te[ae.game||k]||{},Et=Ye.pics&&Ye.pics.length?`<span class="isl-fan">${Ye.pics.slice(0,3).map(Jt=>`<img src="${Jt}" alt="">`).join("")}</span>`:a?`<img class="isl-tic" src="art/cozy/${k==="boards"?"vocab":ae.bld||k}.png" alt="">`:"",bt=l?ae.name:Ye.title||me[0],$e=l?ae.es:ae.game?me[1]:f?Ye.title?Ye.sub:me[1]||Ye.sub:"",Ke=l?me[0]:ae.name;Wt.innerHTML=`<div class="isl-stop">${Et}<div>${bt!==Ke?`<small class="isl-kicker">${Mi(Ke)}</small>`:""}<b>${Mi(bt)}</b><span>${Mi($e||"")}</span></div></div>
        <p class="isl-what">${l&&Ye.title?`<b>${Mi(Ye.title)}</b> `:""}${ae.what[0]}${f&&ae.what[1]?`<small>${ae.what[1]}</small>`:""}</p>
        <p class="isl-cs">${Ye.done?d("\u2713 Done today","Ya lo hiciste hoy"):Mi(Ye.status||"")}</p>
        <button class="btn cta" data-w="open" data-k="${k}"><span>${Ye.done?d("Play again","Otra vez"):d("Play","Jugar")}</span><small>${a&&k!=="boards"?"2 min":""}</small></button>
        <p class="isl-tip">${d(ae.say[0],ae.say[1])}</p>`,vn(ae.say[0],ae.say[1],4e3)}Wt.insertAdjacentHTML("afterbegin",`<button type="button" class="isl-close" data-w="dismiss" aria-label="${d("Close","Cerrar")}">\xD7</button>`),_o&&_o.moveCompass(Wt.querySelector(".isl-stop")),Wt.hidden=!1,Wt.scrollTop=0,i.classList.add("isle-sign")}function ds(){de&&(_o&&_o.moveCompass(),de=null,Wt.hidden=!0,i.classList.remove("isle-sign"))}function fs(){zi=de,ds(),it.classList.remove("on")}let li=()=>U?.crew?.evening?.sites,mo=k=>k==="boat"?T:k==="cottage"?Qc:k==="bunkhouse"?li().door:k==="outside"?he.door||La:Ge[k].door,On=new ga,ka=new Le,bi=[],E=!1;function X(k,ae,me=!1){E=o&&(me||!!ae||fe.position.distanceToSquared(k)>100),Q=ae,bi=cn.route(fe.position,k),Z=bi.pop()||null,K=bi.at(-1)||null,hs.classList.add("gone")}function re(k,ae){let me=se.getBoundingClientRect();return ka.set((k-me.left)/me.width*2-1,-((ae-me.top)/me.height)*2+1),On.setFromCamera(ka,ne),On}function ee(k,ae,me){if(Ee||be||Lt?.active)return;if(re(k,ae),gt?.editing)return gt.pick(On);if(tt?.plots&&we.updateMatrixWorld(),Xe&&Xe.root.visible&&On.intersectObject(Xe.root,!0).length)return de&&fs(),clearTimeout(us),ur(!1);if(!he&&U?.crew?.pick(On)){clearTimeout(us),U.crew.card.active&&(de&&fs(),Z=Q=K=null,ge={},it.classList.remove("on"));return}let Ye=!he&&li()?.pick(On);if(Ye==="bunkhouse")return te(Ye);if(Ye==="tavern")return window.POCO_JOBS.page();if(!he&&tt?.pickPen(On)||hi?.pick(On))return;if(hi?.unfollow(),he){if(he.bunks&&On.intersectObject(he.beds,!0).length)return window.POCO_JOBS.page();let Ke=On.intersectObjects([he.exit,he.boards],!0)[0];Ke&&he.exit.getObjectById(Ke.object.id)?te("outside"):Ke&&X(Ke.point.clone().setY(0),null);return}let Et=u?[at("cottage")]:Object.values(Ge).map(Ke=>Ke.mesh).filter(Ke=>Ke.visible),bt=On.intersectObjects(Et.concat([W],pe),!0)[0];if(!bt)return;let $e=bt.object.userData.place;if($e)return te($e);X(bt.point.clone().setY(0),null,me)}function te(k){Ee||be||Lt?.active||gt?.editing||(hi?.unfollow(),k==="boat"&&(ve=!1),X(mo(k).clone(),k),zi=null,ds())}let Me=null,Fe=null,Re,Pe,Be=new Map;se.addEventListener("pointerdown",k=>{if(Lt?.active){Lt.reel();return}if(gt?.editing&&gt.pan(re(k.clientX,k.clientY),!0),clearTimeout(Re),Be.set(k.pointerId,k),Me={x:k.clientX,y:k.clientY,t:Date.now()},o&&Be.size===1&&(Re=setTimeout(()=>{ee(Me.x,Me.y,!0),Me=null},310)),Be.size===2){let[ae,me]=[...Be.values()];Fe={d:Math.hypot(ae.clientX-me.clientX,ae.clientY-me.clientY),z:_e}}}),se.addEventListener("pointermove",k=>{if(Be.has(k.pointerId)&&(Be.set(k.pointerId,k),Me&&Math.hypot(k.clientX-Me.x,k.clientY-Me.y)>=12&&clearTimeout(Re),gt?.editing&&!Fe&&Me&&Math.hypot(k.clientX-Me.x,k.clientY-Me.y)>=12&&gt.pan(re(k.clientX,k.clientY)),Fe&&Be.size===2)){let[ae,me]=[...Be.values()];_e=st(Fe.z*Fe.d/Math.max(20,Math.hypot(ae.clientX-me.clientX,ae.clientY-me.clientY)))}});let je=k=>{if(clearTimeout(Re),Be.delete(k.pointerId),!Be.size){if(k.type==="pointerup"&&!Fe&&Me&&Math.hypot(k.clientX-Me.x,k.clientY-Me.y)<12&&Date.now()-Me.t<600){let ae=Pe&&Me.t-Pe.t<360&&Math.hypot(Me.x-Pe.x,Me.y-Pe.y)<44;ee(k.clientX,k.clientY,!!ae),Pe=Me}Fe=Me=null}};se.addEventListener("pointerup",je),se.addEventListener("pointercancel",je);let st=k=>he?Math.min(1.4,Math.max(.46,k)):Math.min(u?3.3:o?3.6:1.6,Math.max(u?.36:.55,k));se.addEventListener("wheel",k=>{k.preventDefault(),_e=st(_e*Math.exp(Math.max(-50,Math.min(50,k.deltaY))*.004))},{passive:!1});function ke(k){if(k==="boat")return Wt.querySelector('[data-w="sail"]')?.focus();if(k==="bunkhouse"&&de===k)return vt(!0,null,!0);if(k==="cottage"&&de===k)return vt(!0);u||(N0[e.world]=Ge[k].door.clone(),e.open(s[k].game||k))}let lt=k=>{if(!i.isConnected||Si.open||gt?.editing||Lt?.active||document.querySelector("dialog[open], .msn-wrap"))return;let ae=k.key.toLowerCase();if(ge.shift=k.shiftKey,ae==="escape"&&de)return fs();["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(ae)?(ge[ae]=!0,k.preventDefault()):ae==="enter"&&de&&!Ee&&!k.target.closest?.("button")&&ke(de)},zt=k=>{ge[k.key.toLowerCase()]=!1};addEventListener("keydown",lt),addEventListener("keyup",zt),i.addEventListener("click",k=>{let ae=k.target.closest("[data-w]");if(!ae)return;let me=ae.dataset.w;be||(me==="dismiss"?fs():me==="outside"?vt(!1):me==="exit"?e.exit():me==="go"?te(ae.dataset.k):me==="open"?ke(ae.dataset.k):me==="fish"&&de==="boat"?Lt?.cast():me==="sail"?Pt(ae.dataset.to):me==="zin"?_e=st(_e/1.25):me==="zout"&&(_e=st(_e*1.25)))});function Pt(k){Ee||de!=="boat"||(t?k!=="home":!ki[k]||ki[k]===n)||($n.style.transition="",ds(),hs.classList.add("gone"),Z=null,Q=null,At?.stop(),Ee={dir:1,t:0,to:k},vn(a?"All aboard! Anchors up!":"All aboard!","\xA1Todos a bordo!",3e3))}let mt=Object.values(Ge).map(k=>({x:k.pos.x,z:k.pos.z,r:o?Math.min(k.r+.35,k.pos.distanceTo(k.door)-.08):k.r+.35})).concat((u?m.colliders:r.trees).map(([k,ae,me])=>({x:k,z:ae,r:me+.3})));if(o&&r.buildings.vocab){let{pos:k,r:ae}=r.buildings.vocab;mt.push({x:k[0],z:k[1],r:ae})}Xe&&mt.push(Xe.obstacle);let $t=r.approach||r.dock[0],ze=r.dock[1],ln=k=>Math.abs(k.x-$t[0])<.75&&k.z>$t[1]-1.5&&k.z<ze[1]-.3;function pt(k){if(!cn.shore(k.x,k.z))return k.copy(fe.position);for(let ae of mt){let me=k.x-ae.x,Ye=k.z-ae.z,Et=Math.hypot(me,Ye);Et<ae.r&&(k.x=ae.x+(Et?me/Et:1)*ae.r,k.z=ae.z+Ye/(Et||1)*ae.r)}return cn.shore(k.x,k.z)||k.copy(fe.position),k}let Un=new F,Ut=new F;function ci(k,ae,me){let Ye=ae-k.rotation.y;Ye=Math.atan2(Math.sin(Ye),Math.cos(Ye)),k.rotation.y+=Ye*Math.min(1,me)}let cn=Na(r,mt,m),gt,tt,At,Lt,vt,Bt,Zn,hi,Us=!1,go=new Map((window.ISLAND_CATALOG?.items||[]).map(k=>[k.id,k]));if(x){let k=function($e,Ke,Jt,Zt=null){let St=Xm({scene:$e,models:H?.scene,extras:q?.scene,player:fe,pet:Ce,petKind:M,visit:t,own:{wear:c.wear},eco:x,map:Ke,obstacles:Jt,catalog:go,reduce:p}),Kt=y0({player:fe,pet:Ce,book:Zt?.book,arm:nt,earL:Ot,earR:ft,bBody:yt,api:e,visit:t,eco:x,furniture:St,map:Ke,reduce:p,turn:ci});return{room:Zt,map:Ke,obst:Jt,furniture:St,companion:Kt}},me=function(){ge={},K=Z=Q=null,At.stop(),ds(),hs.classList.add("gone"),it.classList.remove("on")},Ye=function(){he&&!cn.clear(fe.position.x,fe.position.z)&&fe.position.copy(La),pt(fe.position)},ae=k(we,cn,mt);if({furniture:tt,companion:At}=ae,Bt=ae.furniture.dress,t){let $e=new Je,Ke=hh({look:v,characters:z,extras:q,shade:It,dress:Bt});Ke.body.position.set(-1.8,0,.4),Ke.body.rotation.y=.55,Ke.body.name="visit_host_player",$e.add(Ke.body),Ke.buddy&&(Ke.buddy.position.set(-.9,0,1.15),Ke.buddy.rotation.y=.3,Ke.buddy.name="visit_host_pet",$e.add(Ke.buddy)),$e.name="visit_host",we.add($e)}!t&&tt.entries.length!==(x.placed||[]).length&&(x.placed=tt.entries.map($e=>$e.item),e.save(),e.toast(d("Some items went back into My things","Algunos objetos volvieron a Mis cosas"))),y&&(U=_0({player:fe,pet:Ce,obstacles:mt,dock:T,el:i,esc:Mi,eco:x,api:e,bBody:yt,earL:Ot,earR:ft,arm:nt,map:cn,furniture:tt,world:we,characters:z,extras:q,shade:It,reduce:p})),t||(Lt=v0({el:i,scene:le,player:fe,eco:x,api:e,reduce:p,pause:me,resume:Ye})),gt=Ym({el:i,api:e,eco:x,visit:t,scene:le,furniture:tt,catalog:go,map:cn,pause:me,resume:Ye});let Et,bt;vt=async($e,Ke,Jt=!1)=>{if(be||gt.editing||Ee||Lt?.active||$e===!!he)return;be=!0,me();let Zt=Oe("[data-w=exit], [data-w=outside]");i.classList.add("isle-changing");let St=p||Ke?0:260;$n.style.transition=`opacity ${St}ms`,$n.style.opacity=1;try{let Kt=he?.bunks?li().door:Qc,[Gi]=await Promise.all([$e&&!Jt&&!Et&&D0("house.glb"),new Promise(ct=>setTimeout(ct,St))]);if(!i.isConnected)return;if(Gi){let ct=Gi.scene.clone();ct.traverse(Fn=>{It(Fn),Fn.isMesh&&(Fn.material=Fn.material.clone())});let Qt=km(ct,go,x),bn=Qt.layout.colliders.map(([Fn,Va,G0])=>({x:Fn,z:Va,r:G0+.3}));Et=k(ct,Na(Qt.layout,bn),bn,Qt),le.add(ct)}let Vi=$e?Et:ae;if(Jt){let ct=li().room;ct.root.parent||le.add(ct.root),Vi={...ae,room:ct,map:ct.map,obst:ct.walls}}he&&(he.root.visible=!1),{room:he,map:cn,obst:mt,furniture:tt,companion:At}=Vi,gt.space(Vi),$e&&(bt=_e),_e=$e?1:bt,ne=he?.camera||ie,we.visible=$.visible=!$e,he&&(he.root.visible=!0),($e?he.root:we).add(fe,Ce),Ne.groundColor.set($e?16764858:ue),oe.position.set($e?6:-9,20,12),fe.position.copy($e?he.door||La:Kt),fe.rotation.y=$e?1.15:0,Ce.position.copy(fe.position),$e?(Ce.position.x+=1.1,Ce.position.z-=.66,Ce.rotation.y=Pa):Ce.position.z+=.72,pt(Ce.position),De.copy(fe.position),Us=!0,Zt.dataset.w=$e?"outside":"exit",Zt.textContent=$e?"\u2039 "+d("Go outside","Salir"):"\u2039 "+d("List","Lista"),Zt.title=Zt.textContent,i.classList.toggle("isle-room",$e),fo(),Ke&&gt.open(Ke)}catch(Kt){console.error(Kt),e.toast(d("The house couldn\u2019t load. Try again.","No se pudo cargar la casa. Int\xE9ntalo de nuevo."))}finally{$n.style.opacity=0,i.classList.remove("isle-changing"),be=!1}},Zn=$e=>{Object.assign(x,$e);for(let Ke of[ae,Et])Ke&&(Ke.companion.stop(),Ke.furniture.rebuild());Et?.room.paint()},!t&&e.place&&!Ee&&(go.get(e.place)?.cat==="home"?vt(!0,e.place):gt.open(e.place))}else C&&(Bt=Ld({models:H?.scene,extras:q?.scene,catalog:go,petKind:M}).dress,Bt(fe,"player",c.wear.player),Bt(Ce,"pet",c.wear.pet));function O0(){if(Ee||be||Lt?.active)return;be=!0,ge={},Z=Q=K=null,ds(),hs.classList.add("gone"),At?.stop();let k=p?0:420;$n.style.transition=`opacity ${k}ms`,$n.style.opacity=1,setTimeout(()=>{i.isConnected&&e.sail("home")},k+20)}let Si=gt?gt.tools:sh({el:i,api:e,home:O0}),_o=!t&&Um(Si,u?{...r,radius:m.radius}:r,s,fe,e,k=>he?vt(!1):te(k),Y);Si.dialog.addEventListener("close",()=>{ge={}}),t||e.hud?.(Mt);try{hi=E0({el:i,api:e,tools:Si,scene:le,world:we,characters:z,extras:q,guide:Xe,shade:It,player:fe,pet:Ce,petKind:M,who:h,look:c,home:u,visit:t,reduce:p,turn:ci,project:Fs,dress:Bt,redecorate:Zn,navigate:k=>X(k,null),room:()=>he,enterHouse:()=>vt?.(!0),busy:()=>!!(be||Ee||gt?.editing||Lt?.active)})}catch(k){console.error("multiplayer",k)}let U0=new F(-.45,-.13,1.25),F0=new F(.5,-.13,1.5);function Zd(){W.updateMatrixWorld(),W.localToWorld(fe.position.copy(U0)),W.localToWorld(Ce.position.copy(F0)),fe.rotation.y=Ce.rotation.y=W.rotation.y}let dh=k=>k*k*(3-2*k);function B0(k){Ee.t+=k;let ae=Ee.t;if(Ee.dir>0)W.rotation.y=Math.PI*(1-dh(Math.min(1,ae/1.6))),W.position.z=D.z+Math.max(0,ae-.8)**1.6*4,W.position.x=D.x+Math.max(0,ae-.8)*1.2,Zd(),$n.style.opacity=Math.max(0,Math.min(1,(ae-3.4)/.8)),ae>4.3&&!Ee.done&&(Ee.done=!0,e.sail(Ee.to));else{let me=Math.min(1,ae/3.2);W.rotation.y=Math.PI,W.position.set(D.x+(1-dh(me))*6,0,D.z+(1-dh(me))*28),Zd(),$n.style.opacity=Math.max(0,1-ae/.7),ae>3.4&&(Ee=null,W.position.copy(D),fe.position.copy(T),Ce.position.set(T.x+.8,0,T.z+.6),fe.rotation.y=Math.PI,ur(),e.place&&gt?.open(e.place))}W.position.y=Math.sin(ae*2.2)*.05,W.rotation.z=Math.sin(ae*1.7)*.025}let Kd=performance.now(),on=0,jd=!0,xo=0,Mn=0,Kn=0;function Jd(){let k=i.clientWidth||innerWidth,ae=i.clientHeight||innerHeight;if(k===Mn&&ae===Kn)return;Mn=k,Kn=ae,V.setSize(k,ae,!1),ie.aspect=k/ae,ie.updateProjectionMatrix();let me=u?Math.max(1.15,Math.min(2.3,ae/k*1.17))*(1+.045*(m.radius-7)):o?Math.min(1.7,Math.max(1.1,ae/k)):l?Math.min(2.25,Math.max(1.3,ae/k)):k<ae?1.55:1;xe.set(0,12.5,14.5).multiplyScalar(me)}Jd();let Qd=new ResizeObserver(Jd);Qd.observe(i);let wi=new F,ef=Oe(".isl-ui"),tf=Si.bar.querySelector(".isle-alerts"),ps={left:0,top:0,bottom:0};function k0(){ps.left=ef.firstElementChild.offsetLeft,ps.top=ef.offsetHeight,ps.bottom=Si.bar.offsetTop-8-(tf?.offsetHeight?tf.offsetHeight+10:0)}function fh(k,ae,me){k._x===ae&&k._y===me||(k._x=ae,k._y=me,k.style.transform=`translate(${ae}px, ${me}px) translate(-50%, -100%)`)}let ms=0,za=0,Ha=0;function z0(k){let ae=U?.crew?.card,me=ae?.active?ae.dialog.offsetHeight*.45:de?Math.max(0,(Kn-Wt.offsetTop-70)*.5):0;ms===me&&(!ms||ie.view.fullWidth===Mn&&ie.view.fullHeight===Kn)||(ms=p||Math.abs(me-ms)<.5?me:ms+(me-ms)*(1-Math.exp(-10*k)),ms?ie.setViewOffset(Mn,Kn,0,ms,Mn,Kn):ie.clearViewOffset())}let ph=[];function H0(k,ae,me,Ye){let Et=k.dataset.k==="boat",bt=k.offsetWidth,$e=k.offsetHeight,Ke=bt/2+ps.left,Jt=ps.bottom;if(Et&&wi.z>1&&(ae=Mn,me=Kn),ae=Math.max(Ke,Math.min(Mn-Ke,ae)),me=Math.max(Ye+$e+6,Math.min(Jt,me)),me-$e<Ye){k.style.visibility="hidden";return}for(let Zt of ph)if(Math.abs(ae-Zt._x)<(bt+Zt.offsetWidth)/2+4&&me>Zt._y-Zt.offsetHeight-4&&me-$e<Zt._y+4){k.style.visibility="hidden";return}fh(k,ae,me),ph.push(k)}function Fs(k,ae,me){wi.copy(k),wi.y+=ae,wi.project(ne);let Ye=Xe&&me===it,Et=Ye||!o&&me.dataset.k==="boat"||wi.z<1&&Math.abs(wi.x)<1.2&&Math.abs(wi.y)<1.2;if(me.style.visibility!==(Et?"":"hidden")&&(me.style.visibility=Et?"":"hidden"),!Et)return;let bt=(wi.x+1)/2*Mn,$e=(1-wi.y)/2*Kn,Ke=ps.top;if(Ye){let Jt=wi.z>1||bt<20||bt>Mn-20||$e<Ke+6+it.offsetHeight||$e>ps.bottom;if(it.classList.toggle("detached",Jt),Jt)return fh(it,Mn/2,ps.bottom-4);let Zt=it.offsetWidth/2+8,St=l?Math.min(74,it.offsetWidth/2-18):0,Kt=Math.min(Mn-Zt-St,Math.max(Zt+St,bt));it.style.setProperty("--tail",bt-Kt+"px"),bt=Kt}if(me.classList.contains("work-voice")){let Jt=me.offsetWidth/2+8;bt=Math.max(Jt,Math.min(Mn-Jt,bt)),$e=Math.max(me.offsetHeight+8,Math.min(Kn-85,$e))}if(me.parentNode===qe||me.classList.contains("mp-tag"))return H0(me,bt,$e,Ke);fh(me,bt,$e)}let Ga=new F,nf=new F,Hi=new F;function sf(k){if(!jd)return;if(!se.isConnected)return rf();let ae=Math.min(.5,(k-Kd)/1e3),me=Math.min(o&&!Ee?.09:x?.06:.05,ae);Kd=k,on+=me;let Ye=!1,Et=0,bt=4.6*me,$e=U?.crew?.card.active,Ke=be||Ee||gt?.editing||Lt?.active||Si.open||!!$e,Jt=!1;if(i.classList.toggle("isle-sailing",!!Ee),Ee)B0(me),Se.position.y*=.8,yt.position.y*=.8;else if(!Ke){let St=(ge.arrowright||ge.d?1:0)-(ge.arrowleft||ge.a?1:0),Kt=(ge.arrowdown||ge.s?1:0)-(ge.arrowup||ge.w?1:0);if(o&&(bt=me*(_o.run||(St||Kt?ge.shift:E)?11:6.2)),St||Kt)Z=Q=K=null,hi?.unfollow(),Ut.set(St,0,Kt).normalize(),he&&!he.bunks&&Ut.applyAxisAngle(fe.up,Pa),Ye=!0,hs.classList.add("gone");else if(Z){for(;o&&K&&fe.position.distanceTo(Z)<=bt;)bt-=fe.position.distanceTo(Z),fe.position.copy(Z),Z=bi.pop(),K=bi.at(-1)||null;Ut.subVectors(Z,fe.position),Ut.y=0;let ct=Ut.length();bt=Math.min(bt,ct);let Qt=ct<.01;if(Qt&&K)Z=bi.pop(),K=bi.at(-1)||null;else if(Qt){if(Z=null,Q&&!he){let bn=Q==="boat"?D:Q==="bunkhouse"?mo(Q):u?at("cottage").position:Ge[Q].pos;ci(fe,Math.atan2(bn.x-fe.position.x,bn.z-fe.position.z),1)}}else Ut.divideScalar(ct),Ye=!0}if(Ye){Un.copy(fe.position).addScaledVector(Ut,bt),pt(Un);let ct=Un.distanceTo(fe.position)<.3*bt;fe.position.copy(Un),ci(fe,Math.atan2(Ut.x,Ut.z),me*12),ct&&Z&&(Z=K=null),Se.position.y=Math.abs(Math.sin(on*13))*.12,Se.rotation.z=Math.sin(on*13)*.08}else Se.position.y*=.8,Se.rotation.z*=.8,Se.scale.y=1+Math.sin(on*2.4)*.012;let Gi=u&&fe.position.distanceTo(he?he.door||La:Qc);if(Gi>1.55&&(he||!li()?.door||fe.position.distanceTo(li().door)>1.1)&&(Us=!1),he)!Z&&(Q==="outside"||!Us&&Gi<.6)&&vt(!1);else{let ct=null,Qt=1e9;if(u&&(!Us||Q==="cottage")&&(ct="cottage",Qt=Gi),li()?.door&&(!Us||Q==="bunkhouse")){let Fn=fe.position.distanceTo(li().door);Fn<Qt&&Fn<1.08&&(ct="bunkhouse",Qt=Fn)}for(let Fn in Ge){let Va=fe.position.distanceTo(Ge[Fn].door);Va<Qt&&(Qt=Va,ct=Fn)}let bn=fe.position.distanceTo(T);bn>3.4&&(ve=!1),bn<Qt&&!ve&&(Qt=bn,ct="boat"),zi&&(ct!==zi||Qt>(ct==="boat"?3.4:ct==="cottage"?1.7:5.2))&&(zi=null),Ye&&de&&fs(),!Ye&&!Z&&ct!==zi&&Qt<(ct==="boat"?2.6:ct==="cottage"?1.28:4.2)&&ct!==de?Os(ct):de&&fe.position.distanceTo(mo(de))>(de==="boat"?3.4:de==="cottage"?1.7:5.2)&&ds()}let Vi=me*(U?.speed??1);if(Jt=U?.crew?.patrol(on,me,!he&&!At.active&&!it.classList.contains("on")),!Jt&&(he?.bunks||!At?.tick(Vi,ae,Ye))){Ga.set(Math.sin(fe.rotation.y),0,Math.cos(fe.rotation.y)),nf.set(Ga.z,0,-Ga.x),Hi.copy(fe.position).addScaledVector(Ga,-1.25).addScaledVector(nf,.75),he&&Us&&!Ye&&Hi.set(fe.position.x+1.1,0,fe.position.z-.66),ln(fe.position)&&Hi.set($t[0]+.38,0,fe.position.z-1.42),pt(Hi);let ct=Un.subVectors(Hi,Ce.position).setY(0);if(Et=ct.length(),Et>.25)Ce.position.addScaledVector(ct.normalize(),Math.min(Et*(o?5:3.2),o?13:6.5)*Vi),Xe?.avoid(Ce.position),ci(Ce,Math.atan2(ct.x,ct.z),me*10),yt.position.y=p?0:Math.abs(Math.sin(on*11))*.28,Ot.rotation.x=ft.rotation.x=-.35+Math.abs(Math.sin(on*11))*.3,xo=0;else{xo+=me;let Qt=he&&Us||it.classList.contains("on")?ne.position:fe.position;ci(Ce,Math.atan2(Qt.x-Ce.position.x,Qt.z-Ce.position.z),me*4);let bn=xo%4;yt.position.y=!p&&xo>1&&bn<.35?Math.sin(bn/.35*Math.PI)*.2:yt.position.y*.8,Ot.rotation.x=ft.rotation.x*=.9,Ot.rotation.z=.12+(bn>2&&bn<2.3?Math.sin((bn-2)*21)*.3:0),ft.rotation.z=-.12}}}Xe?Xe.tick(on,it.classList.contains("on")):At?.active||(nt.rotation.z=it.classList.contains("on")&&!p?Math.sin(on*9)*.35:nt.rotation.z*.9),U?.tick(on,Ke||Jt||At.active,xo>0,gt.editing,me,!!he);let Zt=Y()||(Te.boards?"boards":null);if(Zt&&n.star){let St=Ge[Zt].pos;Dt.position.set(St.x*(!o&&l&&Mn<Kn?.84:1),s[Zt].tall+1.9+Math.sin(on*2.5)*.2,St.z),Dt.rotation.y=on*1.8}if(We.forEach((St,Kt)=>St.position.x=St.userData.x0+Math.sin(on*.05+Kt*2)*4),!he&&!p&&(ce.value=on),Ee||(W.position.y=Math.sin(on*1.6)*.04,W.rotation.z=Math.sin(on*1.3)*.015),Si.motion(Ye),tt?.tick(on,me),x&&(fe.visible=!gt.editing,Ce.visible=fe.visible&&(!U?.crew?.managesPet||!!Ee),Ce.visible||it.classList.remove("on")),he)he.frame(Mn,Kn,_e,gt.editing?gt.focus:fe.position,gt.height);else if(gt?.editing)De.copy(gt.focus),ne.position.set(De.x,25*_e,De.z+7*_e);else{let St=!Ee&&U?.crew?.evening?.focus;Hi.copy(St?St.position:$e?$e.root.position:fe.position),St&&(Hi.y=.78),za+=((St||$e?1:0)-za)*(p?1:1-Math.exp(-6*me)),!St&&!$e&&At?.active&&!p&&Hi.lerp(Ce.position,.75).setY(0),De.lerp(Hi,$e?p?1:1-Math.exp(-8*me):o?1-Math.exp(-6*me):Math.min(1,me*3));let Kt=St?St.scale.x*Math.max(9.85,12.9*Kn/Mn):10,Gi=za>.001?_e+(Kt/xe.length()-_e)*za:_e;if(ne.position.copy(De).addScaledVector(xe,Gi),Ha+=((St?.35:0)-Ha)*(p?1:1-Math.exp(-5*me)),Ha>.001){let Vi=xe.length()*Gi,ct=.7115-Ha;ne.position.set(De.x,De.y+Vi*Math.sin(ct),De.z+Vi*Math.cos(ct))}}if(he||ne.lookAt(De.x,De.y+.6,De.z),o&&(Tt(De,_e,on,Ee),le.fog.near=xe.length()*_e+8,le.fog.far=le.fog.near+43),z0(me),G(k,ae,Ke||Ye||Et>.25||At?.active),hi?.tick(me),V.render(le,ne),ph.length=0,!Ke&&!de&&k0(),hi?.draw(),U?.crew?.draw(Fs,Ke||he||de||it.classList.contains("on"),me),Lt?.active&&Lt.tick(k,Fs),qe.style.display=Ke||he?"none":"",!Ke&&!he&&!de){Fs(D,7.2,qe.lastElementChild);for(let St of qe.children){let Kt=St.dataset.k;Kt!=="boat"&&Fs(Ge[Kt].pos,s[Kt].tall+.5,St)}}!Ke&&!de&&it.classList.contains("on")&&(Xe?Fs(Xe.root.position,1.9,it):Fs(Ce.position,2+yt.position.y,it)),requestAnimationFrame(sf)}function rf(){jd=!1,Qd.disconnect(),removeEventListener("keydown",lt),removeEventListener("keyup",zt),clearTimeout(us),clearTimeout(hr),clearTimeout(Re),Lt?.active&&Lt.stop(),U?.crew?.stop(),hi?.stop(),Si.stop(),le.remove(we),V.dispose(),V.forceContextLoss()}return window.__isl={get p(){return[fe.position.x,fe.position.z].map(k=>+k.toFixed(2))},get t(){return Z&&[Z.x,Z.z]},get via(){return K&&[K.x,K.z]},get goal(){return Q},get sailing(){return!!Ee}},requestAnimationFrame(sf),{refresh:fo,stop:rf}}export{AT as start,TT as supported};
