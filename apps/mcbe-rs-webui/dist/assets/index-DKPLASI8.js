var ME=Object.defineProperty;var yE=(o,e,i)=>e in o?ME(o,e,{enumerable:!0,configurable:!0,writable:!0,value:i}):o[e]=i;var le=(o,e,i)=>yE(o,typeof e!="symbol"?e+"":e,i);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const h of c.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&s(h)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function s(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var Cd={exports:{}},Sl={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Uv;function EE(){if(Uv)return Sl;Uv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(s,l,c){var h=null;if(c!==void 0&&(h=""+c),l.key!==void 0&&(h=""+l.key),"key"in l){c={};for(var d in l)d!=="key"&&(c[d]=l[d])}else c=l;return l=c.ref,{$$typeof:o,type:s,key:h,ref:l!==void 0?l:null,props:c}}return Sl.Fragment=e,Sl.jsx=i,Sl.jsxs=i,Sl}var Ov;function TE(){return Ov||(Ov=1,Cd.exports=EE()),Cd.exports}var Pt=TE(),wd={exports:{}},ve={};/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Pv;function bE(){if(Pv)return ve;Pv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),p=Symbol.for("react.memo"),v=Symbol.for("react.lazy"),g=Symbol.for("react.activity"),S=Symbol.for("react.view_transition"),y=Symbol.iterator;function T(N){return N===null||typeof N!="object"?null:(N=y&&N[y]||N["@@iterator"],typeof N=="function"?N:null)}var C={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},x=Object.assign,M={};function D(N,J,St){this.props=N,this.context=J,this.refs=M,this.updater=St||C}D.prototype.isReactComponent={},D.prototype.setState=function(N,J){if(typeof N!="object"&&typeof N!="function"&&N!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,N,J,"setState")},D.prototype.forceUpdate=function(N){this.updater.enqueueForceUpdate(this,N,"forceUpdate")};function P(){}P.prototype=D.prototype;function U(N,J,St){this.props=N,this.context=J,this.refs=M,this.updater=St||C}var I=U.prototype=new P;I.constructor=U,x(I,D.prototype),I.isPureReactComponent=!0;var L=Array.isArray;function E(){}var w={H:null,A:null,T:null,S:null},Z=Object.prototype.hasOwnProperty;function X(N,J,St){var Et=St.ref;return{$$typeof:o,type:N,key:J,ref:Et!==void 0?Et:null,props:St}}function W(N,J){return X(N.type,J,N.props)}function $(N){return typeof N=="object"&&N!==null&&N.$$typeof===o}function ht(N){var J={"=":"=0",":":"=2"};return"$"+N.replace(/[=:]/g,function(St){return J[St]})}var k=/\/+/g;function et(N,J){return typeof N=="object"&&N!==null&&N.key!=null?ht(""+N.key):J.toString(36)}function q(N){switch(N.status){case"fulfilled":return N.value;case"rejected":throw N.reason;default:switch(typeof N.status=="string"?N.then(E,E):(N.status="pending",N.then(function(J){N.status==="pending"&&(N.status="fulfilled",N.value=J)},function(J){N.status==="pending"&&(N.status="rejected",N.reason=J)})),N.status){case"fulfilled":return N.value;case"rejected":throw N.reason}}throw N}function H(N,J,St,Et,bt){var Vt=typeof N;(Vt==="undefined"||Vt==="boolean")&&(N=null);var ce=!1;if(N===null)ce=!0;else switch(Vt){case"bigint":case"string":case"number":ce=!0;break;case"object":switch(N.$$typeof){case o:case e:ce=!0;break;case v:return ce=N._init,H(ce(N._payload),J,St,Et,bt)}}if(ce)return bt=bt(N),ce=Et===""?"."+et(N,0):Et,L(bt)?(St="",ce!=null&&(St=ce.replace(k,"$&/")+"/"),H(bt,J,St,"",function(Me){return Me})):bt!=null&&($(bt)&&(bt=W(bt,St+(bt.key==null||N&&N.key===bt.key?"":(""+bt.key).replace(k,"$&/")+"/")+ce)),J.push(bt)),1;ce=0;var xt=Et===""?".":Et+":";if(L(N))for(var kt=0;kt<N.length;kt++)Et=N[kt],Vt=xt+et(Et,kt),ce+=H(Et,J,St,Vt,bt);else if(kt=T(N),typeof kt=="function")for(N=kt.call(N),kt=0;!(Et=N.next()).done;)Et=Et.value,Vt=xt+et(Et,kt++),ce+=H(Et,J,St,Vt,bt);else if(Vt==="object"){if(typeof N.then=="function")return H(q(N),J,St,Et,bt);throw J=String(N),Error("Objects are not valid as a React child (found: "+(J==="[object Object]"?"object with keys {"+Object.keys(N).join(", ")+"}":J)+"). If you meant to render a collection of children, use an array instead.")}return ce}function ct(N,J,St){if(N==null)return N;var Et=[],bt=0;return H(N,Et,"","",function(Vt){return J.call(St,Vt,bt++)}),Et}function it(N){if(N._status===-1){var J=N._result,St=J();St.then(function(Et){(N._status===0||N._status===-1)&&(N._status=1,N._result=Et,St.status===void 0&&(St.status="fulfilled",St.value=Et))},function(Et){(N._status===0||N._status===-1)&&(N._status=2,N._result=Et,St.status===void 0&&(St.status="rejected",St.reason=Et))}),N._status===-1&&(N._status=0,N._result=St)}if(N._status===1)return N._result.default;throw N._result}var ft=typeof reportError=="function"?reportError:function(N){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var J=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof N=="object"&&N!==null&&typeof N.message=="string"?String(N.message):String(N),error:N});if(!window.dispatchEvent(J))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",N);return}console.error(N)};function yt(N){var J=w.T,St={};St.types=J!==null?J.types:null,w.T=St;try{var Et=N(),bt=w.S;bt!==null&&bt(St,Et),typeof Et=="object"&&Et!==null&&typeof Et.then=="function"&&Et.then(E,ft)}catch(Vt){ft(Vt)}finally{J!==null&&St.types!==null&&(J.types=St.types),w.T=J}}function Wt(N){var J=w.T;if(J!==null){var St=J.types;St===null?J.types=[N]:St.indexOf(N)===-1&&St.push(N)}else yt(Wt.bind(null,N))}var re={map:ct,forEach:function(N,J,St){ct(N,function(){J.apply(this,arguments)},St)},count:function(N){var J=0;return ct(N,function(){J++}),J},toArray:function(N){return ct(N,function(J){return J})||[]},only:function(N){if(!$(N))throw Error("React.Children.only expected to receive a single React element child.");return N}};return ve.Activity=g,ve.Children=re,ve.Component=D,ve.Fragment=i,ve.Profiler=l,ve.PureComponent=U,ve.StrictMode=s,ve.Suspense=m,ve.ViewTransition=S,ve.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=w,ve.__COMPILER_RUNTIME={__proto__:null,c:function(N){return w.H.useMemoCache(N)}},ve.addTransitionType=Wt,ve.cache=function(N){return function(){return N.apply(null,arguments)}},ve.cacheSignal=function(){return null},ve.cloneElement=function(N,J,St){if(N==null)throw Error("The argument must be a React element, but you passed "+N+".");var Et=x({},N.props),bt=N.key;if(J!=null)for(Vt in J.key!==void 0&&(bt=""+J.key),J)!Z.call(J,Vt)||Vt==="key"||Vt==="__self"||Vt==="__source"||Vt==="ref"&&J.ref===void 0||(Et[Vt]=J[Vt]);var Vt=arguments.length-2;if(Vt===1)Et.children=St;else if(1<Vt){for(var ce=Array(Vt),xt=0;xt<Vt;xt++)ce[xt]=arguments[xt+2];Et.children=ce}return X(N.type,bt,Et)},ve.createContext=function(N){return N={$$typeof:h,_currentValue:N,_currentValue2:N,_threadCount:0,Provider:null,Consumer:null},N.Provider=N,N.Consumer={$$typeof:c,_context:N},N},ve.createElement=function(N,J,St){var Et,bt={},Vt=null;if(J!=null)for(Et in J.key!==void 0&&(Vt=""+J.key),J)Z.call(J,Et)&&Et!=="key"&&Et!=="__self"&&Et!=="__source"&&(bt[Et]=J[Et]);var ce=arguments.length-2;if(ce===1)bt.children=St;else if(1<ce){for(var xt=Array(ce),kt=0;kt<ce;kt++)xt[kt]=arguments[kt+2];bt.children=xt}if(N&&N.defaultProps)for(Et in ce=N.defaultProps,ce)bt[Et]===void 0&&(bt[Et]=ce[Et]);return X(N,Vt,bt)},ve.createRef=function(){return{current:null}},ve.forwardRef=function(N){return{$$typeof:d,render:N}},ve.isValidElement=$,ve.lazy=function(N){return{$$typeof:v,_payload:{_status:-1,_result:N},_init:it}},ve.memo=function(N,J){return{$$typeof:p,type:N,compare:J===void 0?null:J}},ve.startTransition=yt,ve.unstable_useCacheRefresh=function(){return w.H.useCacheRefresh()},ve.use=function(N){return w.H.use(N)},ve.useActionState=function(N,J,St){return w.H.useActionState(N,J,St)},ve.useCallback=function(N,J){return w.H.useCallback(N,J)},ve.useContext=function(N){return w.H.useContext(N)},ve.useDebugValue=function(){},ve.useDeferredValue=function(N,J){return w.H.useDeferredValue(N,J)},ve.useEffect=function(N,J){return w.H.useEffect(N,J)},ve.useEffectEvent=function(N){return w.H.useEffectEvent(N)},ve.useId=function(){return w.H.useId()},ve.useImperativeHandle=function(N,J,St){return w.H.useImperativeHandle(N,J,St)},ve.useInsertionEffect=function(N,J){return w.H.useInsertionEffect(N,J)},ve.useLayoutEffect=function(N,J){return w.H.useLayoutEffect(N,J)},ve.useMemo=function(N,J){return w.H.useMemo(N,J)},ve.useOptimistic=function(N,J){return w.H.useOptimistic(N,J)},ve.useReducer=function(N,J,St){return w.H.useReducer(N,J,St)},ve.useRef=function(N){return w.H.useRef(N)},ve.useState=function(N){return w.H.useState(N)},ve.useSyncExternalStore=function(N,J,St){return w.H.useSyncExternalStore(N,J,St)},ve.useTransition=function(){return w.H.useTransition()},ve.version="19.3.1",ve}var Iv;function lm(){return Iv||(Iv=1,wd.exports=bE()),wd.exports}var Se=lm(),Dd={exports:{}},xl={},Nd={exports:{}},Ld={};/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var zv;function AE(){return zv||(zv=1,(function(o){function e(q,H){var ct=q.length;q.push(H);t:for(;0<ct;){var it=ct-1>>>1,ft=q[it];if(0<l(ft,H))q[it]=H,q[ct]=ft,ct=it;else break t}}function i(q){return q.length===0?null:q[0]}function s(q){if(q.length===0)return null;var H=q[0],ct=q.pop();if(ct!==H){q[0]=ct;t:for(var it=0,ft=q.length,yt=ft>>>1;it<yt;){var Wt=2*(it+1)-1,re=q[Wt],N=Wt+1,J=q[N];if(0>l(re,ct))N<ft&&0>l(J,re)?(q[it]=J,q[N]=ct,it=N):(q[it]=re,q[Wt]=ct,it=Wt);else if(N<ft&&0>l(J,ct))q[it]=J,q[N]=ct,it=N;else break t}}return H}function l(q,H){var ct=q.sortIndex-H.sortIndex;return ct!==0?ct:q.id-H.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;o.unstable_now=function(){return c.now()}}else{var h=Date,d=h.now();o.unstable_now=function(){return h.now()-d}}var m=[],p=[],v=1,g=null,S=3,y=!1,T=!1,C=!1,x=!1,M=typeof setTimeout=="function"?setTimeout:null,D=typeof clearTimeout=="function"?clearTimeout:null,P=typeof setImmediate<"u"?setImmediate:null;function U(q){for(var H=i(p);H!==null;){if(H.callback===null)s(p);else if(H.startTime<=q)s(p),H.sortIndex=H.expirationTime,e(m,H);else break;H=i(p)}}function I(q){if(C=!1,U(q),!T)if(i(m)!==null)T=!0,L||(L=!0,$());else{var H=i(p);H!==null&&et(I,H.startTime-q)}}var L=!1,E=-1,w=5,Z=-1;function X(){return x?!0:!(o.unstable_now()-Z<w)}function W(){if(x=!1,L){var q=o.unstable_now();Z=q;var H=!0;try{t:{T=!1,C&&(C=!1,D(E),E=-1),y=!0;var ct=S;try{e:{for(U(q),g=i(m);g!==null&&!(g.expirationTime>q&&X());){var it=g.callback;if(typeof it=="function"){g.callback=null,S=g.priorityLevel;var ft=it(g.expirationTime<=q);if(q=o.unstable_now(),typeof ft=="function"){g.callback=ft,U(q),H=!0;break e}g===i(m)&&s(m),U(q)}else s(m);g=i(m)}if(g!==null)H=!0;else{var yt=i(p);yt!==null&&et(I,yt.startTime-q),H=!1}}break t}finally{g=null,S=ct,y=!1}H=void 0}}finally{H?$():L=!1}}}var $;if(typeof P=="function")$=function(){P(W)};else if(typeof MessageChannel<"u"){var ht=new MessageChannel,k=ht.port2;ht.port1.onmessage=W,$=function(){k.postMessage(null)}}else $=function(){M(W,0)};function et(q,H){E=M(function(){q(o.unstable_now())},H)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(q){q.callback=null},o.unstable_forceFrameRate=function(q){0>q||125<q?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):w=0<q?Math.floor(1e3/q):5},o.unstable_getCurrentPriorityLevel=function(){return S},o.unstable_next=function(q){switch(S){case 1:case 2:case 3:var H=3;break;default:H=S}var ct=S;S=H;try{return q()}finally{S=ct}},o.unstable_requestPaint=function(){x=!0},o.unstable_runWithPriority=function(q,H){switch(q){case 1:case 2:case 3:case 4:case 5:break;default:q=3}var ct=S;S=q;try{return H()}finally{S=ct}},o.unstable_scheduleCallback=function(q,H,ct){var it=o.unstable_now();switch(typeof ct=="object"&&ct!==null?(ct=ct.delay,ct=typeof ct=="number"&&0<ct?it+ct:it):ct=it,q){case 1:var ft=-1;break;case 2:ft=250;break;case 5:ft=1073741823;break;case 4:ft=1e4;break;default:ft=5e3}return ft=ct+ft,q={id:v++,callback:H,priorityLevel:q,startTime:ct,expirationTime:ft,sortIndex:-1},ct>it?(q.sortIndex=ct,e(p,q),i(m)===null&&q===i(p)&&(C?(D(E),E=-1):C=!0,et(I,ct-it))):(q.sortIndex=ft,e(m,q),T||y||(T=!0,L||(L=!0,$()))),q},o.unstable_shouldYield=X,o.unstable_wrapCallback=function(q){var H=S;return function(){var ct=S;S=H;try{return q.apply(this,arguments)}finally{S=ct}}}})(Ld)),Ld}var Bv;function RE(){return Bv||(Bv=1,Nd.exports=AE()),Nd.exports}var Ud={exports:{}},kn={};/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Fv;function CE(){if(Fv)return kn;Fv=1;var o=lm();function e(v){var g="https://react.dev/errors/"+v;if(1<arguments.length){g+="?args[]="+encodeURIComponent(arguments[1]);for(var S=2;S<arguments.length;S++)g+="&args[]="+encodeURIComponent(arguments[S])}return"Minified React error #"+v+"; visit "+g+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var s={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),h=Symbol.for("react.optimistic_key");function d(v,g,S){var y=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:y==null?null:y===h?h:""+y,children:v,containerInfo:g,implementation:S}}var m=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function p(v,g){if(v==="font")return"";if(typeof g=="string")return g==="use-credentials"?g:""}return kn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=s,kn.browser=function(v){return{$$typeof:c,_reason:v}},kn.createPortal=function(v,g){var S=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!g||g.nodeType!==1&&g.nodeType!==9&&g.nodeType!==11)throw Error(e(299));return d(v,g,null,S)},kn.flushSync=function(v){var g=m.T,S=s.p;try{if(m.T=null,s.p=2,v)return v()}finally{m.T=g,s.p=S,s.d.f()}},kn.preconnect=function(v,g){typeof v=="string"&&(g?(g=g.crossOrigin,g=typeof g=="string"?g==="use-credentials"?g:"":void 0):g=null,s.d.C(v,g))},kn.prefetchDNS=function(v){typeof v=="string"&&s.d.D(v)},kn.preinit=function(v,g){if(typeof v=="string"&&g&&typeof g.as=="string"){var S=g.as,y=p(S,g.crossOrigin),T=typeof g.integrity=="string"?g.integrity:void 0,C=typeof g.fetchPriority=="string"?g.fetchPriority:void 0;S==="style"?s.d.S(v,typeof g.precedence=="string"?g.precedence:void 0,{crossOrigin:y,integrity:T,fetchPriority:C}):S==="script"&&s.d.X(v,{crossOrigin:y,integrity:T,fetchPriority:C,nonce:typeof g.nonce=="string"?g.nonce:void 0})}},kn.preinitModule=function(v,g){if(typeof v=="string")if(typeof g=="object"&&g!==null){if(g.as==null||g.as==="script"){var S=p(g.as,g.crossOrigin);s.d.M(v,{crossOrigin:S,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}}else g==null&&s.d.M(v)},kn.preload=function(v,g){if(typeof v=="string"&&typeof g=="object"&&g!==null&&typeof g.as=="string"){var S=g.as,y=p(S,g.crossOrigin);s.d.L(v,S,{crossOrigin:y,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,type:typeof g.type=="string"?g.type:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0,referrerPolicy:typeof g.referrerPolicy=="string"?g.referrerPolicy:void 0,imageSrcSet:typeof g.imageSrcSet=="string"?g.imageSrcSet:void 0,imageSizes:typeof g.imageSizes=="string"?g.imageSizes:void 0,media:typeof g.media=="string"?g.media:void 0})}},kn.preloadModule=function(v,g){if(typeof v=="string")if(g){var S=p(g.as,g.crossOrigin);s.d.m(v,{as:typeof g.as=="string"&&g.as!=="script"?g.as:void 0,crossOrigin:S,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}else s.d.m(v)},kn.requestFormReset=function(v){s.d.r(v)},kn.unstable_batchedUpdates=function(v,g){return v(g)},kn.useFormState=function(v,g,S){return m.H.useFormState(v,g,S)},kn.useFormStatus=function(){return m.H.useHostTransitionStatus()},kn.version="19.3.1",kn}var Hv;function wE(){if(Hv)return Ud.exports;Hv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),Ud.exports=CE(),Ud.exports}/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Gv;function DE(){if(Gv)return xl;Gv=1;var o=RE(),e=lm(),i=wE();function s(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function c(t){for(var n=t,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(t=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?t:null}function h(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function d(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function m(t){if(c(t)!==t)throw Error(s(188))}function p(t){var n=t.alternate;if(!n){if(n=c(t),n===null)throw Error(s(188));return n!==t?null:t}for(var a=t,r=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(r=u.return,r!==null){a=r;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return m(u),t;if(f===r)return m(u),n;f=f.sibling}throw Error(s(188))}if(a.return!==r.return)a=u,r=f;else{for(var _=!1,A=u.child;A;){if(A===a){_=!0,a=u,r=f;break}if(A===r){_=!0,r=u,a=f;break}A=A.sibling}if(!_){for(A=f.child;A;){if(A===a){_=!0,a=f,r=u;break}if(A===r){_=!0,r=f,a=u;break}A=A.sibling}if(!_)throw Error(s(189))}}if(a.alternate!==r)throw Error(s(190))}if(a.tag!==3)throw Error(s(188));return a.stateNode.current===a?t:n}function v(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=v(t),n!==null)return n;t=t.sibling}return null}function g(t,n,a,r,u,f){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&a(t,r,u,f)||(t.tag!==22||t.memoizedState===null)&&(n||t.tag!==5&&t.tag!==27)&&g(t.child,n,a,r,u,f))return!0;t=t.sibling}return!1}function S(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function y(t){var n=!1;for(t=t.return;t!==null&&(t.tag===4&&(n=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return n}function T(t){var n=[null,null],a=S(t);return a===null||C(n,t,a.child,{foundSelf:!1}),n}function C(t,n,a,r){for(;a!==null;){if(a===n)r.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(r.foundSelf)return t[1]=a,!0;t[0]=a}else if((a.tag!==22||a.memoizedState===null)&&C(t,n,a.child,r))return!0;a=a.sibling}return!1}function x(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(s(559))}}var M=null,D=null;function P(t,n,a){return t===a?!0:t===n?(M=t,!0):!1}function U(t,n,a){return t===a?(D=t,!1):t===n?(D!==null&&(M=t),!0):!1}function I(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function L(t,n,a){for(var r=0,u=t;u;u=a(u))r++;u=0;for(var f=n;f;f=a(f))u++;for(;0<r-u;)t=a(t),r--;for(;0<u-r;)n=a(n),u--;for(;r--;){if(t===n||n!==null&&t===n.alternate)return t;t=a(t),n=a(n)}return null}var E=Object.assign,w=Symbol.for("react.element"),Z=Symbol.for("react.transitional.element"),X=Symbol.for("react.portal"),W=Symbol.for("react.fragment"),$=Symbol.for("react.strict_mode"),ht=Symbol.for("react.profiler"),k=Symbol.for("react.consumer"),et=Symbol.for("react.context"),q=Symbol.for("react.forward_ref"),H=Symbol.for("react.suspense"),ct=Symbol.for("react.suspense_list"),it=Symbol.for("react.memo"),ft=Symbol.for("react.lazy"),yt=Symbol.for("react.activity"),Wt=Symbol.for("react.legacy_hidden"),re=Symbol.for("react.memo_cache_sentinel"),N=Symbol.for("react.view_transition"),J=Symbol.for("react.recoverable"),St=Symbol.iterator;function Et(t){return t===null||typeof t!="object"?null:(t=St&&t[St]||t["@@iterator"],typeof t=="function"?t:null)}var bt=Symbol.for("react.client.reference");function Vt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===bt?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case W:return"Fragment";case ht:return"Profiler";case $:return"StrictMode";case H:return"Suspense";case ct:return"SuspenseList";case yt:return"Activity";case N:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case X:return"Portal";case et:return t.displayName||"Context";case k:return(t._context.displayName||"Context")+".Consumer";case q:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case it:return n=t.displayName||null,n!==null?n:Vt(t.type)||"Memo";case ft:n=t._payload,t=t._init;try{return Vt(t(n))}catch{}}return null}var ce=Array.isArray,xt=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,kt=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Me={pending:!1,data:null,method:null,action:null},Te=[],Xe=-1;function Le(t){return{current:t}}function we(t){0>Xe||(t.current=Te[Xe],Te[Xe]=null,Xe--)}function $t(t,n){Xe++,Te[Xe]=t.current,t.current=n}var un=Le(null),en=Le(null),Mt=Le(null),ne=Le(null);function ue(t,n){switch($t(Mt,n),$t(en,t),$t(un,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?V_(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=V_(n),t=k_(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}we(un),$t(un,t)}function B(){we(un),we(en),we(Mt)}function Ft(t){var n=t.memoizedState;n!==null&&(Qr._currentValue=n.memoizedState,$t(ne,t)),n=un.current;var a=k_(n,t.type);n!==a&&($t(en,t),$t(un,a))}function te(t){en.current===t&&(we(un),we(en)),ne.current===t&&(we(ne),Qr._currentValue=Me)}var oe,Ct;function he(t){if(oe===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);oe=n&&n[1]||"",Ct=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+oe+t+Ct}var ie=!1;function fe(t,n){if(!t||ie)return"";ie=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(n){var vt=function(){throw Error()};if(Object.defineProperty(vt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(vt,[])}catch(Gt){var Y=Gt}Reflect.construct(t,[],vt)}else{try{vt.call()}catch(Gt){Y=Gt}vt=!1;try{var st=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),vt=!0,new t}finally{vt&&(st!==void 0?Object.defineProperty(t.prototype,"props",st):delete t.prototype.props)}}}else{try{throw Error()}catch(Gt){Y=Gt}(vt=t())&&typeof vt.catch=="function"&&vt.catch(function(){})}}catch(Gt){if(Gt&&Y&&typeof Gt.stack=="string")return[Gt.stack,Y.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=r.DetermineComponentFrameRoot(),_=f[0],A=f[1];if(_&&A){var z=_.split(`
`),Q=A.split(`
`);for(u=r=0;r<z.length&&!z[r].includes("DetermineComponentFrameRoot");)r++;for(;u<Q.length&&!Q[u].includes("DetermineComponentFrameRoot");)u++;if(r===z.length||u===Q.length)for(r=z.length-1,u=Q.length-1;1<=r&&0<=u&&z[r]!==Q[u];)u--;for(;1<=r&&0<=u;r--,u--)if(z[r]!==Q[u]){if(r!==1||u!==1)do if(r--,u--,0>u||z[r]!==Q[u]){var lt=`
`+z[r].replace(" at new "," at ");return t.displayName&&lt.includes("<anonymous>")&&(lt=lt.replace("<anonymous>",t.displayName)),lt}while(1<=r&&0<=u);break}}}finally{ie=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?he(a):""}function O(t,n){switch(t.tag){case 26:case 27:case 5:return he(t.type);case 16:return he("Lazy");case 13:return t.child!==n&&n!==null?he("Suspense Fallback"):he("Suspense");case 19:return he("SuspenseList");case 0:case 15:return fe(t.type,!1);case 11:return fe(t.type.render,!1);case 1:return fe(t.type,!0);case 31:return he("Activity");case 30:return he("ViewTransition");default:return""}}function b(t){try{var n="",a=null;do n+=O(t,a),a=t,t=t.return;while(t);return n}catch(r){return`
Error generating stack: `+r.message+`
`+r.stack}}var j=Object.prototype.hasOwnProperty,Rt=o.unstable_scheduleCallback,gt=o.unstable_cancelCallback,Nt=o.unstable_shouldYield,Tt=o.unstable_requestPaint,ot=o.unstable_now,pt=o.unstable_getCurrentPriorityLevel,Lt=o.unstable_ImmediatePriority,F=o.unstable_UserBlockingPriority,mt=o.unstable_NormalPriority,dt=o.unstable_LowPriority,Dt=o.unstable_IdlePriority,wt=o.log,Ut=o.unstable_setDisableYieldValue,Qt=null,ae=null;function At(t){if(typeof wt=="function"&&Ut(t),ae&&typeof ae.setStrictMode=="function")try{ae.setStrictMode(Qt,t)}catch{}}var qt=Math.clz32?Math.clz32:_e,ee=Math.log,Ot=Math.LN2;function _e(t){return t>>>=0,t===0?32:31-(ee(t)/Ot|0)|0}var Pe=256,xn=262144,ai=4194304;function qn(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function ea(t,n,a){var r=t.pendingLanes;if(r===0)return 0;var u=0,f=t.suspendedLanes,_=t.pingedLanes;t=t.warmLanes;var A=r&134217727;return A!==0?(r=A&~f,r!==0?u=qn(r):(_&=A,_!==0?u=qn(_):a||(a=A&~t,a!==0&&(u=qn(a))))):(A=r&~f,A!==0?u=qn(A):_!==0?u=qn(_):a||(a=r&~t,a!==0&&(u=qn(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function Gi(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function Wa(t,n){(n&8)!==0&&(n|=n&32);var a=t.entangledLanes;if(a!==0)for(t=t.entanglements,a&=n;0<a;){var r=31-qt(a),u=1<<r;n|=t[r],a&=~u}return n}function Ai(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function qa(){var t=ai;return ai<<=1,(ai&62914560)===0&&(ai=4194304),t}function Ma(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function Vi(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function hr(t,n,a,r,u,f){var _=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var A=t.entanglements,z=t.expirationTimes,Q=t.hiddenUpdates;for(a=_&~a;0<a;){var lt=31-qt(a),vt=1<<lt;A[lt]=0,z[lt]=-1;var Y=Q[lt];if(Y!==null)for(Q[lt]=null,lt=0;lt<Y.length;lt++){var st=Y[lt];st!==null&&(st.lane&=-536870913)}a&=~vt}r!==0&&Ro(t,r,0),f!==0&&u===0&&t.tag!==0&&(t.suspendedLanes|=f&~(_&~n))}function Ro(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var r=31-qt(n);t.entangledLanes|=n,t.entanglements[r]=t.entanglements[r]|1073741824|a&261930}function Co(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var r=31-qt(a),u=1<<r;u&n|t[r]&n&&(t[r]|=n),a&=~u}}function Ya(t,n){var a=n&-n;return a=(a&42)!==0?1:wo(a),(a&(t.suspendedLanes|n))!==0?0:a}function wo(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function dr(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function Do(){var t=kt.p;return t!==0?t:(t=window.event,t===void 0?32:Av(t.type))}function kl(t,n){var a=kt.p;try{return kt.p=t,n()}finally{kt.p=a}}var ki=Math.random().toString(36).slice(2),An="__reactFiber$"+ki,zn="__reactProps$"+ki,R="__reactContainer$"+ki,G="__reactEvents$"+ki,ut="__reactListeners$"+ki,nt="__reactHandles$"+ki,at="__reactResources$"+ki,It="__reactMarker$"+ki,Yt="__reactLoad$"+ki;function zt(t){delete t[An],delete t[zn],delete t[ut],delete t[nt]}function Ht(t){var n;if(n=t[An])return n;for(var a=t.parentNode;a;){if(n=a[R]||a[An]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=rv(t);t!==null;){if(a=t[An])return a;t=rv(t)}return n}t=a,a=t.parentNode}return null}function Kt(t){if(t=t[An]||t[R]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function de(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(s(33))}function ye(t){var n=t[at];return n||(n=t[at]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function Bt(t){t[It]=!0}function De(t){t[Yt]=void 0}var fn=new Set,Ke={};function Be(t,n){hn(t,n),hn(t+"Capture",n)}function hn(t,n){for(Ke[t]=n,t=0;t<n.length;t++)fn.add(n[t])}var Jt=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Nn={},Ge={};function ya(t){return j.call(Ge,t)?!0:j.call(Nn,t)?!1:Jt.test(t)?Ge[t]=!0:(Nn[t]=!0,!1)}var me=!1;function Ps(){var t=me;return me=!1,t}function pi(t,n,a){if(ya(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var r=n.toLowerCase().slice(0,5);if(r!=="data-"&&r!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,a)}}function Ri(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,a)}}function Ee(t,n,a,r){if(r===null)t.removeAttribute(a);else{switch(typeof r){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,r)}}function We(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function si(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function ln(t,n,a){var r=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof r<"u"&&typeof r.get=="function"&&typeof r.set=="function"){var u=r.get,f=r.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return u.call(this)},set:function(_){a=""+_,f.call(this,_)}}),Object.defineProperty(t,n,{enumerable:r.enumerable}),{getValue:function(){return a},setValue:function(_){a=""+_},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function mn(t){if(!t._valueTracker){var n=si(t)?"checked":"value";t._valueTracker=ln(t,n,""+t[n])}}function Ci(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),r="";return t&&(r=si(t)?t.checked?"true":"false":t.value),t=r,t!==a?(n.setValue(t),!0):!1}var Xl=/[\n"\\]/g;function wi(t){return t.replace(Xl,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function sf(t,n,a,r,u,f,_,A){t.name="",_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"?t.type=_:t.removeAttribute("type"),n!=null?_==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+We(n)):t.value!==""+We(n)&&(t.value=""+We(n)):_!=="submit"&&_!=="reset"||t.removeAttribute("value"),n!=null?_==="number"&&t.value==n?rf(t,We(t.value)):rf(t,We(n)):a!=null?rf(t,We(a)):r!=null&&t.removeAttribute("value"),u==null&&f!=null&&(t.defaultChecked=!!f),u!=null&&(t.checked=u&&typeof u!="function"&&typeof u!="symbol"),A!=null&&typeof A!="function"&&typeof A!="symbol"&&typeof A!="boolean"?t.name=""+We(A):t.removeAttribute("name")}function Nm(t,n,a,r,u,f,_,A){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(t.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){mn(t);return}a=a!=null?""+We(a):"",n=n!=null?""+We(n):a,A||n===t.value||(t.value=n),t.defaultValue=n}r=r??u,r=typeof r!="function"&&typeof r!="symbol"&&!!r,t.checked=A?t.checked:!!r,t.defaultChecked=!!r,_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"&&(t.name=_),mn(t)}function rf(t,n){t.defaultValue!==""+n&&(t.defaultValue=""+n)}function pr(t,n,a,r){if(t=t.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<t.length;a++)u=n.hasOwnProperty("$"+t[a].value),t[a].selected!==u&&(t[a].selected=u),u&&r&&(t[a].defaultSelected=!0)}else{for(a=""+We(a),n=null,u=0;u<t.length;u++){if(t[u].value===a){t[u].selected=!0,r&&(t[u].defaultSelected=!0);return}n!==null||t[u].disabled||(n=t[u])}n!==null&&(n.selected=!0)}}function Lm(t,n,a){if(n!=null&&(n=""+We(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+We(a):""}function Um(t,n,a,r){if(n==null){if(r!=null){if(a!=null)throw Error(s(92));if(ce(r)){if(1<r.length)throw Error(s(93));r=r[0]}a=r}a==null&&(a=""),n=a}a=We(n),t.defaultValue=a,r=t.textContent,r===a&&r!==""&&r!==null&&(t.value=r),mn(t)}function mr(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var kx=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Om(t,n,a){var r=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?r?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":r?t.setProperty(n,a):typeof a!="number"||a===0||kx.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function Pm(t,n,a){if(n!=null&&typeof n!="object")throw Error(s(62));if(t=t.style,a!=null){for(var r in a)!a.hasOwnProperty(r)||n!=null&&n.hasOwnProperty(r)||(r.indexOf("--")===0?t.setProperty(r,""):r==="float"?t.cssFloat="":t[r]="",me=!0);for(var u in n)r=n[u],n.hasOwnProperty(u)&&a[u]!==r&&(Om(t,u,r),me=!0)}else for(var f in n)n.hasOwnProperty(f)&&Om(t,f,n[f])}function of(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Xx=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Wx=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Wl(t){return Wx.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function na(){}var lf=null;function uf(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var gr=null,_r=null;function Im(t){var n=Kt(t);if(n&&(t=n.stateNode)){var a=t[zn]||null;t:switch(t=n.stateNode,n.type){case"input":if(sf(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+wi(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var r=a[n];if(r!==t&&r.form===t.form){var u=r[zn]||null;if(!u)throw Error(s(90));sf(r,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)r=a[n],r.form===t.form&&Ci(r)}break t;case"textarea":Lm(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&pr(t,!!a.multiple,n,!1)}}}var cf=!1;function zm(t,n,a){if(cf)return t(n,a);cf=!0;try{var r=t(n);return r}finally{if(cf=!1,(gr!==null||_r!==null)&&(Wu(),gr&&(n=gr,t=_r,_r=gr=null,Im(n),t)))for(n=0;n<t.length;n++)Im(t[n])}}function No(t,n){var a=t.stateNode;if(a===null)return null;var r=a[zn]||null;if(r===null)return null;a=r[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(t=t.type,r=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!r;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(s(231,n,typeof a));return a}var Ea=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ff=!1;if(Ea)try{var Lo={};Object.defineProperty(Lo,"passive",{get:function(){ff=!0}}),window.addEventListener("test",Lo,Lo),window.removeEventListener("test",Lo,Lo)}catch{ff=!1}var Za=null,hf=null,ql=null;function Bm(){if(ql)return ql;var t,n=hf,a=n.length,r,u="value"in Za?Za.value:Za.textContent,f=u.length;for(t=0;t<a&&n[t]===u[t];t++);var _=a-t;for(r=1;r<=_&&n[a-r]===u[f-r];r++);return ql=u.slice(t,1<r?1-r:void 0)}function Yl(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function Zl(){return!0}function Fm(){return!1}function jn(t){function n(a,r,u,f,_){this._reactName=a,this._targetInst=u,this.type=r,this.nativeEvent=f,this.target=_,this.currentTarget=null;for(var A in t)t.hasOwnProperty(A)&&(a=t[A],this[A]=a?a(f):f[A]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?Zl:Fm,this.isPropagationStopped=Fm,this}return E(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Zl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Zl)},persist:function(){},isPersistent:Zl}),n}var Ka={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Kl=jn(Ka),Uo=E({},Ka,{view:0,detail:0}),qx=jn(Uo),df,pf,Oo,Ql=E({},Uo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:gf,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==Oo&&(Oo&&t.type==="mousemove"?(df=t.screenX-Oo.screenX,pf=t.screenY-Oo.screenY):pf=df=0,Oo=t),df)},movementY:function(t){return"movementY"in t?t.movementY:pf}}),Hm=jn(Ql),Yx=E({},Ql,{dataTransfer:0}),Zx=jn(Yx),Kx=E({},Uo,{relatedTarget:0}),mf=jn(Kx),Qx=E({},Ka,{animationName:0,elapsedTime:0,pseudoElement:0}),Jx=jn(Qx),jx=E({},Ka,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),$x=jn(jx),tM=E({},Ka,{data:0}),Gm=jn(tM),eM={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},nM={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},iM={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function aM(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=iM[t])?!!n[t]:!1}function gf(){return aM}var sM=E({},Uo,{key:function(t){if(t.key){var n=eM[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=Yl(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?nM[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:gf,charCode:function(t){return t.type==="keypress"?Yl(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Yl(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),rM=jn(sM),oM=E({},Ql,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Vm=jn(oM),lM=E({},Ka,{submitter:0}),uM=jn(lM),cM=E({},Uo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:gf}),fM=jn(cM),hM=E({},Ka,{propertyName:0,elapsedTime:0,pseudoElement:0}),dM=jn(hM),pM=E({},Ql,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),mM=jn(pM),gM=E({},Ka,{newState:0,oldState:0,source:0}),_M=jn(gM),vM=[9,13,27,32],_f=Ea&&"CompositionEvent"in window,Po=null;Ea&&"documentMode"in document&&(Po=document.documentMode);var SM=Ea&&"TextEvent"in window&&!Po,km=Ea&&(!_f||Po&&8<Po&&11>=Po),Xm=" ",Wm=!1;function qm(t,n){switch(t){case"keyup":return vM.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ym(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var vr=!1;function xM(t,n){switch(t){case"compositionend":return Ym(n);case"keypress":return n.which!==32?null:(Wm=!0,Xm);case"textInput":return t=n.data,t===Xm&&Wm?null:t;default:return null}}function MM(t,n){if(vr)return t==="compositionend"||!_f&&qm(t,n)?(t=Bm(),ql=hf=Za=null,vr=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return km&&n.locale!=="ko"?null:n.data;default:return null}}var yM={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Zm(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!yM[t.type]:n==="textarea"}function Km(t,n,a,r){gr?_r?_r.push(r):_r=[r]:gr=r,n=Ju(n,"onChange"),0<n.length&&(a=new Kl("onChange","change",null,a,r),t.push({event:a,listeners:n}))}var Io=null,zo=null;function EM(t){I_(t,0)}function Jl(t){var n=de(t);if(Ci(n))return t}function Qm(t,n){if(t==="change")return n}var Jm=!1;if(Ea){var vf;if(Ea){var Sf="oninput"in document;if(!Sf){var jm=document.createElement("div");jm.setAttribute("oninput","return;"),Sf=typeof jm.oninput=="function"}vf=Sf}else vf=!1;Jm=vf&&(!document.documentMode||9<document.documentMode)}function $m(){Io&&(Io.detachEvent("onpropertychange",tg),zo=Io=null)}function tg(t){if(t.propertyName==="value"&&Jl(zo)){var n=[];Km(n,zo,t,uf(t)),zm(EM,n)}}function TM(t,n,a){t==="focusin"?($m(),Io=n,zo=a,Io.attachEvent("onpropertychange",tg)):t==="focusout"&&$m()}function bM(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Jl(zo)}function AM(t,n){if(t==="click")return Jl(n)}function RM(t,n){if(t==="input"||t==="change")return Jl(n)}function CM(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var mi=typeof Object.is=="function"?Object.is:CM;function Bo(t,n){if(mi(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),r=Object.keys(n);if(a.length!==r.length)return!1;for(r=0;r<a.length;r++){var u=a[r];if(!j.call(n,u)||!mi(t[u],n[u]))return!1}return!0}function xf(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function eg(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function ng(t,n){var a=eg(t);t=0;for(var r;a;){if(a.nodeType===3){if(r=t+a.textContent.length,t<=n&&r>=n)return{node:a,offset:n-t};t=r}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=eg(a)}}function ig(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?ig(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function ag(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=xf(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=xf(t.document)}return n}function Mf(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var wM=Ea&&"documentMode"in document&&11>=document.documentMode,Sr=null,yf=null,Fo=null,Ef=!1;function sg(t,n,a){var r=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;Ef||Sr==null||Sr!==xf(r)||(r=Sr,"selectionStart"in r&&Mf(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Fo&&Bo(Fo,r)||(Fo=r,r=Ju(yf,"onSelect"),0<r.length&&(n=new Kl("onSelect","select",null,n,a),t.push({event:n,listeners:r}),n.target=Sr)))}function Is(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var xr={animationend:Is("Animation","AnimationEnd"),animationiteration:Is("Animation","AnimationIteration"),animationstart:Is("Animation","AnimationStart"),transitionrun:Is("Transition","TransitionRun"),transitionstart:Is("Transition","TransitionStart"),transitioncancel:Is("Transition","TransitionCancel"),transitionend:Is("Transition","TransitionEnd")},Tf={},rg={};Ea&&(rg=document.createElement("div").style,"AnimationEvent"in window||(delete xr.animationend.animation,delete xr.animationiteration.animation,delete xr.animationstart.animation),"TransitionEvent"in window||delete xr.transitionend.transition);function zs(t){if(Tf[t])return Tf[t];if(!xr[t])return t;var n=xr[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in rg)return Tf[t]=n[a];return t}var og=zs("animationend"),lg=zs("animationiteration"),ug=zs("animationstart"),DM=zs("transitionrun"),NM=zs("transitionstart"),LM=zs("transitioncancel"),cg=zs("transitionend"),fg=new Map,bf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");bf.push("scrollEnd");function Xi(t,n){fg.set(t,n),Be(n,[t])}var UM=0;function Ta(t,n){if(t.name!=null&&t.name!=="auto")return t.name;if(n.autoName!==null)return n.autoName;t=Zi.identifierPrefix;var a=UM++;return t="_"+t+"t_"+a.toString(32)+"_",n.autoName=t}function hg(t){if(t==null||typeof t=="string")return t;var n=null,a=Hr;if(a!==null)for(var r=0;r<a.length;r++){var u=t[a[r]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??t.default}function ba(t,n){return t=hg(t),n=hg(n),n==null?t==="auto"?null:t:n==="auto"?null:n}var jl=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},Di=[],Mr=0,Af=0;function $l(){for(var t=Mr,n=Af=Mr=0;n<t;){var a=Di[n];Di[n++]=null;var r=Di[n];Di[n++]=null;var u=Di[n];Di[n++]=null;var f=Di[n];if(Di[n++]=null,r!==null&&u!==null){var _=r.pending;_===null?u.next=u:(u.next=_.next,_.next=u),r.pending=u}f!==0&&dg(a,u,f)}}function tu(t,n,a,r){Di[Mr++]=t,Di[Mr++]=n,Di[Mr++]=a,Di[Mr++]=r,Af|=r,t.lanes|=r,t=t.alternate,t!==null&&(t.lanes|=r)}function Rf(t,n,a,r){return tu(t,n,a,r),eu(t)}function Bs(t,n){return tu(t,null,null,n),eu(t)}function dg(t,n,a){t.lanes|=a;var r=t.alternate;r!==null&&(r.lanes|=a);for(var u=!1,f=t.return;f!==null;)f.childLanes|=a,r=f.alternate,r!==null&&(r.childLanes|=a),f.tag===22&&(t=f.stateNode,t===null||t._visibility&1||(u=!0)),t=f,f=f.return;return t.tag===3?(f=t.stateNode,u&&n!==null&&(u=31-qt(a),t=f.hiddenUpdates,r=t[u],r===null?t[u]=[n]:r.push(n),n.lane=a|536870912),f):null}function eu(t){if(50<ol)throw ol=0,Xu=null,Error(s(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var yr={};function OM(t,n,a,r){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function ri(t,n,a,r){return new OM(t,n,a,r)}function Cf(t){return t=t.prototype,!(!t||!t.isReactComponent)}function Aa(t,n){var a=t.alternate;return a===null?(a=ri(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&1206910976,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function pg(t,n){t.flags&=1206910978;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function nu(t,n,a,r,u,f){var _=0;if(r=t,typeof r=="function")Cf(r)&&(_=1);else if(typeof r=="string")_=lE(t,a,un.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(r){case yt:return t=ri(31,a,n,u),t.elementType=yt,t.lanes=f,t;case W:return Fs(a.children,u,f,n);case $:_=8,u|=24;break;case ht:return t=ri(12,a,n,u|2),t.elementType=ht,t.lanes=f,t;case H:return t=ri(13,a,n,u),t.elementType=H,t.lanes=f,t;case ct:return t=ri(19,a,n,u),t.elementType=ct,t.lanes=f,t;case Wt:case N:return t=u|32,t=ri(30,a,n,t),t.elementType=N,t.lanes=f,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof r=="object"&&r!==null)switch(r.$$typeof){case et:_=10;break t;case k:_=9;break t;case q:_=11;break t;case it:_=14;break t;case ft:_=16,r=null;break t}_=29,a=Error(s(130,t===null?"null":typeof t,"")),r=null}return n=ri(_,a,n,u),n.elementType=t,n.type=r,n.lanes=f,n}function Fs(t,n,a,r){return t=ri(7,t,r,n),t.lanes=a,t}function wf(t,n,a){return t=ri(6,t,null,n),t.lanes=a,t}function mg(t){var n=ri(18,null,null,0);return n.stateNode=t,n}function Df(t,n,a){return n=ri(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var gg=new WeakMap;function Ni(t,n){if(typeof t=="object"&&t!==null){var a=gg.get(t);return a!==void 0?a:(n={value:t,source:n,stack:b(n)},gg.set(t,n),n)}return{value:t,source:n,stack:b(n)}}var Er=[],Tr=0,iu=null,Ho=0,Li=[],Ui=0,Qa=null,ia=1,aa="";function Ra(t,n){Er[Tr++]=Ho,Er[Tr++]=iu,iu=t,Ho=n}function _g(t,n,a){Li[Ui++]=ia,Li[Ui++]=aa,Li[Ui++]=Qa,Qa=t;var r=ia;t=aa;var u=32-qt(r)-1;r&=~(1<<u),a+=1;var f=32-qt(n)+u;if(30<f){var _=u-u%5;f=(r&(1<<_)-1).toString(32),r>>=_,u-=_,ia=1<<32-qt(n)+u|a<<u|r,aa=f+t}else ia=1<<f|a<<u|r,aa=t}function au(t){t.return!==null&&(Ra(t,1),_g(t,1,0))}function Nf(t){for(;t===iu;)iu=Er[--Tr],Er[Tr]=null,Ho=Er[--Tr],Er[Tr]=null;for(;t===Qa;)Qa=Li[--Ui],Li[Ui]=null,aa=Li[--Ui],Li[Ui]=null,ia=Li[--Ui],Li[Ui]=null}function vg(t,n){Li[Ui++]=ia,Li[Ui++]=aa,Li[Ui++]=Qa,ia=n.id,aa=n.overflow,Qa=t}var Ln=null,rn=null,Ne=!1,Ja=null,Oi=!1,Lf=Error(s(519));function ja(t){var n=Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Go(Ni(n,t)),Lf}function Sg(t){var n=t.stateNode,a=t.type,r=t.memoizedProps;switch(n[An]=t,n[zn]=r,a){case"dialog":Oe("cancel",n),Oe("close",n);break;case"iframe":case"object":case"embed":Oe("load",n);break;case"video":case"audio":for(a=0;a<ul.length;a++)Oe(ul[a],n);break;case"source":Oe("error",n);break;case"img":case"image":case"link":Oe("error",n),Oe("load",n);break;case"details":Oe("toggle",n);break;case"input":Oe("invalid",n),Nm(n,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case"select":Oe("invalid",n);break;case"textarea":Oe("invalid",n),Um(n,r.value,r.defaultValue,r.children)}a=r.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||r.suppressHydrationWarning===!0||H_(n.textContent,a)?(r.popover!=null&&(Oe("beforetoggle",n),Oe("toggle",n)),r.onScroll!=null&&Oe("scroll",n),r.onScrollEnd!=null&&Oe("scrollend",n),r.onClick!=null&&(n.onclick=na),n=!0):n=!1,n||ja(t,!0)}function su(t){for(Ln=t.return;Ln;)switch(Ln.tag){case 5:case 31:case 13:Oi=!1;return;case 27:case 3:Oi=!0;return;default:Ln=Ln.return}}function br(t){if(t!==Ln)return!1;if(!Ne)return su(t),Ne=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||ld(t.type,t.memoizedProps)),a=!a),a&&rn&&ja(t),su(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));rn=sv(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));rn=sv(t)}else n===27?(n=rn,ps(t.type)?(t=_d,_d=null,rn=t):rn=n):rn=Ln?Ii(t.stateNode.nextSibling):null;return!0}function Hs(){rn=Ln=null,Ne=!1}function Uf(){var t=Ja;return t!==null&&(ui===null?ui=t:ui.push.apply(ui,t),Ja=null),t}function Go(t){Ja===null?Ja=[t]:Ja.push(t)}var Of=Le(null),Gs=null,Ca=null;function $a(t,n,a){$t(Of,n._currentValue),n._currentValue=a}function wa(t){t._currentValue=Of.current,we(Of)}function ru(t,n,a){for(;t!==null;){var r=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),t===a)break;t=t.return}}function Pf(t,n,a,r){var u=t.child;for(u!==null&&(u.return=t);u!==null;){var f=u.dependencies;if(f!==null){var _=u.child;f=f.firstContext;t:for(;f!==null;){var A=f;f=u;for(var z=0;z<n.length;z++)if(A.context===n[z]){f.lanes|=a,A=f.alternate,A!==null&&(A.lanes|=a),ru(f.return,a,t),r||(_=null);break t}f=A.next}}else if(u.tag===18){if(_=u.return,_===null)throw Error(s(341));_.lanes|=a,f=_.alternate,f!==null&&(f.lanes|=a),ru(_,a,t),_=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,_=u.alternate,_!==null&&(_.lanes|=a),ru(u.return,a,t),_=u.child,_=_!==null?_.sibling:null):_=u.child;if(_!==null)_.return=u;else for(_=u;_!==null;){if(_===t){_=null;break}if(u=_.sibling,u!==null){u.return=_.return,_=u;break}_=_.return}u=_}}function Vs(t,n,a,r){t=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var _=u.alternate;if(_===null)throw Error(s(387));if(_=_.memoizedProps,_!==null){var A=u.type;mi(u.pendingProps.value,_.value)||(t!==null?t.push(A):t=[A])}}else if(u===ne.current){if(_=u.alternate,_===null)throw Error(s(387));_.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(t!==null?t.push(Qr):t=[Qr])}u=u.return}return t!==null&&Pf(n,t,a,r),n.flags|=262144,t!==null}function ou(t){for(t=t.firstContext;t!==null;){if(!mi(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function ks(t){Gs=t,Ca=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function Bn(t){return xg(Gs,t)}function lu(t,n){return Gs===null&&ks(t),xg(t,n)}function xg(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},Ca===null){if(t===null)throw Error(s(308));Ca=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else Ca=Ca.next=n;return a}var PM=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,r){t.push(r)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},IM=o.unstable_scheduleCallback,zM=o.unstable_NormalPriority,Mn={$$typeof:et,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function If(){return{controller:new PM,data:new Map,refCount:0}}function Vo(t){t.refCount--,t.refCount===0&&IM(zM,function(){t.controller.abort()})}function Mg(t,n){if((t.pendingLanes&4194048)!==0){var a=t.transitionTypes;for(a===null&&(a=t.transitionTypes=[]),t=0;t<n.length;t++){var r=n[t];a.indexOf(r)===-1&&a.push(r)}}}var ko=null;function BM(t){var n=t.transitionTypes;return t.transitionTypes=null,n}var Xo=null,zf=0,Xs=0,Ar=null;function FM(t,n){if(Xo===null){var a=Xo=[];zf=0,Xs=$h(),Ar={status:"pending",value:void 0,then:function(r){a.push(r)}}}return zf++,n.then(yg,yg),n}function yg(){if(--zf===0&&(ko=null,Xo!==null)){Ar!==null&&(Ar.status="fulfilled");var t=Xo;Xo=null,Xs=0,Ar=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function HM(t,n){var a=[],r={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return t.then(function(){r.status="fulfilled",r.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(r.status="rejected",r.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),r}var Eg=xt.S;xt.S=function(t,n){if(m_=ot(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&FM(t,n),ko!==null)for(var a=Xr;a!==null;)Mg(a,ko),a=a.next;if(a=t.types,a!==null){for(var r=Xr;r!==null;)Mg(r,a),r=r.next;if(Xs!==0){r=ko,r===null&&(r=ko=[]);for(var u=0;u<a.length;u++){var f=a[u];r.indexOf(f)===-1&&r.push(f)}}}Eg!==null&&Eg(t,n)};var Ws=Le(null);function Bf(){var t=Ws.current;return t!==null?t:nn.pooledCache}function uu(t,n){n===null?$t(Ws,Ws.current):$t(Ws,n.pool)}function Tg(){var t=Bf();return t===null?null:{parent:Mn._currentValue,pool:t}}var Rr=Error(s(460)),Ff=Error(s(474)),cu=Error(s(542)),fu={then:function(){}};function bg(t){return t=t.status,t==="fulfilled"||t==="rejected"}function Ag(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(na,na),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Cg(t),t===void 0&&!("reason"in n)?Error(s(600)):t;default:if(typeof n.status=="string")n.then(na,na);else{if(t=nn,t!==null&&100<t.shellSuspendCounter)throw Error(s(482));t=n,t.status="pending",t.then(function(r){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=r}},function(r){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=r}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Cg(t),t}throw Ys=n,Rr}}function qs(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Ys=a,Rr):a}}var Ys=null;function Rg(){if(Ys===null)throw Error(s(459));var t=Ys;return Ys=null,t}function Cg(t){if(t===Rr||t===cu)throw Error(s(483))}var Cr=null,Wo=0;function hu(t){var n=Wo;return Wo+=1,Cr===null&&(Cr=[]),Ag(Cr,t,n)}function ts(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function du(t,n){throw n.$$typeof===w?Error(s(525)):(t=Object.prototype.toString.call(n),Error(s(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function wg(t){function n(K,V){if(t){var tt=K.deletions;tt===null?(K.deletions=[V],K.flags|=16):tt.push(V)}}function a(K,V){if(!t)return null;for(;V!==null;)n(K,V),V=V.sibling;return null}function r(K){for(var V=new Map;K!==null;)K.key===null?V.set(K.index,K):V.set(K.key,K),K=K.sibling;return V}function u(K,V){return K=Aa(K,V),K.index=0,K.sibling=null,K}function f(K,V,tt){return K.index=tt,t?(tt=K.alternate,tt!==null?(tt=tt.index,tt<V?(K.flags|=2,V):tt):(K.flags|=134217730,V)):(K.flags|=1048576,V)}function _(K){return t&&K.alternate===null&&(K.flags|=134217730),K}function A(K,V,tt,_t){return V===null||V.tag!==6?(V=wf(tt,K.mode,_t),V.return=K,V):(V=u(V,tt),V.return=K,V)}function z(K,V,tt,_t){var Zt=tt.type;return Zt===W?(K=lt(K,V,tt.props.children,_t,tt.key),ts(K,tt),K):V!==null&&(V.elementType===Zt||typeof Zt=="object"&&Zt!==null&&Zt.$$typeof===ft&&qs(Zt)===V.type)?(V=u(V,tt.props),ts(V,tt),V.return=K,V):(V=nu(tt.type,tt.key,tt.props,null,K.mode,_t),ts(V,tt),V.return=K,V)}function Q(K,V,tt,_t){return V===null||V.tag!==4||V.stateNode.containerInfo!==tt.containerInfo||V.stateNode.implementation!==tt.implementation?(V=Df(tt,K.mode,_t),V.return=K,V):(V=u(V,tt.children||[]),V.return=K,V)}function lt(K,V,tt,_t,Zt){return V===null||V.tag!==7?(V=Fs(tt,K.mode,_t,Zt),V.return=K,V):(V=u(V,tt),V.return=K,V)}function vt(K,V,tt){if(typeof V=="string"&&V!==""||typeof V=="number"||typeof V=="bigint")return V=wf(""+V,K.mode,tt),V.return=K,V;if(typeof V=="object"&&V!==null){switch(V.$$typeof){case Z:return tt=nu(V.type,V.key,V.props,null,K.mode,tt),ts(tt,V),tt.return=K,tt;case X:return V=Df(V,K.mode,tt),V.return=K,V;case ft:return V=qs(V),vt(K,V,tt)}if(ce(V)||Et(V))return V=Fs(V,K.mode,tt,null),V.return=K,V;if(typeof V.then=="function")return vt(K,hu(V),tt);if(V.$$typeof===et)return vt(K,lu(K,V),tt);du(K,V)}return null}function Y(K,V,tt,_t){var Zt=V!==null?V.key:null;if(typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint")return Zt!==null?null:A(K,V,""+tt,_t);if(typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case Z:return tt.key===Zt?z(K,V,tt,_t):null;case X:return tt.key===Zt?Q(K,V,tt,_t):null;case ft:return tt=qs(tt),Y(K,V,tt,_t)}if(ce(tt)||Et(tt))return Zt!==null?null:lt(K,V,tt,_t,null);if(typeof tt.then=="function")return Y(K,V,hu(tt),_t);if(tt.$$typeof===et)return Y(K,V,lu(K,tt),_t);du(K,tt)}return null}function st(K,V,tt,_t,Zt){if(typeof _t=="string"&&_t!==""||typeof _t=="number"||typeof _t=="bigint")return K=K.get(tt)||null,A(V,K,""+_t,Zt);if(typeof _t=="object"&&_t!==null){switch(_t.$$typeof){case Z:return K=K.get(_t.key===null?tt:_t.key)||null,z(V,K,_t,Zt);case X:return K=K.get(_t.key===null?tt:_t.key)||null,Q(V,K,_t,Zt);case ft:return _t=qs(_t),st(K,V,tt,_t,Zt)}if(ce(_t)||Et(_t))return K=K.get(tt)||null,lt(V,K,_t,Zt,null);if(typeof _t.then=="function")return st(K,V,tt,hu(_t),Zt);if(_t.$$typeof===et)return st(K,V,tt,lu(V,_t),Zt);du(V,_t)}return null}function Gt(K,V,tt,_t){for(var Zt=null,ze=null,se=V,pe=V=0,Tn=null;se!==null&&pe<tt.length;pe++){se.index>pe?(Tn=se,se=null):Tn=se.sibling;var Ve=Y(K,se,tt[pe],_t);if(Ve===null){se===null&&(se=Tn);break}t&&se&&Ve.alternate===null&&n(K,se),V=f(Ve,V,pe),ze===null?Zt=Ve:ze.sibling=Ve,ze=Ve,se=Tn}if(pe===tt.length)return a(K,se),Ne&&Ra(K,pe),Zt;if(se===null){for(;pe<tt.length;pe++)se=vt(K,tt[pe],_t),se!==null&&(V=f(se,V,pe),ze===null?Zt=se:ze.sibling=se,ze=se);return Ne&&Ra(K,pe),Zt}for(se=r(se);pe<tt.length;pe++)Tn=st(se,K,pe,tt[pe],_t),Tn!==null&&(t&&(Ve=Tn.alternate,Ve!==null&&se.delete(Ve.key===null?pe:Ve.key)),V=f(Tn,V,pe),ze===null?Zt=Tn:ze.sibling=Tn,ze=Tn);return t&&se.forEach(function(Ss){return n(K,Ss)}),Ne&&Ra(K,pe),Zt}function jt(K,V,tt,_t){if(tt==null)throw Error(s(151));for(var Zt=null,ze=null,se=V,pe=V=0,Tn=null,Ve=tt.next();se!==null&&!Ve.done;pe++,Ve=tt.next()){se.index>pe?(Tn=se,se=null):Tn=se.sibling;var Ss=Y(K,se,Ve.value,_t);if(Ss===null){se===null&&(se=Tn);break}t&&se&&Ss.alternate===null&&n(K,se),V=f(Ss,V,pe),ze===null?Zt=Ss:ze.sibling=Ss,ze=Ss,se=Tn}if(Ve.done)return a(K,se),Ne&&Ra(K,pe),Zt;if(se===null){for(;!Ve.done;pe++,Ve=tt.next())Ve=vt(K,Ve.value,_t),Ve!==null&&(V=f(Ve,V,pe),ze===null?Zt=Ve:ze.sibling=Ve,ze=Ve);return Ne&&Ra(K,pe),Zt}for(se=r(se);!Ve.done;pe++,Ve=tt.next())Ve=st(se,K,pe,Ve.value,_t),Ve!==null&&(t&&(Tn=Ve.alternate,Tn!==null&&se.delete(Tn.key===null?pe:Tn.key)),V=f(Ve,V,pe),ze===null?Zt=Ve:ze.sibling=Ve,ze=Ve);return t&&se.forEach(function(xE){return n(K,xE)}),Ne&&Ra(K,pe),Zt}function Ae(K,V,tt,_t){if(typeof tt=="object"&&tt!==null&&tt.type===W&&tt.key===null&&tt.props.ref===void 0&&(tt=tt.props.children),typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case Z:t:{for(var Zt=tt.key;V!==null;){if(V.key===Zt){if(Zt=tt.type,Zt===W){if(V.tag===7){a(K,V.sibling),_t=u(V,tt.props.children),ts(_t,tt),_t.return=K,K=_t;break t}}else if(V.elementType===Zt||typeof Zt=="object"&&Zt!==null&&Zt.$$typeof===ft&&qs(Zt)===V.type){a(K,V.sibling),_t=u(V,tt.props),ts(_t,tt),_t.return=K,K=_t;break t}a(K,V);break}else n(K,V);V=V.sibling}tt.type===W?(_t=Fs(tt.props.children,K.mode,_t,tt.key),ts(_t,tt),_t.return=K,K=_t):(_t=nu(tt.type,tt.key,tt.props,null,K.mode,_t),ts(_t,tt),_t.return=K,K=_t)}return _(K);case X:t:{for(Zt=tt.key;V!==null;){if(V.key===Zt)if(V.tag===4&&V.stateNode.containerInfo===tt.containerInfo&&V.stateNode.implementation===tt.implementation){a(K,V.sibling),_t=u(V,tt.children||[]),_t.return=K,K=_t;break t}else{a(K,V);break}else n(K,V);V=V.sibling}_t=Df(tt,K.mode,_t),_t.return=K,K=_t}return _(K);case ft:return tt=qs(tt),Ae(K,V,tt,_t)}if(ce(tt))return Gt(K,V,tt,_t);if(Et(tt)){if(Zt=Et(tt),typeof Zt!="function")throw Error(s(150));return tt=Zt.call(tt),jt(K,V,tt,_t)}if(typeof tt.then=="function")return Ae(K,V,hu(tt),_t);if(tt.$$typeof===et)return Ae(K,V,lu(K,tt),_t);du(K,tt)}return typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint"?(tt=""+tt,V!==null&&V.tag===6?(a(K,V.sibling),_t=u(V,tt),_t.return=K,K=_t):(a(K,V),_t=wf(tt,K.mode,_t),_t.return=K,K=_t),_(K)):a(K,V)}return function(K,V,tt,_t){try{Wo=0;var Zt=Ae(K,V,tt,_t);return Cr=null,Zt}catch(se){if(se===Rr||se===cu)throw se;var ze=ri(29,se,null,K.mode);return ze.lanes=_t,ze.return=K,ze}finally{}}}var Zs=wg(!0),Dg=wg(!1),es=!1;function Hf(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Gf(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function ns(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function is(t,n,a){var r=t.updateQueue;if(r===null)return null;if(r=r.shared,(qe&2)!==0){var u=r.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),r.pending=n,n=eu(t),dg(t,null,a),n}return tu(t,r,n,a),eu(t)}function qo(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var r=n.lanes;r&=t.pendingLanes,a|=r,n.lanes=a,Co(t,a)}}function Vf(t,n){var a=t.updateQueue,r=t.alternate;if(r!==null&&(r=r.updateQueue,a===r)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var _={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=_:f=f.next=_,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:r.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:r.shared,callbacks:r.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var kf=!1;function Yo(){if(kf){var t=Ar;if(t!==null)throw t}}function Zo(t,n,a,r){kf=!1;var u=t.updateQueue;es=!1;var f=u.firstBaseUpdate,_=u.lastBaseUpdate,A=u.shared.pending;if(A!==null){u.shared.pending=null;var z=A,Q=z.next;z.next=null,_===null?f=Q:_.next=Q,_=z;var lt=t.alternate;lt!==null&&(lt=lt.updateQueue,A=lt.lastBaseUpdate,A!==_&&(A===null?lt.firstBaseUpdate=Q:A.next=Q,lt.lastBaseUpdate=z))}if(f!==null){var vt=u.baseState;_=0,lt=Q=z=null,A=f;do{var Y=A.lane&-536870913,st=Y!==A.lane;if(st?(Ie&Y)===Y:(r&Y)===Y){Y!==0&&Y===Xs&&(kf=!0),lt!==null&&(lt=lt.next={lane:0,tag:A.tag,payload:A.payload,callback:null,next:null});t:{var Gt=t,jt=A;Y=n;var Ae=a;switch(jt.tag){case 1:if(Gt=jt.payload,typeof Gt=="function"){vt=Gt.call(Ae,vt,Y);break t}vt=Gt;break t;case 3:Gt.flags=Gt.flags&-65537|128;case 0:if(Gt=jt.payload,Y=typeof Gt=="function"?Gt.call(Ae,vt,Y):Gt,Y==null)break t;vt=E({},vt,Y);break t;case 2:es=!0}}Y=A.callback,Y!==null&&(t.flags|=64,st&&(t.flags|=8192),st=u.callbacks,st===null?u.callbacks=[Y]:st.push(Y))}else st={lane:Y,tag:A.tag,payload:A.payload,callback:A.callback,next:null},lt===null?(Q=lt=st,z=vt):lt=lt.next=st,_|=Y;if(A=A.next,A===null){if(A=u.shared.pending,A===null)break;st=A,A=st.next,st.next=null,u.lastBaseUpdate=st,u.shared.pending=null}}while(!0);lt===null&&(z=vt),u.baseState=z,u.firstBaseUpdate=Q,u.lastBaseUpdate=lt,f===null&&(u.shared.lanes=0),cs|=_,t.lanes=_,t.memoizedState=vt}}function Ng(t,n){if(typeof t!="function")throw Error(s(191,t));t.call(n)}function Lg(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Ng(a[t],n)}var as=Le(null),pu=Le(0);function Ug(t,n){t=Oa,$t(pu,t),$t(as,n),Oa=t|n.baseLanes}function Xf(){$t(pu,Oa),$t(as,as.current)}function Wf(){Oa=pu.current,we(as),we(pu)}var Fn=Le(null),Yn=null;function ss(t){var n=t.alternate;$t(Hn,Hn.current&1),$t(Fn,t),Yn===null&&(n===null||as.current!==null||n.memoizedState!==null)&&(Yn=t)}function qf(t){$t(Hn,Hn.current),$t(Fn,t),Yn===null&&(Yn=t)}function Og(t){t.tag===22?($t(Hn,Hn.current),$t(Fn,t),Yn===null&&(Yn=t)):rs()}function rs(){$t(Hn,Hn.current),$t(Fn,Fn.current)}function gi(t){we(Fn),Yn===t&&(Yn=null),we(Hn)}var Hn=Le(0);function Ko(t,n){$t(Fn,Fn.current),$t(Hn,n)}function Yf(t){we(Hn),we(Fn),Yn===t&&(Yn=null)}function mu(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||md(a)||gd(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var Da=0,be=null,tn=null,yn=null,gu=!1,wr=!1,Ks=!1,_u=0,Qo=0,Dr=null,GM=0;function gn(){throw Error(s(321))}function Zf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!mi(t[a],n[a]))return!1;return!0}function Kf(t,n,a,r,u,f){return Da=f,be=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,xt.H=t===null||t.memoizedState===null?_0:v0,Ks=!1,f=a(r,u),Ks=!1,wr&&(f=Ig(n,a,r,u)),Pg(t),f}function Pg(t){xt.H=Tu;var n=tn!==null&&tn.next!==null;if(Da=0,yn=tn=be=null,gu=!1,Qo=0,Dr=null,n)throw Error(s(300));t===null||En||(t=t.dependencies,t!==null&&ou(t)&&(En=!0))}function Ig(t,n,a,r){be=t;var u=0;do{if(wr&&(Dr=null),Qo=0,wr=!1,25<=u)throw Error(s(301));if(u+=1,yn=tn=null,t.updateQueue!=null){var f=t.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}xt.H=KM,f=n(a,r)}while(wr);return f}function VM(){var t=xt.H,n=t.useState()[0];return n=typeof n.then=="function"?Jo(n):n,t=t.useState()[0],(tn!==null?tn.memoizedState:null)!==t&&(be.flags|=1024),n}function Qf(){var t=_u!==0;return _u=0,t}function Jf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function jf(t){if(gu){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}gu=!1}Da=0,yn=tn=be=null,wr=!1,Qo=_u=0,Dr=null}function $n(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return yn===null?be.memoizedState=yn=t:yn=yn.next=t,yn}function vn(){if(tn===null){var t=be.alternate;t=t!==null?t.memoizedState:null}else t=tn.next;var n=yn===null?be.memoizedState:yn.next;if(n!==null)yn=n,tn=t;else{if(t===null)throw be.alternate===null?Error(s(467)):Error(s(310));tn=t,t={memoizedState:tn.memoizedState,baseState:tn.baseState,baseQueue:tn.baseQueue,queue:tn.queue,next:null},yn===null?be.memoizedState=yn=t:yn=yn.next=t}return yn}function vu(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Jo(t){var n=Qo;return Qo+=1,Dr===null&&(Dr=[]),t=Ag(Dr,t,n),n=be,(yn===null?n.memoizedState:yn.next)===null&&(n=n.alternate,xt.H=n===null||n.memoizedState===null?_0:v0),t}function Su(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return Jo(t);if(t.$$typeof===J)return;if(t.$$typeof===et)return Bn(t)}throw Error(s(438,String(t)))}function $f(t){var n=null,a=be.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var r=be.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(n={data:r.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=vu(),be.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),r=0;r<t;r++)a[r]=re;return n.index++,a}function Na(t,n){return typeof n=="function"?n(t):n}function xu(t){var n=vn();return th(n,tn,t)}function th(t,n,a){var r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=a;var u=t.baseQueue,f=r.pending;if(f!==null){if(u!==null){var _=u.next;u.next=f.next,f.next=_}n.baseQueue=u=f,r.pending=null}if(f=t.baseState,u===null)t.memoizedState=f;else{n=u.next;var A=_=null,z=null,Q=n,lt=!1;do{var vt=Q.lane&-536870913;if(vt!==Q.lane?(Ie&vt)===vt:(Da&vt)===vt){var Y=Q.revertLane;if(Y===0)z!==null&&(z=z.next={lane:0,revertLane:0,gesture:null,action:Q.action,hasEagerState:Q.hasEagerState,eagerState:Q.eagerState,next:null}),vt===Xs&&(lt=!0);else if((Da&Y)===Y){Q=Q.next,Y===Xs&&(lt=!0);continue}else vt={lane:0,revertLane:Q.revertLane,gesture:null,action:Q.action,hasEagerState:Q.hasEagerState,eagerState:Q.eagerState,next:null},z===null?(A=z=vt,_=f):z=z.next=vt,be.lanes|=Y,cs|=Y;vt=Q.action,Ks&&a(f,vt),f=Q.hasEagerState?Q.eagerState:a(f,vt)}else Y={lane:vt,revertLane:Q.revertLane,gesture:Q.gesture,action:Q.action,hasEagerState:Q.hasEagerState,eagerState:Q.eagerState,next:null},z===null?(A=z=Y,_=f):z=z.next=Y,be.lanes|=vt,cs|=vt;Q=Q.next}while(Q!==null&&Q!==n);if(z===null?_=f:z.next=A,!mi(f,t.memoizedState)&&(En=!0,lt&&(a=Ar,a!==null)))throw a;t.memoizedState=f,t.baseState=_,t.baseQueue=z,r.lastRenderedState=f}return u===null&&(r.lanes=0),[t.memoizedState,r.dispatch]}function eh(t){var n=vn(),a=n.queue;if(a===null)throw Error(s(311));a.lastRenderedReducer=t;var r=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var _=u=u.next;do f=t(f,_.action),_=_.next;while(_!==u);mi(f,n.memoizedState)||(En=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,r]}function zg(t,n,a){var r=be,u=vn(),f=Ne;if(f){if(a===void 0)throw Error(s(407));a=a()}else a=n();var _=!mi((tn||u).memoizedState,a);if(_&&(u.memoizedState=a,En=!0),u=u.queue,ah(Hg.bind(null,r,u,t),[t]),t=u.getSnapshot!==n||_||yn!==null&&(yn.memoizedState.tag&1)!==0,Nr(t?9:8,{destroy:void 0},Fg.bind(null,r,u,a,n),null),t){if(r.flags|=2048,nn===null)throw Error(s(349));f||(Da&127)!==0||Bg(r,n,a)}return a}function Bg(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=be.updateQueue,n===null?(n=vu(),be.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Fg(t,n,a,r){n.value=a,n.getSnapshot=r,Gg(n)&&Vg(t)}function Hg(t,n,a){return a(function(){Gg(n)&&Vg(t)})}function Gg(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!mi(t,a)}catch{return!0}}function Vg(t){var n=Bs(t,2);n!==null&&ci(n,t,2)}function nh(t){var n=$n();if(typeof t=="function"){var a=t;if(t=a(),Ks){At(!0);try{a()}finally{At(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Na,lastRenderedState:t},n}function kg(t,n,a,r){return t.baseState=a,th(t,tn,typeof r=="function"?r:Na)}function kM(t,n,a,r,u){if(Eu(t))throw Error(s(485));if(t=n.action,t!==null){var f={payload:u,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(_){f.listeners.push(_)}};xt.T!==null?a(!0):f.isTransition=!1,r(f),a=n.pending,a===null?(f.next=n.pending=f,Xg(n,f)):(f.next=a.next,n.pending=a.next=f)}}function Xg(t,n){var a=n.action,r=n.payload,u=t.state;if(n.isTransition){var f=xt.T,_={};_.types=f!==null?f.types:null,xt.T=_;try{var A=a(u,r),z=xt.S;z!==null&&z(_,A),Wg(t,n,A)}catch(Q){ih(t,n,Q)}finally{f!==null&&_.types!==null&&(f.types=_.types),xt.T=f}}else try{f=a(u,r),Wg(t,n,f)}catch(Q){ih(t,n,Q)}}function Wg(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(r){qg(t,n,r)},function(r){return ih(t,n,r)}):qg(t,n,a)}function qg(t,n,a){n.status="fulfilled",n.value=a,Yg(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,Xg(t,a)))}function ih(t,n,a){var r=t.pending;if(t.pending=null,r!==null){r=r.next;do n.status="rejected",n.reason=a,Yg(n),n=n.next;while(n!==r)}t.action=null}function Yg(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function Zg(t,n){return n}function Kg(t,n){if(Ne){var a=nn.formState;if(a!==null){t:{var r=be;if(Ne){if(rn){e:{for(var u=rn,f=Oi;u.nodeType!==8;){if(!f){u=null;break e}if(u=Ii(u.nextSibling),u===null){u=null;break e}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){rn=Ii(u.nextSibling),r=u.data==="F!";break t}}ja(r)}r=!1}r&&(n=a[0])}}return a=$n(),a.memoizedState=a.baseState=n,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Zg,lastRenderedState:n},a.queue=r,a=p0.bind(null,be,r),r.dispatch=a,r=nh(!1),f=uh.bind(null,be,!1,r.queue),r=$n(),u={state:n,dispatch:null,action:t,pending:null},r.queue=u,a=kM.bind(null,be,u,f,a),u.dispatch=a,r.memoizedState=t,[n,a,!1]}function Qg(t){var n=vn();return Jg(n,tn,t)}function Jg(t,n,a){if(n=th(t,n,Zg)[0],t=xu(Na)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var r=Jo(n)}catch(_){throw _===Rr?cu:_}else r=n;n=vn();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(be.flags|=2048,Nr(9,{destroy:void 0},XM.bind(null,u,a),null)),[r,f,t]}function XM(t,n){t.action=n}function jg(t){var n=vn(),a=tn;if(a!==null)return Jg(n,a,t);vn(),n=n.memoizedState,a=vn();var r=a.queue.dispatch;return a.memoizedState=t,[n,r,!1]}function Nr(t,n,a,r){return t={tag:t,create:a,deps:r,inst:n,next:null},n=be.updateQueue,n===null&&(n=vu(),be.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(r=a.next,a.next=t,t.next=r,n.lastEffect=t),t}function $g(){return vn().memoizedState}function Mu(t,n,a,r){var u=$n();be.flags|=t,u.memoizedState=Nr(1|n,{destroy:void 0},a,r===void 0?null:r)}function yu(t,n,a,r){var u=vn();r=r===void 0?null:r;var f=u.memoizedState.inst;tn!==null&&r!==null&&Zf(r,tn.memoizedState.deps)?u.memoizedState=Nr(n,f,a,r):(be.flags|=t,u.memoizedState=Nr(1|n,f,a,r))}function t0(t,n){Mu(8390656,8,t,n)}function ah(t,n){yu(2048,8,t,n)}function WM(t){be.flags|=4;var n=be.updateQueue;if(n===null)n=vu(),be.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function e0(t){var n=vn().memoizedState;return WM({ref:n,nextImpl:t}),function(){if((qe&2)!==0)throw Error(s(440));return n.impl.apply(void 0,arguments)}}function n0(t,n){return yu(4,2,t,n)}function i0(t,n){return yu(4,4,t,n)}function a0(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function s0(t,n,a){a=a!=null?a.concat([t]):null,yu(4,4,a0.bind(null,n,t),a)}function sh(){}function r0(t,n){var a=vn();n=n===void 0?null:n;var r=a.memoizedState;return n!==null&&Zf(n,r[1])?r[0]:(a.memoizedState=[t,n],t)}function o0(t,n){var a=vn();n=n===void 0?null:n;var r=a.memoizedState;if(n!==null&&Zf(n,r[1]))return r[0];if(r=t(),Ks){At(!0);try{t()}finally{At(!1)}}return a.memoizedState=[r,n],r}function rh(t,n,a){return a===void 0||(Da&1073741824)!==0&&(Ie&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=__(),be.lanes|=t,cs|=t,a)}function l0(t,n,a,r){return mi(a,n)?a:as.current!==null?(t=rh(t,a,r),mi(t,n)||(En=!0),t):(Da&106)===0||(Da&1073741824)!==0&&(Ie&261930)===0?(En=!0,t.memoizedState=a):(t=__(),be.lanes|=t,cs|=t,n)}function u0(t,n,a,r,u){var f=kt.p;kt.p=f!==0&&8>f?f:8;var _=xt.T,A={};A.types=_!==null?_.types:null,xt.T=A,uh(t,!1,n,a);try{var z=u(),Q=xt.S;if(Q!==null&&Q(A,z),z!==null&&typeof z=="object"&&typeof z.then=="function"){var lt=HM(z,r);jo(t,n,lt,xi(t))}else jo(t,n,r,xi(t))}catch(vt){jo(t,n,{then:function(){},status:"rejected",reason:vt},xi())}finally{kt.p=f,_!==null&&A.types!==null&&(_.types=A.types),xt.T=_}}function qM(){}function oh(t,n,a,r){if(t.tag!==5)throw Error(s(476));var u=c0(t).queue;u0(t,u,n,Me,a===null?qM:function(){return f0(t),a(r)})}function c0(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:Me,baseState:Me,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Na,lastRenderedState:Me},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Na,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function f0(t){var n=c0(t);n.next===null&&(n=t.alternate.memoizedState),jo(t,n.next.queue,{},xi())}function lh(){return Bn(Qr)}function h0(){return vn().memoizedState}function d0(){return vn().memoizedState}function YM(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=xi();t=ns(a);var r=is(n,t,a);r!==null&&(ci(r,n,a),qo(r,n,a)),n={cache:If()},t.payload=n;return}n=n.return}}function ZM(t,n,a){var r=xi();a={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Eu(t)?m0(n,a):(a=Rf(t,n,a,r),a!==null&&(ci(a,t,r),g0(a,n,r)))}function p0(t,n,a){var r=xi();jo(t,n,a,r)}function jo(t,n,a,r){var u={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(Eu(t))m0(n,u);else{var f=t.alternate;if(t.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var _=n.lastRenderedState,A=f(_,a);if(u.hasEagerState=!0,u.eagerState=A,mi(A,_))return tu(t,n,u,0),nn===null&&$l(),!1}catch{}finally{}if(a=Rf(t,n,u,r),a!==null)return ci(a,t,r),g0(a,n,r),!0}return!1}function uh(t,n,a,r){if(r={lane:2,revertLane:$h(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},Eu(t)){if(n)throw Error(s(479))}else n=Rf(t,a,r,2),n!==null&&ci(n,t,2)}function Eu(t){var n=t.alternate;return t===be||n!==null&&n===be}function m0(t,n){wr=gu=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function g0(t,n,a){if((a&4194048)!==0){var r=n.lanes;r&=t.pendingLanes,a|=r,n.lanes=a,Co(t,a)}}var Tu={readContext:Bn,use:Su,useCallback:gn,useContext:gn,useEffect:gn,useImperativeHandle:gn,useLayoutEffect:gn,useInsertionEffect:gn,useMemo:gn,useReducer:gn,useRef:gn,useState:gn,useDebugValue:gn,useDeferredValue:gn,useTransition:gn,useSyncExternalStore:gn,useId:gn,useHostTransitionStatus:gn,useFormState:gn,useActionState:gn,useOptimistic:gn,useMemoCache:gn,useCacheRefresh:gn,useEffectEvent:gn},_0={readContext:Bn,use:Su,useCallback:function(t,n){return $n().memoizedState=[t,n===void 0?null:n],t},useContext:Bn,useEffect:t0,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,Mu(4194308,4,a0.bind(null,n,t),a)},useLayoutEffect:function(t,n){return Mu(4194308,4,t,n)},useInsertionEffect:function(t,n){Mu(4,2,t,n)},useMemo:function(t,n){var a=$n();n=n===void 0?null:n;var r=t();if(Ks){At(!0);try{t()}finally{At(!1)}}return a.memoizedState=[r,n],r},useReducer:function(t,n,a){var r=$n();if(a!==void 0){var u=a(n);if(Ks){At(!0);try{a(n)}finally{At(!1)}}}else u=n;return r.memoizedState=r.baseState=u,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:u},r.queue=t,t=t.dispatch=ZM.bind(null,be,t),[r.memoizedState,t]},useRef:function(t){var n=$n();return t={current:t},n.memoizedState=t},useState:function(t){t=nh(t);var n=t.queue,a=p0.bind(null,be,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:sh,useDeferredValue:function(t,n){var a=$n();return rh(a,t,n)},useTransition:function(){var t=nh(!1);return t=u0.bind(null,be,t.queue,!0,!1),$n().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var r=be,u=$n();if(Ne){if(a===void 0)throw Error(s(407));a=a()}else{if(a=n(),nn===null)throw Error(s(349));(Ie&127)!==0||Bg(r,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,t0(Hg.bind(null,r,f,t),[t]),r.flags|=2048,Nr(9,{destroy:void 0},Fg.bind(null,r,f,a,n),null),a},useId:function(){var t=$n(),n=nn.identifierPrefix;if(Ne){var a=aa,r=ia;a=(r&~(1<<32-qt(r)-1)).toString(32)+a,n="_"+n+"R_"+a,a=_u++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=GM++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:lh,useFormState:Kg,useActionState:Kg,useOptimistic:function(t){var n=$n();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=uh.bind(null,be,!0,a),a.dispatch=n,[t,n]},useMemoCache:$f,useCacheRefresh:function(){return $n().memoizedState=YM.bind(null,be)},useEffectEvent:function(t){var n=$n(),a={impl:t};return n.memoizedState=a,function(){if((qe&2)!==0)throw Error(s(440));return a.impl.apply(void 0,arguments)}}},v0={readContext:Bn,use:Su,useCallback:r0,useContext:Bn,useEffect:ah,useImperativeHandle:s0,useInsertionEffect:n0,useLayoutEffect:i0,useMemo:o0,useReducer:xu,useRef:$g,useState:function(){return xu(Na)},useDebugValue:sh,useDeferredValue:function(t,n){var a=vn();return l0(a,tn.memoizedState,t,n)},useTransition:function(){var t=xu(Na)[0],n=vn().memoizedState;return[typeof t=="boolean"?t:Jo(t),n]},useSyncExternalStore:zg,useId:h0,useHostTransitionStatus:lh,useFormState:Qg,useActionState:Qg,useOptimistic:function(t,n){var a=vn();return kg(a,tn,t,n)},useMemoCache:$f,useCacheRefresh:d0,useEffectEvent:e0},KM={readContext:Bn,use:Su,useCallback:r0,useContext:Bn,useEffect:ah,useImperativeHandle:s0,useInsertionEffect:n0,useLayoutEffect:i0,useMemo:o0,useReducer:eh,useRef:$g,useState:function(){return eh(Na)},useDebugValue:sh,useDeferredValue:function(t,n){var a=vn();return tn===null?rh(a,t,n):l0(a,tn.memoizedState,t,n)},useTransition:function(){var t=eh(Na)[0],n=vn().memoizedState;return[typeof t=="boolean"?t:Jo(t),n]},useSyncExternalStore:zg,useId:h0,useHostTransitionStatus:lh,useFormState:jg,useActionState:jg,useOptimistic:function(t,n){var a=vn();return tn!==null?kg(a,tn,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:$f,useCacheRefresh:d0,useEffectEvent:e0};function ch(t,n,a,r){n=t.memoizedState,a=a(r,n),a=a==null?n:E({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var fh={enqueueSetState:function(t,n,a){t=t._reactInternals;var r=xi(),u=ns(r);u.payload=n,a!=null&&(u.callback=a),n=is(t,u,r),n!==null&&(ci(n,t,r),qo(n,t,r))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var r=xi(),u=ns(r);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=is(t,u,r),n!==null&&(ci(n,t,r),qo(n,t,r))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=xi(),r=ns(a);r.tag=2,n!=null&&(r.callback=n),n=is(t,r,a),n!==null&&(ci(n,t,a),qo(n,t,a))}};function S0(t,n,a,r,u,f,_){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(r,f,_):n.prototype&&n.prototype.isPureReactComponent?!Bo(a,r)||!Bo(u,f):!0}function x0(t,n,a,r){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,r),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,r),n.state!==t&&fh.enqueueReplaceState(n,n.state,null)}function Qs(t,n){var a=n;if("ref"in n){a={};for(var r in n)r!=="ref"&&(a[r]=n[r])}if(t=t.defaultProps){a===n&&(a=E({},a));for(var u in t)a[u]===void 0&&(a[u]=t[u])}return a}function M0(t){jl(t)}function y0(t){console.error(t)}function E0(t){jl(t)}function bu(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(r){setTimeout(function(){throw r})}}function T0(t,n,a){try{var r=t.onCaughtError;r(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function hh(t,n,a){return a=ns(a),a.tag=3,a.payload={element:null},a.callback=function(){bu(t,n)},a}function b0(t){return t=ns(t),t.tag=3,t}function A0(t,n,a,r){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=r.value;t.payload=function(){return u(f)},t.callback=function(){T0(n,a,r)}}var _=a.stateNode;_!==null&&typeof _.componentDidCatch=="function"&&(t.callback=function(){T0(n,a,r),typeof u!="function"&&(fs===null?fs=new Set([this]):fs.add(this));var A=r.stack;this.componentDidCatch(r.value,{componentStack:A!==null?A:""})})}function QM(t,n,a,r,u){if(a.flags|=32768,r!==null&&typeof r=="object"&&typeof r.then=="function"){if(n=a.alternate,n!==null&&Vs(n,a,u,!0),a=Fn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Yn===null?qu():a.alternate===null&&_n===0&&(_n=3),a.flags&=-257,a.flags|=65536,a.lanes=u,r===fu?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([r]):n.add(r),Qh(t,r,u)),!1;case 22:return a.flags|=65536,r===fu?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([r])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([r]):a.add(r)),Qh(t,r,u)),!1}throw Error(s(435,a.tag))}return Qh(t,r,u),qu(),!1}if(Ne)return n=Fn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,r!==Lf&&(t=Error(s(422),{cause:r}),Go(Ni(t,a)))):(r!==Lf&&(n=Error(s(423),{cause:r}),Go(Ni(n,a))),t=t.current.alternate,t.flags|=65536,u&=-u,t.lanes|=u,r=Ni(r,a),u=hh(t.stateNode,r,u),Vf(t,u),_n!==4&&(_n=2)),!1;var f=Error(s(520),{cause:r});if(f=Ni(f,a),rl===null?rl=[f]:rl.push(f),_n!==4&&(_n=2),n===null)return!0;r=Ni(r,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=u&-u,a.lanes|=t,t=hh(a.stateNode,r,t),Vf(a,t),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(fs===null||!fs.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=b0(u),A0(u,t,a,r),Vf(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var dh=Error(s(461)),En=!1;function Rn(t,n,a,r){n.child=t===null?Dg(n,null,a,r):Zs(n,t.child,a,r)}function R0(t,n,a,r,u){a=a.render;var f=n.ref;if("ref"in r){var _={};for(var A in r)A!=="ref"&&(_[A]=r[A])}else _=r;return ks(n),r=Kf(t,n,a,_,f,u),A=Qf(),t!==null&&!En?(Jf(t,n,u),La(t,n,u)):(Ne&&A&&au(n),n.flags|=1,Rn(t,n,r,u),n.child)}function C0(t,n,a,r,u){if(t===null){var f=a.type;return typeof f=="function"&&!Cf(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,w0(t,n,f,r,u)):(t=nu(a.type,null,r,n,n.mode,u),t.ref=n.ref,t.return=n,n.child=t)}if(f=t.child,!Mh(t,u)){var _=f.memoizedProps;if(a=a.compare,a=a!==null?a:Bo,a(_,r)&&t.ref===n.ref)return La(t,n,u)}return n.flags|=1,t=Aa(f,r),t.ref=n.ref,t.return=n,n.child=t}function w0(t,n,a,r,u){if(t!==null){var f=t.memoizedProps;if(Bo(f,r)&&t.ref===n.ref)if(En=!1,n.pendingProps=r=f,Mh(t,u))(t.flags&131072)!==0&&(En=!0);else return n.lanes=t.lanes,La(t,n,u)}return ph(t,n,a,r,u)}function D0(t,n,a,r){var u=r.children,f=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,t!==null){for(r=n.child=t.child,u=0;r!==null;)u=u|r.lanes|r.childLanes,r=r.sibling;r=u&~f}else r=0,n.child=null;return N0(t,n,f,a,r)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&uu(n,f!==null?f.cachePool:null),f!==null?Ug(n,f):Xf(),Og(n);else return r=n.lanes=536870912,N0(t,n,f!==null?f.baseLanes|a:a,a,r)}else f!==null?(uu(n,f.cachePool),Ug(n,f),rs(),n.memoizedState=null):(t!==null&&uu(n,null),Xf(),rs());return Rn(t,n,u,a),n.child}function $o(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function N0(t,n,a,r,u){var f=Bf();return f=f===null?null:{parent:Mn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},t!==null&&uu(n,null),Xf(),Og(n),t!==null&&Vs(t,n,r,!0),n.childLanes=u,null}function Au(t,n){return n=Ru({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function L0(t,n,a){return Zs(n,t.child,null,a),t=Au(n,n.pendingProps),t.flags|=2,gi(n),n.memoizedState=null,t}function JM(t,n,a){var r=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(Ne){if(r.mode==="hidden")return t=Au(n,r),n.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},$o(null,t);if(qf(n),(t=rn)?(t=av(t,Oi),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Qa!==null?{id:ia,overflow:aa}:null,retryLane:536870912,hydrationErrors:null},a=mg(t),a.return=n,n.child=a,Ln=n,rn=null)):t=null,t===null)throw ja(n);return n.lanes=536870912,null}return Au(n,r)}var f=t.memoizedState;if(f!==null){var _=f.dehydrated;if(qf(n),u)if(n.flags&256)n.flags&=-257,n=L0(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(s(558));else if(En||Vs(t,n,a,!1),u=(a&t.childLanes)!==0,En||u){if(as.current===null){if(r=nn,r!==null&&(_=Ya(r,a),_!==0&&_!==f.retryLane))throw f.retryLane=_,Bs(t,_),ci(r,t,_),dh;qu()}n=L0(t,n,a)}else t=f.treeContext,rn=Ii(_.nextSibling),Ln=n,Ne=!0,Ja=null,Oi=!1,t!==null&&vg(n,t),n=Au(n,r),n.flags|=134221824;return n}return t=Aa(t.child,{mode:r.mode,children:r.children}),t.ref=n.ref,n.child=t,t.return=n,t}function Lr(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(s(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function ph(t,n,a,r,u){return ks(n),a=Kf(t,n,a,r,void 0,u),r=Qf(),t!==null&&!En?(Jf(t,n,u),La(t,n,u)):(Ne&&r&&au(n),n.flags|=1,Rn(t,n,a,u),n.child)}function U0(t,n,a,r,u,f){return ks(n),n.updateQueue=null,a=Ig(n,r,a,u),Pg(t),r=Qf(),t!==null&&!En?(Jf(t,n,f),La(t,n,f)):(Ne&&r&&au(n),n.flags|=1,Rn(t,n,a,f),n.child)}function O0(t,n,a,r,u){if(ks(n),n.stateNode===null){var f=yr,_=a.contextType;typeof _=="object"&&_!==null&&(f=Bn(_)),f=new a(r,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=fh,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=r,f.state=n.memoizedState,f.refs={},Hf(n),_=a.contextType,f.context=typeof _=="object"&&_!==null?Bn(_):yr,f.state=n.memoizedState,_=a.getDerivedStateFromProps,typeof _=="function"&&(ch(n,a,_,r),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(_=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),_!==f.state&&fh.enqueueReplaceState(f,f.state,null),Zo(n,r,f,u),Yo(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!0}else if(t===null){f=n.stateNode;var A=n.memoizedProps,z=Qs(a,A);f.props=z;var Q=f.context,lt=a.contextType;_=yr,typeof lt=="object"&&lt!==null&&(_=Bn(lt));var vt=a.getDerivedStateFromProps;lt=typeof vt=="function"||typeof f.getSnapshotBeforeUpdate=="function",A=n.pendingProps!==A,lt||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(A||Q!==_)&&x0(n,f,r,_),es=!1;var Y=n.memoizedState;f.state=Y,Zo(n,r,f,u),Yo(),Q=n.memoizedState,A||Y!==Q||es?(typeof vt=="function"&&(ch(n,a,vt,r),Q=n.memoizedState),(z=es||S0(n,a,z,r,Y,Q,_))?(lt||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=Q),f.props=r,f.state=Q,f.context=_,r=z):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!1)}else{f=n.stateNode,Gf(t,n),_=n.memoizedProps,lt=Qs(a,_),f.props=lt,vt=n.pendingProps,Y=f.context,Q=a.contextType,z=yr,typeof Q=="object"&&Q!==null&&(z=Bn(Q)),A=a.getDerivedStateFromProps,(Q=typeof A=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(_!==vt||Y!==z)&&x0(n,f,r,z),es=!1,Y=n.memoizedState,f.state=Y,Zo(n,r,f,u),Yo();var st=n.memoizedState;_!==vt||Y!==st||es||t!==null&&t.dependencies!==null&&ou(t.dependencies)?(typeof A=="function"&&(ch(n,a,A,r),st=n.memoizedState),(lt=es||S0(n,a,lt,r,Y,st,z)||t!==null&&t.dependencies!==null&&ou(t.dependencies))?(Q||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(r,st,z),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(r,st,z)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&Y===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&Y===t.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=st),f.props=r,f.state=st,f.context=z,r=lt):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&Y===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&Y===t.memoizedState||(n.flags|=1024),r=!1)}return f=r,Lr(t,n),r=(n.flags&128)!==0,f||r?(f=n.stateNode,a=r&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,t!==null&&r?(n.child=Zs(n,t.child,null,u),n.child=Zs(n,null,a,u)):Rn(t,n,a,u),n.memoizedState=f.state,t=n.child):t=La(t,n,u),t}function P0(t,n,a,r){return Hs(),n.flags|=256,Rn(t,n,a,r),n.child}var mh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function gh(t){return{baseLanes:t,cachePool:Tg()}}function _h(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=Si),t}function I0(t,n,a){var r=n.pendingProps,u=!1,f=(n.flags&128)!==0,_;if((_=f)||(_=t!==null&&t.memoizedState===null?!1:(Hn.current&2)!==0),_&&(u=!0,n.flags&=-129),_=(n.flags&32)!==0,n.flags&=-33,t===null){if(Ne){if(u?ss(n):rs(),(t=rn)?(t=av(t,Oi),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Qa!==null?{id:ia,overflow:aa}:null,retryLane:536870912,hydrationErrors:null},a=mg(t),a.return=n,n.child=a,Ln=n,rn=null)):t=null,t===null)throw ja(n);return gd(t)?n.lanes=32:n.lanes=536870912,null}return f=r.children,r=r.fallback,u?(rs(),u=n.mode,f=Ru({mode:"hidden",children:f},u),r=Fs(r,u,a,null),f.return=n,r.return=n,f.sibling=r,n.child=f,r=n.child,r.memoizedState=gh(a),r.childLanes=_h(t,_,a),n.memoizedState=mh,$o(null,r)):(ss(n),vh(n,f))}var A=t.memoizedState;if(A!==null){var z=A.dehydrated;if(z!==null)return jM(t,n,f,_,r,z,A,a)}return u?(rs(),u=r.fallback,f=n.mode,A=t.child,z=A.sibling,r=Aa(A,{mode:"hidden",children:r.children}),r.subtreeFlags=A.subtreeFlags&1206910976,z!==null?u=Aa(z,u):(u=Fs(u,f,a,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,$o(null,r),r=n.child,u=t.child.memoizedState,u===null?u=gh(a):(f=u.cachePool,f!==null?(A=Mn._currentValue,f=f.parent!==A?{parent:A,pool:A}:f):f=Tg(),u={baseLanes:u.baseLanes|a,cachePool:f}),r.memoizedState=u,r.childLanes=_h(t,_,a),n.memoizedState=mh,$o(t.child,r)):(ss(n),a=t.child,t=a.sibling,a=Aa(a,{mode:"visible",children:r.children}),a.return=n,a.sibling=null,t!==null&&(_=n.deletions,_===null?(n.deletions=[t],n.flags|=16):_.push(t)),n.child=a,n.memoizedState=null,a)}function vh(t,n){return n=Ru({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function Ru(t,n){return t=ri(22,t,null,n),t.lanes=0,t}function Cu(t,n,a){return Zs(n,t.child,null,a),t=vh(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function jM(t,n,a,r,u,f,_,A){if(a)return n.flags&256?(ss(n),n.flags&=-257,Cu(t,n,A)):n.memoizedState!==null?(rs(),n.child=t.child,n.flags|=128,null):(rs(),f=u.fallback,_=n.mode,u=Ru({mode:"visible",children:u.children},_),f=Fs(f,_,A,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,Zs(n,t.child,null,A),u=n.child,u.memoizedState=gh(A),u.childLanes=_h(t,r,A),n.memoizedState=mh,$o(null,u));if(ss(n),gd(f)){if(r=f.nextSibling&&f.nextSibling.dataset,r)var z=r.dgst;return r=z,r!==""&&(u=Error(s(419)),u.stack="",u.digest=r,Go({value:u,source:null,stack:null})),Cu(t,n,A)}if(En||Vs(t,n,A,!1),r=(A&t.childLanes)!==0,En||r){if(as.current!==null)return Cu(t,n,A);if(r=nn,r!==null&&(u=Ya(r,A),u!==0&&u!==_.retryLane))throw _.retryLane=u,Bs(t,u),ci(r,t,u),dh;return md(f)||qu(),Cu(t,n,A)}return md(f)?(n.flags|=192,n.child=t.child,null):(t=_.treeContext,rn=Ii(f.nextSibling),Ln=n,Ne=!0,Ja=null,Oi=!1,t!==null&&vg(n,t),n=vh(n,u.children),n.flags|=134221824,n)}function z0(t,n,a){t.lanes|=n;var r=t.alternate;r!==null&&(r.lanes|=n),ru(t.return,n,a)}function B0(t){for(var n=null;t!==null;){var a=t.alternate;a!==null&&mu(a)===null&&(n=t),t=t.sibling}return n}function wu(t,n,a,r,u,f){var _=t.memoizedState;_===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:a,tailMode:u,treeForkCount:f}:(_.isBackwards=n,_.rendering=null,_.renderingStartTime=0,_.last=r,_.tail=a,_.tailMode=u,_.treeForkCount=f)}function Sh(t){var n=t.child;for(t.child=null;n!==null;){var a=n.sibling;n.sibling=t.child,t.child=n,n=a}}function xh(t,n,a){var r=n.pendingProps,u=r.revealOrder,f=r.tail;r=r.children;var _=Hn.current;if(n.flags&128)return Ko(n,_),null;var A=(_&2)!==0;if(A?(_=_&1|2,n.flags|=128):_&=1,Ko(n,_),u==="backwards"&&t!==null?(Sh(t),Rn(t,n,r,a),Sh(t)):Rn(t,n,r,a),r=Ne?Ho:0,!A&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&z0(t,a,n);else if(t.tag===19)z0(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(u){case"backwards":a=B0(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,Sh(n)),wu(n,!0,u,null,f,r);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(t=u.alternate,t!==null&&mu(t)===null){n.child=u;break}t=u.sibling,u.sibling=a,a=u,u=t}wu(n,!0,a,null,f,r);break;case"together":wu(n,!1,null,null,void 0,r);break;case"independent":n.memoizedState=null;break;default:a=B0(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),wu(n,!1,u,a,f,r)}return n.child}function F0(t,n,a){var r=n.pendingProps;return $a(n,n.type,r.value),Rn(t,n,r.children,a),n.child}function La(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),cs|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(Vs(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(s(153));if(n.child!==null){for(t=n.child,a=Aa(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=Aa(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function Mh(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&ou(t)))}function $M(t,n,a){switch(n.tag){case 3:ue(n,n.stateNode.containerInfo),$a(n,Mn,t.memoizedState.cache),Hs();break;case 27:case 5:Ft(n);break;case 4:ue(n,n.stateNode.containerInfo);break;case 10:$a(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,qf(n),null;break;case 13:var r=n.memoizedState;if(r!==null){if(r.dehydrated!==null)return ss(n),n.flags|=128,null;r=Vs(t,n,a,!1);var u=n.child.childLanes;return r||(a&u)!==0?I0(t,n,a):(ss(n),t=La(t,n,a),t!==null?t.sibling:null)}ss(n);break;case 19:if(n.flags&128)return xh(t,n,a);if(u=(t.flags&128)!==0,r=(a&n.childLanes)!==0,r||(Vs(t,n,a,!1),r=(a&n.childLanes)!==0),u){if(r)return xh(t,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),Ko(n,Hn.current),r)break;return null;case 22:return n.lanes=0,D0(t,n,a,n.pendingProps);case 24:$a(n,Mn,t.memoizedState.cache)}return La(t,n,a)}function H0(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)En=!0;else{if(!Mh(t,a)&&(n.flags&128)===0)return En=!1,$M(t,n,a);En=(t.flags&131072)!==0}else En=!1,Ne&&(n.flags&1048576)!==0&&_g(n,Ho,n.index);switch(n.lanes=0,n.tag){case 16:t:{var r=n.pendingProps;if(t=qs(n.elementType),n.type=t,typeof t=="function")Cf(t)?(r=Qs(t,r),n.tag=1,n=O0(null,n,t,r,a)):(n.tag=0,n=ph(null,n,t,r,a));else{if(t!=null){var u=t.$$typeof;if(u===q){n.tag=11,n=R0(null,n,t,r,a);break t}else if(u===it){n.tag=14,n=C0(null,n,t,r,a);break t}else if(u===et){n.tag=10,n.type=t,n=F0(null,n,a);break t}}throw n=Vt(t)||t,Error(s(306,n,""))}}return n;case 0:return ph(t,n,n.type,n.pendingProps,a);case 1:return r=n.type,u=Qs(r,n.pendingProps),O0(t,n,r,u,a);case 3:t:{if(ue(n,n.stateNode.containerInfo),t===null)throw Error(s(387));r=n.pendingProps;var f=n.memoizedState;u=f.element,Gf(t,n),Zo(n,r,null,a);var _=n.memoizedState;if(r=_.cache,$a(n,Mn,r),r!==f.cache&&Pf(n,[Mn],a,!0),Yo(),r=_.element,f.isDehydrated)if(f={element:r,isDehydrated:!1,cache:_.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=P0(t,n,r,a);break t}else if(r!==u){u=Ni(Error(s(424)),n),Go(u),n=P0(t,n,r,a);break t}else{switch(t=n.stateNode.containerInfo,t.nodeType){case 9:t=t.body;break;default:t=t.nodeName==="HTML"?t.ownerDocument.body:t}for(rn=Ii(t.firstChild),Ln=n,Ne=!0,Ja=null,Oi=!0,a=Dg(n,null,r,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(Hs(),r===u){n=La(t,n,a);break t}Rn(t,n,r,a)}n=n.child}return n;case 26:return Lr(t,n),t===null?(a=fv(n.type,null,n.pendingProps,null))?n.memoizedState=a:Ne||(n.stateNode=X_(n.type,n.pendingProps,Mt.current,n)):n.memoizedState=fv(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return Ft(n),t===null&&Ne&&(r=n.stateNode=ov(n.type,n.pendingProps,Mt.current),Ln=n,Oi=!0,u=rn,ps(n.type)?(_d=u,rn=Ii(r.firstChild)):rn=u),Rn(t,n,n.pendingProps.children,a),Lr(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&Ne&&((u=r=rn)&&(r=Yy(r,n.type,n.pendingProps,Oi),r!==null?(n.stateNode=r,Ln=n,rn=Ii(r.firstChild),Oi=!1,u=!0):u=!1),u||ja(n)),Ft(n),u=n.type,f=n.pendingProps,_=t!==null?t.memoizedProps:null,r=f.children,ld(u,f)?r=null:_!==null&&ld(u,_)&&(n.flags|=32),n.memoizedState!==null&&(u=Kf(t,n,VM,null,null,a),Qr._currentValue=u),Lr(t,n),Rn(t,n,r,a),n.child;case 6:return t===null&&Ne&&((t=a=rn)&&(a=Zy(a,n.pendingProps,Oi),a!==null?(n.stateNode=a,Ln=n,rn=null,t=!0):t=!1),t||ja(n)),null;case 13:return I0(t,n,a);case 4:return ue(n,n.stateNode.containerInfo),r=n.pendingProps,t===null?n.child=Zs(n,null,r,a):Rn(t,n,r,a),n.child;case 11:return R0(t,n,n.type,n.pendingProps,a);case 7:return r=n.pendingProps,Lr(t,n),Rn(t,n,r,a),n.child;case 8:return Rn(t,n,n.pendingProps.children,a),n.child;case 12:return Rn(t,n,n.pendingProps.children,a),n.child;case 10:return F0(t,n,a);case 9:return u=n.type._context,r=n.pendingProps.children,ks(n),u=Bn(u),r=r(u),n.flags|=1,Rn(t,n,r,a),n.child;case 14:return C0(t,n,n.type,n.pendingProps,a);case 15:return w0(t,n,n.type,n.pendingProps,a);case 19:return xh(t,n,a);case 31:return JM(t,n,a);case 22:return D0(t,n,a,n.pendingProps);case 24:return ks(n),r=Bn(Mn),t===null?(u=Bf(),u===null&&(u=nn,f=If(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:r,cache:u},Hf(n),$a(n,Mn,u)):((t.lanes&a)!==0&&(Gf(t,n),Zo(n,null,null,a),Yo()),u=t.memoizedState,f=n.memoizedState,u.parent!==r?(u={parent:r,cache:r},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),$a(n,Mn,r)):(r=f.cache,$a(n,Mn,r),r!==u.cache&&Pf(n,[Mn],a,!0))),Rn(t,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),r=n.pendingProps,r.name!=null&&r.name!=="auto"?n.flags|=t===null?18882560:18874368:Ne&&au(n),t!==null&&t.memoizedProps.name!==r.name?n.flags|=4194816:Lr(t,n),Rn(t,n,r.children,a),n.child;case 29:throw n.pendingProps}throw Error(s(156,n.tag))}function Ua(t){t.flags|=4}function yh(t,n,a,r,u){var f;if((f=(t.mode&32)!==0)&&(f=a===null?mv(n,r):mv(n,r)&&(r.src!==a.src||r.srcSet!==a.srcSet)),f){if(t.flags|=16777216,(u&335544128)===u)if(t.stateNode.complete)t.flags|=8192;else if(M_())t.flags|=8192;else throw Ys=fu,Ff}else t.flags&=-16777217}function G0(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!gv(n))if(M_())t.flags|=8192;else throw Ys=fu,Ff}function Du(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?qa():536870912,t.lanes|=n,zr|=n)}function tl(t,n){if(!Ne)switch(t.tailMode){case"visible":break;case"collapsed":for(var a=t.tail,r=null;a!==null;)a.alternate!==null&&(r=a),a=a.sibling;r===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:r.sibling=null;break;default:for(n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null}}function on(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,r=0;if(n)for(var u=t.child;u!==null;)a|=u.lanes|u.childLanes,r|=u.subtreeFlags&1206910976,r|=u.flags&1206910976,u.return=t,u=u.sibling;else for(u=t.child;u!==null;)a|=u.lanes|u.childLanes,r|=u.subtreeFlags,r|=u.flags,u.return=t,u=u.sibling;return t.subtreeFlags|=r,t.childLanes=a,n}function ty(t,n,a){var r=n.pendingProps;switch(Nf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return on(n),null;case 1:return on(n),null;case 3:return a=n.stateNode,r=null,t!==null&&(r=t.memoizedState.cache),n.memoizedState.cache!==r&&(n.flags|=2048),wa(Mn),B(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(br(n)?Ua(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Uf())),on(n),null;case 26:var u=n.type,f=n.memoizedState;return t===null?(Ua(n),f!==null?(on(n),G0(n,f)):(on(n),yh(n,u,null,r,a))):f?f!==t.memoizedState?(Ua(n),on(n),G0(n,f)):(on(n),n.flags&=-16777217):(t=t.memoizedProps,t!==r&&Ua(n),on(n),yh(n,u,t,r,a)),null;case 27:if(te(n),a=Mt.current,u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==r&&Ua(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return on(n),n.subtreeFlags&=-33554433,null}t=un.current,br(n)?Sg(n):(t=ov(u,r,a),n.stateNode=t,Ua(n))}return on(n),n.subtreeFlags&=-33554433,null;case 5:if(te(n),u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==r&&Ua(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return on(n),n.subtreeFlags&=-33554433,null}if(f=un.current,br(n))Sg(n);else{var _=fl(Mt.current);switch(f){case 1:f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=_.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof r.is=="string"?_.createElement("select",{is:r.is}):_.createElement("select"),r.multiple?f.multiple=!0:r.size&&(f.size=r.size);break;default:f=typeof r.is=="string"?_.createElement(u,{is:r.is}):_.createElement(u)}}f[An]=n,f[zn]=r;t:for(_=n.child;_!==null;){if(_.tag===5||_.tag===6)f.appendChild(_.stateNode);else if(_.tag!==4&&_.tag!==27&&_.child!==null){_.child.return=_,_=_.child;continue}if(_===n)break t;for(;_.sibling===null;){if(_.return===null||_.return===n)break t;_=_.return}_.sibling.return=_.return,_=_.sibling}n.stateNode=f;t:switch(Vn(f,u,r),u){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break t;case"img":r=!0;break t;default:r=!1}r&&Ua(n)}}return on(n),n.subtreeFlags&=-33554433,yh(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==r&&Ua(n);else{if(typeof r!="string"&&n.stateNode===null)throw Error(s(166));if(t=Mt.current,br(n)){if(t=n.stateNode,a=n.memoizedProps,r=null,u=Ln,u!==null)switch(u.tag){case 27:case 5:r=u.memoizedProps}t[An]=n,t=!!(t.nodeValue===a||r!==null&&r.suppressHydrationWarning===!0||H_(t.nodeValue,a)),t||ja(n,!0)}else t=fl(t).createTextNode(r),t[An]=n,n.stateNode=t}return on(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(r=br(n),a!==null){if(t===null){if(!r)throw Error(s(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(557));t[An]=n}else Hs(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;on(n),t=!1}else a=Uf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(gi(n),n):(gi(n),null);if((n.flags&128)!==0)throw Error(s(558))}return on(n),null;case 13:if(r=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(u=br(n),r!==null&&r.dehydrated!==null){if(t===null){if(!u)throw Error(s(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[An]=n}else Hs(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;on(n),u=!1}else u=Uf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?(gi(n),n):(gi(n),null)}return gi(n),(n.flags&128)!==0?(n.lanes=a,n):(a=r!==null,t=t!==null&&t.memoizedState!==null,a&&(r=n.child,u=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(u=r.alternate.memoizedState.cachePool.pool),f=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(f=r.memoizedState.cachePool.pool),f!==u&&(r.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),Du(n,n.updateQueue),on(n),null);case 4:return B(),t===null&&id(n.stateNode.containerInfo),n.flags|=67108864,on(n),null;case 10:return wa(n.type),on(n),null;case 19:if(Yf(n),r=n.memoizedState,r===null)return on(n),null;if(u=(n.flags&128)!==0,f=r.rendering,f===null)if(u)tl(r,!1);else{if(_n!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(f=mu(t),f!==null){for(n.flags|=128,tl(r,!1),t=f.updateQueue,n.updateQueue=t,Du(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)pg(a,t),a=a.sibling;return Ko(n,Hn.current&1|2),Ne&&Ra(n,r.treeForkCount),n.child}t=t.sibling}r.tail!==null&&ot()>Vu&&(n.flags|=128,u=!0,tl(r,!1),n.lanes=4194304)}else{if(!u)if(t=mu(f),t!==null){if(n.flags|=128,u=!0,t=t.updateQueue,n.updateQueue=t,Du(n,t),tl(r,!0),r.tail===null&&r.tailMode!=="collapsed"&&r.tailMode!=="visible"&&!f.alternate&&!Ne)return on(n),null}else 2*ot()-r.renderingStartTime>Vu&&a!==536870912&&(n.flags|=128,u=!0,tl(r,!1),n.lanes=4194304);r.isBackwards?(f.sibling=n.child,n.child=f):(t=r.last,t!==null?t.sibling=f:n.child=f,r.last=f)}if(r.tail!==null){t=r.tail;t:{for(a=t;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return r.rendering=t,r.tail=t.sibling,r.renderingStartTime=ot(),t.sibling=null,f=Hn.current,f=u?f&1|2:f&1,r.tailMode==="visible"||r.tailMode==="collapsed"||!a||Ne?Ko(n,f):(a=f,$t(Fn,n),$t(Hn,a),Yn===null&&(Yn=n)),Ne&&Ra(n,r.treeForkCount),t}return on(n),null;case 22:case 23:return gi(n),Wf(),r=n.memoizedState!==null,t!==null?t.memoizedState!==null!==r&&(n.flags|=8192):r&&(n.flags|=8192),r?(a&536870912)!==0&&(n.flags&128)===0&&(on(n),n.subtreeFlags&6&&(n.flags|=8192)):on(n),a=n.updateQueue,a!==null&&Du(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),r=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(r=n.memoizedState.cachePool.pool),r!==a&&(n.flags|=2048),t!==null&&we(Ws),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),wa(Mn),on(n),null;case 25:return null;case 30:return n.flags|=33554432,on(n),null}throw Error(s(156,n.tag))}function ey(t,n){switch(Nf(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return wa(Mn),B(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return te(n),null;case 31:if(n.memoizedState!==null){if(gi(n),n.alternate===null)throw Error(s(340));Hs()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(gi(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(s(340));Hs()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return Yf(n),t=n.flags,t&65536?(n.flags=t&-65537|128,t=n.memoizedState,t!==null&&(t.rendering=null,t.tail=null),n.flags|=4,n):null;case 4:return B(),null;case 10:return wa(n.type),null;case 22:case 23:return gi(n),Wf(),t!==null&&we(Ws),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return wa(Mn),null;case 25:return null;default:return null}}function V0(t,n){switch(Nf(n),n.tag){case 3:wa(Mn),B();break;case 26:case 27:case 5:te(n);break;case 4:B();break;case 31:n.memoizedState!==null&&gi(n);break;case 13:gi(n);break;case 19:Yf(n);break;case 10:wa(n.type);break;case 22:case 23:gi(n),Wf(),t!==null&&we(Ws);break;case 24:wa(Mn)}}function el(t,n){try{var a=n.updateQueue,r=a!==null?a.lastEffect:null;if(r!==null){var u=r.next;a=u;do{if((a.tag&t)===t){r=void 0;var f=a.create,_=a.inst;r=f(),_.destroy=r}a=a.next}while(a!==u)}}catch(A){Je(n,n.return,A)}}function os(t,n,a){try{var r=n.updateQueue,u=r!==null?r.lastEffect:null;if(u!==null){var f=u.next;r=f;do{if((r.tag&t)===t){var _=r.inst,A=_.destroy;if(A!==void 0){_.destroy=void 0,u=n;var z=a,Q=A;try{Q()}catch(lt){Je(u,z,lt)}}}r=r.next}while(r!==f)}}catch(lt){Je(n,n.return,lt)}}function k0(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Lg(n,a)}catch(r){Je(t,t.return,r)}}}function X0(t,n,a){a.props=Qs(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(r){Je(t,n,r)}}function sa(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var r=t.stateNode;break;case 30:var u=t.stateNode,f=Ta(t.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=J_(f)),r=u.ref;break;case 7:if(t.stateNode===null){var _=new Mi(t);g(t.child,!1,Wy,_,void 0,void 0),t.stateNode=_}r=t.stateNode;break;default:r=t.stateNode}typeof a=="function"?t.refCleanup=a(r):a.current=r}}catch(A){Je(t,n,A)}}function Gn(t,n){var a=t.ref,r=t.refCleanup;if(a!==null)if(typeof r=="function")try{r()}catch(u){Je(t,n,u)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){Je(t,n,u)}else a.current=null}function Nu(t,n){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&n!==null)for(var a=0;a<n.length;a++)iv(t.stateNode,n[a])}function W0(t){for(var n=t.return;n!==null&&(Th(n)&&iv(t.stateNode,n.stateNode),!Eh(n));)n=n.return}function nl(t){for(var n=t.return;n!==null&&(Th(n)&&qy(t.stateNode,n.stateNode),!Eh(n));)n=n.return}function Eh(t){return t.tag===5||t.tag===3||t.tag===27}function Th(t){return t&&t.tag===7&&t.stateNode!==null}function bh(t){var n=t.type,a=t.memoizedProps,r=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&r.focus();break t;case"img":a.src?r.src=a.src:a.srcSet&&(r.srcset=a.srcSet)}}catch(u){Je(t,t.return,u)}}function Ah(t,n,a){try{var r=t.stateNode;Ry(r,t.type,a,n),r[zn]=n}catch(u){Je(t,t.return,u)}}function q0(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&ps(t.type)||t.tag===4}function Rh(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||q0(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&ps(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function Ch(t,n,a,r){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=na)),Nu(t,r),me=!0;else if(u!==4&&(u===27&&(Nu(t,r),r=null,ps(t.type)&&(a=t.stateNode,n=null)),t=t.child,t!==null))for(Ch(t,n,a,r),t=t.sibling;t!==null;)Ch(t,n,a,r),t=t.sibling}function Lu(t,n,a,r){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?a.insertBefore(u,n):a.appendChild(u),Nu(t,r),me=!0;else if(u!==4&&(u===27&&(Nu(t,r),r=null,ps(t.type)&&(a=t.stateNode)),t=t.child,t!==null))for(Lu(t,n,a,r),t=t.sibling;t!==null;)Lu(t,n,a,r),t=t.sibling}function Y0(t){var n=t.stateNode,a=t.memoizedProps;try{for(var r=t.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Vn(n,r,a),n[An]=t,n[zn]=a}catch(f){Je(t,t.return,f)}}var Uu=!1,_i=null;function Z0(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(Uu=!0)}var ra=null;function K0(){var t=ra;return ra=null,t}var oi=0;function Ur(t,n,a,r,u){return oi=0,Q0(t.child,n,a,r,u)}function Q0(t,n,a,r,u){for(var f=!1;t!==null;){if(t.tag===5){var _=t.stateNode;if(r!==null){var A=fd(_);r.push(A),A.view&&(f=!0)}else f||fd(_).view&&(f=!0);Uu=!0,K_(_,oi===0?n:n+"_"+oi,a),oi++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&u||Q0(t.child,n,a,r,u)&&(f=!0));t=t.sibling}return f}function oa(t,n){for(;t!==null;)t.tag===5?Q_(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&n||oa(t.child,n)),t=t.sibling}function Ou(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(Ou(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var n=t.memoizedProps;if(n.name==null||n.name==="auto")throw Error(s(544));var a=n.name;n=ba(n.default,n.share),n!=="none"&&(Ur(t,a,n,null,!1)||oa(t.child,!1))}t=t.sibling}}function wh(t,n){if(t.tag===30){var a=t.stateNode,r=t.memoizedProps,u=Ta(r,a),f=ba(r.default,a.paired?r.share:r.enter);f!=="none"?Ur(t,u,f,null,!1)?(Ou(t),a.paired||n||Gr(t,r.onEnter)):oa(t.child,!1):Ou(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)wh(t,n),t=t.sibling;else Ou(t)}function Dh(t){if(_i!==null&&_i.size!==0){var n=_i;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var a=t.memoizedProps,r=a.name;if(r!=null&&r!=="auto"){var u=n.get(r);if(u!==void 0){var f=ba(a.default,a.share);if(f!=="none"&&(Ur(t,r,f,null,!1)?(f=t.stateNode,u.paired=f,f.paired=u,Gr(t,a.onShare)):oa(t.child,!1)),n.delete(r),n.size===0)break}}}Dh(t)}t=t.sibling}}}function Nh(t){if(t.tag===30){var n=t.memoizedProps,a=Ta(n,t.stateNode),r=_i!==null?_i.get(a):void 0,u=ba(n.default,r!==void 0?n.share:n.exit);u!=="none"&&(Ur(t,a,u,null,!1)?r!==void 0?(u=t.stateNode,r.paired=u,u.paired=r,_i.delete(a),Gr(t,n.onShare)):Gr(t,n.onExit):oa(t.child,!1)),_i!==null&&Dh(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Nh(t),t=t.sibling;else _i!==null&&Dh(t)}function J0(t){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=Ta(n,t.stateNode);n=ba(n.default,n.update),t.flags&=-5,n!=="none"&&Ur(t,a,n,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&J0(t);t=t.sibling}}function Lh(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.stateNode;n.paired!==null&&(n.paired=null,oa(t.child,!1))}Lh(t)}t=t.sibling}}function Pu(t){if(t.tag===30)t.stateNode.paired=null,oa(t.child,!1),Lh(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Pu(t),t=t.sibling;else Lh(t)}function j0(t){for(t=t.child;t!==null;)t.tag===30?oa(t.child,!1):(t.subtreeFlags&33554432)!==0&&j0(t),t=t.sibling}function Uh(t,n,a,r,u,f,_){for(var A=!1;n!==null;){if(n.tag===5){var z=n.stateNode;if(f!==null&&oi<f.length){var Q=f[oi],lt=fd(z);(Q.view||lt.view)&&(A=!0);var vt;if(vt=(t.flags&4)===0)if(lt.clip)vt=!0;else{vt=Q.rect;var Y=lt.rect;vt=vt.y!==Y.y||vt.x!==Y.x||vt.height!==Y.height||vt.width!==Y.width}vt&&(t.flags|=4),lt.abs?lt=!Q.abs:(Q=Q.rect,lt=lt.rect,lt=Q.height!==lt.height||Q.width!==lt.width),lt&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&K_(z,oi===0?a:a+"_"+oi,u),A&&(t.flags&4)!==0||(ra===null&&(ra=[]),ra.push(z,oi===0?r:r+"_"+oi,n.memoizedProps)),oi++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&_?t.flags|=n.flags&32:Uh(t,n.child,a,r,u,f,_)&&(A=!0));n=n.sibling}return A}function $0(t,n){for(t=t.child;t!==null;){if(t.tag===30){var a=t.memoizedProps,r=t.stateNode,u=Ta(a,r),f=ba(a.default,a.update),_;_=t.memoizedState,t.memoizedState=null,r=t;var A=t.child;oi=0,u=Uh(r,A,u,u,f,_,!1),(t.flags&4)!==0&&u&&Gr(t,a.onUpdate)}else(t.subtreeFlags&33554432)!==0&&$0(t);t=t.sibling}}var Un=!1,Ze=!1,la=!1,Oh=!1,t_=typeof WeakSet=="function"?WeakSet:Set,On=null,ua=!1,il=!1,Iu=!1,Ph=!1;function ny(t,n,a){if(t=t.containerInfo,rd=Jr,t=ag(t),Mf(t)){if("selectionStart"in t)var r={start:t.selectionStart,end:t.selectionEnd};else t:{r=(r=t.ownerDocument)&&r.defaultView||window;var u=r.getSelection&&r.getSelection();if(u&&u.rangeCount!==0){r=u.anchorNode;var f=u.anchorOffset,_=u.focusNode;u=u.focusOffset;try{r.nodeType,_.nodeType}catch{r=null;break t}var A=0,z=-1,Q=-1,lt=0,vt=0,Y=t,st=null;e:for(;;){for(var Gt;Y!==r||f!==0&&Y.nodeType!==3||(z=A+f),Y!==_||u!==0&&Y.nodeType!==3||(Q=A+u),Y.nodeType===3&&(A+=Y.nodeValue.length),(Gt=Y.firstChild)!==null;)st=Y,Y=Gt;for(;;){if(Y===t)break e;if(st===r&&++lt===f&&(z=A),st===_&&++vt===u&&(Q=A),(Gt=Y.nextSibling)!==null)break;Y=st,st=Y.parentNode}Y=Gt}r=z===-1||Q===-1?null:{start:z,end:Q}}else r=null}r=r||{start:0,end:0}}else r=null;for(od={focusedElem:t,selectionRange:r},Jr=!1,a=(a&335544064)===a,On=n,n=a?9270:1024;On!==null;){if(t=On,a&&(r=t.deletions,r!==null))for(f=0;f<r.length;f++)a&&Nh(r[f]);if(t.alternate===null&&(t.flags&2)!==0)a&&Z0(t),zu(a);else{if(t.tag===22){if(r=t.alternate,t.memoizedState!==null){r!==null&&r.memoizedState===null&&a&&Nh(r),zu(a);continue}else if(r!==null&&r.memoizedState!==null){a&&Z0(t),zu(a);continue}}r=t.child,(t.subtreeFlags&n)!==0&&r!==null?(r.return=t,On=r):(a&&J0(t),zu(a))}}_i=null}function zu(t){for(;On!==null;){var n=On,a=t,r=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&r!==null){a=void 0,u=r.memoizedProps,r=r.memoizedState;var f=n.stateNode;try{var _=Qs(n.type,u);a=f.getSnapshotBeforeUpdate(_,r),f.__reactInternalSnapshotBeforeUpdate=a}catch(A){Je(n,n.return,A)}}break;case 3:if((u&1024)!==0){if(r=n.stateNode.containerInfo,a=r.nodeType,a===9)pd(r);else if(a===1)switch(r.nodeName){case"HEAD":case"HTML":case"BODY":pd(r);break;default:r.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&r!==null&&(a=Ta(r.memoizedProps,r.stateNode),u=n.memoizedProps,u=ba(u.default,u.update),u!=="none"&&Ur(r,a,u,r.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(s(163))}if(r=n.sibling,r!==null){r.return=n.return,On=r;break}On=n.return}}function e_(t,n,a){var r=a.flags;switch(a.tag){case 0:case 11:case 15:ca(t,a),r&4&&el(5,a);break;case 1:if(ca(t,a),r&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(_){Je(a,a.return,_)}else{var u=Qs(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(u,n,t.__reactInternalSnapshotBeforeUpdate)}catch(_){Je(a,a.return,_)}}r&64&&k0(a),r&512&&sa(a,a.return);break;case 3:if(ca(t,a),r&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Lg(t,n)}catch(_){Je(a,a.return,_)}}break;case 27:n===null&&r&4&&Y0(a);case 26:case 5:ca(t,a),n===null&&r&4&&bh(a),r&512&&sa(a,a.return);break;case 12:ca(t,a);break;case 31:ca(t,a),r&4&&s_(t,a);break;case 13:ca(t,a),r&4&&r_(t,a),r&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=py.bind(null,a),Ky(t,a))));break;case 22:if(r=a.memoizedState!==null||Un,!r){var f=n!==null&&n.memoizedState!==null||Ze;n=Un,u=Ze,Un=r,(Ze=f)&&!u?(r=2,(a.subtreeFlags&8772)!==0&&(r|=1),Yi(t,a,r)):ca(t,a),Un=n,Ze=u}break;case 30:ca(t,a),r&512&&sa(a,a.return);break;case 7:r&512&&sa(a,a.return);default:ca(t,a)}}function Ih(t,n){for(t=t.child;t!==null;)n_(t,n),t=t.sibling}function n_(t,n){switch(t.tag){case 5:case 26:try{var a=t.stateNode;if(n){var r=a.style;typeof r.setProperty=="function"?r.setProperty("display","none","important"):r.display="none"}else{var u=t.stateNode,f=t.memoizedProps.style,_=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=_==null||typeof _=="boolean"?"":(""+_).trim()}}catch(z){Je(t,t.return,z)}zh(t,n);break;case 6:try{t.stateNode.nodeValue=n?"":t.memoizedProps,me=!0}catch(z){Je(t,t.return,z)}break;case 18:try{var A=t.stateNode;n?Z_(A,!0):Z_(t.stateNode,!1)}catch(z){Je(t,t.return,z)}break;case 22:case 23:t.memoizedState===null&&Ih(t,n);break;default:Ih(t,n)}}function zh(t,n){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var a=t,r=n;switch(a.tag){case 4:n_(a,r);break t;case 22:a.memoizedState===null&&zh(a,r);break t;default:zh(a,r)}}t=t.sibling}}function i_(t){var n=t.alternate;n!==null&&(t.alternate=null,i_(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&zt(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var cn=null,li=!1;function Wi(t,n,a){for(a=a.child;a!==null;)a_(t,n,a),a=a.sibling}function a_(t,n,a){if(ae&&typeof ae.onCommitFiberUnmount=="function")try{ae.onCommitFiberUnmount(Qt,a)}catch{}switch(a.tag){case 26:Ze||Gn(a,n),Wi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Ze&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Ze||Gn(a,n),nl(a);var r=cn,u=li;ps(a.type)&&(cn=a.stateNode,li=!1),Wi(t,n,a),lv(a.stateNode,a.type,a.memoizedProps),cn=r,li=u;break;case 5:Ze||Gn(a,n),nl(a);case 6:if(a.tag===6&&nl(a),r=cn,u=li,cn=null,Wi(t,n,a),cn=r,li=u,cn!==null)if(li)try{(cn.nodeType===9?cn.body:cn.nodeName==="HTML"?cn.ownerDocument.body:cn).removeChild(a.stateNode),me=!0}catch(f){Je(a,n,f)}else try{cn.removeChild(a.stateNode),me=!0}catch(f){Je(a,n,f)}break;case 18:cn!==null&&(li?(t=cn,Y_(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),jr(t)):Y_(cn,a.stateNode));break;case 4:r=cn,u=li,cn=a.stateNode.containerInfo,li=!0,Wi(t,n,a),cn=r,li=u;break;case 0:case 11:case 14:case 15:os(2,a,n),Ze||os(4,a,n),Wi(t,n,a);break;case 1:Ze||(Gn(a,n),r=a.stateNode,typeof r.componentWillUnmount=="function"&&X0(a,n,r)),Wi(t,n,a);break;case 21:Wi(t,n,a);break;case 22:Ze=(r=Ze)||a.memoizedState!==null,Wi(t,n,a),Ze=r;break;case 30:Gn(a,n),Wi(t,n,a);break;case 7:Ze||Gn(a,n),Wi(t,n,a);break;default:Wi(t,n,a)}}function s_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{jr(t)}catch(a){Je(n,n.return,a)}}}function r_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{jr(t)}catch(a){Je(n,n.return,a)}}function iy(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new t_),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new t_),n;default:throw Error(s(435,t.tag))}}function Bu(t,n){var a=iy(t);n.forEach(function(r){if(!a.has(r)){a.add(r);var u=my.bind(null,t,r);r.then(u,u)}})}function ti(t,n,a){var r=n.deletions;if(r!==null)for(var u=0;u<r.length;u++){var f=r[u],_=t,A=n,z=A;t:for(;z!==null;){switch(z.tag){case 27:if(ps(z.type)){cn=z.stateNode,li=!1;break t}break;case 5:cn=z.stateNode,li=!1;break t;case 3:case 4:cn=z.stateNode.containerInfo,li=!0;break t}z=z.return}if(cn===null)throw Error(s(160));a_(_,A,f),cn=null,li=!1,_=f.alternate,_!==null&&(_.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)o_(n,t,a),n=n.sibling}var qi=null;function o_(t,n,a){var r=t.alternate,u=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(u&4&&(r=t.updateQueue,r=r!==null?r.events:null,r!==null))for(var f=0;f<r.length;f++){var _=r[f];_.ref.impl=_.nextImpl}ti(n,t,a),ei(t),u&4&&(os(3,t,t.return),el(3,t),os(5,t,t.return));break;case 1:ti(n,t,a),ei(t),u&512&&(Ze||r===null||Gn(r,r.return)),u&64&&Un&&(t=t.updateQueue,t!==null&&(n=t.callbacks,n!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=qi,ti(n,t,a),ei(t),u&512&&(Ze||r===null||Gn(r,r.return)),u&4)if(u=r!==null?r.memoizedState:null,a=t.memoizedState,r===null)if(a===null)if(t.stateNode===null)if(Un)t.stateNode=X_(t.type,t.memoizedProps,n.containerInfo,t);else{t:{n=t.type,a=t.memoizedProps,u=f.ownerDocument||f;e:switch(n){case"title":r=u.getElementsByTagName("title")[0],(!r||r[It]||r[An]||r.namespaceURI==="http://www.w3.org/2000/svg"||r.hasAttribute("itemprop"))&&(r=u.createElement(n),u.head.insertBefore(r,u.querySelector("head > title"))),Vn(r,n,a),r[An]=t,Bt(r),n=r;break t;case"link":if(f=pv("link","href",u).get(n+(a.href||""))){for(_=0;_<f.length;_++)if(r=f[_],r.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&r.getAttribute("rel")===(a.rel==null?null:a.rel)&&r.getAttribute("title")===(a.title==null?null:a.title)&&r.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(_,1);break e}}r=u.createElement(n),Vn(r,n,a),u.head.appendChild(r);break;case"meta":if(f=pv("meta","content",u).get(n+(a.content||""))){for(_=0;_<f.length;_++)if(r=f[_],r.getAttribute("content")===(a.content==null?null:""+a.content)&&r.getAttribute("name")===(a.name==null?null:a.name)&&r.getAttribute("property")===(a.property==null?null:a.property)&&r.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&r.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(_,1);break e}}r=u.createElement(n),Vn(r,n,a),u.head.appendChild(r);break;default:throw Error(s(468,n))}r[An]=t,Bt(r),n=r}t.stateNode=n}else Un||Md(f,t.type,t.stateNode);else t.stateNode=dv(f,a,t.memoizedProps);else u!==a?(u===null?(n=r.stateNode,n===null||Ze||n.parentNode.removeChild(n)):u.count--,a===null?Un||Md(f,t.type,t.stateNode):dv(f,a,t.memoizedProps)):a===null&&t.stateNode!==null&&Ah(t,t.memoizedProps,r.memoizedProps);break;case 27:ti(n,t,a),ei(t),u&512&&(Ze||r===null||Gn(r,r.return)),r!==null&&u&4&&Ah(t,t.memoizedProps,r.memoizedProps);break;case 5:if(f=la,la=!1,ti(n,t,a),la=f,ei(t),u&512&&(Ze||r===null||Gn(r,r.return)),t.flags&32){n=t.stateNode;try{mr(n,""),me=!0}catch(lt){Je(t,t.return,lt)}}u&4&&t.stateNode!=null&&(n=t.memoizedProps,Ah(t,n,r!==null?r.memoizedProps:n)),u&1024&&(Oh=!0);break;case 6:if(ti(n,t,a),ei(t),u&4){if(t.stateNode===null)throw Error(s(162));n=t.memoizedProps,a=t.stateNode;try{a.nodeValue=n,me=!0}catch(lt){Je(t,t.return,lt)}}break;case 3:if(me=!1,$u=null,f=qi,qi=hl(n.containerInfo),ti(n,t,a),qi=f,ei(t),u&4&&r!==null&&r.memoizedState.isDehydrated)try{jr(n.containerInfo)}catch(lt){Je(t,t.return,lt)}Oh&&(Oh=!1,l_(t)),me=!1;break;case 4:u=la,la=Un,r=Ps(),f=qi,qi=hl(t.stateNode.containerInfo),ti(n,t,a),ei(t),qi=f,me&&il&&(Iu=!0),me=r,la=u;break;case 12:ti(n,t,a),ei(t);break;case 31:ti(n,t,a),ei(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Bu(t,n)));break;case 13:ti(n,t,a),ei(t),t.child.flags&8192&&t.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(Gu=ot()),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Bu(t,n)));break;case 22:f=t.memoizedState!==null,_=r!==null&&r.memoizedState!==null;var A=Un,z=Ze,Q=la;Un=A||f,la=Q||f,Ze=z||_,ti(n,t,a),Ze=z,la=Q,Un=A,ei(t),u&8192&&(n=t.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||r===null||_||Un||Ze||(n=_||Ze,a=Un,r=Ze,Un=f||Un,Ze=n,ls(t,2),Un=a,Ze=r),!f&&la||Ih(t,f)),u&4&&(n=t.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Bu(t,a))));break;case 19:ti(n,t,a),ei(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Bu(t,n)));break;case 30:u&512&&(Ze||r===null||Gn(r,r.return)),u=Ps(),f=il,_=(a&335544064)===a,A=t.memoizedProps,il=_&&ba(A.default,A.update)!=="none",ti(n,t,a),ei(t),_&&r!==null&&me&&(t.flags|=4),il=f,me=u;break;case 21:break;case 7:u&512&&(Ze||r===null||Gn(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=t);default:ti(n,t,a),ei(t)}}function ei(t){var n=t.flags;if(n&2){try{for(var a,r=t.return;r!==null;){if(q0(r)){a=r;break}r=r.return}r=null;for(var u=t.return;u!==null;){if(Th(u)){var f=u.stateNode;r===null?r=[f]:r.push(f)}if(Eh(u))break;u=u.return}var _=r;if(a==null)throw Error(s(160));switch(a.tag){case 27:var A=a.stateNode,z=Rh(t);Lu(t,z,A,_);break;case 5:var Q=a.stateNode;a.flags&32&&(mr(Q,""),a.flags&=-33);var lt=Rh(t);Lu(t,lt,Q,_);break;case 3:case 4:var vt=a.stateNode.containerInfo,Y=Rh(t);Ch(t,Y,vt,_);break;default:throw Error(s(161))}}catch(st){Je(t,t.return,st)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function l_(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;l_(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,Jr=!0,n.reset(),Jr=!1),t=t.sibling}}function Or(t,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)u_(n,t),n=n.sibling;else $0(n)}function u_(t,n){var a=t.alternate;if(a===null)wh(t,!1);else switch(t.tag){case 3:if(Ph=ua=!1,K0(),Or(n,t),!ua&&!Iu){if(t=ra,t!==null)for(var r=0;r<t.length;r+=3){a=t[r];var u=t[r+1];Q_(a,t[r+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}t=n.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Ph=!0}ra=null;break;case 5:Or(n,t);break;case 4:r=ua,ua=!1,Or(n,t),ua&&(Iu=!0),ua=r;break;case 22:t.memoizedState===null&&(a.memoizedState!==null?wh(t,!1):Or(n,t));break;case 30:r=ua,u=K0(),ua=!1,Or(n,t),ua&&(t.flags|=4);var f=t.memoizedProps,_=t.stateNode;n=Ta(f,_),_=Ta(a.memoizedProps,_);var A=ba(f.default,f.update);A==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=t.child,oi=0,n=Uh(t,a,n,_,A,f,!0),oi!==(f===null?0:f.length)&&(t.flags|=32)),(t.flags&4)!==0&&n?(Gr(t,t.memoizedProps.onUpdate),ra=u):u!==null&&(u.push.apply(u,ra),ra=u),ua=(t.flags&32)!==0?!0:r;break;default:Or(n,t)}}function ca(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)e_(t,n.alternate,n),n=n.sibling}function ls(t,n){for(t=t.child;t!==null;){var a=t,r=n;switch(a.tag){case 0:case 11:case 14:case 15:os(4,a,a.return),ls(a,r);break;case 1:Gn(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&X0(a,a.return,u),ls(a,r);break;case 27:(r&2)!==0&&lv(a.stateNode,a.type,a.memoizedProps);case 5:Gn(a,a.return),a.tag!==5&&a.tag!==27||nl(a),ls(a,r);break;case 6:nl(a);break;case 26:Gn(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||Ze||u.parentNode.removeChild(u),ls(a,r);break;case 22:a.memoizedState===null&&ls(a,r);break;case 30:Gn(a,a.return),ls(a,r);break;case 7:Gn(a,a.return);default:ls(a,r)}t=t.sibling}}function Yi(t,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var r=n.alternate,u=t,f=n,_=f.flags,A=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:Yi(u,f,a),el(4,f);break;case 1:if(Yi(u,f,a),r=f,u=r.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(lt){Je(r,r.return,lt)}if(r=f,u=r.updateQueue,u!==null){var z=r.stateNode;try{var Q=u.shared.hiddenCallbacks;if(Q!==null)for(u.shared.hiddenCallbacks=null,u=0;u<Q.length;u++)Ng(Q[u],z)}catch(lt){Je(r,r.return,lt)}}A&&_&64&&k0(f),sa(f,f.return);break;case 27:(a&2)!==0&&Y0(f);case 5:f.tag!==5&&f.tag!==27||W0(f),Yi(u,f,a),A&&r===null&&_&4&&bh(f),sa(f,f.return);break;case 6:W0(f);break;case 26:z=f.stateNode,f.memoizedState!==null||z===null||Un||Md(hl(z.ownerDocument),f.type,z),Yi(u,f,a),A&&r===null&&_&4&&bh(f),sa(f,f.return);break;case 12:Yi(u,f,a);break;case 31:Yi(u,f,a),A&&_&4&&s_(u,f);break;case 13:Yi(u,f,a),A&&_&4&&r_(u,f);break;case 22:f.memoizedState===null&&Yi(u,f,a),sa(f,f.return);break;case 30:Yi(u,f,a),sa(f,f.return);break;case 7:sa(f,f.return);default:Yi(u,f,a)}n=n.sibling}}function Bh(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&Vo(a))}function Fh(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Vo(t))}function Pi(t,n,a,r){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)c_(t,n,a,r),n=n.sibling;else u&&j0(n)}function c_(t,n,a,r){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&Pu(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:Pi(t,n,a,r),f&2048&&el(9,n);break;case 1:Pi(t,n,a,r);break;case 3:Pi(t,n,a,r),u&&Ph&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&Vo(f)));break;case 12:if(f&2048){Pi(t,n,a,r),f=n.stateNode;try{var _=n.memoizedProps,A=_.id,z=_.onPostCommit;typeof z=="function"&&z(A,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(Q){Je(n,n.return,Q)}}else Pi(t,n,a,r);break;case 31:Pi(t,n,a,r);break;case 13:Pi(t,n,a,r);break;case 23:break;case 22:_=n.stateNode,A=n.alternate,n.memoizedState!==null?(u&&A!==null&&A.memoizedState===null&&Pu(A),_._visibility&2?Pi(t,n,a,r):al(t,n)):(u&&A!==null&&A.memoizedState!==null&&Pu(n),_._visibility&2?Pi(t,n,a,r):(_._visibility|=2,Pr(t,n,a,r,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Bh(A,n);break;case 24:Pi(t,n,a,r),f&2048&&Fh(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(oa(f.child,!0),oa(n.child,!0))),Pi(t,n,a,r);break;default:Pi(t,n,a,r)}}function Pr(t,n,a,r,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=t,_=n,A=a,z=r,Q=_.flags;switch(_.tag){case 0:case 11:case 15:Pr(f,_,A,z,u),el(8,_);break;case 23:break;case 22:var lt=_.stateNode;_.memoizedState!==null?lt._visibility&2?Pr(f,_,A,z,u):al(f,_):(lt._visibility|=2,Pr(f,_,A,z,u)),u&&Q&2048&&Bh(_.alternate,_);break;case 24:Pr(f,_,A,z,u),u&&Q&2048&&Fh(_.alternate,_);break;default:Pr(f,_,A,z,u)}n=n.sibling}}function al(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,r=n,u=r.flags;switch(r.tag){case 22:al(a,r),u&2048&&Bh(r.alternate,r);break;case 24:al(a,r),u&2048&&Fh(r.alternate,r);break;default:al(a,r)}n=n.sibling}}var Js=8192;function js(t,n,a){if(t.subtreeFlags&Js)for(t=t.child;t!==null;)f_(t,n,a),t=t.sibling}function f_(t,n,a){switch(t.tag){case 26:js(t,n,a),t.flags&Js&&(t.memoizedState!==null?uE(a,qi,t.memoizedState,t.memoizedProps):(t=t.stateNode,(n&335544128)===n&&vv(a,t)));break;case 5:js(t,n,a),t.flags&Js&&(t=t.stateNode,(n&335544128)===n&&vv(a,t));break;case 3:case 4:var r=qi;qi=hl(t.stateNode.containerInfo),js(t,n,a),qi=r;break;case 22:t.memoizedState===null&&(r=t.alternate,r!==null&&r.memoizedState!==null?(r=Js,Js=16777216,js(t,n,a),Js=r):js(t,n,a));break;case 30:if((t.flags&Js)!==0&&(r=t.memoizedProps.name,r!=null&&r!=="auto")){var u=t.stateNode;u.paired=null,_i===null&&(_i=new Map),_i.set(r,u)}js(t,n,a);break;default:js(t,n,a)}}function h_(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function sl(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];On=r,p_(r,t)}h_(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)d_(t),t=t.sibling}function d_(t){switch(t.tag){case 0:case 11:case 15:sl(t),t.flags&2048&&os(9,t,t.return);break;case 3:sl(t);break;case 12:sl(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Fu(t)):sl(t);break;default:sl(t)}}function Fu(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];On=r,p_(r,t)}h_(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:os(8,n,n.return),Fu(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Fu(n));break;default:Fu(n)}t=t.sibling}}function p_(t,n){for(;On!==null;){var a=On;switch(a.tag){case 0:case 11:case 15:os(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var r=a.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:Vo(a.memoizedState.cache)}if(r=a.child,r!==null)r.return=a,On=r;else t:for(a=t;On!==null;){r=On;var u=r.sibling,f=r.return;if(i_(r),r===a){On=null;break t}if(u!==null){u.return=f,On=u;break t}On=f}}}var ay={getCacheForType:function(t){var n=Bn(Mn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return Bn(Mn).controller.signal}},sy=typeof WeakMap=="function"?WeakMap:Map,qe=0,nn=null,Ue=null,Ie=0,Qe=0,vi=null,us=!1,Ir=!1,Hh=!1,Oa=0,_n=0,cs=0,$s=0,Hu=0,Si=0,zr=0,rl=null,ui=null,Gh=!1,Gu=0,m_=0,Vu=1/0,ku=null,fs=null,dn=0,Zi=null,tr=null,fa=0,Vh=0,kh=null,g_=null,Br=null,Fr=null,Hr=null,ol=0,Xu=null;function xi(){return(qe&2)!==0&&Ie!==0?Ie&-Ie:xt.T!==null?$h():Do()}function __(){if(Si===0)if((Ie&536870912)===0||Ne){var t=xn;xn<<=1,(xn&3932160)===0&&(xn=262144),Si=t}else Si=536870912;return t=Fn.current,t!==null&&(t.flags|=32),Si}function Gr(t,n){if(n!=null){var a=t.stateNode,r=a.ref;r===null&&(r=a.ref=J_(Ta(t.memoizedProps,a))),Fr===null&&(Fr=[]),Fr.push(n.bind(null,r))}}function ci(t,n,a){(t===nn&&(Qe===2||Qe===9)||t.cancelPendingCommit!==null)&&(Vr(t,0),hs(t,Ie,Si,!1)),Vi(t,a),((qe&2)===0||t!==nn)&&(t===nn&&((qe&2)===0&&($s|=a),_n===4&&hs(t,Ie,Si,!1)),ha(t))}function v_(t,n,a){if((qe&6)!==0)throw Error(s(327));var r=!a&&(n&127)===0&&(n&t.expiredLanes)===0||Gi(t,n),u=r?ly(t,n):Wh(t,n,!0),f=r;do{if(u===0){Ir&&!r&&hs(t,n,0,!1);break}else{if(a=t.current.alternate,f&&!ry(a)){u=Wh(t,n,!1),f=!1;continue}if(u===2){if(f=n,t.errorRecoveryDisabledLanes&f)var _=0;else _=t.pendingLanes&-536870913,_=_!==0?_:_&536870912?536870912:0;if(_!==0){n=_;t:{var A=t;u=rl;var z=A.current.memoizedState.isDehydrated;if(z&&(Vr(A,_).flags|=256),_=Wh(A,_,!1),_!==2&&_!==6){if(Hh&&!z){A.errorRecoveryDisabledLanes|=f,$s|=f,u=4;break t}f=ui,ui=u,f!==null&&(ui===null?ui=f:ui.push.apply(ui,f))}u=_}if(f=!1,u!==2)continue}}if(u===1){Vr(t,0),hs(t,n,0,!0);break}t:{switch(r=t,f=u,f){case 0:case 1:throw Error(s(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:hs(r,n,Si,!us);break t;case 2:ui=null;break;case 3:case 5:break;default:throw Error(s(329))}if((n&62914560)===n&&(u=Gu+300-ot(),10<u)){if(hs(r,n,Si,!us),ea(r,0,!0)!==0)break t;fa=n,r.timeoutHandle=cd(S_.bind(null,r,a,ui,ku,Gh,n,Si,$s,zr,us,f,"Throttled",-0,0),u);break t}S_(r,a,ui,ku,Gh,n,Si,$s,zr,us,f,null,-0,0)}}break}while(!0);ha(t)}function S_(t,n,a,r,u,f,_,A,z,Q,lt,vt,Y,st){t.timeoutHandle=-1;var Gt=n.subtreeFlags,jt=(f&335544064)===f;if(vt=null,(jt||Gt&8192||(Gt&16785408)===16785408)&&(vt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:na},_i=null,f_(n,f,vt),jt&&(Gt=vt,jt=t.containerInfo,jt=(jt.nodeType===9?jt:jt.ownerDocument).__reactViewTransition,jt!=null&&(Gt.count++,Gt.waitingForViewTransition=!0,Gt=ml.bind(Gt),jt.finished.then(Gt,Gt))),Gt=(f&62914560)===f?Gu-ot():(f&4194048)===f?m_-ot():0,Gt=cE(vt,Gt),Gt!==null)){fa=f,t.cancelPendingCommit=Gt(R_.bind(null,t,n,f,a,r,u,_,A,z,Q,lt,vt,null,Y,st)),hs(t,f,_,!Q);return}R_(t,n,f,a,r,u,_,A,z,Q,lt,vt)}function ry(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var r=0;r<a.length;r++){var u=a[r],f=u.getSnapshot;u=u.value;try{if(!mi(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function hs(t,n,a,r){n=Wa(t,n),n&=~Hu,n&=~$s,t.suspendedLanes|=n,t.pingedLanes&=~n,r&&(t.warmLanes|=n),r=t.expirationTimes;for(var u=n;0<u;){var f=31-qt(u),_=1<<f;r[f]=-1,u&=~_}a!==0&&Ro(t,a,n)}function Wu(){return(qe&6)===0?(ll(0),!1):!0}function Xh(){if(Ue!==null){if(Qe===0)var t=Ue.return;else t=Ue,Ca=Gs=null,jf(t),Cr=null,Wo=0,t=Ue;for(;t!==null;)V0(t.alternate,t),t=t.return;Ue=null}}function Vr(t,n){var a=t.timeoutHandle;return a!==-1&&(t.timeoutHandle=-1,Dy(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),fa=0,Xh(),nn=t,Ue=a=Aa(t.current,null),Ie=n,Qe=0,vi=null,us=!1,Ir=Gi(t,n),Hh=!1,zr=Si=Hu=$s=cs=_n=0,ui=rl=null,Gh=!1,Oa=Wa(t,n),$l(),a}function x_(t,n){be=null,xt.H=Tu,n===Rr||n===cu?(n=Rg(),Qe=3):n===Ff?(n=Rg(),Qe=4):Qe=n===dh?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,vi=n,Ue===null&&(_n=1,bu(t,Ni(n,t.current)))}function M_(){var t=Fn.current;return t===null?!0:(Ie&4194048)===Ie?Yn===null:(Ie&62914560)===Ie||(Ie&536870912)!==0?t===Yn:!1}function y_(){var t=xt.H;return xt.H=Tu,t===null?Tu:t}function E_(){var t=xt.A;return xt.A=ay,t}function qu(){_n=4,us||(Ie&4194048)!==Ie&&Fn.current!==null||(Ir=!0),(cs&134217727)===0&&($s&134217727)===0||nn===null||hs(nn,Ie,Si,!1)}function Wh(t,n,a){var r=qe;qe|=2;var u=y_(),f=E_();(nn!==t||Ie!==n)&&(ku=null,Vr(t,n)),n=!1;var _=_n;t:do try{if(Qe!==0&&Ue!==null){var A=Ue,z=vi;switch(Qe){case 8:Xh(),_=6;break t;case 3:case 2:case 9:case 6:Fn.current===null&&(n=!0);var Q=Qe;if(Qe=0,vi=null,kr(t,A,z,Q),a&&Ir){_=0;break t}break;default:Q=Qe,Qe=0,vi=null,kr(t,A,z,Q)}}oy(),_=_n;break}catch(lt){x_(t,lt)}while(!0);return n&&t.shellSuspendCounter++,Ca=Gs=null,qe=r,xt.H=u,xt.A=f,Ue===null&&(nn=null,Ie=0,$l()),_}function oy(){for(;Ue!==null;)T_(Ue)}function ly(t,n){var a=qe;qe|=2;var r=y_(),u=E_();nn!==t||Ie!==n?(ku=null,Vu=ot()+500,Vr(t,n)):Ir=Gi(t,n);t:do try{if(Qe!==0&&Ue!==null){n=Ue;var f=vi;e:switch(Qe){case 1:Qe=0,vi=null,kr(t,n,f,1);break;case 2:case 9:if(bg(f)){Qe=0,vi=null,b_(n);break}n=function(){Qe!==2&&Qe!==9||nn!==t||(Qe=7),ha(t)},f.then(n,n);break t;case 3:Qe=7;break t;case 4:Qe=5;break t;case 7:bg(f)?(Qe=0,vi=null,b_(n)):(Qe=0,vi=null,kr(t,n,f,7));break;case 5:var _=null;switch(Ue.tag){case 26:_=Ue.memoizedState;case 5:case 27:var A=Ue;if(_?gv(_):A.stateNode.complete){Qe=0,vi=null;var z=A.sibling;if(z!==null)Ue=z;else{var Q=A.return;Q!==null?(Ue=Q,Yu(Q)):Ue=null}break e}}Qe=0,vi=null,kr(t,n,f,5);break;case 6:Qe=0,vi=null,kr(t,n,f,6);break;case 8:Xh(),_n=6;break t;default:throw Error(s(462))}}uy();break}catch(lt){x_(t,lt)}while(!0);return Ca=Gs=null,xt.H=r,xt.A=u,qe=a,Ue!==null?0:(nn=null,Ie=0,$l(),_n)}function uy(){for(;Ue!==null&&!Nt();)T_(Ue)}function T_(t){var n=H0(t.alternate,t,Oa);t.memoizedProps=t.pendingProps,n===null?Yu(t):Ue=n}function b_(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=U0(a,n,n.pendingProps,n.type,void 0,Ie);break;case 11:n=U0(a,n,n.pendingProps,n.type.render,n.ref,Ie);break;case 5:jf(n);var r=n;r===Ln&&(Ne?(su(r),r.tag===5&&r.stateNode!=null&&(rn=r.stateNode)):(su(r),Ne=!0));default:V0(a,n),n=Ue=pg(n,Oa),n=H0(a,n,Oa)}t.memoizedProps=t.pendingProps,n===null?Yu(t):Ue=n}function kr(t,n,a,r){Ca=Gs=null,jf(n),Cr=null,Wo=0;var u=n.return;try{if(QM(t,u,n,a,Ie)){_n=1,bu(t,Ni(a,t.current)),Ue=null;return}}catch(f){if(u!==null)throw Ue=u,f;_n=1,bu(t,Ni(a,t.current)),Ue=null;return}n.flags&32768?(Ne||r===1?t=!0:Ir||(Ie&536870912)!==0?t=!1:(us=t=!0,(r===2||r===9||r===3||r===6)&&(r=Fn.current,r!==null&&r.tag===13&&(r.flags|=16384))),A_(n,t)):Yu(n)}function Yu(t){var n=t;do{if((n.flags&32768)!==0){A_(n,us);return}t=n.return;var a=ty(n.alternate,n,Oa);if(a!==null){Ue=a;return}if(n=n.sibling,n!==null){Ue=n;return}Ue=n=t}while(n!==null);_n===0&&(_n=5)}function A_(t,n){do{var a=ey(t.alternate,t);if(a!==null){a.flags&=32767,Ue=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){Ue=t;return}Ue=t=a}while(t!==null);_n=6,Ue=null}function R_(t,n,a,r,u,f,_,A,z,Q,lt,vt){t.cancelPendingCommit=null;do Zu();while(dn!==0);if((qe&6)!==0)throw Error(s(327));if(n!==null){if(n===t.current)throw Error(s(177));t===nn&&(Ue=nn=null,Ie=0),tr=n,Zi=t,fa=a,kh=u,g_=r,cy(t,n,a,_,A,z,vt)}}function cy(t,n,a,r,u,f,_){var A=n.lanes|n.childLanes;if(Vh=A,A|=Af,hr(t,a,A,r,u,f),Fr=null,(a&335544064)===a?(Hr=BM(t),r=10262):(Hr=null,r=10256),(n.subtreeFlags&r)!==0||(n.flags&r)!==0?(t.callbackNode=null,t.callbackPriority=0,gy(mt,function(){return Kh(),null})):(t.callbackNode=null,t.callbackPriority=0),Uu=!1,r=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||r){r=xt.T,xt.T=null,u=kt.p,kt.p=2,f=qe,qe|=4;try{ny(t,n,a)}finally{qe=f,kt.p=u,xt.T=r}}dn=1,Uu?Br=Iy(_,t.containerInfo,Hr,qh,Yh,hy,Zh,Kh,fy):(qh(),Yh(),Zh())}function fy(t){if(dn!==0){var n=Zi.onRecoverableError;n(t,{componentStack:null})}}function hy(){dn===3&&(dn=0,u_(tr,Zi),dn=4)}function qh(){if(dn===1){dn=0;var t=Zi,n=tr,a=fa,r=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||r){r=xt.T,xt.T=null;var u=kt.p;kt.p=2;var f=qe;qe|=4;try{il=Iu=!1,o_(n,t,a),a=od;var _=ag(t.containerInfo),A=a.focusedElem,z=a.selectionRange;if(_!==A&&A&&A.ownerDocument&&ig(A.ownerDocument.documentElement,A)){if(z!==null&&Mf(A)){var Q=z.start,lt=z.end;if(lt===void 0&&(lt=Q),"selectionStart"in A)A.selectionStart=Q,A.selectionEnd=Math.min(lt,A.value.length);else{var vt=A.ownerDocument||document,Y=vt&&vt.defaultView||window;if(Y.getSelection){var st=Y.getSelection(),Gt=A.textContent.length,jt=Math.min(z.start,Gt),Ae=z.end===void 0?jt:Math.min(z.end,Gt);!st.extend&&jt>Ae&&(_=Ae,Ae=jt,jt=_);var K=ng(A,jt),V=ng(A,Ae);if(K&&V&&(st.rangeCount!==1||st.anchorNode!==K.node||st.anchorOffset!==K.offset||st.focusNode!==V.node||st.focusOffset!==V.offset)){var tt=vt.createRange();tt.setStart(K.node,K.offset),st.removeAllRanges(),jt>Ae?(st.addRange(tt),st.extend(V.node,V.offset)):(tt.setEnd(V.node,V.offset),st.addRange(tt))}}}}for(vt=[],st=A;st=st.parentNode;)st.nodeType===1&&vt.push({element:st,left:st.scrollLeft,top:st.scrollTop});for(typeof A.focus=="function"&&A.focus(),A=0;A<vt.length;A++){var _t=vt[A];_t.element.scrollLeft=_t.left,_t.element.scrollTop=_t.top}}Jr=!!rd,od=rd=null}finally{qe=f,kt.p=u,xt.T=r}}t.current=n,dn=2}}function Yh(){if(dn===2){dn=0;var t=Zi,n=tr,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=xt.T,xt.T=null;var r=kt.p;kt.p=2;var u=qe;qe|=4;try{e_(t,n.alternate,n)}finally{qe=u,kt.p=r,xt.T=a}}dn=3}}function Zh(){if(dn===4||dn===3){dn=0;var t=Br;Br=null,Tt();var n=Zi,a=tr,r=fa,u=g_,f=(r&335544064)===r?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?dn=5:(dn=0,tr=Zi=null,C_(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(fs=null),dr(r),a=a.stateNode,ae&&typeof ae.onCommitFiberRoot=="function")try{ae.onCommitFiberRoot(Qt,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=xt.T,f=kt.p,kt.p=2,xt.T=null;try{for(var _=n.onRecoverableError,A=0;A<u.length;A++){var z=u[A];_(z.value,{componentStack:z.stack})}}finally{xt.T=a,kt.p=f}}if(u=Fr,_=Hr,Hr=null,u!==null&&(Fr=null,_===null&&(_=[]),t!==null))for(z=0;z<u.length;z++)a=(0,u[z])(_),a!==void 0&&t.finished.finally(a);(fa&3)!==0&&Zu(),ha(n),f=n.pendingLanes,(r&261930)!==0&&(f&42)!==0?n===Xu?ol++:(ol=0,Xu=n):(ol=0,Xu=null),ll(0)}}function C_(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,Vo(n)))}function Zu(){return Br!==null&&(Br.skipTransition(),Br=null),qh(),Yh(),Zh(),Kh()}function Kh(){if(dn!==5)return!1;var t=Zi,n=Vh;Vh=0;var a=dr(fa),r=xt.T,u=kt.p;try{kt.p=32>a?32:a,xt.T=null,a=kh,kh=null;var f=Zi,_=fa;if(dn=0,tr=Zi=null,fa=0,(qe&6)!==0)throw Error(s(331));var A=qe;if(qe|=4,d_(f.current),c_(f,f.current,_,a),qe=A,ll(0,!1),ae&&typeof ae.onPostCommitFiberRoot=="function")try{ae.onPostCommitFiberRoot(Qt,f)}catch{}return!0}finally{kt.p=u,xt.T=r,C_(t,n)}}function w_(t,n,a){n=Ni(a,n),n=hh(t.stateNode,n,2),t=is(t,n,2),t!==null&&(Vi(t,2),ha(t))}function Je(t,n,a){if(t.tag===3)w_(t,t,a);else for(;n!==null;){if(n.tag===3){w_(n,t,a);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(fs===null||!fs.has(r))){t=Ni(a,t),a=b0(2),r=is(n,a,2),r!==null&&(A0(a,r,n,t),Vi(r,2),ha(r));break}}n=n.return}}function Qh(t,n,a){var r=t.pingCache;if(r===null){r=t.pingCache=new sy;var u=new Set;r.set(n,u)}else u=r.get(n),u===void 0&&(u=new Set,r.set(n,u));u.has(a)||(Hh=!0,u.add(a),t=dy.bind(null,t,n,a),n.then(t,t))}function dy(t,n,a){var r=t.pingCache;r!==null&&r.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,nn===t&&(Ie&a)===a&&((_n===4||_n===3&&(Ie&62914560)===Ie&&300>ot()-Gu)&&(qe&2)===0?Vr(t,0):Hu|=a,zr===Ie&&(zr=0)),ha(t)}function D_(t,n){n===0&&(n=qa()),t=Bs(t,n),t!==null&&(Vi(t,n),ha(t))}function py(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),D_(t,a)}function my(t,n){var a=0;switch(t.tag){case 31:case 13:var r=t.stateNode,u=t.memoizedState;u!==null&&(a=u.retryLane);break;case 19:r=t.stateNode;break;case 22:r=t.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(n),D_(t,a)}function gy(t,n){return Rt(t,n)}var Xr=null,Wr=null,Jh=!1,Ku=!1,jh=!1,ds=0;function ha(t){t!==Wr&&t.next===null&&(Wr===null?Xr=Wr=t:Wr=Wr.next=t),Ku=!0,Jh||(Jh=!0,vy())}function ll(t,n){if(!jh&&Ku){jh=!0;do for(var a=!1,r=Xr;r!==null;){if(t!==0){var u=r.pendingLanes;if(u===0)var f=0;else{var _=r.suspendedLanes,A=r.pingedLanes;f=(1<<31-qt(42|t)+1)-1,f&=u&~(_&~A),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,O_(r,f))}else f=Ie,f=ea(r,r===nn?f:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),(f&3)===0||Gi(r,f)||(a=!0,O_(r,f));r=r.next}while(a);jh=!1}}function _y(){N_()}function N_(){Ku=Jh=!1;var t=0;ds!==0&&wy()&&(t=ds);for(var n=ot(),a=null,r=Xr;r!==null;){var u=r.next,f=L_(r,n);f===0?(r.next=null,a===null?Xr=u:a.next=u,u===null&&(Wr=a)):(a=r,(t!==0||(f&3)!==0)&&(Ku=!0)),r=u}dn!==0&&dn!==5||ll(t),ds!==0&&(ds=0)}function L_(t,n){for(var a=t.suspendedLanes,r=t.pingedLanes,u=t.expirationTimes,f=t.pendingLanes&-62914561;0<f;){var _=31-qt(f),A=1<<_,z=u[_];z===-1?((A&a)===0||(A&r)!==0)&&(u[_]=Ai(A,n)):z<=n&&(t.expiredLanes|=A),f&=~A}if(n=nn,a=Ie,a=ea(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),r=t.callbackNode,a===0||t===n&&(Qe===2||Qe===9)||t.cancelPendingCommit!==null)return r!==null&&r!==null&&gt(r),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||Gi(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(r!==null&&gt(r),dr(a)){case 2:case 8:a=F;break;case 32:a=mt;break;case 268435456:a=Dt;break;default:a=mt}return r=U_.bind(null,t),a=Rt(a,r),t.callbackPriority=n,t.callbackNode=a,n}return r!==null&&r!==null&&gt(r),t.callbackPriority=2,t.callbackNode=null,2}function U_(t,n){if(dn!==0&&dn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(Zu()&&t.callbackNode!==a)return null;var r=Ie;return r=ea(t,t===nn?r:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),r===0?null:(v_(t,r,n),L_(t,ot()),t.callbackNode!=null&&t.callbackNode===a?U_.bind(null,t):null)}function O_(t,n){if(Zu())return null;v_(t,n,!0)}function vy(){Ny(function(){(qe&6)!==0?Rt(Lt,_y):N_()})}function $h(){if(ds===0){var t=Xs;t===0&&(t=Pe,Pe<<=1,(Pe&261888)===0&&(Pe=256)),ds=t}return ds}function P_(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Wl(t)}function Sy(t,n,a,r,u){if(n==="submit"&&a&&a.stateNode===u){var f=P_((u[zn]||null).action),_=r.submitter;_&&(n=(n=_[zn]||null)?P_(n.formAction):_.getAttribute("formAction"),n!==null&&(f=n,_=null));var A=new Kl("action","action",null,r,u);t.push({event:A,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(ds!==0){var z=new FormData(u,_);oh(a,{pending:!0,data:z,method:u.method,action:f},null,z)}}else typeof f=="function"&&(A.preventDefault(),z=new FormData(u,_),oh(a,{pending:!0,data:z,method:u.method,action:f},f,z))},currentTarget:u}]})}}for(var td=0;td<bf.length;td++){var ed=bf[td],xy=ed.toLowerCase(),My=ed[0].toUpperCase()+ed.slice(1);Xi(xy,"on"+My)}Xi(og,"onAnimationEnd"),Xi(lg,"onAnimationIteration"),Xi(ug,"onAnimationStart"),Xi("dblclick","onDoubleClick"),Xi("focusin","onFocus"),Xi("focusout","onBlur"),Xi(DM,"onTransitionRun"),Xi(NM,"onTransitionStart"),Xi(LM,"onTransitionCancel"),Xi(cg,"onTransitionEnd"),hn("onMouseEnter",["mouseout","mouseover"]),hn("onMouseLeave",["mouseout","mouseover"]),hn("onPointerEnter",["pointerout","pointerover"]),hn("onPointerLeave",["pointerout","pointerover"]),Be("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),Be("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),Be("onBeforeInput",["compositionend","keypress","textInput","paste"]),Be("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),Be("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),Be("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var ul="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),yy=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(ul));function I_(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var r=t[a],u=r.event;r=r.listeners;t:{var f=void 0;if(n)for(var _=r.length-1;0<=_;_--){var A=r[_],z=A.instance,Q=A.currentTarget;if(A=A.listener,z!==f&&u.isPropagationStopped())break t;f=A,u.currentTarget=Q;try{f(u)}catch(lt){jl(lt)}u.currentTarget=null,f=z}else for(_=0;_<r.length;_++){if(A=r[_],z=A.instance,Q=A.currentTarget,A=A.listener,z!==f&&u.isPropagationStopped())break t;f=A,u.currentTarget=Q;try{f(u)}catch(lt){jl(lt)}u.currentTarget=null,f=z}}}}function Oe(t,n){var a=n[G];a===void 0&&(a=n[G]=new Set);var r=t+"__bubble";a.has(r)||(z_(n,t,2,!1),a.add(r))}function nd(t,n,a){var r=0;n&&(r|=4),z_(a,t,r,n)}var Qu="_reactListening"+Math.random().toString(36).slice(2);function id(t){if(!t[Qu]){t[Qu]=!0,fn.forEach(function(a){a!=="selectionchange"&&(yy.has(a)||nd(a,!1,t),nd(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[Qu]||(n[Qu]=!0,nd("selectionchange",!1,n))}}function z_(t,n,a,r){switch(Av(n)){case 2:var u=pE;break;case 8:u=mE;break;default:u=Ed}a=u.bind(null,n,a,t),u=void 0,!ff||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),r?u!==void 0?t.addEventListener(n,a,{capture:!0,passive:u}):t.addEventListener(n,a,!0):u!==void 0?t.addEventListener(n,a,{passive:u}):t.addEventListener(n,a,!1)}function ad(t,n,a,r,u){var f=r;if((n&1)===0&&(n&2)===0&&r!==null)t:for(;;){if(r===null)return;var _=r.tag;if(_===3||_===4){var A=r.stateNode.containerInfo;if(A===u)break;if(_===4)for(_=r.return;_!==null;){var z=_.tag;if((z===3||z===4)&&_.stateNode.containerInfo===u)return;_=_.return}for(;A!==null;){if(_=Ht(A),_===null)return;if(z=_.tag,z===5||z===6||z===26||z===27){r=f=_;continue t}A=A.parentNode}}r=r.return}zm(function(){var Q=f,lt=uf(a),vt=[];t:{var Y=fg.get(t);if(Y!==void 0){var st=Kl,Gt=t;switch(t){case"keypress":if(Yl(a)===0)break t;case"keydown":case"keyup":st=rM;break;case"focusin":Gt="focus",st=mf;break;case"focusout":Gt="blur",st=mf;break;case"beforeblur":case"afterblur":st=mf;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":st=Hm;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":st=Zx;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":st=fM;break;case og:case lg:case ug:st=Jx;break;case cg:st=dM;break;case"scroll":case"scrollend":st=qx;break;case"wheel":st=mM;break;case"copy":case"cut":case"paste":st=$x;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":st=Vm;break;case"submit":st=uM;break;case"toggle":case"beforetoggle":st=_M}var jt=(n&4)!==0,Ae=!jt&&(t==="scroll"||t==="scrollend"),K=jt?Y!==null?Y+"Capture":null:Y;jt=[];for(var V=Q,tt;V!==null;){var _t=V;if(tt=_t.stateNode,_t=_t.tag,_t!==5&&_t!==26&&_t!==27||tt===null||K===null||(_t=No(V,K),_t!=null&&jt.push(cl(V,_t,tt))),Ae)break;V=V.return}0<jt.length&&(Y=new st(Y,Gt,null,a,lt),vt.push({event:Y,listeners:jt}))}}if((n&7)===0){t:{if(st=t==="mouseover"||t==="pointerover",Y=t==="mouseout"||t==="pointerout",st&&a!==lf&&(Gt=a.relatedTarget||a.fromElement)&&(Ht(Gt)||Gt[R]))break t;(Y||st)&&(Gt=lt.window===lt?lt:(st=lt.ownerDocument)?st.defaultView||st.parentWindow:window,Y?(st=a.relatedTarget||a.toElement,Y=Q,st=st?Ht(st):null,st!==null&&(Ae=c(st),jt=st.tag,st!==Ae||jt!==5&&jt!==27&&jt!==6)&&(st=null)):(Y=null,st=Q),Y!==st&&(jt=Hm,_t="onMouseLeave",K="onMouseEnter",V="mouse",(t==="pointerout"||t==="pointerover")&&(jt=Vm,_t="onPointerLeave",K="onPointerEnter",V="pointer"),Ae=Y==null?Gt:de(Y),tt=st==null?Gt:de(st),Gt=new jt(_t,V+"leave",Y,a,lt),Gt.target=Ae,Gt.relatedTarget=tt,_t=null,Ht(lt)===Q&&(jt=new jt(K,V+"enter",st,a,lt),jt.target=tt,jt.relatedTarget=Ae,_t=jt),Ae=_t,jt=Y&&st?L(Y,st,Ey):null,Y!==null&&B_(vt,Gt,Y,jt,!1),st!==null&&Ae!==null&&B_(vt,Ae,st,jt,!0)))}t:{if(Y=Q?de(Q):window,st=Y.nodeName&&Y.nodeName.toLowerCase(),st==="select"||st==="input"&&Y.type==="file")var Zt=Qm;else if(Zm(Y))if(Jm)Zt=RM;else{Zt=bM;var ze=TM}else st=Y.nodeName,!st||st.toLowerCase()!=="input"||Y.type!=="checkbox"&&Y.type!=="radio"?Q&&of(Q.elementType)&&(Zt=Qm):Zt=AM;if(Zt&&(Zt=Zt(t,Q))){Km(vt,Zt,a,lt);break t}ze&&ze(t,Y,Q)}switch(ze=Q?de(Q):window,t){case"focusin":(Zm(ze)||ze.contentEditable==="true")&&(Sr=ze,yf=Q,Fo=null);break;case"focusout":Fo=yf=Sr=null;break;case"mousedown":Ef=!0;break;case"contextmenu":case"mouseup":case"dragend":Ef=!1,sg(vt,a,lt);break;case"selectionchange":if(wM)break;case"keydown":case"keyup":sg(vt,a,lt)}var se;if(_f)t:{switch(t){case"compositionstart":var pe="onCompositionStart";break t;case"compositionend":pe="onCompositionEnd";break t;case"compositionupdate":pe="onCompositionUpdate";break t}pe=void 0}else vr?qm(t,a)&&(pe="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(pe="onCompositionStart");pe&&(km&&a.locale!=="ko"&&(vr||pe!=="onCompositionStart"?pe==="onCompositionEnd"&&vr&&(se=Bm()):(Za=lt,hf="value"in Za?Za.value:Za.textContent,vr=!0)),ze=Ju(Q,pe),0<ze.length&&(pe=new Gm(pe,t,null,a,lt),vt.push({event:pe,listeners:ze}),se?pe.data=se:(se=Ym(a),se!==null&&(pe.data=se)))),(se=SM?xM(t,a):MM(t,a))&&(pe=Ju(Q,"onBeforeInput"),0<pe.length&&(ze=new Gm("onBeforeInput","beforeinput",null,a,lt),vt.push({event:ze,listeners:pe}),ze.data=se)),Sy(vt,t,Q,a,lt)}I_(vt,n)})}function cl(t,n,a){return{instance:t,listener:n,currentTarget:a}}function Ju(t,n){for(var a=n+"Capture",r=[];t!==null;){var u=t,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=No(t,a),u!=null&&r.unshift(cl(t,u,f)),u=No(t,n),u!=null&&r.push(cl(t,u,f))),t.tag===3)return r;t=t.return}return[]}function Ey(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function B_(t,n,a,r,u){for(var f=n._reactName,_=[];a!==null&&a!==r;){var A=a,z=A.alternate,Q=A.stateNode;if(A=A.tag,z!==null&&z===r)break;A!==5&&A!==26&&A!==27||Q===null||(z=Q,u?(Q=No(a,f),Q!=null&&_.unshift(cl(a,Q,z))):u||(Q=No(a,f),Q!=null&&_.push(cl(a,Q,z)))),a=a.return}_.length!==0&&t.push({event:n,listeners:_})}var Ty=/\r\n?/g,by=/\u0000|\uFFFD/g;function F_(t){return(typeof t=="string"?t:""+t).replace(Ty,`
`).replace(by,"")}function H_(t,n){return n=F_(n),F_(t)===n}function je(t,n,a,r,u,f){switch(a){case"children":if(typeof r=="string")n==="body"||n==="textarea"&&r===""||mr(t,r);else if(typeof r=="number"||typeof r=="bigint")n!=="body"&&mr(t,""+r);else return;break;case"className":Ri(t,"class",r);break;case"tabIndex":Ri(t,"tabindex",r);break;case"dir":case"role":case"viewBox":case"width":case"height":Ri(t,a,r);break;case"style":Pm(t,r,f);return;case"data":if(n!=="object"){Ri(t,"data",r);break}case"src":case"href":if(r===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(r==null||typeof r=="function"||typeof r=="symbol"||typeof r=="boolean"){t.removeAttribute(a);break}r=Wl(r),t.setAttribute(a,r);break;case"action":case"formAction":if(typeof r=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&je(t,n,"name",u.name,u,null),je(t,n,"formEncType",u.formEncType,u,null),je(t,n,"formMethod",u.formMethod,u,null),je(t,n,"formTarget",u.formTarget,u,null)):(je(t,n,"encType",u.encType,u,null),je(t,n,"method",u.method,u,null),je(t,n,"target",u.target,u,null)));if(r==null||typeof r=="symbol"||typeof r=="boolean"){t.removeAttribute(a);break}r=Wl(r),t.setAttribute(a,r);break;case"onClick":r!=null&&(t.onclick=na);return;case"onScroll":r!=null&&Oe("scroll",t);return;case"onScrollEnd":r!=null&&Oe("scrollend",t);return;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(u.children!=null)throw Error(s(60));(f!=null?f.__html:void 0)!==a&&(t.innerHTML=a)}}break;case"multiple":t.multiple=r&&typeof r!="function"&&typeof r!="symbol";break;case"muted":t.muted=r&&typeof r!="function"&&typeof r!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(r==null||typeof r=="function"||typeof r=="boolean"||typeof r=="symbol"){t.removeAttribute("xlink:href");break}a=Wl(r),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":r!=null&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,r):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":r&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":r===!0?t.setAttribute(a,""):r!==!1&&r!=null&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,r):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":r!=null&&typeof r!="function"&&typeof r!="symbol"&&!isNaN(r)&&1<=r?t.setAttribute(a,r):t.removeAttribute(a);break;case"rowSpan":case"start":r==null||typeof r=="function"||typeof r=="symbol"||isNaN(r)?t.removeAttribute(a):t.setAttribute(a,r);break;case"popover":Oe("beforetoggle",t),Oe("toggle",t),pi(t,"popover",r);break;case"xlinkActuate":Ee(t,"http://www.w3.org/1999/xlink","xlink:actuate",r);break;case"xlinkArcrole":Ee(t,"http://www.w3.org/1999/xlink","xlink:arcrole",r);break;case"xlinkRole":Ee(t,"http://www.w3.org/1999/xlink","xlink:role",r);break;case"xlinkShow":Ee(t,"http://www.w3.org/1999/xlink","xlink:show",r);break;case"xlinkTitle":Ee(t,"http://www.w3.org/1999/xlink","xlink:title",r);break;case"xlinkType":Ee(t,"http://www.w3.org/1999/xlink","xlink:type",r);break;case"xmlBase":Ee(t,"http://www.w3.org/XML/1998/namespace","xml:base",r);break;case"xmlLang":Ee(t,"http://www.w3.org/XML/1998/namespace","xml:lang",r);break;case"xmlSpace":Ee(t,"http://www.w3.org/XML/1998/namespace","xml:space",r);break;case"is":pi(t,"is",r);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=Xx.get(a)||a,pi(t,a,r);else return}me=!0}function sd(t,n,a,r,u,f){switch(a){case"style":Pm(t,r,f);return;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(u.children!=null)throw Error(s(60));(f!=null?f.__html:void 0)!==a&&(t.innerHTML=a)}}break;case"children":if(typeof r=="string")mr(t,r);else if(typeof r=="number"||typeof r=="bigint")mr(t,""+r);else return;break;case"onScroll":r!=null&&Oe("scroll",t);return;case"onScrollEnd":r!=null&&Oe("scrollend",t);return;case"onClick":r!=null&&(t.onclick=na);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Ke.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=t[zn]||null,n=n!=null?n[a]:null,typeof n=="function"&&t.removeEventListener(f,n,u),typeof r=="function")){typeof n!="function"&&n!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(f,r,u);break t}me=!0,a in t?t[a]=r:r===!0?t.setAttribute(a,""):pi(t,a,r)}return}me=!0}function Vn(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Oe("error",t),Oe("load",t);var r=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var _=a[f];if(_!=null)switch(f){case"src":r=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:je(t,n,f,_,a,null)}}u&&je(t,n,"srcSet",a.srcSet,a,null),r&&je(t,n,"src",a.src,a,null);return;case"input":Oe("invalid",t);var A=f=_=u=null,z=null,Q=null;for(r in a)if(a.hasOwnProperty(r)){var lt=a[r];if(lt!=null)switch(r){case"name":u=lt;break;case"type":_=lt;break;case"checked":z=lt;break;case"defaultChecked":Q=lt;break;case"value":f=lt;break;case"defaultValue":A=lt;break;case"children":case"dangerouslySetInnerHTML":if(lt!=null)throw Error(s(137,n));break;default:je(t,n,r,lt,a,null)}}Nm(t,f,A,z,Q,_,u,!1);return;case"select":Oe("invalid",t),r=_=f=null;for(u in a)if(a.hasOwnProperty(u)&&(A=a[u],A!=null))switch(u){case"value":f=A;break;case"defaultValue":_=A;break;case"multiple":r=A;default:je(t,n,u,A,a,null)}n=f,a=_,t.multiple=!!r,n!=null?pr(t,!!r,n,!1):a!=null&&pr(t,!!r,a,!0);return;case"textarea":Oe("invalid",t),f=u=r=null;for(_ in a)if(a.hasOwnProperty(_)&&(A=a[_],A!=null))switch(_){case"value":r=A;break;case"defaultValue":u=A;break;case"children":f=A;break;case"dangerouslySetInnerHTML":if(A!=null)throw Error(s(91));break;default:je(t,n,_,A,a,null)}Um(t,r,u,f);return;case"option":for(z in a)if(a.hasOwnProperty(z)&&(r=a[z],r!=null))switch(z){case"selected":t.selected=r&&typeof r!="function"&&typeof r!="symbol";break;default:je(t,n,z,r,a,null)}return;case"dialog":Oe("beforetoggle",t),Oe("toggle",t),Oe("cancel",t),Oe("close",t);break;case"iframe":case"object":Oe("load",t);break;case"video":case"audio":for(r=0;r<ul.length;r++)Oe(ul[r],t);break;case"image":Oe("error",t),Oe("load",t);break;case"details":Oe("toggle",t);break;case"embed":case"source":case"link":Oe("error",t),Oe("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(Q in a)if(a.hasOwnProperty(Q)&&(r=a[Q],r!=null))switch(Q){case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:je(t,n,Q,r,a,null)}return;default:if(of(n)){for(lt in a)a.hasOwnProperty(lt)&&(r=a[lt],r!==void 0&&sd(t,n,lt,r,a,void 0));return}}for(A in a)a.hasOwnProperty(A)&&(r=a[A],r!=null&&je(t,n,A,r,a,null))}var Ay={};function Ry(t,n,a,r){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,_=null,A=null,z=null,Q=null,lt=null;for(st in a){var vt=a[st];if(a.hasOwnProperty(st)&&vt!=null)switch(st){case"checked":break;case"value":break;case"defaultValue":z=vt;default:r.hasOwnProperty(st)||je(t,n,st,null,r,vt)}}for(var Y in r){var st=r[Y];if(vt=a[Y],r.hasOwnProperty(Y)&&(st!=null||vt!=null))switch(Y){case"type":st!==vt&&(me=!0),f=st;break;case"name":st!==vt&&(me=!0),u=st;break;case"checked":st!==vt&&(me=!0),Q=st;break;case"defaultChecked":st!==vt&&(me=!0),lt=st;break;case"value":st!==vt&&(me=!0),_=st;break;case"defaultValue":st!==vt&&(me=!0),A=st;break;case"children":case"dangerouslySetInnerHTML":if(st!=null)throw Error(s(137,n));break;default:st!==vt&&je(t,n,Y,st,r,vt)}}sf(t,_,A,z,Q,lt,f,u);return;case"select":st=_=A=Y=null;for(f in a)if(z=a[f],a.hasOwnProperty(f)&&z!=null)switch(f){case"value":break;case"multiple":st=z;default:r.hasOwnProperty(f)||je(t,n,f,null,r,z)}for(u in r)if(f=r[u],z=a[u],r.hasOwnProperty(u)&&(f!=null||z!=null))switch(u){case"value":f!==z&&(me=!0),Y=f;break;case"defaultValue":f!==z&&(me=!0),A=f;break;case"multiple":f!==z&&(me=!0),_=f;default:f!==z&&je(t,n,u,f,r,z)}n=A,a=_,r=st,Y!=null?pr(t,!!a,Y,!1):!!r!=!!a&&(n!=null?pr(t,!!a,n,!0):pr(t,!!a,a?[]:"",!1));return;case"textarea":st=Y=null;for(A in a)if(u=a[A],a.hasOwnProperty(A)&&u!=null&&!r.hasOwnProperty(A))switch(A){case"value":break;case"children":break;default:je(t,n,A,null,r,u)}for(_ in r)if(u=r[_],f=a[_],r.hasOwnProperty(_)&&(u!=null||f!=null))switch(_){case"value":u!==f&&(me=!0),Y=u;break;case"defaultValue":u!==f&&(me=!0),st=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(s(91));break;default:u!==f&&je(t,n,_,u,r,f)}Lm(t,Y,st);return;case"option":for(var Gt in a)if(Y=a[Gt],a.hasOwnProperty(Gt)&&Y!=null&&!r.hasOwnProperty(Gt))switch(Gt){case"selected":t.selected=!1;break;default:je(t,n,Gt,null,r,Y)}for(z in r)if(Y=r[z],st=a[z],r.hasOwnProperty(z)&&Y!==st&&(Y!=null||st!=null))switch(z){case"selected":Y!==st&&(me=!0),t.selected=Y&&typeof Y!="function"&&typeof Y!="symbol";break;default:je(t,n,z,Y,r,st)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var jt in a)Y=a[jt],a.hasOwnProperty(jt)&&Y!=null&&!r.hasOwnProperty(jt)&&je(t,n,jt,null,r,Y);for(Q in r)if(Y=r[Q],st=a[Q],r.hasOwnProperty(Q)&&Y!==st&&(Y!=null||st!=null))switch(Q){case"children":case"dangerouslySetInnerHTML":if(Y!=null)throw Error(s(137,n));break;default:je(t,n,Q,Y,r,st)}return;default:if(of(n)){for(var Ae in a)Y=a[Ae],a.hasOwnProperty(Ae)&&Y!==void 0&&!r.hasOwnProperty(Ae)&&sd(t,n,Ae,void 0,r,Y);for(lt in r)Y=r[lt],st=a[lt],!r.hasOwnProperty(lt)||Y===st||Y===void 0&&st===void 0||sd(t,n,lt,Y,r,st);return}}for(var K in a)Y=a[K],a.hasOwnProperty(K)&&Y!=null&&!r.hasOwnProperty(K)&&je(t,n,K,null,r,Y);for(vt in r)Y=r[vt],st=a[vt],!r.hasOwnProperty(vt)||Y===st||Y==null&&st==null||je(t,n,vt,Y,r,st)}function G_(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Cy(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),r=0;r<a.length;r++){var u=a[r],f=u.transferSize,_=u.initiatorType,A=u.duration;if(f&&A&&G_(_)){for(_=0,A=u.responseEnd,r+=1;r<a.length;r++){var z=a[r],Q=z.startTime;if(Q>A)break;var lt=z.transferSize,vt=z.initiatorType;lt&&G_(vt)&&(z=z.responseEnd,_+=lt*(z<A?1:(A-Q)/(z-Q)))}if(--r,n+=8*(f+_)/(u.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var rd=null,od=null;function fl(t){return t.nodeType===9?t:t.ownerDocument}function V_(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function k_(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function X_(t,n,a,r){return a=fl(a).createElement(t),a[An]=r,a[zn]=n,Vn(a,t,n),Bt(a),a}function ld(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var ud=null;function wy(){var t=window.event;return t&&t.type==="popstate"?t===ud?!1:(ud=t,!0):(ud=null,!1)}var cd=typeof setTimeout=="function"?setTimeout:void 0,Dy=typeof clearTimeout=="function"?clearTimeout:void 0,W_=typeof Promise=="function"?Promise:void 0,q_=typeof requestAnimationFrame=="function"?requestAnimationFrame:cd,Ny=typeof queueMicrotask=="function"?queueMicrotask:typeof W_<"u"?function(t){return W_.resolve(null).then(t).catch(Ly)}:cd;function Ly(t){setTimeout(function(){throw t})}function ps(t){return t==="head"}function Y_(t,n){var a=n,r=0;do{var u=a.nextSibling;if(t.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(r===0){t.removeChild(u),jr(n);return}r--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")r++;else if(a==="html")vd(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,vd(a);for(var f=a.firstChild;f;){var _=f.nextSibling,A=f.nodeName;f[It]||A==="SCRIPT"||A==="STYLE"||A==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=_}}else a==="body"&&vd(t.ownerDocument.body);a=u}while(a);jr(n)}function Z_(t,n){var a=t;t=0;do{var r=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),r&&r.nodeType===8)if(a=r.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=r}while(a)}function K_(t,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,t.style.viewTransitionName=n,a!=null&&(t.style.viewTransitionClass=a),a=getComputedStyle(t),a.display==="inline"){if(n=t.getClientRects(),n.length===1)var r=1;else for(var u=r=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&r++}r===1&&(t=t.style,t.display=n.length===1?"inline-block":"block",t.marginTop="-"+a.paddingTop,t.marginBottom="-"+a.paddingBottom)}}function Q_(t,n){t=t.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;t.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,t.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),t.display==="inline-block"&&(n==null?t.display=t.margin="":(a=n.display,t.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?t.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],t.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],t.marginBottom=n==null||typeof n=="boolean"?"":n)))}function Uy(t,n,a){return a=a.ownerDocument.defaultView,{rect:t,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=a.innerHeight&&t.left<=a.innerWidth}}function fd(t){var n=t.getBoundingClientRect(),a=getComputedStyle(t);return Uy(n,a,t)}function Oy(t){return t.documentElement.clientHeight}function Py(t){this.addEventListener("load",t),this.addEventListener("error",t)}function Iy(t,n,a,r,u,f,_,A,z){var Q=n.nodeType===9?n:n.ownerDocument;try{var lt=Q.startViewTransition({update:function(){var Y=Q.defaultView,st=Y.navigation&&Y.navigation.transition,Gt=Q.fonts.status;r();var jt=[];if(Gt==="loaded"&&(Oy(Q),Q.fonts.status==="loading"&&jt.push(Q.fonts.ready)),Gt=jt.length,t!==null)for(var Ae=t.suspenseyImages,K=0,V=0;V<Ae.length;V++){var tt=Ae[V];if(!tt.complete){var _t=tt.getBoundingClientRect();if(0<_t.bottom&&0<_t.right&&_t.top<Y.innerHeight&&_t.left<Y.innerWidth){if(K+=_v(tt),K>tc){jt.length=Gt;break}tt=new Promise(Py.bind(tt)),jt.push(tt)}}}if(0<jt.length)return Y=Promise.race([Promise.all(jt),new Promise(function(Zt){return setTimeout(Zt,500)})]).then(u,u),(st?Promise.allSettled([st.finished,Y]):Y).then(f,f);if(u(),st)return st.finished.then(f,f);f()},types:a});Q.__reactViewTransition=lt;var vt=[];return lt.ready.then(function(){for(var Y=Q.documentElement.getAnimations({subtree:!0}),st=0;st<Y.length;st++){var Gt=Y[st],jt=Gt.effect,Ae=jt.pseudoElement;if(Ae!=null&&Ae.startsWith("::view-transition")){vt.push(Gt),Gt=jt.getKeyframes();for(var K=Ae=void 0,V=!0,tt=0;tt<Gt.length;tt++){var _t=Gt[tt],Zt=_t.width;if(Ae===void 0)Ae=Zt;else if(Ae!==Zt){V=!1;break}if(Zt=_t.height,K===void 0)K=Zt;else if(K!==Zt){V=!1;break}delete _t.width,delete _t.height,_t.transform==="none"&&delete _t.transform}V&&Ae!==void 0&&K!==void 0&&(jt.setKeyframes(Gt),V=getComputedStyle(jt.target,jt.pseudoElement),V.width!==Ae||V.height!==K)&&(V=Gt[0],V.width=Ae,V.height=K,V=Gt[Gt.length-1],V.width=Ae,V.height=K,jt.setKeyframes(Gt))}}_()},function(Y){Q.__reactViewTransition===lt&&(Q.__reactViewTransition=null);try{if(typeof Y=="object"&&Y!==null)switch(Y.name){case"InvalidStateError":(Y.message==="View transition was skipped because document visibility state is hidden."||Y.message==="Skipping view transition because document visibility state has become hidden."||Y.message==="Skipping view transition because viewport size changed."||Y.message==="Transition was aborted because of invalid state")&&(Y=null)}Y!==null&&z(Y)}finally{r(),u(),_()}}),lt.finished.finally(function(){for(var Y=0;Y<vt.length;Y++)vt[Y].cancel();Q.__reactViewTransition===lt&&(Q.__reactViewTransition=null),A()}),lt}catch{return r(),u(),_(),null}}function er(t,n){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+n+")"}er.prototype.animate=function(t,n){return n=typeof n=="number"?{duration:n}:E({},n),n.pseudoElement=this._selector,this._scope.animate(t,n)},er.prototype.getAnimations=function(){for(var t=this._scope,n=this._selector,a=t.getAnimations({subtree:!0}),r=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===t&&f.pseudoElement===n&&r.push(a[u])}return r},er.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function J_(t){return{name:t,group:new er("group",t),imagePair:new er("image-pair",t),old:new er("old",t),new:new er("new",t)}}function Mi(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}Mi.prototype.addEventListener=function(t,n,a){var r=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(r=a.signal||null,r!==null&&r.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if($_(f,t,n,a)===-1){var _=this,A=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(A=function(z){_.removeEventListener(t,n,a),typeof n=="function"?n.call(this,z):n.handleEvent(z)}),r!==null&&(u=_.removeEventListener.bind(_,t,n,a),r.addEventListener("abort",u,{once:!0}),u=r.removeEventListener.bind(r,"abort",u)),r=qr(a),f.push({type:t,listener:n,optionsOrUseCapture:a,attachedListener:A,cleanup:u}),g(this._fragmentFiber.child,!1,zy,t,A,r)}this._eventListeners=f}};function zy(t,n,a,r){return x(t).addEventListener(n,a,r),!1}Mi.prototype.removeEventListener=function(t,n,a){var r=this._eventListeners;if(r!==null&&(n=$_(r,t,n,a),n!==-1)){var u=r[n];a=u.attachedListener;var f=u.cleanup;u=qr(u.optionsOrUseCapture),g(this._fragmentFiber.child,!1,By,t,a,u),r.splice(n,1),f!==null&&f()}};function By(t,n,a,r){return x(t).removeEventListener(n,a,r),!1}function qr(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function j_(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function $_(t,n,a,r){if(t.length===0)return-1;r=j_(r);for(var u=0;u<t.length;u++){var f=t[u];if(f.type===n&&f.listener===a&&j_(f.optionsOrUseCapture)===r)return u}return-1}Mi.prototype.dispatchEvent=function(t){var n=S(this._fragmentFiber);if(n===null)return!0;n=x(n);var a=this._eventListeners;if(a!==null&&0<a.length||!t.bubbles){var r=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];r.addEventListener(f.type,f.attachedListener,qr(f.optionsOrUseCapture))}if(n.appendChild(r),t=r.dispatchEvent(t),a)for(u=0;u<a.length;u++)f=a[u],r.removeEventListener(f.type,f.attachedListener,qr(f.optionsOrUseCapture));return n.removeChild(r),t}return n.dispatchEvent(t)},Mi.prototype.focus=function(t){g(this._fragmentFiber.child,!0,tv,t,void 0,void 0)};function tv(t,n){return t.tag===6?!1:(t=x(t),Qy(t,n))}Mi.prototype.focusLast=function(t){var n=[];g(this._fragmentFiber.child,!0,hd,n,void 0,void 0);for(var a=n.length-1;0<=a&&!tv(n[a],t);a--);};function hd(t,n){return n.push(t),!1}Mi.prototype.blur=function(){var t=S(this._fragmentFiber);t!==null&&(t=x(t),t=fl(t).activeElement,t!==null&&g(this._fragmentFiber.child,!1,Fy,t,void 0,void 0))};function Fy(t,n){return t.tag===6?!1:(t=x(t),t===n||t.contains(n)?(n.blur(),!0):!1)}Mi.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),g(this._fragmentFiber.child,!1,Hy,t,void 0,void 0)};function Hy(t,n){return t.tag===6||(t=x(t),n.observe(t)),!1}Mi.prototype.unobserveUsing=function(t){var n=this._observers;if(n!==null&&n.has(t)){n.delete(t),g(this._fragmentFiber.child,!1,Gy,t,void 0,void 0);for(var a=n=0;a<Ki.length;a++){var r=Ki[a];r.fragmentInstance===this&&r.observer===t?t.unobserve(r.instance):Ki[n++]=r}Ki.length=n}};function Gy(t,n){return t.tag===6||(t=x(t),n.unobserve(t)),!1}var Ki=[],dd=!1;function Vy(t,n,a){Ki.push({fragmentInstance:t,observer:n,instance:a}),dd||(dd=!0,Jy(function(){dd=!1;var r=Ki;Ki=[];for(var u=0;u<r.length;u++){var f=r[u];f.observer.unobserve(f.instance)}}))}Mi.prototype.getClientRects=function(){var t=[];return g(this._fragmentFiber.child,!1,ky,t,void 0,void 0),t};function ky(t,n){if(t.tag===6){t=t.stateNode;var a=t.ownerDocument.createRange();a.selectNodeContents(t),n.push.apply(n,a.getClientRects())}else t=x(t),n.push.apply(n,t.getClientRects());return!1}Mi.prototype.getRootNode=function(t){var n=S(this._fragmentFiber);return n===null?this:x(n).getRootNode(t)},Mi.prototype.compareDocumentPosition=function(t){var n=S(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];g(this._fragmentFiber.child,!1,hd,a,void 0,void 0);var r=x(n);if(a.length===0){if(a=r,y(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=r=a.compareDocumentPosition(t);return a===t?u=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=T(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(t=x(a).compareDocumentPosition(t),u=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=x(a[0]),u=x(a[a.length-1]);var f=y(this._fragmentFiber)?n.parentElement:r;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var _=n.compareDocumentPosition(t),A=u.compareDocumentPosition(t),z=_&Node.DOCUMENT_POSITION_CONTAINED_BY||A&Node.DOCUMENT_POSITION_CONTAINED_BY;return A=r&&f&&_&Node.DOCUMENT_POSITION_FOLLOWING&&A&Node.DOCUMENT_POSITION_PRECEDING,n=r&&n===t||f&&u===t||z||A?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&n===t||!f&&u===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:_,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||Xy(n,this._fragmentFiber,a[0],a[a.length-1],t)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function Xy(t,n,a,r,u){var f=Ht(u);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)t:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break t}f=f.return}a=!1}return a}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;t:{for(f=n,n=S(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break t}f=f.return}f=!1}return f}return t&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=L(a,f,I),n===null?n=!1:(g(n,!0,P,f,a),f=M,M=null,n=f!==null)),n):t&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===r)&&(n=L(r,f,I),n===null?n=!1:(g(n,!0,U,f,r),f=M,D=M=null,n=f!==null)),n):!1}function ev(t,n){var a=t.ownerDocument.createRange();a.selectNodeContents(t),t=a.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,n?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}Mi.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(s(566));var n=[];g(this._fragmentFiber.child,!1,hd,n,void 0,void 0);var a=t!==!1;if(n.length===0){var r=T(this._fragmentFiber);if(r=a?r[1]||r[0]||S(this._fragmentFiber):r[0]||r[1],r===null)return;if(r.tag===6){t=x(r),ev(t,a);return}if(r=x(r),r.nodeType!==9){if(r.nodeType===11){a="host"in r?r.host:null,a!==null&&a.scrollIntoView(t);return}r.scrollIntoView(t)}}for(r=a?n.length-1:0;r!==(a?-1:n.length);){var u=n[r];u.tag===6?(u=x(u),ev(u,a)):x(u).scrollIntoView(t),r+=a?-1:1}};function Wy(t,n){return t=x(t),nv(t,n),!1}function nv(t,n){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(n)}function iv(t,n){var a=n._eventListeners;if(a!==null)for(var r=0;r<a.length;r++){var u=a[r];t.addEventListener(u.type,u.attachedListener,qr(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var _=0,A=0;A<Ki.length;A++){var z=Ki[A];(z.fragmentInstance!==n||z.observer!==f||z.instance!==t)&&(Ki[_++]=z)}Ki.length=_,f.observe(t)}),nv(t,n))}function qy(t,n){var a=n._eventListeners;if(a!==null)for(var r=0;r<a.length;r++){var u=a[r];t.removeEventListener(u.type,u.attachedListener,qr(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?Vy(n,f,t):f.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(n))}function pd(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":pd(a),zt(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function Yy(t,n,a,r){for(;t.nodeType===1;){var u=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!r&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(r){if(!t[It])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(f=t.getAttribute("rel"),f==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(f!==u.rel||t.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||t.getAttribute("title")!==(u.title==null?null:u.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(f=t.getAttribute("src"),(f!==(u.src==null?null:u.src)||t.getAttribute("type")!==(u.type==null?null:u.type)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&t.getAttribute("name")===f)return t}else return t;if(t=Ii(t.nextSibling),t===null)break}return null}function Zy(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=Ii(t.nextSibling),t===null))return null;return t}function av(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=Ii(t.nextSibling),t===null))return null;return t}function md(t){return t.data==="$?"||t.data==="$~"}function gd(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function Ky(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var r=function(){n(),a.removeEventListener("DOMContentLoaded",r)};a.addEventListener("DOMContentLoaded",r),t._reactRetry=r}}function Ii(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var _d=null;function sv(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return Ii(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function rv(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function Qy(t,n){function a(){r=!0}if(t.ownerDocument.activeElement===t)return!0;var r=!1;try{t.ownerDocument.addEventListener("focus",a,!0),(t.focus||HTMLElement.prototype.focus).call(t,n)}finally{t.ownerDocument.removeEventListener("focus",a,!0)}return r}function Jy(t){q_(function(){q_(function(n){return t(n)})})}function ov(t,n,a){switch(n=fl(a),t){case"html":if(t=n.documentElement,!t)throw Error(s(452));return t;case"head":if(t=n.head,!t)throw Error(s(453));return t;case"body":if(t=n.body,!t)throw Error(s(454));return t;default:throw Error(s(451))}}function lv(t,n,a){for(var r in a){var u=a[r];a.hasOwnProperty(r)&&u!=null&&je(t,n,r,null,Ay,u)}a.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===na&&(t.onclick=null),zt(t)}function vd(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);zt(t)}var zi=new Map,uv=new Set;function hl(t){if(typeof t.getRootNode=="function"){var n=t.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return t.nodeType===9?t:t.ownerDocument}var Pa=kt.d;kt.d={f:jy,r:$y,D:tE,C:eE,L:nE,m:iE,X:sE,S:aE,M:rE};function jy(){var t=Pa.f(),n=Wu();return t||n}function $y(t){var n=Kt(t);n!==null&&n.tag===5&&n.type==="form"?f0(n):Pa.r(t)}var Yr=typeof document>"u"?null:document;function cv(t,n,a){var r=Yr;if(r&&typeof n=="string"&&n){var u=wi(n);u='link[rel="'+t+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),uv.has(u)||(uv.add(u),t={rel:t,crossOrigin:a,href:n},r.querySelector(u)===null&&(n=r.createElement("link"),Vn(n,"link",t),Bt(n),r.head.appendChild(n)))}}function tE(t){Pa.D(t),cv("dns-prefetch",t,null)}function eE(t,n){Pa.C(t,n),cv("preconnect",t,n)}function nE(t,n,a){Pa.L(t,n,a);var r=Yr;if(r&&t&&n){var u='link[rel="preload"][as="'+wi(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+wi(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+wi(a.imageSizes)+'"]')):u+='[href="'+wi(t)+'"]';var f=u;switch(n){case"style":f=Zr(t);break;case"script":f=Kr(t)}if(!(zi.has(f)||(t=E({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),zi.set(f,t),r.querySelector(u)!==null||n==="style"&&r.querySelector(dl(f))||n==="script"&&r.querySelector(pl(f))))){var _=r.createElement("link");Vn(_,"link",t),n==="style"&&(_[Yt]=!0,_.onload=_.onerror=function(){De(_)}),Bt(_),r.head.appendChild(_)}}}function iE(t,n){Pa.m(t,n);var a=Yr;if(a&&t){var r=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+wi(r)+'"][href="'+wi(t)+'"]',f=u;switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=Kr(t)}if(!zi.has(f)&&(t=E({rel:"modulepreload",href:t},n),zi.set(f,t),a.querySelector(u)===null)){switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(pl(f)))return}r=a.createElement("link"),Vn(r,"link",t),Bt(r),a.head.appendChild(r)}}}function aE(t,n,a){Pa.S(t,n,a);var r=Yr;if(r&&t){var u=ye(r).hoistableStyles,f=Zr(t);n=n||"default";var _=u.get(f);if(!_){var A={loading:0,preload:null};if(_=r.querySelector(dl(f)))A.loading=5;else{t=E({rel:"stylesheet",href:t,"data-precedence":n},a),(a=zi.get(f))&&Sd(t,a);var z=_=r.createElement("link");Bt(z),Vn(z,"link",t),z._p=new Promise(function(Q,lt){z.onload=Q,z.onerror=lt}),z.addEventListener("load",function(){A.loading|=1}),z.addEventListener("error",function(){A.loading|=2}),A.loading|=4,ju(_,n,r)}_={type:"stylesheet",instance:_,count:1,state:A},u.set(f,_)}}}function sE(t,n){Pa.X(t,n);var a=Yr;if(a&&t){var r=ye(a).hoistableScripts,u=Kr(t),f=r.get(u);f||(f=a.querySelector(pl(u)),f||(t=E({src:t,async:!0},n),(n=zi.get(u))&&xd(t,n),f=a.createElement("script"),Bt(f),Vn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(u,f))}}function rE(t,n){Pa.M(t,n);var a=Yr;if(a&&t){var r=ye(a).hoistableScripts,u=Kr(t),f=r.get(u);f||(f=a.querySelector(pl(u)),f||(t=E({src:t,async:!0,type:"module"},n),(n=zi.get(u))&&xd(t,n),f=a.createElement("script"),Bt(f),Vn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(u,f))}}function fv(t,n,a,r){var u=(u=Mt.current)?hl(u):null;if(!u)throw Error(s(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=Zr(a.href),n=ye(u).hoistableStyles,r=n.get(a),r||(r={type:"style",instance:null,count:0,state:null},n.set(a,r)),r):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=Zr(a.href);var f=ye(u).hoistableStyles,_=f.get(t);if(_||(u=u.ownerDocument||u,_={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(t,_),(f=u.querySelector(dl(t)))?f._p||(_.instance=f,_.state.loading=5):(f=zi.get(t),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},zi.set(t,f)),oE(u,t,f,_.state))),n&&r===null)throw Error(s(528,""));return _}if(n&&r!==null)throw Error(s(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=Kr(a),n=ye(u).hoistableScripts,r=n.get(a),r||(r={type:"script",instance:null,count:0,state:null},n.set(a,r)),r):{type:"void",instance:null,count:0,state:null};default:throw Error(s(444,t))}}function Zr(t){return'href="'+wi(t)+'"'}function dl(t){return'link[rel="stylesheet"]['+t+"]"}function hv(t){return E({},t,{"data-precedence":t.precedence,precedence:null})}function oE(t,n,a,r){if(n=t.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[Yt]!==!0){r.loading=1;return}}else n=t.createElement("link"),n[Yt]=!0,n.onload=n.onerror=De.bind(null,n),Vn(n,"link",a),Bt(n),t.head.appendChild(n);r.preload=n,n.addEventListener("load",function(){return r.loading|=1}),n.addEventListener("error",function(){return r.loading|=2})}function Kr(t){return'[src="'+wi(t)+'"]'}function pl(t){return"script[async]"+t}function dv(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var r=t.querySelector('style[data-href~="'+wi(a.href)+'"]');if(r)return n.instance=r,Bt(r),r;var u=E({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return r=(t.ownerDocument||t).createElement("style"),Bt(r),Vn(r,"style",u),ju(r,a.precedence,t),n.instance=r;case"stylesheet":u=Zr(a.href);var f=t.querySelector(dl(u));if(f)return n.state.loading|=4,n.instance=f,Bt(f),f;r=hv(a),(u=zi.get(u))&&Sd(r,u),f=(t.ownerDocument||t).createElement("link"),Bt(f);var _=f;return _._p=new Promise(function(A,z){_.onload=A,_.onerror=z}),Vn(f,"link",r),n.state.loading|=4,ju(f,a.precedence,t),n.instance=f;case"script":return f=Kr(a.src),(u=t.querySelector(pl(f)))?(n.instance=u,Bt(u),u):(r=a,(u=zi.get(f))&&(r=E({},a),xd(r,u)),t=t.ownerDocument||t,u=t.createElement("script"),Bt(u),Vn(u,"link",r),t.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(s(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(r=n.instance,n.state.loading|=4,ju(r,a.precedence,t));return n.instance}function ju(t,n,a){for(var r=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=r.length?r[r.length-1]:null,f=u,_=0;_<r.length;_++){var A=r[_];if(A.dataset.precedence===n)f=A;else if(f!==u)break}f?f.parentNode.insertBefore(t,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function Sd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function xd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var $u=null;function pv(t,n,a){if($u===null){var r=new Map,u=$u=new Map;u.set(a,r)}else u=$u,r=u.get(a),r||(r=new Map,u.set(a,r));if(r.has(t))return r;for(r.set(t,null),a=a.getElementsByTagName(t),u=0;u<a.length;u++){var f=a[u];if(!(f[It]||f[An]||t==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var _=f.getAttribute(n)||"";_=t+_;var A=r.get(_);A?A.push(f):r.set(_,[f])}}return r}function Md(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function lE(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;switch(n.rel){case"stylesheet":return t=n.disabled,typeof n.precedence=="string"&&t==null;default:return!0}case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function mv(t,n){return t==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function gv(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function _v(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function vv(t,n){typeof n.decode=="function"&&(t.imgCount++,n.complete||(t.imgBytes+=_v(n),t.suspenseyImages.push(n)),t=fE.bind(t),n.decode().then(t,t))}function uE(t,n,a,r){if(a.type==="stylesheet"&&(typeof r.media!="string"||matchMedia(r.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=Zr(r.href),f=n.querySelector(dl(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=ml.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=f,Bt(f);return}f=n.ownerDocument||n,r=hv(r),(u=zi.get(u))&&Sd(r,u),f=f.createElement("link"),Bt(f);var _=f;_._p=new Promise(function(A,z){_.onload=A,_.onerror=z}),Vn(f,"link",r),a.instance=f}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=ml.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var tc=0;function cE(t,n){return t.stylesheets&&t.count===0&&nc(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var r=setTimeout(function(){if(t.stylesheets&&nc(t,t.stylesheets),t.unsuspend){var f=t.unsuspend;t.unsuspend=null,f()}},6e4+n);0<t.imgBytes&&tc===0&&(tc=62500*Cy());var u=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&nc(t,t.stylesheets),t.unsuspend)){var f=t.unsuspend;t.unsuspend=null,f()}},(t.imgBytes>tc?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(r),clearTimeout(u)}}:null}function Sv(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)nc(t,t.stylesheets);else if(t.unsuspend){var n=t.unsuspend;t.unsuspend=null,n()}}}function ml(){this.count--,Sv(this)}function fE(){this.imgCount--,Sv(this)}var ec=null;function nc(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,ec=new Map,n.forEach(hE,t),ec=null,ml.call(t))}function hE(t,n){if(!(n.state.loading&4)){var a=ec.get(t);if(a)var r=a.get(null);else{a=new Map,ec.set(t,a);for(var u=t.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var _=u[f];(_.nodeName==="LINK"||_.getAttribute("media")!=="not all")&&(a.set(_.dataset.precedence,_),r=_)}r&&a.set(null,r)}u=n.instance,_=u.getAttribute("data-precedence"),f=a.get(_)||r,f===r&&a.set(null,u),a.set(_,u),this.count++,r=ml.bind(this),u.addEventListener("load",r),u.addEventListener("error",r),f?f.parentNode.insertBefore(u,f.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(u,t.firstChild)),n.state.loading|=4}}var Qr={$$typeof:et,Provider:null,Consumer:null,_currentValue:Me,_currentValue2:Me,_threadCount:0};function dE(t,n,a,r,u,f,_,A,z){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Ma(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Ma(0),this.hiddenUpdates=Ma(null),this.identifierPrefix=r,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=_,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=z,this.transitionTypes=null,this.incompleteTransitions=new Map}function xv(t,n,a,r,u,f,_,A,z,Q,lt,vt){return t=new dE(t,n,a,_,z,Q,lt,vt,A),n=1,f===!0&&(n|=24),f=ri(3,null,null,n),t.current=f,f.stateNode=t,n=If(),n.refCount++,t.pooledCache=n,n.refCount++,f.memoizedState={element:r,isDehydrated:a,cache:n},Hf(f),t}function Mv(t){return t?(t=yr,t):yr}function yv(t,n,a,r,u,f){u=Mv(u),r.context===null?r.context=u:r.pendingContext=u,r=ns(n),r.payload={element:a},f=f===void 0?null:f,f!==null&&(r.callback=f),a=is(t,r,n),a!==null&&(ci(a,t,n),qo(a,t,n))}function Ev(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function yd(t,n){Ev(t,n),(t=t.alternate)&&Ev(t,n)}function Tv(t){if(t.tag===13||t.tag===31){var n=Bs(t,67108864);n!==null&&ci(n,t,67108864),yd(t,67108864)}}function bv(t){if(t.tag===13||t.tag===31){var n=xi();n=wo(n);var a=Bs(t,n);a!==null&&ci(a,t,n),yd(t,n)}}var Jr=!0;function pE(t,n,a,r){var u=xt.T;xt.T=null;var f=kt.p;try{kt.p=2,Ed(t,n,a,r)}finally{kt.p=f,xt.T=u}}function mE(t,n,a,r){var u=xt.T;xt.T=null;var f=kt.p;try{kt.p=8,Ed(t,n,a,r)}finally{kt.p=f,xt.T=u}}function Ed(t,n,a,r){if(Jr){var u=Td(r);if(u===null)ad(t,n,r,ic,a),Rv(t,r);else if(_E(u,t,n,a,r))r.stopPropagation();else if(Rv(t,r),n&4&&-1<gE.indexOf(t)){for(;u!==null;){var f=Kt(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var _=qn(f.pendingLanes);if(_!==0){var A=f;for(A.pendingLanes|=2,A.entangledLanes|=2;_;){var z=1<<31-qt(_);A.entanglements[1]|=z,_&=~z}ha(f),(qe&6)===0&&(Vu=ot()+500,ll(0))}}break;case 31:case 13:A=Bs(f,2),A!==null&&ci(A,f,2),Wu(),yd(f,2)}if(f=Td(r),f===null&&ad(t,n,r,ic,a),f===u)break;u=f}u!==null&&r.stopPropagation()}else ad(t,n,r,null,a)}}function Td(t){return t=uf(t),bd(t)}var ic=null;function bd(t){if(ic=null,t=Ht(t),t!==null){var n=c(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=h(n),t!==null)return t;t=null}else if(a===31){if(t=d(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return ic=t,null}function Av(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(pt()){case Lt:return 2;case F:return 8;case mt:case dt:return 32;case Dt:return 268435456;default:return 32}default:return 32}}var Ad=!1,ms=null,gs=null,_s=null,gl=new Map,_l=new Map,vs=[],gE="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Rv(t,n){switch(t){case"focusin":case"focusout":ms=null;break;case"dragenter":case"dragleave":gs=null;break;case"mouseover":case"mouseout":_s=null;break;case"pointerover":case"pointerout":gl.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":_l.delete(n.pointerId)}}function vl(t,n,a,r,u,f){return t===null||t.nativeEvent!==f?(t={blockedOn:n,domEventName:a,eventSystemFlags:r,nativeEvent:f,targetContainers:[u]},n!==null&&(n=Kt(n),n!==null&&Tv(n)),t):(t.eventSystemFlags|=r,n=t.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),t)}function _E(t,n,a,r,u){switch(n){case"focusin":return ms=vl(ms,t,n,a,r,u),!0;case"dragenter":return gs=vl(gs,t,n,a,r,u),!0;case"mouseover":return _s=vl(_s,t,n,a,r,u),!0;case"pointerover":var f=u.pointerId;return gl.set(f,vl(gl.get(f)||null,t,n,a,r,u)),!0;case"gotpointercapture":return f=u.pointerId,_l.set(f,vl(_l.get(f)||null,t,n,a,r,u)),!0}return!1}function Cv(t){var n=Ht(t.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){t.blockedOn=n,kl(t.priority,function(){bv(a)});return}}else if(n===31){if(n=d(a),n!==null){t.blockedOn=n,kl(t.priority,function(){bv(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function ac(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=Td(t.nativeEvent);if(a===null){a=t.nativeEvent;var r=new a.constructor(a.type,a);lf=r,a.target.dispatchEvent(r),lf=null}else return n=Kt(a),n!==null&&Tv(n),t.blockedOn=a,!1;n.shift()}return!0}function wv(t,n,a){ac(t)&&a.delete(n)}function vE(){Ad=!1,ms!==null&&ac(ms)&&(ms=null),gs!==null&&ac(gs)&&(gs=null),_s!==null&&ac(_s)&&(_s=null),gl.forEach(wv),_l.forEach(wv)}function sc(t,n){t.blockedOn===n&&(t.blockedOn=null,Ad||(Ad=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,vE)))}var rc=null;function Dv(t){rc!==t&&(rc=t,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){rc===t&&(rc=null);for(var n=0;n<t.length;n+=3){var a=t[n],r=t[n+1],u=t[n+2];if(typeof r!="function"){if(bd(r||a)===null)continue;break}var f=Kt(a);f!==null&&(t.splice(n,3),n-=3,oh(f,{pending:!0,data:u,method:a.method,action:r},r,u))}}))}function jr(t){function n(z){return sc(z,t)}ms!==null&&sc(ms,t),gs!==null&&sc(gs,t),_s!==null&&sc(_s,t),gl.forEach(n),_l.forEach(n);for(var a=0;a<vs.length;a++){var r=vs[a];r.blockedOn===t&&(r.blockedOn=null)}for(;0<vs.length&&(a=vs[0],a.blockedOn===null);)Cv(a),a.blockedOn===null&&vs.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(r=0;r<a.length;r+=3){var u=a[r],f=a[r+1],_=u[zn]||null;if(typeof f=="function")_||Dv(a);else if(_){var A=null;if(f&&f.hasAttribute("formAction")){if(u=f,_=f[zn]||null)A=_.formAction;else if(bd(u)!==null)continue}else A=_.action;typeof A=="function"?a[r+1]=A:(a.splice(r,3),r-=3),Dv(a)}}}function Nv(){function t(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(_){return u=_})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),r||setTimeout(a,20)}function a(){if(!r&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var r=!1,u=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){r=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function Rd(t){this._internalRoot=t}oc.prototype.render=Rd.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(s(409));var a=n.current,r=xi();yv(a,r,t,n,null,null)},oc.prototype.unmount=Rd.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;yv(t.current,2,null,t,null,null),Wu(),n[R]=null}};function oc(t){this._internalRoot=t}oc.prototype.unstable_scheduleHydration=function(t){if(t){var n=Do();t={blockedOn:null,target:t,priority:n};for(var a=0;a<vs.length&&n!==0&&n<vs[a].priority;a++);vs.splice(a,0,t),a===0&&Cv(t)}};var Lv=e.version;if(Lv!=="19.3.1")throw Error(s(527,Lv,"19.3.1"));kt.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(s(188)):(t=Object.keys(t).join(","),Error(s(268,t)));return t=p(n),t=t!==null?v(t):null,t=t===null?null:t.stateNode,t};var SE={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:xt,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var lc=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!lc.isDisabled&&lc.supportsFiber)try{Qt=lc.inject(SE),ae=lc}catch{}}return xl.createRoot=function(t,n){if(!l(t))throw Error(s(299));var a=!1,r="",u=M0,f=y0,_=E0;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(_=n.onRecoverableError)),n=xv(t,1,!1,null,null,a,r,null,u,f,_,Nv),t[R]=n.current,id(t),new Rd(n)},xl.hydrateRoot=function(t,n,a){if(!l(t))throw Error(s(299));var r=!1,u="",f=M0,_=y0,A=E0,z=null;return a!=null&&(a.unstable_strictMode===!0&&(r=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(_=a.onCaughtError),a.onRecoverableError!==void 0&&(A=a.onRecoverableError),a.formState!==void 0&&(z=a.formState)),n=xv(t,1,!0,n,a??null,r,u,z,f,_,A,Nv),n.context=Mv(null),a=n.current,r=xi(),r=wo(r),u=ns(r),u.callback=null,is(a,u,r),a=r,n.current.lanes=a,Vi(n,a),ha(n),t[R]=n.current,id(t),new oc(n)},xl.version="19.3.1",xl}var Vv;function NE(){if(Vv)return Dd.exports;Vv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),Dd.exports=DE(),Dd.exports}var LE=NE();function UE(){return typeof window>"u"?"ws://127.0.0.1:8787/ws":`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}/ws`}function OE(o){try{return new URL(o).origin.replace(/^ws:/,"http:").replace(/^wss:/,"https:")}catch{return""}}function PE(o={}){const e=o.wsUrl??UE(),i=o.httpBase??(o.wsUrl?OE(o.wsUrl):"");let s=o.token,l=null;async function c(){return s||(l||(l=fetch(`${i}/session-token`,{cache:"no-store"}).then(async C=>{if(!C.ok)throw new Error(`API token request failed (HTTP ${C.status})`);const x=await C.json();if(typeof x.token!="string"||x.token.length===0)throw new Error("API returned an invalid session token");return s=x.token,s}).catch(C=>{throw l=null,C})),l)}let h=null,d=1,m=!1,p=null;const v=new Set,g=new Map;async function S(){if(!(m||typeof WebSocket>"u")&&!(h&&(h.readyState===WebSocket.OPEN||h.readyState===WebSocket.CONNECTING)))try{const C=await c();if(m)return;const x=Array.from(new TextEncoder().encode(C),D=>D.toString(16).padStart(2,"0")).join(""),M=new WebSocket(e,[`mcbe-rs-auth.${x}`]);h=M,M.onmessage=D=>{try{const P=JSON.parse(String(D.data));if("event"in P&&P.event){const I=P.event;for(const L of v)L(I);return}const U=typeof P.id=="number"?P.id:null;if(U!==null&&g.has(U)){const I=g.get(U);g.delete(U),clearTimeout(I.timer),typeof P.error=="string"?I.reject(new Error(P.error)):I.resolve(P.result)}}catch{}},M.onclose=()=>{h===M&&(h=null);for(const[D,P]of g)clearTimeout(P.timer),P.reject(new Error("WebSocket disconnected")),g.delete(D);m||(p=setTimeout(()=>void S(),1e3))},M.onerror=()=>M.close()}catch{m||(p=setTimeout(()=>void S(),1e3))}}S();async function y(C,x){const M=await c(),D={...x==null?void 0:x.headers};D.Authorization=`Bearer ${M}`;const P=await fetch(`${i}${C}`,{...x,headers:D}),U=await P.json();if(!P.ok||U.error)throw new Error(U.error??`HTTP ${P.status}`);return U.result}async function T(C){if(h&&h.readyState===WebSocket.OPEN){const x=d++;return new Promise((M,D)=>{const P=setTimeout(()=>{g.delete(x),D(new Error(`Command ${C.op} timed out`))},1e4);g.set(x,{resolve:M,reject:D,timer:P}),h.send(JSON.stringify({id:x,...C}))})}return C.op==="status"?y("/status"):C.op==="terrain"?y("/terrain"):y("/command",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(C)})}return{mode:"websocket",async getStatus(){return await T({op:"status"})},sendCommand:T,async getTerrain(){return await T({op:"terrain"})},async getBlockState(C){try{return await y(`/block-states/${C}`)}catch{return null}},subscribeEvents(C){return v.add(C),()=>{v.delete(C)}},dispose(){m=!0,p&&clearTimeout(p),h&&h.close(),h=null}}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const um="187",IE=0,kv=1,zE=2,Fc=1,BE=2,Dl=3,Ls=0,di=1,Fi=2,go=0,Ul=1,Xv=2,Wv=3,qv=4,FE=5,mo=100,HE=101,GE=102,VE=103,kE=104,XE=200,WE=201,qE=202,YE=203,QS=204,JS=205,ZE=206,KE=207,QE=208,JE=209,jE=210,$E=211,tT=212,eT=213,nT=214,gp=0,_p=1,vp=2,Pl=3,Sp=4,xp=5,Mp=6,yp=7,cm=0,iT=1,aT=2,Va=0,jS=1,$S=2,tx=3,ex=4,nx=5,ix=6,ax=7,sx=300,vo=301,Il=302,Od=303,Pd=304,Ep=1e3,Ga=1001,Tp=1002,an=1003,sT=1004,uc=1005,hi=1006,Id=1007,Cs=1008,bi=1009,rx=1010,ox=1011,zl=1012,fm=1013,va=1014,$i=1015,Sa=1016,hm=1017,dm=1018,So=1020,lx=35902,ux=35899,cx=1021,fx=1022,ga=1023,Us=1026,ws=1027,pm=1028,mm=1029,lr=1030,gm=1031,_m=1033,Hc=33776,Gc=33777,Vc=33778,kc=33779,bp=35840,Ap=35841,Rp=35842,Cp=35843,wp=36196,Dp=37492,Np=37496,Lp=37488,Up=37489,Yc=37490,Op=37491,Pp=37808,Ip=37809,zp=37810,Bp=37811,Fp=37812,Hp=37813,Gp=37814,Vp=37815,kp=37816,Xp=37817,Wp=37818,qp=37819,Yp=37820,Zp=37821,Kp=36492,Qp=36494,Jp=36495,jp=36283,$p=36284,Zc=36285,tm=36286,rT=3200,em=0,oT=1,As="",fi="srgb",Kc="srgb-linear",Qc="linear",$e="srgb",zd=7680,lT=519,uT=512,cT=513,fT=514,hx=515,hT=516,dT=517,dx=518,px=519,pT=35044,mT=35048,Yv="300 es",ta=2e3,Bl=2001;function gT(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function Fl(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function _T(){const o=Fl("canvas");return o.style.display="block",o}const Zv={};function Kv(...o){const e="THREE."+o.shift();console.log(e,...o)}function mx(o){const e=o[0];if(typeof e=="string"&&e.startsWith("TSL:")){const i=o[1];i&&i.isStackTrace?o[0]+=" "+i.getLocation():o[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return o}function ge(...o){o=mx(o);const e="THREE."+o.shift();{const i=o[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...o)}}function Ye(...o){o=mx(o);const e="THREE."+o.shift();{const i=o[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...o)}}function Xc(...o){const e=o.join(" ");e in Zv||(Zv[e]=!0,ge(...o))}function vT(o,e,i){return new Promise(function(s,l){function c(){switch(o.clientWaitSync(e,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:l();break;case o.TIMEOUT_EXPIRED:setTimeout(c,i);break;default:s()}}setTimeout(c,i)})}const ST={[gp]:gp,[vp]:Mp,[Sp]:Sp,[Pl]:xp,[_p]:_p,[Mp]:vp,[yp]:yp,[xp]:Pl};class cr{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){const s=this._listeners;return s===void 0?!1:s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){const s=this._listeners;if(s===void 0)return;const l=s[e];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(e){const i=this._listeners;if(i===void 0)return;const s=i[e.type];if(s!==void 0){e.target=this;const l=s.slice(0);for(let c=0,h=l.length;c<h;c++)l[c].call(this,e);e.target=null}}}const Zn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wc=Math.PI/180,nm=180/Math.PI;function Gl(){const o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(Zn[o&255]+Zn[o>>8&255]+Zn[o>>16&255]+Zn[o>>24&255]+"-"+Zn[e&255]+Zn[e>>8&255]+"-"+Zn[e>>16&15|64]+Zn[e>>24&255]+"-"+Zn[i&63|128]+Zn[i>>8&255]+"-"+Zn[i>>16&255]+Zn[i>>24&255]+Zn[s&255]+Zn[s>>8&255]+Zn[s>>16&255]+Zn[s>>24&255]).toLowerCase()}function He(o,e,i){return Math.max(e,Math.min(i,o))}function xT(o,e){return(o%e+e)%e}function Bd(o,e,i){return(1-i)*o+i*e}function MT(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function vm(o){switch(o.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function yT(o,e){if(e.constructor===Float32Array)return o;const i=vm(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(o/i,-1)}function ET(o,e){if(e.constructor===Float32Array)return o;const i=vm(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(o*i)}const Rm=class Rm{constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,s=this.y,l=e.elements;return this.x=l[0]*i+l[3]*s+l[6],this.y=l[1]*i+l[4]*s+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=He(this.x,e.x,i.x),this.y=He(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=He(this.x,e,i),this.y=He(this.y,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(He(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(He(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const s=Math.cos(i),l=Math.sin(i),c=this.x-e.x,h=this.y-e.y;return this.x=c*s-h*l+e.x,this.y=c*l+h*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Rm.prototype.isVector2=!0;let ke=Rm;class Eo{constructor(e=0,i=0,s=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=l}static slerpFlat(e,i,s,l,c,h,d){let m=s[l+0],p=s[l+1],v=s[l+2],g=s[l+3],S=c[h+0],y=c[h+1],T=c[h+2],C=c[h+3];if(g!==C||m!==S||p!==y||v!==T){let x=m*S+p*y+v*T+g*C;x<0&&(S=-S,y=-y,T=-T,C=-C,x=-x);let M=1-d;if(x<.9995){const D=Math.acos(x),P=Math.sin(D);M=Math.sin(M*D)/P,d=Math.sin(d*D)/P,m=m*M+S*d,p=p*M+y*d,v=v*M+T*d,g=g*M+C*d}else{m=m*M+S*d,p=p*M+y*d,v=v*M+T*d,g=g*M+C*d;const D=1/Math.sqrt(m*m+p*p+v*v+g*g);m*=D,p*=D,v*=D,g*=D}}e[i]=m,e[i+1]=p,e[i+2]=v,e[i+3]=g}static multiplyQuaternionsFlat(e,i,s,l,c,h){const d=s[l],m=s[l+1],p=s[l+2],v=s[l+3],g=c[h],S=c[h+1],y=c[h+2],T=c[h+3];return e[i]=d*T+v*g+m*y-p*S,e[i+1]=m*T+v*S+p*g-d*y,e[i+2]=p*T+v*y+d*S-m*g,e[i+3]=v*T-d*g-m*S-p*y,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,l){return this._x=e,this._y=i,this._z=s,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const s=e._x,l=e._y,c=e._z,h=e._order,d=Math.cos,m=Math.sin,p=d(s/2),v=d(l/2),g=d(c/2),S=m(s/2),y=m(l/2),T=m(c/2);switch(h){case"XYZ":this._x=S*v*g+p*y*T,this._y=p*y*g-S*v*T,this._z=p*v*T+S*y*g,this._w=p*v*g-S*y*T;break;case"YXZ":this._x=S*v*g+p*y*T,this._y=p*y*g-S*v*T,this._z=p*v*T-S*y*g,this._w=p*v*g+S*y*T;break;case"ZXY":this._x=S*v*g-p*y*T,this._y=p*y*g+S*v*T,this._z=p*v*T+S*y*g,this._w=p*v*g-S*y*T;break;case"ZYX":this._x=S*v*g-p*y*T,this._y=p*y*g+S*v*T,this._z=p*v*T-S*y*g,this._w=p*v*g+S*y*T;break;case"YZX":this._x=S*v*g+p*y*T,this._y=p*y*g+S*v*T,this._z=p*v*T-S*y*g,this._w=p*v*g-S*y*T;break;case"XZY":this._x=S*v*g-p*y*T,this._y=p*y*g-S*v*T,this._z=p*v*T+S*y*g,this._w=p*v*g+S*y*T;break;default:ge("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const s=i/2,l=Math.sin(s);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,s=i[0],l=i[4],c=i[8],h=i[1],d=i[5],m=i[9],p=i[2],v=i[6],g=i[10],S=s+d+g;if(S>0){const y=.5/Math.sqrt(S+1);this._w=.25/y,this._x=(v-m)*y,this._y=(c-p)*y,this._z=(h-l)*y}else if(s>d&&s>g){const y=2*Math.sqrt(1+s-d-g);this._w=(v-m)/y,this._x=.25*y,this._y=(l+h)/y,this._z=(c+p)/y}else if(d>g){const y=2*Math.sqrt(1+d-s-g);this._w=(c-p)/y,this._x=(l+h)/y,this._y=.25*y,this._z=(m+v)/y}else{const y=2*Math.sqrt(1+g-s-d);this._w=(h-l)/y,this._x=(c+p)/y,this._y=(m+v)/y,this._z=.25*y}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<1e-8?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(He(this.dot(e),-1,1)))}rotateTowards(e,i){const s=this.angleTo(e);if(s===0)return this;const l=Math.min(1,i/s);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const s=e._x,l=e._y,c=e._z,h=e._w,d=i._x,m=i._y,p=i._z,v=i._w;return this._x=s*v+h*d+l*p-c*m,this._y=l*v+h*m+c*d-s*p,this._z=c*v+h*p+s*m-l*d,this._w=h*v-s*d-l*m-c*p,this._onChangeCallback(),this}slerp(e,i){let s=e._x,l=e._y,c=e._z,h=e._w,d=this.dot(e);d<0&&(s=-s,l=-l,c=-c,h=-h,d=-d);let m=1-i;if(d<.9995){const p=Math.acos(d),v=Math.sin(p);m=Math.sin(m*p)/v,i=Math.sin(i*p)/v,this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this._onChangeCallback()}else this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this.normalize();return this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),l=Math.sqrt(1-s),c=Math.sqrt(s);return this.set(l*Math.sin(e),l*Math.cos(e),c*Math.sin(i),c*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Cm=class Cm{constructor(e=0,i=0,s=0){this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(Qv.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(Qv.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[3]*s+c[6]*l,this.y=c[1]*i+c[4]*s+c[7]*l,this.z=c[2]*i+c[5]*s+c[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=e.elements,h=1/(c[3]*i+c[7]*s+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*s+c[8]*l+c[12])*h,this.y=(c[1]*i+c[5]*s+c[9]*l+c[13])*h,this.z=(c[2]*i+c[6]*s+c[10]*l+c[14])*h,this}applyQuaternion(e){const i=this.x,s=this.y,l=this.z,c=e.x,h=e.y,d=e.z,m=e.w,p=2*(h*l-d*s),v=2*(d*i-c*l),g=2*(c*s-h*i);return this.x=i+m*p+h*g-d*v,this.y=s+m*v+d*p-c*g,this.z=l+m*g+c*v-h*p,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[4]*s+c[8]*l,this.y=c[1]*i+c[5]*s+c[9]*l,this.z=c[2]*i+c[6]*s+c[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=He(this.x,e.x,i.x),this.y=He(this.y,e.y,i.y),this.z=He(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=He(this.x,e,i),this.y=He(this.y,e,i),this.z=He(this.z,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(He(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const s=e.x,l=e.y,c=e.z,h=i.x,d=i.y,m=i.z;return this.x=l*m-c*d,this.y=c*h-s*m,this.z=s*d-l*h,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return Fd.copy(this).projectOnVector(e),this.sub(Fd)}reflect(e){return this.sub(Fd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(He(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y,l=this.z-e.z;return i*i+s*s+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){const l=Math.sin(i)*e;return this.x=l*Math.sin(s),this.y=Math.cos(i)*e,this.z=l*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Cm.prototype.isVector3=!0;let rt=Cm;const Fd=new rt,Qv=new Eo,wm=class wm{constructor(e,i,s,l,c,h,d,m,p){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,h,d,m,p)}set(e,i,s,l,c,h,d,m,p){const v=this.elements;return v[0]=e,v[1]=l,v[2]=d,v[3]=i,v[4]=c,v[5]=m,v[6]=s,v[7]=h,v[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,h=s[0],d=s[3],m=s[6],p=s[1],v=s[4],g=s[7],S=s[2],y=s[5],T=s[8],C=l[0],x=l[3],M=l[6],D=l[1],P=l[4],U=l[7],I=l[2],L=l[5],E=l[8];return c[0]=h*C+d*D+m*I,c[3]=h*x+d*P+m*L,c[6]=h*M+d*U+m*E,c[1]=p*C+v*D+g*I,c[4]=p*x+v*P+g*L,c[7]=p*M+v*U+g*E,c[2]=S*C+y*D+T*I,c[5]=S*x+y*P+T*L,c[8]=S*M+y*U+T*E,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],v=e[8];return i*h*v-i*d*p-s*c*v+s*d*m+l*c*p-l*h*m}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],v=e[8],g=v*h-d*p,S=d*m-v*c,y=p*c-h*m,T=i*g+s*S+l*y;if(T===0)return this.set(0,0,0,0,0,0,0,0,0);const C=1/T;return e[0]=g*C,e[1]=(l*p-v*s)*C,e[2]=(d*s-l*h)*C,e[3]=S*C,e[4]=(v*i-l*m)*C,e[5]=(l*c-d*i)*C,e[6]=y*C,e[7]=(s*m-p*i)*C,e[8]=(h*i-s*c)*C,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,l,c,h,d){const m=Math.cos(c),p=Math.sin(c);return this.set(s*m,s*p,-s*(m*h+p*d)+h+e,-l*p,l*m,-l*(-p*h+m*d)+d+i,0,0,1),this}scale(e,i){return Xc("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Hd.makeScale(e,i)),this}rotate(e){return Xc("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Hd.makeRotation(-e)),this}translate(e,i){return Xc("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Hd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<9;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}};wm.prototype.isMatrix3=!0;let xe=wm;const Hd=new xe,Jv=new xe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),jv=new xe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function TT(){const o={enabled:!0,workingColorSpace:Kc,spaces:{},convert:function(l,c,h){return this.enabled===!1||c===h||!c||!h||(this.spaces[c].transfer===$e&&(l.r=ka(l.r),l.g=ka(l.g),l.b=ka(l.b)),this.spaces[c].primaries!==this.spaces[h].primaries&&(l.applyMatrix3(this.spaces[c].toXYZ),l.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===$e&&(l.r=_o(l.r),l.g=_o(l.g),l.b=_o(l.b))),l},workingToColorSpace:function(l,c){return this.convert(l,this.workingColorSpace,c)},colorSpaceToWorking:function(l,c){return this.convert(l,c,this.workingColorSpace)},getPrimaries:function(l){return this.spaces[l].primaries},getTransfer:function(l){return l===As?Qc:this.spaces[l].transfer},getToneMappingMode:function(l){return this.spaces[l].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(l,c=this.workingColorSpace){return l.fromArray(this.spaces[c].luminanceCoefficients)},define:function(l){Object.assign(this.spaces,l)},_getMatrix:function(l,c,h){return l.copy(this.spaces[h].fromXYZ).multiply(this.spaces[c].toXYZ)},_getDrawingBufferColorSpace:function(l){return this.spaces[l].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(l=this.workingColorSpace){return this.spaces[l].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return o.define({[Kc]:{primaries:e,whitePoint:s,transfer:Qc,toXYZ:Jv,fromXYZ:jv,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:fi},outputColorSpaceConfig:{drawingBufferColorSpace:fi}},[fi]:{primaries:e,whitePoint:s,transfer:$e,toXYZ:Jv,fromXYZ:jv,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:fi}}}),o}const Fe=TT();function ka(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function _o(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}let $r;class bT{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let s;if(e instanceof HTMLCanvasElement)s=e;else{$r===void 0&&($r=Fl("canvas")),$r.width=e.width,$r.height=e.height;const l=$r.getContext("2d");e instanceof ImageData?l.putImageData(e,0,0):l.drawImage(e,0,0,e.width,e.height),s=$r}return s.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=Fl("canvas");i.width=e.width,i.height=e.height;const s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);const l=s.getImageData(0,0,e.width,e.height),c=l.data;for(let h=0;h<c.length;h++)c[h]=ka(c[h]/255)*255;return s.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(ka(i[s]/255)*255):i[s]=ka(i[s]);return{data:i,width:e.width,height:e.height}}else return ge("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let AT=0;class Sm{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:AT++}),this.uuid=Gl(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width||0,i.height||0,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const s={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let h=0,d=l.length;h<d;h++)l[h].isDataTexture?c.push(Gd(l[h].image)):c.push(Gd(l[h]))}else c=Gd(l);s.url=c}return i||(e.images[this.uuid]=s),s}}function Gd(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?bT.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(ge("Texture: Unable to serialize Texture."),{})}let RT=0;const Vd=new rt;class Jn extends cr{constructor(e=Jn.DEFAULT_IMAGE,i=Jn.DEFAULT_MAPPING,s=Ga,l=Ga,c=hi,h=Cs,d=ga,m=bi,p=Jn.DEFAULT_ANISOTROPY,v=As){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:RT++}),this.uuid=Gl(),this.name="",this.source=new Sm(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=c,this.minFilter=h,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=m,this.offset=new ke(0,0),this.repeat=new ke(1,1),this.center=new ke(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=v,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Vd).x}get height(){return this.source.getSize(Vd).y}get depth(){return this.source.getSize(Vd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const i in e){const s=e[i];if(s===void 0){ge(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){ge(`Texture.setValues(): property '${i}' does not exist.`);continue}l&&s&&l.isVector2&&s.isVector2||l&&s&&l.isVector3&&s.isVector3||l&&s&&l.isMatrix3&&s.isMatrix3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==sx)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ep:e.x=e.x-Math.floor(e.x);break;case Ga:e.x=e.x<0?0:1;break;case Tp:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ep:e.y=e.y-Math.floor(e.y);break;case Ga:e.y=e.y<0?0:1;break;case Tp:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Jn.DEFAULT_IMAGE=null;Jn.DEFAULT_MAPPING=sx;Jn.DEFAULT_ANISOTROPY=1;const Dm=class Dm{constructor(e=0,i=0,s=0,l=1){this.x=e,this.y=i,this.z=s,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,l){return this.x=e,this.y=i,this.z=s,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=this.w,h=e.elements;return this.x=h[0]*i+h[4]*s+h[8]*l+h[12]*c,this.y=h[1]*i+h[5]*s+h[9]*l+h[13]*c,this.z=h[2]*i+h[6]*s+h[10]*l+h[14]*c,this.w=h[3]*i+h[7]*s+h[11]*l+h[15]*c,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,l,c;const m=e.elements,p=m[0],v=m[4],g=m[8],S=m[1],y=m[5],T=m[9],C=m[2],x=m[6],M=m[10];if(Math.abs(v-S)<.01&&Math.abs(g-C)<.01&&Math.abs(T-x)<.01){if(Math.abs(v+S)<.1&&Math.abs(g+C)<.1&&Math.abs(T+x)<.1&&Math.abs(p+y+M-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const P=(p+1)/2,U=(y+1)/2,I=(M+1)/2,L=(v+S)/4,E=(g+C)/4,w=(T+x)/4;return P>U&&P>I?P<.01?(s=0,l=.707106781,c=.707106781):(s=Math.sqrt(P),l=L/s,c=E/s):U>I?U<.01?(s=.707106781,l=0,c=.707106781):(l=Math.sqrt(U),s=L/l,c=w/l):I<.01?(s=.707106781,l=.707106781,c=0):(c=Math.sqrt(I),s=E/c,l=w/c),this.set(s,l,c,i),this}let D=Math.sqrt((x-T)*(x-T)+(g-C)*(g-C)+(S-v)*(S-v));return Math.abs(D)<.001&&(D=1),this.x=(x-T)/D,this.y=(g-C)/D,this.z=(S-v)/D,this.w=Math.acos((p+y+M-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=He(this.x,e.x,i.x),this.y=He(this.y,e.y,i.y),this.z=He(this.z,e.z,i.z),this.w=He(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=He(this.x,e,i),this.y=He(this.y,e,i),this.z=He(this.z,e,i),this.w=He(this.w,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(He(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Dm.prototype.isVector4=!0;let pn=Dm;class CT extends cr{constructor(e=1,i=1,s={}){super(),s=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:hi,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},s),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=s.depth,this.scissor=new pn(0,0,e,i),this.scissorTest=!1,this.viewport=new pn(0,0,e,i),this.textures=[];const l=s.count;for(let c=0;c<l;c++)this.textures[c]=new Jn({width:e,height:i,depth:s.depth}),this.textures[c].isRenderTargetTexture=!0,this.textures[c].renderTarget=this;this._setTextureOptions(s),this.depthBuffer=s.depthBuffer,this.stencilBuffer=s.stencilBuffer,this.resolveColorBuffer=s.resolveColorBuffer,this.resolveDepthBuffer=s.resolveDepthBuffer,this.resolveStencilBuffer=s.resolveStencilBuffer,this.storeMultisampledColorBuffer=s.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=s.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=s.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=s.depthTexture,this.samples=s.samples,this.multiview=s.multiview,this.useArrayDepthTexture=s.useArrayDepthTexture}_setTextureOptions(e={}){const i={minFilter:hi,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(i.mapping=e.mapping),e.wrapS!==void 0&&(i.wrapS=e.wrapS),e.wrapT!==void 0&&(i.wrapT=e.wrapT),e.wrapR!==void 0&&(i.wrapR=e.wrapR),e.magFilter!==void 0&&(i.magFilter=e.magFilter),e.minFilter!==void 0&&(i.minFilter=e.minFilter),e.format!==void 0&&(i.format=e.format),e.type!==void 0&&(i.type=e.type),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(i.colorSpace=e.colorSpace),e.flipY!==void 0&&(i.flipY=e.flipY),e.generateMipmaps!==void 0&&(i.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(i.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(i.internalFormat=e.internalFormat);for(let s=0;s<this.textures.length;s++)this.textures[s].setValues(i)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,i,s=1){if(this.width!==e||this.height!==i||this.depth!==s){this.width=e,this.height=i,this.depth=s;for(let l=0,c=this.textures.length;l<c;l++)this.textures[l].image.width=e,this.textures[l].image.height=i,this.textures[l].image.depth=s,this.textures[l].isData3DTexture!==!0&&(this.textures[l].isArrayTexture=this.textures[l].image.depth>1);this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,s=e.textures.length;i<s;i++){this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const l=Object.assign({},e.textures[i].image);this.textures[i].source=new Sm(l)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const i=e.depthTexture.clone();i.renderTarget=null,this.depthTexture=i}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class _a extends CT{constructor(e=1,i=1,s={}){super(e,i,s),this.isWebGLRenderTarget=!0}}class gx extends Jn{constructor(e=null,i=1,s=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=an,this.minFilter=an,this.wrapR=Ga,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class wT extends Jn{constructor(e=null,i=1,s=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=an,this.minFilter=an,this.wrapR=Ga,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const tf=class tf{constructor(e,i,s,l,c,h,d,m,p,v,g,S,y,T,C,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,h,d,m,p,v,g,S,y,T,C,x)}set(e,i,s,l,c,h,d,m,p,v,g,S,y,T,C,x){const M=this.elements;return M[0]=e,M[4]=i,M[8]=s,M[12]=l,M[1]=c,M[5]=h,M[9]=d,M[13]=m,M[2]=p,M[6]=v,M[10]=g,M[14]=S,M[3]=y,M[7]=T,M[11]=C,M[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new tf().fromArray(this.elements)}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){const i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),s.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const i=this.elements,s=e.elements,l=1/to.setFromMatrixColumn(e,0).length(),c=1/to.setFromMatrixColumn(e,1).length(),h=1/to.setFromMatrixColumn(e,2).length();return i[0]=s[0]*l,i[1]=s[1]*l,i[2]=s[2]*l,i[3]=0,i[4]=s[4]*c,i[5]=s[5]*c,i[6]=s[6]*c,i[7]=0,i[8]=s[8]*h,i[9]=s[9]*h,i[10]=s[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,s=e.x,l=e.y,c=e.z,h=Math.cos(s),d=Math.sin(s),m=Math.cos(l),p=Math.sin(l),v=Math.cos(c),g=Math.sin(c);if(e.order==="XYZ"){const S=h*v,y=h*g,T=d*v,C=d*g;i[0]=m*v,i[4]=-m*g,i[8]=p,i[1]=y+T*p,i[5]=S-C*p,i[9]=-d*m,i[2]=C-S*p,i[6]=T+y*p,i[10]=h*m}else if(e.order==="YXZ"){const S=m*v,y=m*g,T=p*v,C=p*g;i[0]=S+C*d,i[4]=T*d-y,i[8]=h*p,i[1]=h*g,i[5]=h*v,i[9]=-d,i[2]=y*d-T,i[6]=C+S*d,i[10]=h*m}else if(e.order==="ZXY"){const S=m*v,y=m*g,T=p*v,C=p*g;i[0]=S-C*d,i[4]=-h*g,i[8]=T+y*d,i[1]=y+T*d,i[5]=h*v,i[9]=C-S*d,i[2]=-h*p,i[6]=d,i[10]=h*m}else if(e.order==="ZYX"){const S=h*v,y=h*g,T=d*v,C=d*g;i[0]=m*v,i[4]=T*p-y,i[8]=S*p+C,i[1]=m*g,i[5]=C*p+S,i[9]=y*p-T,i[2]=-p,i[6]=d*m,i[10]=h*m}else if(e.order==="YZX"){const S=h*m,y=h*p,T=d*m,C=d*p;i[0]=m*v,i[4]=C-S*g,i[8]=T*g+y,i[1]=g,i[5]=h*v,i[9]=-d*v,i[2]=-p*v,i[6]=y*g+T,i[10]=S-C*g}else if(e.order==="XZY"){const S=h*m,y=h*p,T=d*m,C=d*p;i[0]=m*v,i[4]=-g,i[8]=p*v,i[1]=S*g+C,i[5]=h*v,i[9]=y*g-T,i[2]=T*g-y,i[6]=d*v,i[10]=C*g+S}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(DT,e,NT)}lookAt(e,i,s){const l=this.elements;return yi.subVectors(e,i),yi.lengthSq()===0&&(yi.z=1),yi.normalize(),xs.crossVectors(s,yi),xs.lengthSq()===0&&(Math.abs(s.z)===1?yi.x+=1e-4:yi.z+=1e-4,yi.normalize(),xs.crossVectors(s,yi)),xs.normalize(),cc.crossVectors(yi,xs),l[0]=xs.x,l[4]=cc.x,l[8]=yi.x,l[1]=xs.y,l[5]=cc.y,l[9]=yi.y,l[2]=xs.z,l[6]=cc.z,l[10]=yi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,h=s[0],d=s[4],m=s[8],p=s[12],v=s[1],g=s[5],S=s[9],y=s[13],T=s[2],C=s[6],x=s[10],M=s[14],D=s[3],P=s[7],U=s[11],I=s[15],L=l[0],E=l[4],w=l[8],Z=l[12],X=l[1],W=l[5],$=l[9],ht=l[13],k=l[2],et=l[6],q=l[10],H=l[14],ct=l[3],it=l[7],ft=l[11],yt=l[15];return c[0]=h*L+d*X+m*k+p*ct,c[4]=h*E+d*W+m*et+p*it,c[8]=h*w+d*$+m*q+p*ft,c[12]=h*Z+d*ht+m*H+p*yt,c[1]=v*L+g*X+S*k+y*ct,c[5]=v*E+g*W+S*et+y*it,c[9]=v*w+g*$+S*q+y*ft,c[13]=v*Z+g*ht+S*H+y*yt,c[2]=T*L+C*X+x*k+M*ct,c[6]=T*E+C*W+x*et+M*it,c[10]=T*w+C*$+x*q+M*ft,c[14]=T*Z+C*ht+x*H+M*yt,c[3]=D*L+P*X+U*k+I*ct,c[7]=D*E+P*W+U*et+I*it,c[11]=D*w+P*$+U*q+I*ft,c[15]=D*Z+P*ht+U*H+I*yt,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[12],h=e[1],d=e[5],m=e[9],p=e[13],v=e[2],g=e[6],S=e[10],y=e[14],T=e[3],C=e[7],x=e[11],M=e[15],D=m*y-p*S,P=d*y-p*g,U=d*S-m*g,I=h*y-p*v,L=h*S-m*v,E=h*g-d*v;return i*(C*D-x*P+M*U)-s*(T*D-x*I+M*L)+l*(T*P-C*I+M*E)-c*(T*U-C*L+x*E)}determinantAffine(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[1],h=e[5],d=e[9],m=e[2],p=e[6],v=e[10];return i*(h*v-d*p)-s*(c*v-d*m)+l*(c*p-h*m)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=s),this}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],v=e[8],g=e[9],S=e[10],y=e[11],T=e[12],C=e[13],x=e[14],M=e[15],D=i*d-s*h,P=i*m-l*h,U=i*p-c*h,I=s*m-l*d,L=s*p-c*d,E=l*p-c*m,w=v*C-g*T,Z=v*x-S*T,X=v*M-y*T,W=g*x-S*C,$=g*M-y*C,ht=S*M-y*x,k=D*ht-P*$+U*W+I*X-L*Z+E*w;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const et=1/k;return e[0]=(d*ht-m*$+p*W)*et,e[1]=(l*$-s*ht-c*W)*et,e[2]=(C*E-x*L+M*I)*et,e[3]=(S*L-g*E-y*I)*et,e[4]=(m*X-h*ht-p*Z)*et,e[5]=(i*ht-l*X+c*Z)*et,e[6]=(x*U-T*E-M*P)*et,e[7]=(v*E-S*U+y*P)*et,e[8]=(h*$-d*X+p*w)*et,e[9]=(s*X-i*$-c*w)*et,e[10]=(T*L-C*U+M*D)*et,e[11]=(g*U-v*L-y*D)*et,e[12]=(d*Z-h*W-m*w)*et,e[13]=(i*W-s*Z+l*w)*et,e[14]=(C*P-T*I-x*D)*et,e[15]=(v*I-g*P+S*D)*et,this}scale(e){const i=this.elements,s=e.x,l=e.y,c=e.z;return i[0]*=s,i[4]*=l,i[8]*=c,i[1]*=s,i[5]*=l,i[9]*=c,i[2]*=s,i[6]*=l,i[10]*=c,i[3]*=s,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,l))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const s=Math.cos(i),l=Math.sin(i),c=1-s,h=e.x,d=e.y,m=e.z,p=c*h,v=c*d;return this.set(p*h+s,p*d-l*m,p*m+l*d,0,p*d+l*m,v*d+s,v*m-l*h,0,p*m-l*d,v*m+l*h,c*m*m+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,l,c,h){return this.set(1,s,c,0,e,1,h,0,i,l,1,0,0,0,0,1),this}compose(e,i,s){const l=this.elements,c=i._x,h=i._y,d=i._z,m=i._w,p=c+c,v=h+h,g=d+d,S=c*p,y=c*v,T=c*g,C=h*v,x=h*g,M=d*g,D=m*p,P=m*v,U=m*g,I=s.x,L=s.y,E=s.z;return l[0]=(1-(C+M))*I,l[1]=(y+U)*I,l[2]=(T-P)*I,l[3]=0,l[4]=(y-U)*L,l[5]=(1-(S+M))*L,l[6]=(x+D)*L,l[7]=0,l[8]=(T+P)*E,l[9]=(x-D)*E,l[10]=(1-(S+C))*E,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,s){const l=this.elements;e.x=l[12],e.y=l[13],e.z=l[14];const c=this.determinantAffine();if(c===0)return s.set(1,1,1),i.identity(),this;let h=to.set(l[0],l[1],l[2]).length();const d=to.set(l[4],l[5],l[6]).length(),m=to.set(l[8],l[9],l[10]).length();c<0&&(h=-h),Qi.copy(this);const p=1/h,v=1/d,g=1/m;return Qi.elements[0]*=p,Qi.elements[1]*=p,Qi.elements[2]*=p,Qi.elements[4]*=v,Qi.elements[5]*=v,Qi.elements[6]*=v,Qi.elements[8]*=g,Qi.elements[9]*=g,Qi.elements[10]*=g,i.setFromRotationMatrix(Qi),s.x=h,s.y=d,s.z=m,this}makePerspective(e,i,s,l,c,h,d=ta,m=!1){const p=this.elements,v=2*c/(i-e),g=2*c/(s-l),S=(i+e)/(i-e),y=(s+l)/(s-l);let T,C;if(m)T=c/(h-c),C=h*c/(h-c);else if(d===ta)T=-(h+c)/(h-c),C=-2*h*c/(h-c);else if(d===Bl)T=-h/(h-c),C=-h*c/(h-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=v,p[4]=0,p[8]=S,p[12]=0,p[1]=0,p[5]=g,p[9]=y,p[13]=0,p[2]=0,p[6]=0,p[10]=T,p[14]=C,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,s,l,c,h,d=ta,m=!1){const p=this.elements,v=2/(i-e),g=2/(s-l),S=-(i+e)/(i-e),y=-(s+l)/(s-l);let T,C;if(m)T=1/(h-c),C=h/(h-c);else if(d===ta)T=-2/(h-c),C=-(h+c)/(h-c);else if(d===Bl)T=-1/(h-c),C=-c/(h-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=v,p[4]=0,p[8]=0,p[12]=S,p[1]=0,p[5]=g,p[9]=0,p[13]=y,p[2]=0,p[6]=0,p[10]=T,p[14]=C,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<16;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}};tf.prototype.isMatrix4=!0;let sn=tf;const to=new rt,Qi=new sn,DT=new rt(0,0,0),NT=new rt(1,1,1),xs=new rt,cc=new rt,yi=new rt,$v=new sn,tS=new Eo;class Os{constructor(e=0,i=0,s=0,l=Os.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,l=this._order){return this._x=e,this._y=i,this._z=s,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){const l=e.elements,c=l[0],h=l[4],d=l[8],m=l[1],p=l[5],v=l[9],g=l[2],S=l[6],y=l[10];switch(i){case"XYZ":this._y=Math.asin(He(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-v,y),this._z=Math.atan2(-h,c)):(this._x=Math.atan2(S,p),this._z=0);break;case"YXZ":this._x=Math.asin(-He(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(d,y),this._z=Math.atan2(m,p)):(this._y=Math.atan2(-g,c),this._z=0);break;case"ZXY":this._x=Math.asin(He(S,-1,1)),Math.abs(S)<.9999999?(this._y=Math.atan2(-g,y),this._z=Math.atan2(-h,p)):(this._y=0,this._z=Math.atan2(m,c));break;case"ZYX":this._y=Math.asin(-He(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(S,y),this._z=Math.atan2(m,c)):(this._x=0,this._z=Math.atan2(-h,p));break;case"YZX":this._z=Math.asin(He(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(-v,p),this._y=Math.atan2(-g,c)):(this._x=0,this._y=Math.atan2(d,y));break;case"XZY":this._z=Math.asin(-He(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(S,p),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-v,y),this._y=0);break;default:ge("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return $v.makeRotationFromQuaternion(e),this.setFromRotationMatrix($v,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return tS.setFromEuler(this),this.setFromQuaternion(tS,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Os.DEFAULT_ORDER="XYZ";class _x{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let LT=0;const eS=new rt,eo=new Eo,Ia=new sn,fc=new rt,Ml=new rt,UT=new rt,OT=new Eo,nS=new rt(1,0,0),iS=new rt(0,1,0),aS=new rt(0,0,1),sS={type:"added"},PT={type:"removed"},no={type:"childadded",child:null},kd={type:"childremoved",child:null};class Cn extends cr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:LT++}),this.uuid=Gl(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Cn.DEFAULT_UP.clone();const e=new rt,i=new Os,s=new Eo,l=new rt(1,1,1);function c(){s.setFromEuler(i,!1)}function h(){i.setFromQuaternion(s,void 0,!1)}i._onChange(c),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new sn},normalMatrix:{value:new xe}}),this.matrix=new sn,this.matrixWorld=new sn,this.matrixAutoUpdate=Cn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _x,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return eo.setFromAxisAngle(e,i),this.quaternion.multiply(eo),this}rotateOnWorldAxis(e,i){return eo.setFromAxisAngle(e,i),this.quaternion.premultiply(eo),this}rotateX(e){return this.rotateOnAxis(nS,e)}rotateY(e){return this.rotateOnAxis(iS,e)}rotateZ(e){return this.rotateOnAxis(aS,e)}translateOnAxis(e,i){return eS.copy(e).applyQuaternion(this.quaternion),this.position.add(eS.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(nS,e)}translateY(e){return this.translateOnAxis(iS,e)}translateZ(e){return this.translateOnAxis(aS,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ia.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?fc.copy(e):fc.set(e,i,s);const l=this.parent;this.updateWorldMatrix(!0,!1),Ml.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ia.lookAt(Ml,fc,this.up):Ia.lookAt(fc,Ml,this.up),this.quaternion.setFromRotationMatrix(Ia),l&&(Ia.extractRotation(l.matrixWorld),eo.setFromRotationMatrix(Ia),this.quaternion.premultiply(eo.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(Ye("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(sS),no.child=e,this.dispatchEvent(no),no.child=null):Ye("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(PT),kd.child=e,this.dispatchEvent(kd),kd.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ia.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ia.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ia),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(sS),no.child=e,this.dispatchEvent(no),no.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,l=this.children.length;s<l;s++){const h=this.children[s].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);const l=this.children;for(let c=0,h=l.length;c<h;c++)l[c].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ml,e,UT),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ml,OT,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const i=e.x,s=e.y,l=e.z,c=this.matrix.elements;c[12]+=i-c[0]*i-c[4]*s-c[8]*l,c[13]+=s-c[1]*i-c[5]*s-c[9]*l,c[14]+=l-c[2]*i-c[6]*s-c[10]*l}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i,s=!1){const l=this.parent;if(e===!0&&l!==null&&l.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||s)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,s=!0),i===!0){const c=this.children;for(let h=0,d=c.length;h<d;h++)c[h].updateWorldMatrix(!1,!0,s)}}toJSON(e){const i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,l.name=this.name,l.castShadow=this.castShadow,l.receiveShadow=this.receiveShadow,l.visible=this.visible,l.frustumCulled=this.frustumCulled,l.renderOrder=this.renderOrder,l.static=this.static,l.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.pivot!==null&&(l.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(l.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(l.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),l.instanceInfo=this._instanceInfo.map(d=>({...d})),l.availableInstanceIds=this._availableInstanceIds.slice(),l.availableGeometryIds=this._availableGeometryIds.slice(),l.nextIndexStart=this._nextIndexStart,l.nextVertexStart=this._nextVertexStart,l.geometryCount=this._geometryCount,l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.matricesTexture=this._matricesTexture.toJSON(e),l.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(l.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(l.boundingBox=this.boundingBox.toJSON()));function c(d,m){return d[m.uuid]===void 0&&(d[m.uuid]=m.toJSON(e)),m.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(e.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const m=d.shapes;if(Array.isArray(m))for(let p=0,v=m.length;p<v;p++){const g=m[p];c(e.shapes,g)}else c(e.shapes,m)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let m=0,p=this.material.length;m<p;m++)d.push(c(e.materials,this.material[m]));l.material=d}else l.material=c(e.materials,this.material);if(this.children.length>0){l.children=[];for(let d=0;d<this.children.length;d++)l.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let d=0;d<this.animations.length;d++){const m=this.animations[d];l.animations.push(c(e.animations,m))}}if(i){const d=h(e.geometries),m=h(e.materials),p=h(e.textures),v=h(e.images),g=h(e.shapes),S=h(e.skeletons),y=h(e.animations),T=h(e.nodes);d.length>0&&(s.geometries=d),m.length>0&&(s.materials=m),p.length>0&&(s.textures=p),v.length>0&&(s.images=v),g.length>0&&(s.shapes=g),S.length>0&&(s.skeletons=S),y.length>0&&(s.animations=y),T.length>0&&(s.nodes=T)}return s.object=l,s;function h(d){const m=[];for(const p in d){const v=d[p];delete v.metadata,m.push(v)}return m}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){const l=e.children[s];this.add(l.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Cn.DEFAULT_UP=new rt(0,1,0);Cn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class ii extends Cn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const IT={type:"move"};class Xd{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ii,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ii,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new rt,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new rt),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ii,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new rt,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new rt,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const s of e.hand.values())this._getHandJoint(i,s)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,s){let l=null,c=null,h=null;const d=this._targetRay,m=this._grip,p=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(p&&e.hand){h=!0;for(const C of e.hand.values()){const x=i.getJointPose(C,s),M=this._getHandJoint(p,C);x!==null&&(M.matrix.fromArray(x.transform.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale),M.matrixWorldNeedsUpdate=!0,M.jointRadius=x.radius),M.visible=x!==null}const v=p.joints["index-finger-tip"],g=p.joints["thumb-tip"],S=v.position.distanceTo(g.position),y=.02,T=.005;p.inputState.pinching&&S>y+T?(p.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!p.inputState.pinching&&S<=y-T&&(p.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else m!==null&&e.gripSpace&&(c=i.getPose(e.gripSpace,s),c!==null&&(m.matrix.fromArray(c.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,c.linearVelocity?(m.hasLinearVelocity=!0,m.linearVelocity.copy(c.linearVelocity)):m.hasLinearVelocity=!1,c.angularVelocity?(m.hasAngularVelocity=!0,m.angularVelocity.copy(c.angularVelocity)):m.hasAngularVelocity=!1,m.eventsEnabled&&m.dispatchEvent({type:"gripUpdated",data:e,target:this})));d!==null&&(l=i.getPose(e.targetRaySpace,s),l===null&&c!==null&&(l=c),l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,l.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(l.linearVelocity)):d.hasLinearVelocity=!1,l.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(l.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(IT)))}return d!==null&&(d.visible=l!==null),m!==null&&(m.visible=c!==null),p!==null&&(p.visible=h!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const s=new ii;s.matrixAutoUpdate=!1,s.visible=!1,e.joints[i.jointName]=s,e.add(s)}return e.joints[i.jointName]}}const vx={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ms={h:0,s:0,l:0},hc={h:0,s:0,l:0};function Wd(o,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(e-o)*6*i:i<1/2?e:i<2/3?o+(e-o)*6*(2/3-i):o}class Re{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=fi){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Fe.colorSpaceToWorking(this,i),this}setRGB(e,i,s,l=Fe.workingColorSpace){return this.r=e,this.g=i,this.b=s,Fe.colorSpaceToWorking(this,l),this}setHSL(e,i,s,l=Fe.workingColorSpace){if(e=xT(e,1),i=He(i,0,1),s=He(s,0,1),i===0)this.r=this.g=this.b=s;else{const c=s<=.5?s*(1+i):s+i-s*i,h=2*s-c;this.r=Wd(h,c,e+1/3),this.g=Wd(h,c,e),this.b=Wd(h,c,e-1/3)}return Fe.colorSpaceToWorking(this,l),this}setStyle(e,i=fi){function s(c){c!==void 0&&parseFloat(c)<1&&ge("Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let c;const h=l[1],d=l[2];switch(h){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(100,parseFloat(c[1]))/100,Math.min(100,parseFloat(c[2]))/100,Math.min(100,parseFloat(c[3]))/100,i);break;case"hsl":case"hsla":if(c=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:ge("Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const c=l[1],h=c.length;if(h===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(c,16),i);ge("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=fi){const s=vx[e.toLowerCase()];return s!==void 0?this.setHex(s,i):ge("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ka(e.r),this.g=ka(e.g),this.b=ka(e.b),this}copyLinearToSRGB(e){return this.r=_o(e.r),this.g=_o(e.g),this.b=_o(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=fi){return Fe.workingToColorSpace(Kn.copy(this),e),Math.round(He(Kn.r*255,0,255))*65536+Math.round(He(Kn.g*255,0,255))*256+Math.round(He(Kn.b*255,0,255))}getHexString(e=fi){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=Fe.workingColorSpace){Fe.workingToColorSpace(Kn.copy(this),i);const s=Kn.r,l=Kn.g,c=Kn.b,h=Math.max(s,l,c),d=Math.min(s,l,c);let m,p;const v=(d+h)/2;if(d===h)m=0,p=0;else{const g=h-d;switch(p=v<=.5?g/(h+d):g/(2-h-d),h){case s:m=(l-c)/g+(l<c?6:0);break;case l:m=(c-s)/g+2;break;case c:m=(s-l)/g+4;break}m/=6}return e.h=m,e.s=p,e.l=v,e}getRGB(e,i=Fe.workingColorSpace){return Fe.workingToColorSpace(Kn.copy(this),i),e.r=Kn.r,e.g=Kn.g,e.b=Kn.b,e}getStyle(e=fi){Fe.workingToColorSpace(Kn.copy(this),e);const i=Kn.r,s=Kn.g,l=Kn.b;return e!==fi?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(l*255)})`}offsetHSL(e,i,s){return this.getHSL(Ms),this.setHSL(Ms.h+e,Ms.s+i,Ms.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(Ms),e.getHSL(hc);const s=Bd(Ms.h,hc.h,i),l=Bd(Ms.s,hc.s,i),c=Bd(Ms.l,hc.l,i);return this.setHSL(s,l,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,s=this.g,l=this.b,c=e.elements;return this.r=c[0]*i+c[3]*s+c[6]*l,this.g=c[1]*i+c[4]*s+c[7]*l,this.b=c[2]*i+c[5]*s+c[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Kn=new Re;Re.NAMES=vx;class xm{constructor(e,i=1,s=1e3){this.isFog=!0,this.name="",this.color=new Re(e),this.near=i,this.far=s}clone(){return new xm(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Mm extends Cn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Os,this.environmentIntensity=1,this.environmentRotation=new Os,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),i.object.backgroundBlurriness=this.backgroundBlurriness,i.object.backgroundIntensity=this.backgroundIntensity,i.object.backgroundRotation=this.backgroundRotation.toArray(),i.object.environmentIntensity=this.environmentIntensity,i.object.environmentRotation=this.environmentRotation.toArray(),i}}const Ji=new rt,za=new rt,qd=new rt,Ba=new rt,io=new rt,ao=new rt,rS=new rt,Yd=new rt,Zd=new rt,Kd=new rt,Qd=new pn,Jd=new pn,jd=new pn;class Hi{constructor(e=new rt,i=new rt,s=new rt){this.a=e,this.b=i,this.c=s}static getNormal(e,i,s,l){l.subVectors(s,i),Ji.subVectors(e,i),l.cross(Ji);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(e,i,s,l,c){Ji.subVectors(l,i),za.subVectors(s,i),qd.subVectors(e,i);const h=Ji.dot(Ji),d=Ji.dot(za),m=Ji.dot(qd),p=za.dot(za),v=za.dot(qd),g=h*p-d*d;if(g===0)return c.set(0,0,0),null;const S=1/g,y=(p*m-d*v)*S,T=(h*v-d*m)*S;return c.set(1-y-T,T,y)}static containsPoint(e,i,s,l){return this.getBarycoord(e,i,s,l,Ba)===null?!1:Ba.x>=0&&Ba.y>=0&&Ba.x+Ba.y<=1}static getInterpolation(e,i,s,l,c,h,d,m){return this.getBarycoord(e,i,s,l,Ba)===null?(m.x=0,m.y=0,"z"in m&&(m.z=0),"w"in m&&(m.w=0),null):(m.setScalar(0),m.addScaledVector(c,Ba.x),m.addScaledVector(h,Ba.y),m.addScaledVector(d,Ba.z),m)}static getInterpolatedAttribute(e,i,s,l,c,h){return Qd.setScalar(0),Jd.setScalar(0),jd.setScalar(0),Qd.fromBufferAttribute(e,i),Jd.fromBufferAttribute(e,s),jd.fromBufferAttribute(e,l),h.setScalar(0),h.addScaledVector(Qd,c.x),h.addScaledVector(Jd,c.y),h.addScaledVector(jd,c.z),h}static isFrontFacing(e,i,s,l){return Ji.subVectors(s,i),za.subVectors(e,i),Ji.cross(za).dot(l)<0}set(e,i,s){return this.a.copy(e),this.b.copy(i),this.c.copy(s),this}setFromPointsAndIndices(e,i,s,l){return this.a.copy(e[i]),this.b.copy(e[s]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,s,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,s),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ji.subVectors(this.c,this.b),za.subVectors(this.a,this.b),Ji.cross(za).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Hi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return Hi.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,s,l,c){return Hi.getInterpolation(e,this.a,this.b,this.c,i,s,l,c)}containsPoint(e){return Hi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Hi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const s=this.a,l=this.b,c=this.c;let h,d;io.subVectors(l,s),ao.subVectors(c,s),Yd.subVectors(e,s);const m=io.dot(Yd),p=ao.dot(Yd);if(m<=0&&p<=0)return i.copy(s);Zd.subVectors(e,l);const v=io.dot(Zd),g=ao.dot(Zd);if(v>=0&&g<=v)return i.copy(l);const S=m*g-v*p;if(S<=0&&m>=0&&v<=0&&m-v>0)return h=m/(m-v),i.copy(s).addScaledVector(io,h);Kd.subVectors(e,c);const y=io.dot(Kd),T=ao.dot(Kd);if(T>=0&&y<=T)return i.copy(c);const C=y*p-m*T;if(C<=0&&p>=0&&T<=0)return d=p/(p-T),i.copy(s).addScaledVector(ao,d);const x=v*T-y*g;if(x<=0&&g-v>=0&&y-T>=0)return rS.subVectors(c,l),d=(g-v)/(g-v+(y-T)),i.copy(l).addScaledVector(rS,d);const M=1/(x+C+S);return h=C*M,d=S*M,i.copy(s).addScaledVector(io,h).addScaledVector(ao,d)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class fr{constructor(e=new rt(1/0,1/0,1/0),i=new rt(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i+=3)this.expandByPoint(ji.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,s=e.count;i<s;i++)this.expandByPoint(ji.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const s=ji.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(s),this.max.copy(e).add(s),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const s=e.geometry;if(s!==void 0){const c=s.getAttribute("position");if(i===!0&&c!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let h=0,d=c.count;h<d;h++)e.isMesh===!0?e.getVertexPosition(h,ji):ji.fromBufferAttribute(c,h),ji.applyMatrix4(e.matrixWorld),this.expandByPoint(ji);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),dc.copy(e.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),dc.copy(s.boundingBox)),dc.applyMatrix4(e.matrixWorld),this.union(dc)}const l=e.children;for(let c=0,h=l.length;c<h;c++)this.expandByObject(l[c],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ji),ji.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,s;return e.normal.x>0?(i=e.normal.x*this.min.x,s=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,s=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,s+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,s+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,s+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,s+=e.normal.z*this.min.z),i<=-e.constant&&s>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(yl),pc.subVectors(this.max,yl),so.subVectors(e.a,yl),ro.subVectors(e.b,yl),oo.subVectors(e.c,yl),ys.subVectors(ro,so),Es.subVectors(oo,ro),nr.subVectors(so,oo);let i=[0,-ys.z,ys.y,0,-Es.z,Es.y,0,-nr.z,nr.y,ys.z,0,-ys.x,Es.z,0,-Es.x,nr.z,0,-nr.x,-ys.y,ys.x,0,-Es.y,Es.x,0,-nr.y,nr.x,0];return!$d(i,so,ro,oo,pc)||(i=[1,0,0,0,1,0,0,0,1],!$d(i,so,ro,oo,pc))?!1:(mc.crossVectors(ys,Es),i=[mc.x,mc.y,mc.z],$d(i,so,ro,oo,pc))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ji).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ji).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Fa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Fa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Fa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Fa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Fa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Fa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Fa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Fa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Fa),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Fa=[new rt,new rt,new rt,new rt,new rt,new rt,new rt,new rt],ji=new rt,dc=new fr,so=new rt,ro=new rt,oo=new rt,ys=new rt,Es=new rt,nr=new rt,yl=new rt,pc=new rt,mc=new rt,ir=new rt;function $d(o,e,i,s,l){for(let c=0,h=o.length-3;c<=h;c+=3){ir.fromArray(o,c);const d=l.x*Math.abs(ir.x)+l.y*Math.abs(ir.y)+l.z*Math.abs(ir.z),m=e.dot(ir),p=i.dot(ir),v=s.dot(ir);if(Math.max(-Math.max(m,p,v),Math.min(m,p,v))>d)return!1}return!0}const bn=new rt,gc=new ke;let zT=0;class Ns extends cr{constructor(e,i,s=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:zT++}),this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=s,this.usage=pT,this.updateRanges=[],this.gpuType=$i,this.version=0,this._normalizationScale=e!==void 0?vm(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,i,s){e*=this.itemSize,s*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[e+l]=i.array[s+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,s=this.count;i<s;i++)gc.fromBufferAttribute(this,i),gc.applyMatrix3(e),this.setXY(i,gc.x,gc.y);else if(this.itemSize===3)for(let i=0,s=this.count;i<s;i++)bn.fromBufferAttribute(this,i),bn.applyMatrix3(e),this.setXYZ(i,bn.x,bn.y,bn.z);return this}applyMatrix4(e){for(let i=0,s=this.count;i<s;i++)bn.fromBufferAttribute(this,i),bn.applyMatrix4(e),this.setXYZ(i,bn.x,bn.y,bn.z);return this}applyNormalMatrix(e){for(let i=0,s=this.count;i<s;i++)bn.fromBufferAttribute(this,i),bn.applyNormalMatrix(e),this.setXYZ(i,bn.x,bn.y,bn.z);return this}transformDirection(e){for(let i=0,s=this.count;i<s;i++)bn.fromBufferAttribute(this,i),bn.transformDirection(e),this.setXYZ(i,bn.x,bn.y,bn.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let s=this.array[e*this.itemSize+i];return this.normalized&&(s=this._denormalize(s)),s}setComponent(e,i,s){return this.normalized&&(s=this._normalize(s)),this.array[e*this.itemSize+i]=s,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=this._denormalize(i)),i}setX(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=this._denormalize(i)),i}setY(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=this._denormalize(i)),i}setZ(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=this._denormalize(i)),i}setW(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,s){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=i,this.array[e+1]=s,this}setXYZ(e,i,s,l){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s),l=this._normalize(l)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this}setXYZW(e,i,s,l,c){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s),l=this._normalize(l),c=this._normalize(c)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this.array[e+3]=c,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const i=this._normalizationScale;return i!==void 0?Math.max(e/i,-1):yT(e,this.array)}_normalize(e){const i=this._normalizationScale;return i!==void 0?Math.round(e*i):ET(e,this.array)}}class Sx extends Ns{constructor(e,i,s){super(new Uint16Array(e),i,s)}}class xx extends Ns{constructor(e,i,s){super(new Uint32Array(e),i,s)}}class Wn extends Ns{constructor(e,i,s){super(new Float32Array(e),i,s)}}const BT=new fr,El=new rt,tp=new rt;class To{constructor(e=new rt,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const s=this.center;i!==void 0?s.copy(i):BT.setFromPoints(e).getCenter(s);let l=0;for(let c=0,h=e.length;c<h;c++)l=Math.max(l,s.distanceToSquared(e[c]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const s=this.center.distanceToSquared(e);return i.copy(e),s>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;El.subVectors(e,this.center);const i=El.lengthSq();if(i>this.radius*this.radius){const s=Math.sqrt(i),l=(s-this.radius)*.5;this.center.addScaledVector(El,l/s),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(tp.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(El.copy(e.center).add(tp)),this.expandByPoint(El.copy(e.center).sub(tp))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let FT=0;const Bi=new sn,ep=new Cn,lo=new rt,Ei=new fr,Tl=new fr,Pn=new rt;class xa extends cr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:FT++}),this.uuid=Gl(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(gT(e)?xx:Sx)(e,1):this.index=e,this}setIndirect(e,i=0){return this.indirect=e,this.indirectOffset=i,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,s=0){this.groups.push({start:e,count:i,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const c=new xe().getNormalMatrix(e);s.applyNormalMatrix(c),s.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Bi.makeRotationFromQuaternion(e),this.applyMatrix4(Bi),this}rotateX(e){return Bi.makeRotationX(e),this.applyMatrix4(Bi),this}rotateY(e){return Bi.makeRotationY(e),this.applyMatrix4(Bi),this}rotateZ(e){return Bi.makeRotationZ(e),this.applyMatrix4(Bi),this}translate(e,i,s){return Bi.makeTranslation(e,i,s),this.applyMatrix4(Bi),this}scale(e,i,s){return Bi.makeScale(e,i,s),this.applyMatrix4(Bi),this}lookAt(e){return ep.lookAt(e),ep.updateMatrix(),this.applyMatrix4(ep.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(lo).negate(),this.translate(lo.x,lo.y,lo.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const s=[];for(let l=0,c=e.length;l<c;l++){const h=e[l];s.push(h.x,h.y,h.z||0)}this.setAttribute("position",new Wn(s,3))}else{const s=Math.min(e.length,i.count);for(let l=0;l<s;l++){const c=e[l];i.setXYZ(l,c.x,c.y,c.z||0)}e.length>i.count&&ge("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fr);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new rt(-1/0,-1/0,-1/0),new rt(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let s=0,l=i.length;s<l;s++){const c=i[s];Ei.setFromBufferAttribute(c),this.morphTargetsRelative?(Pn.addVectors(this.boundingBox.min,Ei.min),this.boundingBox.expandByPoint(Pn),Pn.addVectors(this.boundingBox.max,Ei.max),this.boundingBox.expandByPoint(Pn)):(this.boundingBox.expandByPoint(Ei.min),this.boundingBox.expandByPoint(Ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new To);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new rt,1/0);return}if(e){const s=this.boundingSphere.center;if(Ei.setFromBufferAttribute(e),i)for(let c=0,h=i.length;c<h;c++){const d=i[c];Tl.setFromBufferAttribute(d),this.morphTargetsRelative?(Pn.addVectors(Ei.min,Tl.min),Ei.expandByPoint(Pn),Pn.addVectors(Ei.max,Tl.max),Ei.expandByPoint(Pn)):(Ei.expandByPoint(Tl.min),Ei.expandByPoint(Tl.max))}Ei.getCenter(s);let l=0;for(let c=0,h=e.count;c<h;c++)Pn.fromBufferAttribute(e,c),l=Math.max(l,s.distanceToSquared(Pn));if(i)for(let c=0,h=i.length;c<h;c++){const d=i[c],m=this.morphTargetsRelative;for(let p=0,v=d.count;p<v;p++)Pn.fromBufferAttribute(d,p),m&&(lo.fromBufferAttribute(e,p),Pn.add(lo)),l=Math.max(l,s.distanceToSquared(Pn))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&Ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){Ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=i.position,l=i.normal,c=i.uv;let h=this.getAttribute("tangent");(h===void 0||h.count!==s.count)&&(h=new Ns(new Float32Array(4*s.count),4),this.setAttribute("tangent",h));const d=[],m=[],p=new Uint8Array(s.count);for(let Z=0;Z<s.count;Z++)d[Z]=new rt,m[Z]=new rt;const v=new rt,g=new rt,S=new rt,y=new ke,T=new ke,C=new ke,x=new rt,M=new rt;function D(Z,X,W){p[Z]=p[X]=p[W]=1,v.fromBufferAttribute(s,Z),g.fromBufferAttribute(s,X),S.fromBufferAttribute(s,W),y.fromBufferAttribute(c,Z),T.fromBufferAttribute(c,X),C.fromBufferAttribute(c,W),g.sub(v),S.sub(v),T.sub(y),C.sub(y);const $=1/(T.x*C.y-C.x*T.y);isFinite($)&&(x.copy(g).multiplyScalar(C.y).addScaledVector(S,-T.y).multiplyScalar($),M.copy(S).multiplyScalar(T.x).addScaledVector(g,-C.x).multiplyScalar($),d[Z].add(x),d[X].add(x),d[W].add(x),m[Z].add(M),m[X].add(M),m[W].add(M))}let P=this.groups;P.length===0&&(P=[{start:0,count:e.count}]);for(let Z=0,X=P.length;Z<X;++Z){const W=P[Z],$=W.start,ht=W.count;for(let k=$,et=$+ht;k<et;k+=3)D(e.getX(k+0),e.getX(k+1),e.getX(k+2))}const U=new rt,I=new rt,L=new rt,E=new rt;function w(Z){L.fromBufferAttribute(l,Z),E.copy(L);const X=d[Z];U.copy(X),U.sub(L.multiplyScalar(L.dot(X))).normalize(),I.crossVectors(E,X);const $=I.dot(m[Z])<0?-1:1;h.setXYZW(Z,U.x,U.y,U.z,$)}for(let Z=0,X=s.count;Z<X;++Z)p[Z]&&w(Z);this._transformed=!0}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let s=this.getAttribute("normal");if(s===void 0||s.count!==i.count)s=new Ns(new Float32Array(i.count*3),3),this.setAttribute("normal",s);else for(let S=0,y=s.count;S<y;S++)s.setXYZ(S,0,0,0);const l=new rt,c=new rt,h=new rt,d=new rt,m=new rt,p=new rt,v=new rt,g=new rt;if(e)for(let S=0,y=e.count;S<y;S+=3){const T=e.getX(S+0),C=e.getX(S+1),x=e.getX(S+2);l.fromBufferAttribute(i,T),c.fromBufferAttribute(i,C),h.fromBufferAttribute(i,x),v.subVectors(h,c),g.subVectors(l,c),v.cross(g),d.fromBufferAttribute(s,T),m.fromBufferAttribute(s,C),p.fromBufferAttribute(s,x),d.add(v),m.add(v),p.add(v),s.setXYZ(T,d.x,d.y,d.z),s.setXYZ(C,m.x,m.y,m.z),s.setXYZ(x,p.x,p.y,p.z)}else for(let S=0,y=i.count;S<y;S+=3)l.fromBufferAttribute(i,S+0),c.fromBufferAttribute(i,S+1),h.fromBufferAttribute(i,S+2),v.subVectors(h,c),g.subVectors(l,c),v.cross(g),s.setXYZ(S+0,v.x,v.y,v.z),s.setXYZ(S+1,v.x,v.y,v.z),s.setXYZ(S+2,v.x,v.y,v.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,s=e.count;i<s;i++)Pn.fromBufferAttribute(e,i),Pn.normalize(),e.setXYZ(i,Pn.x,Pn.y,Pn.z)}toNonIndexed(){function e(d,m){const p=d.array,v=d.itemSize,g=d.normalized,S=new p.constructor(m.length*v);let y=0,T=0;for(let C=0,x=m.length;C<x;C++){d.isInterleavedBufferAttribute?y=m[C]*d.data.stride+d.offset:y=m[C]*v;for(let M=0;M<v;M++)S[T++]=p[y++]}return new Ns(S,v,g)}if(this.index===null)return ge("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new xa,s=this.index.array,l=this.attributes;for(const d in l){const m=l[d],p=e(m,s);i.setAttribute(d,p)}const c=this.morphAttributes;for(const d in c){const m=[],p=c[d];for(let v=0,g=p.length;v<g;v++){const S=p[v],y=e(S,s);m.push(y)}i.morphAttributes[d]=m}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,m=h.length;d<m;d++){const p=h[d];i.addGroup(p.start,p.count,p.materialIndex)}return i}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const m=this.parameters;for(const p in m)m[p]!==void 0&&(e[p]=m[p]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const s=this.attributes;for(const m in s){const p=s[m];e.data.attributes[m]=p.toJSON(e.data)}const l={};let c=!1;for(const m in this.morphAttributes){const p=this.morphAttributes[m],v=[];for(let g=0,S=p.length;g<S;g++){const y=p[g];v.push(y.toJSON(e.data))}v.length>0&&(l[m]=v,c=!0)}c&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(e.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(e.data.boundingSphere=d.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const s=e.index;s!==null&&this.setIndex(s.clone());const l=e.attributes;for(const p in l){const v=l[p];this.setAttribute(p,v.clone(i))}const c=e.morphAttributes;for(const p in c){const v=[],g=c[p];for(let S=0,y=g.length;S<y;S++)v.push(g[S].clone(i));this.morphAttributes[p]=v}this.morphTargetsRelative=e.morphTargetsRelative;const h=e.groups;for(let p=0,v=h.length;p<v;p++){const g=h[p];this.addGroup(g.start,g.count,g.materialIndex)}const d=e.boundingBox;d!==null&&(this.boundingBox=d.clone());const m=e.boundingSphere;return m!==null&&(this.boundingSphere=m.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const np=new rt,HT=new rt,GT=new xe;class bs{constructor(e=new rt(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,s,l){return this.normal.set(e,i,s),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,s){const l=np.subVectors(s,i).cross(HT.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i,s=!0){const l=e.delta(np),c=this.normal.dot(l);if(c===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const h=-(e.start.dot(this.normal)+this.constant)/c;return s===!0&&(h<0||h>1)?null:i.copy(e.start).addScaledVector(l,h)}intersectsLine(e){const i=this.distanceToPoint(e.start),s=this.distanceToPoint(e.end);return i<0&&s>0||s<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const s=i||GT.getNormalMatrix(e),l=this.coplanarPoint(np).applyMatrix4(e),c=this.normal.applyMatrix3(s).normalize();return this.constant=-l.dot(c),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let VT=0;class bo extends cr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:VT++}),this.uuid=Gl(),this.name="",this.type="Material",this.blending=Ul,this.side=Ls,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=QS,this.blendDst=JS,this.blendEquation=mo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Re(0,0,0),this.blendAlpha=0,this.depthFunc=Pl,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=lT,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=zd,this.stencilZFail=zd,this.stencilZPass=zd,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const s=e[i];if(s===void 0){ge(`Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){ge(`Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(s):l&&l.isVector2&&s&&s.isVector2||l&&l.isEuler&&s&&s.isEuler||l&&l.isVector3&&s&&s.isVector3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const s={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,s.blending=this.blending,s.side=this.side,s.shadowSide=this.shadowSide,s.vertexColors=this.vertexColors,s.opacity=this.opacity,s.transparent=this.transparent,s.blendSrc=this.blendSrc,s.blendDst=this.blendDst,s.blendEquation=this.blendEquation,s.blendSrcAlpha=this.blendSrcAlpha,s.blendDstAlpha=this.blendDstAlpha,s.blendEquationAlpha=this.blendEquationAlpha,s.blendColor=this.blendColor.getHex(),s.blendAlpha=this.blendAlpha,s.depthFunc=this.depthFunc,s.depthTest=this.depthTest,s.depthWrite=this.depthWrite,s.colorWrite=this.colorWrite,s.clipIntersection=this.clipIntersection,s.clipShadows=this.clipShadows,s.stencilWriteMask=this.stencilWriteMask,s.stencilFunc=this.stencilFunc,s.stencilRef=this.stencilRef,s.stencilFuncMask=this.stencilFuncMask,s.stencilFail=this.stencilFail,s.stencilZFail=this.stencilZFail,s.stencilZPass=this.stencilZPass,s.stencilWrite=this.stencilWrite,s.polygonOffset=this.polygonOffset,s.polygonOffsetFactor=this.polygonOffsetFactor,s.polygonOffsetUnits=this.polygonOffsetUnits,s.dithering=this.dithering,s.alphaTest=this.alphaTest,s.alphaHash=this.alphaHash,s.alphaToCoverage=this.alphaToCoverage,s.premultipliedAlpha=this.premultipliedAlpha,s.forceSinglePass=this.forceSinglePass,s.allowOverride=this.allowOverride,s.visible=this.visible,s.toneMapped=this.toneMapped,s.name=this.name,this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(s.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(s.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(s.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(s.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(s.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(s.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(s.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(e).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(e).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(e).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(e).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(e).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(s.clippingPlanes=this.clippingPlanes.map(c=>c.toJSON())),this.rotation!==void 0&&(s.rotation=this.rotation),this.depthPacking!==void 0&&(s.depthPacking=this.depthPacking),this.linewidth!==void 0&&(s.linewidth=this.linewidth),this.linecap!==void 0&&(s.linecap=this.linecap),this.linejoin!==void 0&&(s.linejoin=this.linejoin),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.wireframe!==void 0&&(s.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(s.flatShading=this.flatShading),this.fog!==void 0&&(s.fog=this.fog),Object.keys(this.userData).length>0&&(s.userData=this.userData);function l(c){const h=[];for(const d in c){const m=c[d];delete m.metadata,h.push(m)}return h}if(i){const c=l(e.textures),h=l(e.images);c.length>0&&(s.textures=c),h.length>0&&(s.images=h)}return s}fromJSON(e,i){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Re().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(s=>new bs().fromJSON(s))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=i[e.map]||null),e.matcap!==void 0&&(this.matcap=i[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=i[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=i[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=i[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let s=e.normalScale;Array.isArray(s)===!1&&(s=[s,s]),this.normalScale=new ke().fromArray(s)}return e.displacementMap!==void 0&&(this.displacementMap=i[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=i[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=i[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=i[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=i[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=i[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=i[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=i[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=i[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=i[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=i[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=i[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=i[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=i[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ke().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=i[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=i[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=i[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=i[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=i[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=i[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=i[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=i[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let s=null;if(i!==null){const l=i.length;s=new Array(l);for(let c=0;c!==l;++c)s[c]=i[c].clone()}return this.clippingPlanes=s,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Ha=new rt,ip=new rt,_c=new rt,vc=new rt;class Mx{constructor(e=new rt,i=new rt(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ha)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const s=i.dot(this.direction);return s<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=Ha.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(Ha.copy(this.origin).addScaledVector(this.direction,i),Ha.distanceToSquared(e))}distanceSqToSegment(e,i,s,l){ip.copy(e).add(i).multiplyScalar(.5),_c.copy(i).sub(e).normalize(),vc.copy(this.origin).sub(ip);const c=e.distanceTo(i)*.5,h=-this.direction.dot(_c),d=vc.dot(this.direction),m=-vc.dot(_c),p=vc.lengthSq(),v=Math.abs(1-h*h);let g,S,y,T;if(v>0)if(g=h*m-d,S=h*d-m,T=c*v,g>=0)if(S>=-T)if(S<=T){const C=1/v;g*=C,S*=C,y=g*(g+h*S+2*d)+S*(h*g+S+2*m)+p}else S=c,g=Math.max(0,-(h*S+d)),y=-g*g+S*(S+2*m)+p;else S=-c,g=Math.max(0,-(h*S+d)),y=-g*g+S*(S+2*m)+p;else S<=-T?(g=Math.max(0,-(-h*c+d)),S=g>0?-c:Math.min(Math.max(-c,-m),c),y=-g*g+S*(S+2*m)+p):S<=T?(g=0,S=Math.min(Math.max(-c,-m),c),y=S*(S+2*m)+p):(g=Math.max(0,-(h*c+d)),S=g>0?c:Math.min(Math.max(-c,-m),c),y=-g*g+S*(S+2*m)+p);else S=h>0?-c:c,g=Math.max(0,-(h*S+d)),y=-g*g+S*(S+2*m)+p;return s&&s.copy(this.origin).addScaledVector(this.direction,g),l&&l.copy(ip).addScaledVector(_c,S),y}intersectSphere(e,i){if(e.radius<0)return null;Ha.subVectors(e.center,this.origin);const s=Ha.dot(this.direction),l=Ha.dot(Ha)-s*s,c=e.radius*e.radius;if(l>c)return null;const h=Math.sqrt(c-l),d=s-h,m=s+h;return m<0?null:d<0?this.at(m,i):this.at(d,i)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(e.normal)+e.constant)/i;return s>=0?s:null}intersectPlane(e,i){const s=this.distanceToPlane(e);return s===null?null:this.at(s,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let s,l,c,h,d,m;const p=1/this.direction.x,v=1/this.direction.y,g=1/this.direction.z,S=this.origin;return p>=0?(s=(e.min.x-S.x)*p,l=(e.max.x-S.x)*p):(s=(e.max.x-S.x)*p,l=(e.min.x-S.x)*p),v>=0?(c=(e.min.y-S.y)*v,h=(e.max.y-S.y)*v):(c=(e.max.y-S.y)*v,h=(e.min.y-S.y)*v),s>h||c>l||((c>s||isNaN(s))&&(s=c),(h<l||isNaN(l))&&(l=h),g>=0?(d=(e.min.z-S.z)*g,m=(e.max.z-S.z)*g):(d=(e.max.z-S.z)*g,m=(e.min.z-S.z)*g),s>m||d>l)||((d>s||s!==s)&&(s=d),(m<l||l!==l)&&(l=m),l<0)?null:this.at(s>=0?s:l,i)}intersectsBox(e){return this.intersectBox(e,Ha)!==null}intersectTriangle(e,i,s,l,c){const h=this.origin,d=this.direction,m=d.x,p=d.y,v=d.z,g=e.x-h.x,S=e.y-h.y,y=e.z-h.z,T=i.x-h.x,C=i.y-h.y,x=i.z-h.z,M=s.x-h.x,D=s.y-h.y,P=s.z-h.z,U=Math.abs(m),I=Math.abs(p),L=Math.abs(v);let E,w,Z,X,W,$,ht,k,et,q,H,ct;if(U>=I&&U>=L?(Z=m,$=g,et=T,ct=M,m>=0?(E=p,w=v,X=S,W=y,ht=C,k=x,q=D,H=P):(E=v,w=p,X=y,W=S,ht=x,k=C,q=P,H=D)):I>=L?(Z=p,$=S,et=C,ct=D,p>=0?(E=v,w=m,X=y,W=g,ht=x,k=T,q=P,H=M):(E=m,w=v,X=g,W=y,ht=T,k=x,q=M,H=P)):(Z=v,$=y,et=x,ct=P,v>=0?(E=m,w=p,X=g,W=S,ht=T,k=C,q=M,H=D):(E=p,w=m,X=S,W=g,ht=C,k=T,q=D,H=M)),Z===0)return null;const it=E/Z,ft=w/Z,yt=1/Z,Wt=X-it*$,re=W-ft*$,N=ht-it*et,J=k-ft*et,St=q-it*ct,Et=H-ft*ct,bt=St*J-Et*N,Vt=Wt*Et-re*St,ce=N*re-J*Wt;if(l){if(bt<0||Vt<0||ce<0)return null}else if((bt<0||Vt<0||ce<0)&&(bt>0||Vt>0||ce>0))return null;const xt=bt+Vt+ce;if(xt===0)return null;const kt=yt*(bt*$+Vt*et+ce*ct);return(xt>0?kt<0:kt>0)?null:this.at(kt/xt,c)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ol extends bo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Os,this.combine=cm,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const oS=new sn,ar=new Mx,Sc=new To,lS=new rt,xc=new rt,Mc=new rt,yc=new rt,ap=new rt,Ec=new rt,uS=new rt,Tc=new rt;class Sn extends Cn{constructor(e=new xa,i=new Ol){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}getVertexPosition(e,i){const s=this.geometry,l=s.attributes.position,c=s.morphAttributes.position,h=s.morphTargetsRelative;i.fromBufferAttribute(l,e);const d=this.morphTargetInfluences;if(c&&d){Ec.set(0,0,0);for(let m=0,p=c.length;m<p;m++){const v=d[m],g=c[m];v!==0&&(ap.fromBufferAttribute(g,e),h?Ec.addScaledVector(ap,v):Ec.addScaledVector(ap.sub(i),v))}i.add(Ec)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const s=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),Sc.copy(s.boundingSphere),Sc.applyMatrix4(c),ar.copy(e.ray).recast(e.near),!(Sc.containsPoint(ar.origin)===!1&&(ar.intersectSphere(Sc,lS)===null||ar.origin.distanceToSquared(lS)>(e.far-e.near)**2))&&(oS.copy(c).invert(),ar.copy(e.ray).applyMatrix4(oS),!(s.boundingBox!==null&&ar.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(e,i,ar)))}_computeIntersections(e,i,s){let l;const c=this.geometry,h=this.material,d=c.index,m=c.attributes.position,p=c.attributes.uv,v=c.attributes.uv1,g=c.attributes.normal,S=c.groups,y=c.drawRange;if(d!==null)if(Array.isArray(h))for(let T=0,C=S.length;T<C;T++){const x=S[T],M=h[x.materialIndex],D=Math.max(x.start,y.start),P=Math.min(d.count,Math.min(x.start+x.count,y.start+y.count));for(let U=D,I=P;U<I;U+=3){const L=d.getX(U),E=d.getX(U+1),w=d.getX(U+2);l=bc(this,M,e,s,p,v,g,L,E,w),l&&(l.faceIndex=Math.floor(U/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const T=Math.max(0,y.start),C=Math.min(d.count,y.start+y.count);for(let x=T,M=C;x<M;x+=3){const D=d.getX(x),P=d.getX(x+1),U=d.getX(x+2);l=bc(this,h,e,s,p,v,g,D,P,U),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}else if(m!==void 0)if(Array.isArray(h))for(let T=0,C=S.length;T<C;T++){const x=S[T],M=h[x.materialIndex],D=Math.max(x.start,y.start),P=Math.min(m.count,Math.min(x.start+x.count,y.start+y.count));for(let U=D,I=P;U<I;U+=3){const L=U,E=U+1,w=U+2;l=bc(this,M,e,s,p,v,g,L,E,w),l&&(l.faceIndex=Math.floor(U/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const T=Math.max(0,y.start),C=Math.min(m.count,y.start+y.count);for(let x=T,M=C;x<M;x+=3){const D=x,P=x+1,U=x+2;l=bc(this,h,e,s,p,v,g,D,P,U),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}}}function kT(o,e,i,s,l,c,h,d){let m;if(e.side===di?m=s.intersectTriangle(h,c,l,!0,d):m=s.intersectTriangle(l,c,h,e.side===Ls,d),m===null)return null;Tc.copy(d),Tc.applyMatrix4(o.matrixWorld);const p=i.ray.origin.distanceTo(Tc);return p<i.near||p>i.far?null:{distance:p,point:Tc.clone(),object:o}}function bc(o,e,i,s,l,c,h,d,m,p){o.getVertexPosition(d,xc),o.getVertexPosition(m,Mc),o.getVertexPosition(p,yc);const v=kT(o,e,i,s,xc,Mc,yc,uS);if(v){const g=new rt;Hi.getBarycoord(uS,xc,Mc,yc,g),l&&(v.uv=Hi.getInterpolatedAttribute(l,d,m,p,g,new ke)),c&&(v.uv1=Hi.getInterpolatedAttribute(c,d,m,p,g,new ke)),h&&(v.normal=Hi.getInterpolatedAttribute(h,d,m,p,g,new rt),v.normal.dot(s.direction)>0&&v.normal.multiplyScalar(-1));const S={a:d,b:m,c:p,normal:new rt,materialIndex:0};Hi.getNormal(xc,Mc,yc,S.normal),v.face=S,v.barycoord=g}return v}class yx extends Jn{constructor(e=null,i=1,s=1,l,c,h,d,m,p=an,v=an,g,S){super(null,h,d,m,p,v,l,c,g,S),this.isDataTexture=!0,this.image={data:e,width:i,height:s},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class cS extends Ns{constructor(e,i,s,l=1){super(e,i,s),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=l}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const uo=new sn,fS=new sn,Ac=[],hS=new fr,XT=new sn,bl=new Sn,Al=new To;class WT extends Sn{constructor(e,i,s){super(e,i),this.isInstancedMesh=!0,this.instanceMatrix=new cS(new Float32Array(s*16),16),this.instanceColor=null,this.morphTexture=null,this.count=s,this.boundingBox=null,this.boundingSphere=null;for(let l=0;l<s;l++)this.setMatrixAt(l,XT)}computeBoundingBox(){const e=this.geometry,i=this.count;this.boundingBox===null&&(this.boundingBox=new fr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let s=0;s<i;s++)this.getMatrixAt(s,uo),hS.copy(e.boundingBox).applyMatrix4(uo),this.boundingBox.union(hS)}computeBoundingSphere(){const e=this.geometry,i=this.count;this.boundingSphere===null&&(this.boundingSphere=new To),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let s=0;s<i;s++)this.getMatrixAt(s,uo),Al.copy(e.boundingSphere).applyMatrix4(uo),this.boundingSphere.union(Al)}copy(e,i){return super.copy(e,i),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,i){return this.instanceColor===null?i.setRGB(1,1,1):i.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,i){return i.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,i){const s=i.morphTargetInfluences,l=this.morphTexture.source.data.data,c=s.length+1,h=e*c+1;for(let d=0;d<s.length;d++)s[d]=l[h+d]}raycast(e,i){const s=this.matrixWorld,l=this.count;if(bl.geometry=this.geometry,bl.material=this.material,bl.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Al.copy(this.boundingSphere),Al.applyMatrix4(s),e.ray.intersectsSphere(Al)!==!1))for(let c=0;c<l;c++){this.getMatrixAt(c,uo),fS.multiplyMatrices(s,uo),bl.matrixWorld=fS,bl.raycast(e,Ac);for(let h=0,d=Ac.length;h<d;h++){const m=Ac[h];m.instanceId=c,m.object=this,i.push(m)}Ac.length=0}}setColorAt(e,i){return this.instanceColor===null&&(this.instanceColor=new cS(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),i.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,i){return i.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,i){const s=i.morphTargetInfluences,l=s.length+1;this.morphTexture===null&&(this.morphTexture=new yx(new Float32Array(l*this.count),l,this.count,pm,$i));const c=this.morphTexture.source.data.data;let h=0;for(let p=0;p<s.length;p++)h+=s[p];const d=this.geometry.morphTargetsRelative?1:1-h,m=l*e;return c[m]=d,c.set(s,m+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const sr=new To,qT=new ke(.5,.5),Rc=new rt;class Hl{constructor(e=new bs,i=new bs,s=new bs,l=new bs,c=new bs,h=new bs){this.planes=[e,i,s,l,c,h]}set(e,i,s,l,c,h){const d=this.planes;return d[0].copy(e),d[1].copy(i),d[2].copy(s),d[3].copy(l),d[4].copy(c),d[5].copy(h),this}copy(e){const i=this.planes;for(let s=0;s<6;s++)i[s].copy(e.planes[s]);return this}setFromProjectionMatrix(e,i=ta,s=!1){const l=this.planes,c=e.elements,h=c[0],d=c[1],m=c[2],p=c[3],v=c[4],g=c[5],S=c[6],y=c[7],T=c[8],C=c[9],x=c[10],M=c[11],D=c[12],P=c[13],U=c[14],I=c[15];if(l[0].setComponents(p-h,y-v,M-T,I-D).normalize(),l[1].setComponents(p+h,y+v,M+T,I+D).normalize(),l[2].setComponents(p+d,y+g,M+C,I+P).normalize(),l[3].setComponents(p-d,y-g,M-C,I-P).normalize(),s)l[4].setComponents(m,S,x,U).normalize(),l[5].setComponents(p-m,y-S,M-x,I-U).normalize();else if(l[4].setComponents(p-m,y-S,M-x,I-U).normalize(),i===ta)l[5].setComponents(p+m,y+S,M+x,I+U).normalize();else if(i===Bl)l[5].setComponents(m,S,x,U).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),sr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),sr.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(sr)}intersectsSprite(e){sr.center.set(0,0,0);const i=qT.distanceTo(e.center);return sr.radius=.7071067811865476+i,sr.applyMatrix4(e.matrixWorld),this.intersectsSphere(sr)}intersectsSphere(e){const i=this.planes,s=e.center,l=-e.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(s)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let s=0;s<6;s++){const l=i[s];if(Rc.x=l.normal.x>0?e.max.x:e.min.x,Rc.y=l.normal.y>0?e.max.y:e.min.y,Rc.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(Rc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let s=0;s<6;s++)if(i[s].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const dS=new sn;class ym{constructor(){this.coordinateSystem=ta,this._frustums=[],this._count=0}setFromArrayCamera(e){const i=e.cameras,s=this._frustums;for(let l=0;l<i.length;l++){const c=i[l];dS.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),s[l]===void 0&&(s[l]=new Hl),s[l].setFromProjectionMatrix(dS,c.coordinateSystem,c.reversedDepth)}return this._count=i.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsObject(e))return!0;return!1}intersectsSprite(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsSphere(e))return!0;return!1}intersectsBox(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsBox(e))return!0;return!1}containsPoint(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const i=this._frustums,s=e._frustums;for(let l=0;l<e._count;l++)i[l]===void 0&&(i[l]=new Hl),i[l].copy(s[l]);return this._count=e._count,this}clone(){return new ym().copy(this)}}class Ex extends bo{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Re(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Jc=new rt,jc=new rt,pS=new sn,Rl=new Mx,Cc=new To,sp=new rt,mS=new rt;class YT extends Cn{constructor(e=new xa,i=new Ex){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const i=e.attributes.position,s=[0];for(let l=1,c=i.count;l<c;l++)Jc.fromBufferAttribute(i,l-1),jc.fromBufferAttribute(i,l),s[l]=s[l-1],s[l]+=Jc.distanceTo(jc);e.setAttribute("lineDistance",new Wn(s,1))}else ge("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const s=this.geometry,l=this.matrixWorld,c=e.params.Line.threshold,h=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),Cc.copy(s.boundingSphere),Cc.applyMatrix4(l),Cc.radius+=c,e.ray.intersectsSphere(Cc)===!1)return;pS.copy(l).invert(),Rl.copy(e.ray).applyMatrix4(pS);const d=c/((this.scale.x+this.scale.y+this.scale.z)/3),m=d*d,p=this.isLineSegments?2:1,v=s.index,S=s.attributes.position;if(v!==null){const y=Math.max(0,h.start),T=Math.min(v.count,h.start+h.count);for(let C=y,x=T-1;C<x;C+=p){const M=v.getX(C),D=v.getX(C+1),P=wc(this,e,Rl,m,M,D,C);P&&i.push(P)}if(this.isLineLoop){const C=v.getX(T-1),x=v.getX(y),M=wc(this,e,Rl,m,C,x,T-1);M&&i.push(M)}}else{const y=Math.max(0,h.start),T=Math.min(S.count,h.start+h.count);for(let C=y,x=T-1;C<x;C+=p){const M=wc(this,e,Rl,m,C,C+1,C);M&&i.push(M)}if(this.isLineLoop){const C=wc(this,e,Rl,m,T-1,y,T-1);C&&i.push(C)}}}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}}function wc(o,e,i,s,l,c,h){const d=o.geometry.attributes.position;if(Jc.fromBufferAttribute(d,l),jc.fromBufferAttribute(d,c),i.distanceSqToSegment(Jc,jc,sp,mS)>s)return;sp.applyMatrix4(o.matrixWorld);const p=e.ray.origin.distanceTo(sp);if(!(p<e.near||p>e.far))return{distance:p,point:mS.clone().applyMatrix4(o.matrixWorld),index:h,face:null,faceIndex:null,barycoord:null,object:o}}const gS=new rt,_S=new rt;class ZT extends YT{constructor(e,i){super(e,i),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const i=e.attributes.position,s=[];for(let l=0,c=i.count;l<c;l+=2)gS.fromBufferAttribute(i,l),_S.fromBufferAttribute(i,l+1),s[l]=l===0?0:s[l-1],s[l+1]=s[l]+gS.distanceTo(_S);e.setAttribute("lineDistance",new Wn(s,1))}else ge("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Tx extends Jn{constructor(e=[],i=vo,s,l,c,h,d,m,p,v){super(e,i,s,l,c,h,d,m,p,v),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class xo extends Jn{constructor(e,i,s=va,l,c,h,d=an,m=an,p,v=Us,g=1){if(v!==Us&&v!==ws)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const S={width:e,height:i,depth:g};super(S,l,c,h,d,m,v,s,p),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sm(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return i.compareFunction=this.compareFunction,i}}class bx extends xo{constructor(e,i=va,s=vo,l,c,h=an,d=an,m,p=Us){const v={width:e,height:e,depth:1},g=[v,v,v,v,v,v];super(e,e,i,s,l,c,h,d,m,p),this.image=g,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Ax extends Jn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Qn extends xa{constructor(e=1,i=1,s=1,l=1,c=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:s,widthSegments:l,heightSegments:c,depthSegments:h};const d=this;l=Math.floor(l),c=Math.floor(c),h=Math.floor(h);const m=[],p=[],v=[],g=[];let S=0,y=0;T("z","y","x",-1,-1,s,i,e,h,c,0),T("z","y","x",1,-1,s,i,-e,h,c,1),T("x","z","y",1,1,e,s,i,l,h,2),T("x","z","y",1,-1,e,s,-i,l,h,3),T("x","y","z",1,-1,e,i,s,l,c,4),T("x","y","z",-1,-1,e,i,-s,l,c,5),this.setIndex(m),this.setAttribute("position",new Wn(p,3)),this.setAttribute("normal",new Wn(v,3)),this.setAttribute("uv",new Wn(g,2));function T(C,x,M,D,P,U,I,L,E,w,Z){const X=U/E,W=I/w,$=U/2,ht=I/2,k=L/2,et=E+1,q=w+1;let H=0,ct=0;const it=new rt;for(let ft=0;ft<q;ft++){const yt=ft*W-ht;for(let Wt=0;Wt<et;Wt++){const re=Wt*X-$;it[C]=re*D,it[x]=yt*P,it[M]=k,p.push(it.x,it.y,it.z),it[C]=0,it[x]=0,it[M]=L>0?1:-1,v.push(it.x,it.y,it.z),g.push(Wt/E),g.push(1-ft/w),H+=1}}for(let ft=0;ft<w;ft++)for(let yt=0;yt<E;yt++){const Wt=S+yt+et*ft,re=S+yt+et*(ft+1),N=S+(yt+1)+et*(ft+1),J=S+(yt+1)+et*ft;m.push(Wt,re,J),m.push(re,N,J),ct+=6}d.addGroup(y,ct,Z),y+=ct,S+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}const Dc=new rt,Nc=new rt,rp=new rt,Lc=new Hi;class KT extends xa{constructor(e=null,i=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:i},e!==null){const l=Math.pow(10,4),c=Math.cos(Wc*i),h=e.getIndex(),d=e.getAttribute("position"),m=h?h.count:d.count,p=[0,0,0],v=["a","b","c"],g=new Array(3),S=new Map,y=[];for(let T=0;T<m;T+=3){h?(p[0]=h.getX(T),p[1]=h.getX(T+1),p[2]=h.getX(T+2)):(p[0]=T,p[1]=T+1,p[2]=T+2);const{a:C,b:x,c:M}=Lc;if(C.fromBufferAttribute(d,p[0]),x.fromBufferAttribute(d,p[1]),M.fromBufferAttribute(d,p[2]),Lc.getNormal(rp),g[0]=`${Math.round(C.x*l)},${Math.round(C.y*l)},${Math.round(C.z*l)}`,g[1]=`${Math.round(x.x*l)},${Math.round(x.y*l)},${Math.round(x.z*l)}`,g[2]=`${Math.round(M.x*l)},${Math.round(M.y*l)},${Math.round(M.z*l)}`,!(g[0]===g[1]||g[1]===g[2]||g[2]===g[0]))for(let D=0;D<3;D++){const P=(D+1)%3,U=g[D],I=g[P],L=Lc[v[D]],E=Lc[v[P]],w=`${U}_${I}`,Z=`${I}_${U}`,X=S.get(Z);X?(rp.dot(X.normal)<=c&&(y.push(L.x,L.y,L.z),y.push(E.x,E.y,E.z)),S.set(Z,null)):S.has(w)||S.set(w,{index0:p[D],index1:p[P],normal:rp.clone()})}}for(const T of S.values())if(T){const{index0:C,index1:x}=T;Dc.fromBufferAttribute(d,C),Nc.fromBufferAttribute(d,x),y.push(Dc.x,Dc.y,Dc.z),y.push(Nc.x,Nc.y,Nc.z)}this.setAttribute("position",new Wn(y,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class Mo extends xa{constructor(e=1,i=1,s=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:s,heightSegments:l};const c=e/2,h=i/2,d=Math.floor(s),m=Math.floor(l),p=d+1,v=m+1,g=e/d,S=i/m,y=[],T=[],C=[],x=[];for(let M=0;M<v;M++){const D=M*S-h;for(let P=0;P<p;P++){const U=P*g-c;T.push(U,-D,0),C.push(0,0,1),x.push(P/d),x.push(1-M/m)}}for(let M=0;M<m;M++)for(let D=0;D<d;D++){const P=D+p*M,U=D+p*(M+1),I=D+1+p*(M+1),L=D+1+p*M;y.push(P,U,L),y.push(U,I,L)}this.setIndex(y),this.setAttribute("position",new Wn(T,3)),this.setAttribute("normal",new Wn(C,3)),this.setAttribute("uv",new Wn(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mo(e.width,e.height,e.widthSegments,e.heightSegments)}}function yo(o){const e={};for(const i in o){e[i]={};for(const s in o[i]){const l=o[i][s];if(vS(l))l.isRenderTargetTexture?(ge("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=l.clone();else if(Array.isArray(l))if(vS(l[0])){const c=[];for(let h=0,d=l.length;h<d;h++)c[h]=l[h].clone();e[i][s]=c}else e[i][s]=l.slice();else e[i][s]=l}}return e}function ni(o){const e={};for(let i=0;i<o.length;i++){const s=yo(o[i]);for(const l in s)e[l]=s[l]}return e}function vS(o){return o&&(o.isColor||o.isMatrix3||o.isMatrix4||o.isVector2||o.isVector3||o.isVector4||o.isTexture||o.isQuaternion)}function QT(o){const e=[];for(let i=0;i<o.length;i++)e.push(o[i].clone());return e}function Rx(o){const e=o.getRenderTarget();return e===null?o.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Fe.workingColorSpace}const JT={clone:yo,merge:ni};var jT=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$T=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ur extends bo{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=jT,this.fragmentShader=$T,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=yo(e.uniforms),this.uniformsGroups=QT(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const h=this.uniforms[l].value;h&&h.isTexture?i.uniforms[l]={type:"t",value:h.toJSON(e).uuid}:h&&h.isColor?i.uniforms[l]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[l]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[l]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[l]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[l]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[l]={type:"m4",value:h.toArray()}:i.uniforms[l]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const s={};for(const l in this.extensions)this.extensions[l]===!0&&(s[l]=!0);return Object.keys(s).length>0&&(i.extensions=s),i}fromJSON(e,i){if(super.fromJSON(e,i),e.uniforms!==void 0)for(const s in e.uniforms){const l=e.uniforms[s];switch(this.uniforms[s]={},l.type){case"t":this.uniforms[s].value=i[l.value]||null;break;case"c":this.uniforms[s].value=new Re().setHex(l.value);break;case"v2":this.uniforms[s].value=new ke().fromArray(l.value);break;case"v3":this.uniforms[s].value=new rt().fromArray(l.value);break;case"v4":this.uniforms[s].value=new pn().fromArray(l.value);break;case"m3":this.uniforms[s].value=new xe().fromArray(l.value);break;case"m4":this.uniforms[s].value=new sn().fromArray(l.value);break;default:this.uniforms[s].value=l.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const s in e.extensions)this.extensions[s]=e.extensions[s];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class tb extends ur{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Rs extends bo{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=em,this.normalScale=new ke(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Os,this.combine=cm,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class eb extends bo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=rT,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class nb extends bo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const op={enabled:!1,files:{},add:function(o,e){this.enabled!==!1&&(SS(o)||(this.files[o]=e))},get:function(o){if(this.enabled!==!1&&!SS(o))return this.files[o]},remove:function(o){delete this.files[o]},clear:function(){this.files={}}};function SS(o){try{const e=o.slice(o.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}class ib{constructor(e,i,s){const l=this;let c=!1,h=0,d=0,m;const p=[];this.onStart=void 0,this.onLoad=e,this.onProgress=i,this.onError=s,this._abortController=null,this.itemStart=function(v){d++,c===!1&&l.onStart!==void 0&&l.onStart(v,h,d),c=!0},this.itemEnd=function(v){h++,l.onProgress!==void 0&&l.onProgress(v,h,d),h===d&&(c=!1,l.onLoad!==void 0&&l.onLoad())},this.itemError=function(v){l.onError!==void 0&&l.onError(v)},this.resolveURL=function(v){return v=v.normalize("NFC"),m?m(v):v},this.setURLModifier=function(v){return m=v,this},this.addHandler=function(v,g){return p.push(v,g),this},this.removeHandler=function(v){const g=p.indexOf(v);return g!==-1&&p.splice(g,2),this},this.getHandler=function(v){for(let g=0,S=p.length;g<S;g+=2){const y=p[g],T=p[g+1];if(y.global&&(y.lastIndex=0),y.test(v))return T}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const ab=new ib;class Em{constructor(e){this.manager=e!==void 0?e:ab,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,i){const s=this;return new Promise(function(l,c){s.load(e,l,i,c)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}}Em.DEFAULT_MATERIAL_NAME="__DEFAULT";const co=new WeakMap;class sb extends Em{constructor(e){super(e)}load(e,i,s,l){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const c=this,h=op.get(`image:${e}`);if(h!==void 0){if(h.complete===!0)c.manager.itemStart(e),setTimeout(function(){i&&i(h),c.manager.itemEnd(e)},0);else{let g=co.get(h);g===void 0&&(g=[],co.set(h,g)),g.push({onLoad:i,onError:l})}return h}const d=Fl("img");function m(){v(),i&&i(this);const g=co.get(this)||[];for(let S=0;S<g.length;S++){const y=g[S];y.onLoad&&y.onLoad(this)}co.delete(this),c.manager.itemEnd(e)}function p(g){v(),l&&l(g),op.remove(`image:${e}`);const S=co.get(this)||[];for(let y=0;y<S.length;y++){const T=S[y];T.onError&&T.onError(g)}co.delete(this),c.manager.itemError(e),c.manager.itemEnd(e)}function v(){d.removeEventListener("load",m,!1),d.removeEventListener("error",p,!1)}return d.addEventListener("load",m,!1),d.addEventListener("error",p,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(d.crossOrigin=this.crossOrigin),op.add(`image:${e}`,d),c.manager.itemStart(e),d.fetchPriority=this.priority,d.src=e,d}}class ef extends Em{constructor(e){super(e)}load(e,i,s,l){const c=new Jn,h=new sb(this.manager);return h.setPriority(this.priority),h.setCache(this.cache),h.setCrossOrigin(this.crossOrigin),h.setPath(this.path),h.load(e,function(d){c.image=d,c.needsUpdate=!0,i!==void 0&&i(c)},s,l),c}}class Tm extends Cn{static registerNode(e){this.prototype._lightNode=e}constructor(e,i=1){super(),this.isLight=!0,this.type="Light",this.color=new Re(e),this.intensity=i}copy(e,i){return super.copy(e,i),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const i=super.toJSON(e);return i.object.color=this.color.getHex(),i.object.intensity=this.intensity,i}}class rb extends Tm{constructor(e,i,s){super(e,s),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Cn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Re(i)}copy(e,i){return super.copy(e,i),this.groundColor.copy(e.groundColor),this}toJSON(e){const i=super.toJSON(e);return i.object.groundColor=this.groundColor.getHex(),i}}const lp=new sn,xS=new rt,MS=new rt;class ob{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ke(512,512),this.mapType=bi,this.map=null,this.mapPass=null,this.matrix=new sn,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hl,this._frameExtents=new ke(1,1),this._viewportCount=1,this._viewports=[new pn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const i=this.camera;xS.setFromMatrixPosition(e.matrixWorld),i.position.copy(xS),MS.setFromMatrixPosition(e.target.matrixWorld),i.lookAt(MS),i.updateMatrixWorld(),this._updateMatrix(i,this.matrix,this._frustum)}_updateMatrix(e,i,s,l){lp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),s.setFromProjectionMatrix(lp,e.coordinateSystem,e.reversedDepth);const c=this._frameExtents,h=l?l.z/c.x:1,d=l?l.w/c.y:1,m=l?l.x/c.x:0,p=l?l.y/c.y:0;e.coordinateSystem===Bl||e.reversedDepth?i.set(.5*h,0,0,.5*h+m,0,.5*d,0,.5*d+p,0,0,1,0,0,0,0,1):i.set(.5*h,0,0,.5*h+m,0,.5*d,0,.5*d+p,0,0,.5,.5,0,0,0,1),i.multiply(lp)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Uc=new rt,Oc=new Eo,da=new rt;class Cx extends Cn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new sn,this.projectionMatrix=new sn,this.projectionMatrixInverse=new sn,this.coordinateSystem=ta,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Uc,Oc,da),da.x===1&&da.y===1&&da.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Uc,Oc,da.set(1,1,1)).invert()}updateWorldMatrix(e,i,s=!1){super.updateWorldMatrix(e,i,s),this.matrixWorld.decompose(Uc,Oc,da),da.x===1&&da.y===1&&da.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Uc,Oc,da.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Ts=new rt,yS=new ke,ES=new ke;class Ti extends Cx{constructor(e=50,i=1,s=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=s,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=nm*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Wc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return nm*2*Math.atan(Math.tan(Wc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,s){Ts.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ts.x,Ts.y).multiplyScalar(-e/Ts.z),Ts.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),s.set(Ts.x,Ts.y).multiplyScalar(-e/Ts.z)}getViewSize(e,i){return this.getViewBounds(e,yS,ES),i.subVectors(ES,yS)}setViewOffset(e,i,s,l,c,h){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(Wc*.5*this.fov)/this.zoom,s=2*i,l=this.aspect*s,c=-.5*l;const h=this.view;if(this.view!==null&&this.view.enabled){const m=h.fullWidth,p=h.fullHeight;c+=h.offsetX*l/m,i-=h.offsetY*s/p,l*=h.width/m,s*=h.height/p}const d=this.filmOffset;d!==0&&(c+=e*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-s,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}class wx extends Cx{constructor(e=-1,i=1,s=1,l=-1,c=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=s,this.bottom=l,this.near=c,this.far=h,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,s,l,c,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),s=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=s-e,h=s+e,d=l+i,m=l-i;if(this.view!==null&&this.view.enabled){const p=(this.right-this.left)/this.view.fullWidth/this.zoom,v=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=p*this.view.offsetX,h=c+p*this.view.width,d-=v*this.view.offsetY,m=d-v*this.view.height}this.projectionMatrix.makeOrthographic(c,h,d,m,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}class lb extends ob{constructor(){super(new wx(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class bm extends Tm{constructor(e,i){super(e,i),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Cn.DEFAULT_UP),this.updateMatrix(),this.target=new Cn,this.shadow=new lb}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const i=super.toJSON(e);return i.object.shadow=this.shadow.toJSON(),i.object.target=this.target.uuid,i}}class Dx extends Tm{constructor(e,i){super(e,i),this.isAmbientLight=!0,this.type="AmbientLight"}}const fo=-90,ho=1;class im extends Cn{constructor(e,i,s){super(),this.type="CubeCamera",this.renderTarget=s,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new Ti(fo,ho,e,i);l.layers=this.layers,this.add(l);const c=new Ti(fo,ho,e,i);c.layers=this.layers,this.add(c);const h=new Ti(fo,ho,e,i);h.layers=this.layers,this.add(h);const d=new Ti(fo,ho,e,i);d.layers=this.layers,this.add(d);const m=new Ti(fo,ho,e,i);m.layers=this.layers,this.add(m);const p=new Ti(fo,ho,e,i);p.layers=this.layers,this.add(p)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[s,l,c,h,d,m]=i;for(const p of i)this.remove(p);if(e===ta)s.up.set(0,1,0),s.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),m.up.set(0,1,0),m.lookAt(0,0,-1);else if(e===Bl)s.up.set(0,-1,0),s.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),m.up.set(0,-1,0),m.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const p of i)this.add(p),p.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:s,activeMipmapLevel:l}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[c,h,d,m,p,v]=this.children,g=e.getRenderTarget(),S=e.getActiveCubeFace(),y=e.getActiveMipmapLevel(),T=e.xr.enabled;e.xr.enabled=!1;const C=s.texture.mipmapsAutoUpdate;s.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(s,0,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,c),e.setRenderTarget(s,1,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,h),e.setRenderTarget(s,2,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,d),e.setRenderTarget(s,3,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,m),e.setRenderTarget(s,4,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,p),s.texture.mipmapsAutoUpdate=C,e.setRenderTarget(s,5,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,v),e.setRenderTarget(g,S,y),e.xr.enabled=T,s.texture.needsPMREMUpdate=!0}}class ub extends Ti{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function TS(o,e,i,s){const l=cb(s);switch(i){case cx:return o*e;case pm:return o*e/l.components*l.byteLength;case mm:return o*e/l.components*l.byteLength;case lr:return o*e*2/l.components*l.byteLength;case gm:return o*e*2/l.components*l.byteLength;case fx:return o*e*3/l.components*l.byteLength;case ga:return o*e*4/l.components*l.byteLength;case _m:return o*e*4/l.components*l.byteLength;case Hc:case Gc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Vc:case kc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case Ap:case Cp:return Math.max(o,16)*Math.max(e,8)/4;case bp:case Rp:return Math.max(o,8)*Math.max(e,8)/2;case wp:case Dp:case Lp:case Up:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Np:case Yc:case Op:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case Pp:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case Ip:return Math.floor((o+4)/5)*Math.floor((e+3)/4)*16;case zp:return Math.floor((o+4)/5)*Math.floor((e+4)/5)*16;case Bp:return Math.floor((o+5)/6)*Math.floor((e+4)/5)*16;case Fp:return Math.floor((o+5)/6)*Math.floor((e+5)/6)*16;case Hp:return Math.floor((o+7)/8)*Math.floor((e+4)/5)*16;case Gp:return Math.floor((o+7)/8)*Math.floor((e+5)/6)*16;case Vp:return Math.floor((o+7)/8)*Math.floor((e+7)/8)*16;case kp:return Math.floor((o+9)/10)*Math.floor((e+4)/5)*16;case Xp:return Math.floor((o+9)/10)*Math.floor((e+5)/6)*16;case Wp:return Math.floor((o+9)/10)*Math.floor((e+7)/8)*16;case qp:return Math.floor((o+9)/10)*Math.floor((e+9)/10)*16;case Yp:return Math.floor((o+11)/12)*Math.floor((e+9)/10)*16;case Zp:return Math.floor((o+11)/12)*Math.floor((e+11)/12)*16;case Kp:case Qp:case Jp:return Math.ceil(o/4)*Math.ceil(e/4)*16;case jp:case $p:return Math.ceil(o/4)*Math.ceil(e/4)*8;case Zc:case tm:return Math.ceil(o/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function cb(o){switch(o){case bi:case rx:return{byteLength:1,components:1};case zl:case ox:case Sa:return{byteLength:2,components:1};case hm:case dm:return{byteLength:2,components:4};case va:case fm:case $i:return{byteLength:4,components:1};case lx:case ux:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${o}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:um}}));typeof window<"u"&&(window.__THREE__?ge("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=um);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Nx(){let o=null,e=!1,i=null,s=null;function l(c,h){s=o.requestAnimationFrame(l),i(c,h)}return{start:function(){e!==!0&&i!==null&&o!==null&&(s=o.requestAnimationFrame(l),e=!0)},stop:function(){o!==null&&o.cancelAnimationFrame(s),e=!1},setAnimationLoop:function(c){i=c},setContext:function(c){o=c}}}function fb(o){const e=new WeakMap;function i(d,m){const p=d.array,v=d.usage,g=p.byteLength,S=o.createBuffer();o.bindBuffer(m,S),o.bufferData(m,p,v),d.onUploadCallback();let y;if(p instanceof Float32Array)y=o.FLOAT;else if(typeof Float16Array<"u"&&p instanceof Float16Array)y=o.HALF_FLOAT;else if(p instanceof Uint16Array)d.isFloat16BufferAttribute?y=o.HALF_FLOAT:y=o.UNSIGNED_SHORT;else if(p instanceof Int16Array)y=o.SHORT;else if(p instanceof Uint32Array)y=o.UNSIGNED_INT;else if(p instanceof Int32Array)y=o.INT;else if(p instanceof Int8Array)y=o.BYTE;else if(p instanceof Uint8Array)y=o.UNSIGNED_BYTE;else if(p instanceof Uint8ClampedArray)y=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+p);return{buffer:S,type:y,bytesPerElement:p.BYTES_PER_ELEMENT,version:d.version,size:g}}function s(d,m,p){const v=m.array,g=m.updateRanges;if(o.bindBuffer(p,d),g.length===0)o.bufferSubData(p,0,v);else{g.sort((y,T)=>y.start-T.start);let S=0;for(let y=1;y<g.length;y++){const T=g[S],C=g[y];C.start<=T.start+T.count+1?T.count=Math.max(T.count,C.start+C.count-T.start):(++S,g[S]=C)}g.length=S+1;for(let y=0,T=g.length;y<T;y++){const C=g[y];o.bufferSubData(p,C.start*v.BYTES_PER_ELEMENT,v,C.start,C.count)}m.clearUpdateRanges()}m.onUploadCallback()}function l(d){return d.isInterleavedBufferAttribute&&(d=d.data),e.get(d)}function c(d){d.isInterleavedBufferAttribute&&(d=d.data);const m=e.get(d);m&&(o.deleteBuffer(m.buffer),e.delete(d))}function h(d,m){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const v=e.get(d);(!v||v.version<d.version)&&e.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const p=e.get(d);if(p===void 0)e.set(d,i(d,m));else if(p.version<d.version){if(p.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(p.buffer,d,m),p.version=d.version}}return{get:l,remove:c,update:h}}var hb=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,db=`#ifdef USE_ALPHAHASH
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
#endif`,pb=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mb=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gb=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,_b=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vb=`#ifdef USE_AOMAP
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
#endif`,Sb=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xb=`#ifdef USE_BATCHING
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
#endif`,Mb=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yb=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Eb=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tb=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,bb=`#ifdef USE_IRIDESCENCE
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
#endif`,Ab=`#ifdef USE_BUMPMAP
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
#endif`,Rb=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Cb=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wb=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Db=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Nb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Lb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ub=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ob=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Pb=`#define PI 3.141592653589793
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
} // validated`,Ib=`vec3 transformedNormal = objectNormal;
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
#endif`,zb=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bb=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Fb=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hb=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gb="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vb=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,kb=`#ifdef USE_ENVMAP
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
#endif`,Xb=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Wb=`#ifdef USE_ENVMAP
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
#endif`,qb=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yb=`#ifdef USE_ENVMAP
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
#endif`,Zb=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Kb=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Qb=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Jb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jb=`#ifdef USE_GRADIENTMAP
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
}`,$b=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,t1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,e1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,n1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,i1=`#ifdef USE_ENVMAP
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
#endif`,a1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,s1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,r1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,o1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,l1=`PhysicalMaterial material;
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
#endif`,u1=`uniform sampler2D dfgLUT;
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
}`,c1=`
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
#endif`,f1=`#if defined( RE_IndirectDiffuse )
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
#endif`,h1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,d1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,p1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,m1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,g1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,v1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,S1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,x1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,M1=`#if defined( USE_POINTS_UV )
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
#endif`,y1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,E1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,T1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,b1=`#if defined( USE_MORPHCOLORS )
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
#endif`,A1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,R1=`#ifdef USE_MORPHTARGETS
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
#endif`,C1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,w1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,D1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,N1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,L1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,U1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,O1=`#ifdef USE_NORMALMAP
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
#endif`,P1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,I1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,z1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,B1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,F1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,H1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,G1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,V1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,k1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,X1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,W1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,q1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Y1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Z1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,K1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Q1=`float getShadowMask() {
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
}`,J1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,j1=`#ifdef USE_SKINNING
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
#endif`,$1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tA=`#ifdef USE_SKINNING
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
#endif`,eA=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,nA=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,iA=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,aA=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,sA=`#ifdef USE_TRANSMISSION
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
#endif`,rA=`#ifdef USE_TRANSMISSION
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
#endif`,oA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cA=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const fA=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,hA=`uniform sampler2D t2D;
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
}`,dA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pA=`uniform float backgroundBlurriness;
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
}`,mA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gA=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_A=`#include <common>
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
}`,vA=`#if DEPTH_PACKING == 3200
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
}`,SA=`#define DISTANCE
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
}`,xA=`#define DISTANCE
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
}`,MA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yA=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,EA=`uniform float scale;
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
}`,TA=`uniform vec3 diffuse;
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
}`,bA=`#include <common>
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
}`,AA=`uniform vec3 diffuse;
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
}`,RA=`#define LAMBERT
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
}`,CA=`#define LAMBERT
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
}`,wA=`#define MATCAP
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
}`,DA=`#define MATCAP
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
}`,NA=`#define NORMAL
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
}`,LA=`#define NORMAL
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
}`,UA=`#define PHONG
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
}`,OA=`#define PHONG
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
}`,PA=`#define STANDARD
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
}`,IA=`#define STANDARD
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
}`,zA=`#define TOON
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
}`,BA=`#define TOON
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
}`,FA=`uniform float size;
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
}`,HA=`uniform vec3 diffuse;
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
}`,GA=`#include <common>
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
}`,VA=`uniform vec3 color;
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
}`,kA=`uniform float rotation;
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
}`,XA=`uniform vec3 diffuse;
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
}`,Ce={alphahash_fragment:hb,alphahash_pars_fragment:db,alphamap_fragment:pb,alphamap_pars_fragment:mb,alphatest_fragment:gb,alphatest_pars_fragment:_b,aomap_fragment:vb,aomap_pars_fragment:Sb,batching_pars_vertex:xb,batching_vertex:Mb,begin_vertex:yb,beginnormal_vertex:Eb,bsdfs:Tb,iridescence_fragment:bb,bumpmap_pars_fragment:Ab,clipping_planes_fragment:Rb,clipping_planes_pars_fragment:Cb,clipping_planes_pars_vertex:wb,clipping_planes_vertex:Db,color_fragment:Nb,color_pars_fragment:Lb,color_pars_vertex:Ub,color_vertex:Ob,common:Pb,defaultnormal_vertex:Ib,displacementmap_pars_vertex:zb,displacementmap_vertex:Bb,emissivemap_fragment:Fb,emissivemap_pars_fragment:Hb,colorspace_fragment:Gb,colorspace_pars_fragment:Vb,envmap_fragment:kb,envmap_common_pars_fragment:Xb,envmap_pars_fragment:Wb,envmap_pars_vertex:qb,envmap_physical_pars_fragment:i1,envmap_vertex:Yb,fog_vertex:Zb,fog_pars_vertex:Kb,fog_fragment:Qb,fog_pars_fragment:Jb,gradientmap_pars_fragment:jb,lightmap_pars_fragment:$b,lights_lambert_fragment:t1,lights_lambert_pars_fragment:e1,lights_pars_begin:n1,lights_toon_fragment:a1,lights_toon_pars_fragment:s1,lights_phong_fragment:r1,lights_phong_pars_fragment:o1,lights_physical_fragment:l1,lights_physical_pars_fragment:u1,lights_fragment_begin:c1,lights_fragment_maps:f1,lights_fragment_end:h1,lightprobes_pars_fragment:d1,logdepthbuf_fragment:p1,logdepthbuf_pars_fragment:m1,logdepthbuf_pars_vertex:g1,logdepthbuf_vertex:_1,map_fragment:v1,map_pars_fragment:S1,map_particle_fragment:x1,map_particle_pars_fragment:M1,metalnessmap_fragment:y1,metalnessmap_pars_fragment:E1,morphinstance_vertex:T1,morphcolor_vertex:b1,morphnormal_vertex:A1,morphtarget_pars_vertex:R1,morphtarget_vertex:C1,normal_fragment_begin:w1,normal_fragment_maps:D1,normal_pars_fragment:N1,normal_pars_vertex:L1,normal_vertex:U1,normalmap_pars_fragment:O1,clearcoat_normal_fragment_begin:P1,clearcoat_normal_fragment_maps:I1,clearcoat_pars_fragment:z1,iridescence_pars_fragment:B1,opaque_fragment:F1,packing:H1,premultiplied_alpha_fragment:G1,project_vertex:V1,dithering_fragment:k1,dithering_pars_fragment:X1,roughnessmap_fragment:W1,roughnessmap_pars_fragment:q1,shadowmap_pars_fragment:Y1,shadowmap_pars_vertex:Z1,shadowmap_vertex:K1,shadowmask_pars_fragment:Q1,skinbase_vertex:J1,skinning_pars_vertex:j1,skinning_vertex:$1,skinnormal_vertex:tA,specularmap_fragment:eA,specularmap_pars_fragment:nA,tonemapping_fragment:iA,tonemapping_pars_fragment:aA,transmission_fragment:sA,transmission_pars_fragment:rA,uv_pars_fragment:oA,uv_pars_vertex:lA,uv_vertex:uA,worldpos_vertex:cA,background_vert:fA,background_frag:hA,backgroundCube_vert:dA,backgroundCube_frag:pA,cube_vert:mA,cube_frag:gA,depth_vert:_A,depth_frag:vA,distance_vert:SA,distance_frag:xA,equirect_vert:MA,equirect_frag:yA,linedashed_vert:EA,linedashed_frag:TA,meshbasic_vert:bA,meshbasic_frag:AA,meshlambert_vert:RA,meshlambert_frag:CA,meshmatcap_vert:wA,meshmatcap_frag:DA,meshnormal_vert:NA,meshnormal_frag:LA,meshphong_vert:UA,meshphong_frag:OA,meshphysical_vert:PA,meshphysical_frag:IA,meshtoon_vert:zA,meshtoon_frag:BA,points_vert:FA,points_frag:HA,shadow_vert:GA,shadow_frag:VA,sprite_vert:kA,sprite_frag:XA},Xt={common:{diffuse:{value:new Re(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new xe},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xe}},envmap:{envMap:{value:null},envMapRotation:{value:new xe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xe},normalScale:{value:new ke(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Re(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Re(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0},uvTransform:{value:new xe}},sprite:{diffuse:{value:new Re(16777215)},opacity:{value:1},center:{value:new ke(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xe},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0}}},ma={basic:{uniforms:ni([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.fog]),vertexShader:Ce.meshbasic_vert,fragmentShader:Ce.meshbasic_frag},lambert:{uniforms:ni([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Re(0)},envMapIntensity:{value:1}}]),vertexShader:Ce.meshlambert_vert,fragmentShader:Ce.meshlambert_frag},phong:{uniforms:ni([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Re(0)},specular:{value:new Re(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ce.meshphong_vert,fragmentShader:Ce.meshphong_frag},standard:{uniforms:ni([Xt.common,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.roughnessmap,Xt.metalnessmap,Xt.fog,Xt.lights,{emissive:{value:new Re(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ce.meshphysical_vert,fragmentShader:Ce.meshphysical_frag},toon:{uniforms:ni([Xt.common,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.gradientmap,Xt.fog,Xt.lights,{emissive:{value:new Re(0)}}]),vertexShader:Ce.meshtoon_vert,fragmentShader:Ce.meshtoon_frag},matcap:{uniforms:ni([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,{matcap:{value:null}}]),vertexShader:Ce.meshmatcap_vert,fragmentShader:Ce.meshmatcap_frag},points:{uniforms:ni([Xt.points,Xt.fog]),vertexShader:Ce.points_vert,fragmentShader:Ce.points_frag},dashed:{uniforms:ni([Xt.common,Xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ce.linedashed_vert,fragmentShader:Ce.linedashed_frag},depth:{uniforms:ni([Xt.common,Xt.displacementmap]),vertexShader:Ce.depth_vert,fragmentShader:Ce.depth_frag},normal:{uniforms:ni([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,{opacity:{value:1}}]),vertexShader:Ce.meshnormal_vert,fragmentShader:Ce.meshnormal_frag},sprite:{uniforms:ni([Xt.sprite,Xt.fog]),vertexShader:Ce.sprite_vert,fragmentShader:Ce.sprite_frag},background:{uniforms:{uvTransform:{value:new xe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ce.background_vert,fragmentShader:Ce.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xe}},vertexShader:Ce.backgroundCube_vert,fragmentShader:Ce.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ce.cube_vert,fragmentShader:Ce.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ce.equirect_vert,fragmentShader:Ce.equirect_frag},distance:{uniforms:ni([Xt.common,Xt.displacementmap,{referencePosition:{value:new rt},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ce.distance_vert,fragmentShader:Ce.distance_frag},shadow:{uniforms:ni([Xt.lights,Xt.fog,{color:{value:new Re(0)},opacity:{value:1}}]),vertexShader:Ce.shadow_vert,fragmentShader:Ce.shadow_frag}};ma.physical={uniforms:ni([ma.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xe},clearcoatNormalScale:{value:new ke(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new xe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xe},sheen:{value:0},sheenColor:{value:new Re(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xe},transmissionSamplerSize:{value:new ke},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xe},attenuationDistance:{value:0},attenuationColor:{value:new Re(0)},specularColor:{value:new Re(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xe},anisotropyVector:{value:new ke},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xe}}]),vertexShader:Ce.meshphysical_vert,fragmentShader:Ce.meshphysical_frag};const Pc={r:0,b:0,g:0},WA=new sn,Lx=new xe;Lx.set(-1,0,0,0,1,0,0,0,1);function qA(o,e,i,s,l,c){const h=new Re(0);let d=l===!0?0:1,m,p,v=null,g=0,S=null;function y(D){let P=D.isScene===!0?D.background:null;if(P&&P.isTexture){const U=D.backgroundBlurriness>0;P=e.get(P,U)}return P}function T(D){let P=!1;const U=y(D);U===null?x(h,d):U&&U.isColor&&(x(U,1),P=!0);const I=o.xr.getEnvironmentBlendMode();I==="additive"?i.buffers.color.setClear(0,0,0,1,c):I==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,c),(o.autoClear||P)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function C(D,P){const U=y(P);U&&U.isCubeTexture?(p===void 0&&(p=new Sn(new Qn(1,1,1),new ur({name:"BackgroundCubeMaterial",uniforms:yo(ma.backgroundCube.uniforms),vertexShader:ma.backgroundCube.vertexShader,fragmentShader:ma.backgroundCube.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(I,L,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(p)),p.material.uniforms.envMap.value=U,p.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,p.material.uniforms.backgroundRotation.value.setFromMatrix4(WA.makeRotationFromEuler(P.backgroundRotation)).transpose(),U.isRenderTargetTexture===!1&&p.material.uniforms.backgroundRotation.value.premultiply(Lx),p.material.toneMapped=Fe.getTransfer(U.colorSpace)!==$e,(v!==U||g!==U.version||S!==o.toneMapping)&&(p.material.needsUpdate=!0,v=U,g=U.version,S=o.toneMapping),p.layers.enableAll(),D.unshift(p,p.geometry,p.material,0,0,null)):U&&U.isTexture&&(m===void 0&&(m=new Sn(new Mo(2,2),new ur({name:"BackgroundMaterial",uniforms:yo(ma.background.uniforms),vertexShader:ma.background.vertexShader,fragmentShader:ma.background.fragmentShader,side:Ls,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(m)),m.material.uniforms.t2D.value=U,m.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,m.material.toneMapped=Fe.getTransfer(U.colorSpace)!==$e,U.matrixAutoUpdate===!0&&U.updateMatrix(),m.material.uniforms.uvTransform.value.copy(U.matrix),(v!==U||g!==U.version||S!==o.toneMapping)&&(m.material.needsUpdate=!0,v=U,g=U.version,S=o.toneMapping),m.layers.enableAll(),D.unshift(m,m.geometry,m.material,0,0,null))}function x(D,P){D.getRGB(Pc,Rx(o)),i.buffers.color.setClear(Pc.r,Pc.g,Pc.b,P,c)}function M(){p!==void 0&&(p.geometry.dispose(),p.material.dispose(),p=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return h},setClearColor:function(D,P=1){h.set(D),d=P,x(h,d)},getClearAlpha:function(){return d},setClearAlpha:function(D){d=D,x(h,d)},render:T,addToRenderList:C,dispose:M}}function YA(o,e){const i=o.getParameter(o.MAX_VERTEX_ATTRIBS),s={},l=S(null);let c=l,h=!1;function d(W,$,ht,k,et){let q=!1;const H=g(W,k,ht,$);c!==H&&(c=H,p(c.object)),q=y(W,k,ht,et),q&&T(W,k,ht,et),et!==null&&e.update(et,o.ELEMENT_ARRAY_BUFFER),(q||h)&&(h=!1,U(W,$,ht,k),et!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,e.get(et).buffer))}function m(){return o.createVertexArray()}function p(W){return o.bindVertexArray(W)}function v(W){return o.deleteVertexArray(W)}function g(W,$,ht,k){const et=k.wireframe===!0;let q=s[$.id];q===void 0&&(q={},s[$.id]=q);const H=W.isInstancedMesh===!0?W.id:0;let ct=q[H];ct===void 0&&(ct={},q[H]=ct);let it=ct[ht.id];it===void 0&&(it={},ct[ht.id]=it);let ft=it[et];return ft===void 0&&(ft=S(m()),it[et]=ft),ft}function S(W){const $=[],ht=[],k=[];for(let et=0;et<i;et++)$[et]=0,ht[et]=0,k[et]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:$,enabledAttributes:ht,attributeDivisors:k,object:W,attributes:{},index:null}}function y(W,$,ht,k){const et=c.attributes,q=$.attributes;let H=0;const ct=ht.getAttributes();for(const it in ct)if(ct[it].location>=0){const yt=et[it];let Wt=q[it];if(Wt===void 0&&(it==="instanceMatrix"&&W.instanceMatrix&&(Wt=W.instanceMatrix),it==="instanceColor"&&W.instanceColor&&(Wt=W.instanceColor)),yt===void 0||yt.attribute!==Wt||Wt&&yt.data!==Wt.data)return!0;H++}return c.attributesNum!==H||c.index!==k}function T(W,$,ht,k){const et={},q=$.attributes;let H=0;const ct=ht.getAttributes();for(const it in ct)if(ct[it].location>=0){let yt=q[it];yt===void 0&&(it==="instanceMatrix"&&W.instanceMatrix&&(yt=W.instanceMatrix),it==="instanceColor"&&W.instanceColor&&(yt=W.instanceColor));const Wt={};Wt.attribute=yt,yt&&yt.data&&(Wt.data=yt.data),et[it]=Wt,H++}c.attributes=et,c.attributesNum=H,c.index=k}function C(){const W=c.newAttributes;for(let $=0,ht=W.length;$<ht;$++)W[$]=0}function x(W){M(W,0)}function M(W,$){const ht=c.newAttributes,k=c.enabledAttributes,et=c.attributeDivisors;ht[W]=1,k[W]===0&&(o.enableVertexAttribArray(W),k[W]=1),et[W]!==$&&(o.vertexAttribDivisor(W,$),et[W]=$)}function D(){const W=c.newAttributes,$=c.enabledAttributes;for(let ht=0,k=$.length;ht<k;ht++)$[ht]!==W[ht]&&(o.disableVertexAttribArray(ht),$[ht]=0)}function P(W,$,ht,k,et,q,H){H===!0?o.vertexAttribIPointer(W,$,ht,et,q):o.vertexAttribPointer(W,$,ht,k,et,q)}function U(W,$,ht,k){C();const et=k.attributes,q=ht.getAttributes(),H=$.defaultAttributeValues;for(const ct in q){const it=q[ct];if(it.location>=0){let ft=et[ct];if(ft===void 0&&(ct==="instanceMatrix"&&W.instanceMatrix&&(ft=W.instanceMatrix),ct==="instanceColor"&&W.instanceColor&&(ft=W.instanceColor)),ft!==void 0){const yt=ft.normalized,Wt=ft.itemSize,re=e.get(ft);if(re===void 0)continue;const N=re.buffer,J=re.type,St=re.bytesPerElement,Et=J===o.INT||J===o.UNSIGNED_INT||ft.gpuType===fm;if(ft.isInterleavedBufferAttribute){const bt=ft.data,Vt=bt.isInterleavedBuffer===!0?bt.stride:bt.itemSize,ce=ft.offset;if(bt.isInstancedInterleavedBuffer||bt.isInstancedBufferAttribute){for(let xt=0;xt<it.locationSize;xt++)M(it.location+xt,bt.meshPerAttribute);W.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=bt.meshPerAttribute*bt.count)}else for(let xt=0;xt<it.locationSize;xt++)x(it.location+xt);o.bindBuffer(o.ARRAY_BUFFER,N);for(let xt=0;xt<it.locationSize;xt++)P(it.location+xt,Wt/it.locationSize,J,yt,Vt*St,(ce+Wt/it.locationSize*xt)*St,Et)}else{if(ft.isInstancedBufferAttribute){for(let bt=0;bt<it.locationSize;bt++)M(it.location+bt,ft.meshPerAttribute);W.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ft.meshPerAttribute*ft.count)}else for(let bt=0;bt<it.locationSize;bt++)x(it.location+bt);o.bindBuffer(o.ARRAY_BUFFER,N);for(let bt=0;bt<it.locationSize;bt++)P(it.location+bt,Wt/it.locationSize,J,yt,Wt*St,Wt/it.locationSize*bt*St,Et)}}else if(H!==void 0){const yt=H[ct];if(yt!==void 0)switch(yt.length){case 2:o.vertexAttrib2fv(it.location,yt);break;case 3:o.vertexAttrib3fv(it.location,yt);break;case 4:o.vertexAttrib4fv(it.location,yt);break;default:o.vertexAttrib1fv(it.location,yt)}}}}D()}function I(){Z();for(const W in s){const $=s[W];for(const ht in $){const k=$[ht];for(const et in k){const q=k[et];for(const H in q)v(q[H].object),delete q[H];delete k[et]}}delete s[W]}}function L(W){if(s[W.id]===void 0)return;const $=s[W.id];for(const ht in $){const k=$[ht];for(const et in k){const q=k[et];for(const H in q)v(q[H].object),delete q[H];delete k[et]}}delete s[W.id]}function E(W){for(const $ in s){const ht=s[$];for(const k in ht){const et=ht[k];if(et[W.id]===void 0)continue;const q=et[W.id];for(const H in q)v(q[H].object),delete q[H];delete et[W.id]}}}function w(W){for(const $ in s){const ht=s[$],k=W.isInstancedMesh===!0?W.id:0,et=ht[k];if(et!==void 0){for(const q in et){const H=et[q];for(const ct in H)v(H[ct].object),delete H[ct];delete et[q]}delete ht[k],Object.keys(ht).length===0&&delete s[$]}}}function Z(){X(),h=!0,c!==l&&(c=l,p(c.object))}function X(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:Z,resetDefaultState:X,dispose:I,releaseStatesOfGeometry:L,releaseStatesOfObject:w,releaseStatesOfProgram:E,initAttributes:C,enableAttribute:x,disableUnusedAttributes:D}}function ZA(o,e,i){let s;function l(m){s=m}function c(m,p){o.drawArrays(s,m,p),i.update(p,s,1)}function h(m,p,v){v!==0&&(o.drawArraysInstanced(s,m,p,v),i.update(p,s,v))}function d(m,p,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(s,m,0,p,0,v);let S=0;for(let y=0;y<v;y++)S+=p[y];i.update(S,s,1)}this.setMode=l,this.render=c,this.renderInstances=h,this.renderMultiDraw=d}function KA(o,e,i,s){let l;function c(){if(l!==void 0)return l;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");l=o.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function h(E){return!(E!==ga&&s.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(E){const w=E===Sa&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==bi&&E!==$i&&!w&&s.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE))}function m(E){if(E==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let p=i.precision!==void 0?i.precision:"highp";const v=m(p);v!==p&&(ge("WebGLRenderer:",p,"not supported, using",v,"instead."),p=v);const g=i.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),S=i.logarithmicDepthBuffer===!0&&g===!1;i.reversedDepthBuffer===!0&&g===!1&&ge("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),i.logarithmicDepthBuffer===!0&&g===!0&&ge("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const y=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),T=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),C=o.getParameter(o.MAX_TEXTURE_SIZE),x=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),M=o.getParameter(o.MAX_VERTEX_ATTRIBS),D=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),P=o.getParameter(o.MAX_VARYING_VECTORS),U=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),I=o.getParameter(o.MAX_SAMPLES),L=o.getParameter(o.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:c,getMaxPrecision:m,textureFormatReadable:h,textureTypeReadable:d,precision:p,logarithmicDepthBuffer:S,reversedDepthBuffer:g,maxTextures:y,maxVertexTextures:T,maxTextureSize:C,maxCubemapSize:x,maxAttributes:M,maxVertexUniforms:D,maxVaryings:P,maxFragmentUniforms:U,maxSamples:I,samples:L}}function QA(o){const e=this;let i=null,s=0,l=!1,c=!1;const h=new bs,d=new xe,m={value:null,needsUpdate:!1};this.uniform=m,this.numPlanes=0,this.numIntersection=0,this.init=function(g,S){const y=g.length!==0||S||s!==0||l;return l=S,s=g.length,y},this.beginShadows=function(){c=!0,v(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(g,S){i=v(g,S,0)},this.setState=function(g,S,y){const T=g.clippingPlanes,C=g.clipIntersection,x=g.clipShadows,M=o.get(g);if(!l||T===null||T.length===0||c&&!x)c?v(null):p();else{const D=c?0:s,P=D*4;let U=M.clippingState||null;m.value=U,U=v(T,S,P,y);for(let I=0;I!==P;++I)U[I]=i[I];M.clippingState=U,this.numIntersection=C?this.numPlanes:0,this.numPlanes+=D}};function p(){m.value!==i&&(m.value=i,m.needsUpdate=s>0),e.numPlanes=s,e.numIntersection=0}function v(g,S,y,T){const C=g!==null?g.length:0;let x=null;if(C!==0){if(x=m.value,T!==!0||x===null){const M=y+C*4,D=S.matrixWorldInverse;d.getNormalMatrix(D),(x===null||x.length<M)&&(x=new Float32Array(M));for(let P=0,U=y;P!==C;++P,U+=4)h.copy(g[P]).applyMatrix4(D,d),h.normal.toArray(x,U),x[U+3]=h.constant}m.value=x,m.needsUpdate=!0}return e.numPlanes=C,e.numIntersection=0,x}}class Am extends _a{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const s={width:e,height:e,depth:1},l=[s,s,s,s,s,s];this.texture=new Tx(l),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const s={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new Qn(5,5,5),c=new ur({name:"CubemapFromEquirect",uniforms:yo(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,side:di,blending:go});c.uniforms.tEquirect.value=i;const h=new Sn(l,c),d=i.minFilter;return i.minFilter===Cs&&(i.minFilter=hi),new im(1,10,this).update(e,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(e,i=!0,s=!0,l=!0){const c=e.getRenderTarget();for(let h=0;h<6;h++)e.setRenderTarget(this,h),e.clear(i,s,l);e.setRenderTarget(c)}}const bS=256,JA=3,jA=20,Ux=256,Ox=16,$A=3,tR=new rt,eR=new Re;class $c{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new im(1,10,null),this._boxMesh=new Sn(new Qn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,i=0,s=.1,l=100,c={}){const{size:h=256,position:d=tR}=c,m=this._renderer;this._setSize(h);const p=this._allocateTarget(),v=this._getSourceTarget(!0);i>0&&(v.texture.mipmapsAutoUpdate=!1);const g=m.autoClear,S=m.autoClearColor,y=m.autoClearDepth,T=m.autoClearStencil,C=e.background;m.autoClear=!0,m.autoClearColor=!0,m.autoClearDepth=!0,m.autoClearStencil=!0,C===null&&(e.background=m.getClearColor(eR));const x=new im(s,l,v);return x.position.copy(d),x.update(m,e),m.autoClear=g,m.autoClearColor=S,m.autoClearDepth=y,m.autoClearStencil=T,e.background=C,i>0&&(v.texture.mipmapsAutoUpdate=!0,this._blur(p,i)),this._applyPMREM(p),p}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=CS(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=RS(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,i){return i>0?1-Math.sqrt(1-e/i):0}_setSize(e){this._cubeSize=Math.max(bS,MT(e))}_fromTexture(e,i){e.mapping===vo||e.mapping===Il?this._setSize(e.image.length===0?bS:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const s=i||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(s),s}_allocateTarget(){const e=this._cubeSize,i=AS(e,!1,!1),s=Math.log2(e)-JA;for(let l=0;l<=s;l++)i.texture.mipmaps.push({width:e>>l,height:e>>l});return i.texture.name="PMREM",i.texture.isPMREMTexture=!0,i}_getSourceTarget(e=!1){const i=this._cubeSize,s=this._sourceTarget;return(s===null||s.width!==i||e&&s.depthBuffer===!1)&&(s!==null&&s.dispose(),this._sourceTarget=AS(i,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,i,s){const l=this._boxMesh,c=this._cubeCamera;l.material=s,c.renderTarget=e,c.activeMipmapLevel=i;const h=e.width>>i;e.viewport.set(0,0,h,h),c.update(this._renderer,l),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let i;e.mapping===vo||e.mapping===Il?(this._cubemapMaterial===null&&(this._cubemapMaterial=CS()),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=RS()),i=this._equirectMaterial),i.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,i)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=nR(),this._integrationMaterial=iR());const i=this._cubeSize,s=e.texture.mipmaps.length-1,l=this._ggxMaterial.uniforms;l.envMap.value=this._sourceTarget.texture;const c=this._integrationMaterial.uniforms;c.envMap.value=this._sourceTarget.texture,c.sourceLod.value=Math.log2(i/Ox);for(let h=0;h<=s;h++){const d=$c.lodToRoughness(h,s);if(h>s-$A)c.roughness.value=d,this._renderCube(e,h,this._integrationMaterial);else{const m=d>0?Math.log2(i)+.5*Math.log2(6/(Ux*Math.pow(d,4)))+.5:0;l.roughness.value=d,l.lodBias.value=m,this._renderCube(e,h,this._ggxMaterial)}}}_blur(e,i){this._blurMaterial===null&&(this._blurMaterial=aR());const s=this._blurMaterial,l=s.uniforms,c=this._sourceTarget;l.sigma.value=Math.min(i,Math.PI)/Math.SQRT2,l.envMap.value=c.texture,this._renderCube(e,0,s),l.envMap.value=e.texture,this._renderCube(c,0,s)}}function AS(o,e,i){return new Am(o,{minFilter:Cs,generateMipmaps:e,type:Sa,colorSpace:Kc,depthBuffer:i})}function Vl(o,e,i){return new ur({name:o,uniforms:e,vertexShader:Ce.cube_vert,fragmentShader:i,side:di,blending:go,depthTest:!1,depthWrite:!1})}function nR(){return Vl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ux}u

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
	`)}function iR(){return Vl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ox}},`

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
	`)}function aR(){return Vl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jA}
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
	`)}function RS(){return Vl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function CS(){return Vl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function sR(o){let e=new WeakMap,i=new WeakMap,s=null;function l(S,y=!1){return S==null?null:y?h(S):c(S)}function c(S){if(S&&S.isTexture){const y=S.mapping;if(y===Od||y===Pd)if(e.has(S)){const T=e.get(S).texture;return d(T,S.mapping)}else{const T=S.image;if(T&&T.height>0){const C=new Am(T.height);return C.fromEquirectangularTexture(o,S),e.set(S,C),S.addEventListener("dispose",p),d(C.texture,S.mapping)}else return null}}return S}function h(S){if(S&&S.isTexture&&S.isPMREMTexture!==!0){const y=S.mapping,T=y===Od||y===Pd,C=y===vo||y===Il;if(T||C){let x=i.get(S);const M=x!==void 0?x.texture.pmremVersion:0;if(S.isRenderTargetTexture&&S.pmremVersion!==M)return s===null&&(s=new $c(o)),x=T?s.fromEquirectangular(S,x):s.fromCubemap(S,x),x.texture.pmremVersion=S.pmremVersion,i.set(S,x),x.texture;if(x!==void 0)return x.texture;{const D=S.image;return T&&D&&D.height>0||C&&D&&m(D)?(s===null&&(s=new $c(o)),x=T?s.fromEquirectangular(S):s.fromCubemap(S),x.texture.pmremVersion=S.pmremVersion,i.set(S,x),S.addEventListener("dispose",v),x.texture):null}}}return S}function d(S,y){return y===Od?S.mapping=vo:y===Pd&&(S.mapping=Il),S}function m(S){let y=0;const T=6;for(let C=0;C<T;C++)S[C]!==void 0&&y++;return y===T}function p(S){const y=S.target;y.removeEventListener("dispose",p);const T=e.get(y);T!==void 0&&(e.delete(y),T.dispose())}function v(S){const y=S.target;y.removeEventListener("dispose",v);const T=i.get(y);T!==void 0&&(i.delete(y),T.dispose())}function g(){e=new WeakMap,i=new WeakMap,s!==null&&(s.dispose(),s=null)}return{get:l,dispose:g}}function rR(o){const e={};function i(s){if(e[s]!==void 0)return e[s];const l=o.getExtension(s);return e[s]=l,l}return{has:function(s){return i(s)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(s){const l=i(s);return l===null&&Xc("WebGLRenderer: "+s+" extension not supported."),l}}}function oR(o,e,i,s){const l={},c=new WeakMap,h=new FinalizationRegistry(T=>delete l[T]);function d(T){m(T.target)}function m(T){T.index!==null&&e.remove(T.index);for(const x in T.attributes)e.remove(T.attributes[x]);T.removeEventListener("dispose",d),delete l[T.id],h.unregister(T);const C=c.get(T);C&&(e.remove(C),c.delete(T)),s.releaseStatesOfGeometry(T),T.isInstancedBufferGeometry===!0&&delete T._maxInstanceCount,i.memory.geometries--}function p(T,C){return l[C.id]!==void 0||(C.addEventListener("dispose",d),l[C.id]=new WeakRef(C),h.register(C,C.id,C),i.memory.geometries++),C}function v(T){const C=T.attributes;for(const x in C)e.update(C[x],o.ARRAY_BUFFER)}function g(T){const C=T.index,x=T.attributes.position;let M=0;if(x===void 0)return;const D=C!==null?C.array.length:x.array.length/3-1,P=x.count>=65535?xx:Sx,U=new P(Math.ceil(D/3)*6,1),I=U.array;if(C!==null){const E=C.array;M=C.version;for(let w=0,Z=0;w<D;w+=3){const X=E[w+0],W=E[w+1],$=E[w+2];I[Z++]=X,I[Z++]=W,I[Z++]=W,I[Z++]=$,I[Z++]=$,I[Z++]=X}}else{M=x.version;for(let E=0,w=0;E<D;E+=3){const Z=E+0,X=E+1,W=E+2;I[w++]=Z,I[w++]=X,I[w++]=X,I[w++]=W,I[w++]=W,I[w++]=Z}}U.version=M;const L=c.get(T);L&&e.remove(L),c.set(T,U)}function S(T){const C=c.get(T);if(C){const x=T.index;x!==null&&C.version<x.version&&g(T)}else g(T);return c.get(T)}function y(){for(const T in l){const C=l[T].deref();C!==void 0&&m(C)}}return{get:p,update:v,getWireframeAttribute:S,dispose:y}}function lR(o,e,i){let s;function l(g){s=g}let c,h;function d(g){c=g.type,h=g.bytesPerElement}function m(g,S){o.drawElements(s,S,c,g*h),i.update(S,s,1)}function p(g,S,y){y!==0&&(o.drawElementsInstanced(s,S,c,g*h,y),i.update(S,s,y))}function v(g,S,y){if(y===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(s,S,0,c,g,0,y);let C=0;for(let x=0;x<y;x++)C+=S[x];i.update(C,s,1)}this.setMode=l,this.setIndex=d,this.render=m,this.renderInstances=p,this.renderMultiDraw=v}function uR(o){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function s(c,h,d){switch(i.calls++,h){case o.TRIANGLES:i.triangles+=d*(c/3);break;case o.LINES:i.lines+=d*(c/2);break;case o.LINE_STRIP:i.lines+=d*(c-1);break;case o.LINE_LOOP:i.lines+=d*c;break;case o.POINTS:i.points+=d*c;break;default:Ye("WebGLInfo: Unknown draw mode:",h);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:s}}function cR(o,e,i){const s=new WeakMap,l=new pn;function c(h,d,m){const p=h.morphTargetInfluences,v=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=v!==void 0?v.length:0;let S=s.get(d);if(S===void 0||S.count!==g){let X=function(){w.dispose(),s.delete(d),d.removeEventListener("dispose",X)};var y=X;S!==void 0&&S.texture.dispose();const T=d.morphAttributes.position!==void 0,C=d.morphAttributes.normal!==void 0,x=d.morphAttributes.color!==void 0,M=d.morphAttributes.position||[],D=d.morphAttributes.normal||[],P=d.morphAttributes.color||[];let U=0;T===!0&&(U=1),C===!0&&(U=2),x===!0&&(U=3);let I=d.attributes.position.count*U,L=1;I>e.maxTextureSize&&(L=Math.ceil(I/e.maxTextureSize),I=e.maxTextureSize);const E=new Float32Array(I*L*4*g),w=new gx(E,I,L,g);w.type=$i,w.needsUpdate=!0;const Z=U*4;for(let W=0;W<g;W++){const $=M[W],ht=D[W],k=P[W],et=I*L*4*W;for(let q=0;q<$.count;q++){const H=q*Z;T===!0&&(l.fromBufferAttribute($,q),E[et+H+0]=l.x,E[et+H+1]=l.y,E[et+H+2]=l.z,E[et+H+3]=0),C===!0&&(l.fromBufferAttribute(ht,q),E[et+H+4]=l.x,E[et+H+5]=l.y,E[et+H+6]=l.z,E[et+H+7]=0),x===!0&&(l.fromBufferAttribute(k,q),E[et+H+8]=l.x,E[et+H+9]=l.y,E[et+H+10]=l.z,E[et+H+11]=k.itemSize===4?l.w:1)}}S={count:g,texture:w,size:new ke(I,L)},s.set(d,S),d.addEventListener("dispose",X)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)m.getUniforms().setValue(o,"morphTexture",h.morphTexture,i);else{let T=0;for(let x=0;x<p.length;x++)T+=p[x];const C=d.morphTargetsRelative?1:1-T;m.getUniforms().setValue(o,"morphTargetBaseInfluence",C),m.getUniforms().setValue(o,"morphTargetInfluences",p)}m.getUniforms().setValue(o,"morphTargetsTexture",S.texture,i),m.getUniforms().setValue(o,"morphTargetsTextureSize",S.size)}return{update:c}}function fR(o,e,i,s,l){let c=new WeakMap;function h(p){const v=l.render.frame,g=p.geometry,S=e.get(p,g);if(c.get(S)!==v&&(e.update(S),c.set(S,v)),p.isInstancedMesh&&(p.hasEventListener("dispose",m)===!1&&p.addEventListener("dispose",m),c.get(p)!==v&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),c.set(p,v))),p.isSkinnedMesh){const y=p.skeleton;c.get(y)!==v&&(y.update(),c.set(y,v))}return S}function d(){c=new WeakMap}function m(p){const v=p.target;v.removeEventListener("dispose",m),s.releaseStatesOfObject(v),i.remove(v.instanceMatrix),v.instanceColor!==null&&i.remove(v.instanceColor)}return{update:h,dispose:d}}const hR={[jS]:"LINEAR_TONE_MAPPING",[$S]:"REINHARD_TONE_MAPPING",[tx]:"CINEON_TONE_MAPPING",[ex]:"ACES_FILMIC_TONE_MAPPING",[ix]:"AGX_TONE_MAPPING",[ax]:"NEUTRAL_TONE_MAPPING",[nx]:"CUSTOM_TONE_MAPPING"};function dR(o,e,i,s,l,c){const h=new _a(e,i,{type:o,depthBuffer:l,stencilBuffer:c,samples:s?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let d=null,m=null,p=null;const v=new xa;v.setAttribute("position",new Wn([-1,3,0,-1,-1,0,3,-1,0],3)),v.setAttribute("uv",new Wn([0,2,0,0,2,0],2));const g=new tb({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),S=new Sn(v,g),y=new wx(-1,1,1,-1,0,1);let T=null,C=null,x=!1,M,D=null,P=[],U=!1;this.setSize=function(I,L){h.setSize(I,L),d!==null&&d.setSize(I,L),m!==null&&m.setSize(I,L);for(let E=0;E<P.length;E++){const w=P[E];w.setSize&&w.setSize(I,L)}},this.setEffects=function(I){P=I,U=P.length>0&&P[0].isRenderPass===!0;const L=h.width,E=h.height;P.length>0&&d===null&&(d=new _a(L,E,{type:Sa,depthBuffer:!1,stencilBuffer:!1}),m=new _a(L,E,{type:Sa,depthBuffer:!1,stencilBuffer:!1}));const w=l===!0&&P.some(Z=>Z.needsDepthTexture===!0);w!==(h.depthTexture!==null)&&(w===!0&&p===null&&(p=new xo(L,E),c===!0&&(p.format=ws,p.type=So)),h.dispose(),h.depthTexture=w?p:null,h.resolveDepthBuffer=w,h.storeMultisampledDepthBuffer=w);for(let Z=0;Z<P.length;Z++){const X=P[Z];X.setSize&&X.setSize(L,E),w&&X.needsDepthTexture===!0&&X.setDepthTexture&&X.setDepthTexture(p)}},this.begin=function(I,L){if(x||I.toneMapping===Va&&P.length===0)return!1;if(D=L,L!==null){const E=L.width,w=L.height;(h.width!==E||h.height!==w)&&this.setSize(E,w)}return U===!1&&I.setRenderTarget(h),M=I.toneMapping,I.toneMapping=Va,!0},this.hasRenderPass=function(){return U},this.end=function(I,L){I.toneMapping=M,x=!0;let E=h,w=d;for(let Z=0;Z<P.length;Z++){const X=P[Z];X.enabled!==!1&&(X.render(I,w,E,L),X.needsSwap!==!1&&(E=w,w=w===d?m:d))}if(T!==I.outputColorSpace||C!==I.toneMapping){T=I.outputColorSpace,C=I.toneMapping,g.defines={},Fe.getTransfer(T)===$e&&(g.defines.SRGB_TRANSFER="");const Z=hR[C];Z&&(g.defines[Z]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=E.texture,I.setRenderTarget(D),I.render(S,y),D=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){h.dispose(),d!==null&&d.dispose(),m!==null&&m.dispose(),v.dispose(),g.dispose()}}const Px=new Jn,Ix=new xo(1,1),zx=new bx(1),Bx=new gx,Fx=new wT,Hx=new Tx,wS=[],DS=[],NS=new Float32Array(16),LS=new Float32Array(9),US=new Float32Array(4);function Ao(o,e,i){const s=o[0];if(s<=0||s>0)return o;const l=e*i;let c=wS[l];if(c===void 0&&(c=new Float32Array(l),wS[l]=c),e!==0){s.toArray(c,0);for(let h=1,d=0;h!==e;++h)d+=i,o[h].toArray(c,d)}return c}function wn(o,e){if(o.length!==e.length)return!1;for(let i=0,s=o.length;i<s;i++)if(o[i]!==e[i])return!1;return!0}function Dn(o,e){for(let i=0,s=e.length;i<s;i++)o[i]=e[i]}function nf(o,e){let i=DS[e];i===void 0&&(i=new Int32Array(e),DS[e]=i);for(let s=0;s!==e;++s)i[s]=o.allocateTextureUnit();return i}function pR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1f(this.addr,e),i[0]=e)}function mR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(wn(i,e))return;o.uniform2fv(this.addr,e),Dn(i,e)}}function gR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(o.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(wn(i,e))return;o.uniform3fv(this.addr,e),Dn(i,e)}}function _R(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(wn(i,e))return;o.uniform4fv(this.addr,e),Dn(i,e)}}function vR(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(wn(i,e))return;o.uniformMatrix2fv(this.addr,!1,e),Dn(i,e)}else{if(wn(i,s))return;US.set(s),o.uniformMatrix2fv(this.addr,!1,US),Dn(i,s)}}function SR(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(wn(i,e))return;o.uniformMatrix3fv(this.addr,!1,e),Dn(i,e)}else{if(wn(i,s))return;LS.set(s),o.uniformMatrix3fv(this.addr,!1,LS),Dn(i,s)}}function xR(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(wn(i,e))return;o.uniformMatrix4fv(this.addr,!1,e),Dn(i,e)}else{if(wn(i,s))return;NS.set(s),o.uniformMatrix4fv(this.addr,!1,NS),Dn(i,s)}}function MR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1i(this.addr,e),i[0]=e)}function yR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(wn(i,e))return;o.uniform2iv(this.addr,e),Dn(i,e)}}function ER(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(wn(i,e))return;o.uniform3iv(this.addr,e),Dn(i,e)}}function TR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(wn(i,e))return;o.uniform4iv(this.addr,e),Dn(i,e)}}function bR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1ui(this.addr,e),i[0]=e)}function AR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(wn(i,e))return;o.uniform2uiv(this.addr,e),Dn(i,e)}}function RR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(wn(i,e))return;o.uniform3uiv(this.addr,e),Dn(i,e)}}function CR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(wn(i,e))return;o.uniform4uiv(this.addr,e),Dn(i,e)}}function af(o){return o.version===0&&(o.compareFunction=px,o.needsUpdate=!0),o}function wR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l);let c;this.type===o.SAMPLER_2D_SHADOW?c=af(Ix):c=Px,i.setTexture2D(e||c,l)}function DR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture3D(e||Fx,l)}function NR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l);let c;this.type===o.SAMPLER_CUBE_SHADOW?c=af(zx):c=Hx,i.setTextureCube(e||c,l)}function LR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture2DArray(e||Bx,l)}function UR(o){switch(o){case 5126:return pR;case 35664:return mR;case 35665:return gR;case 35666:return _R;case 35674:return vR;case 35675:return SR;case 35676:return xR;case 5124:case 35670:return MR;case 35667:case 35671:return yR;case 35668:case 35672:return ER;case 35669:case 35673:return TR;case 5125:return bR;case 36294:return AR;case 36295:return RR;case 36296:return CR;case 35678:case 36198:case 36298:case 36306:case 35682:return wR;case 35679:case 36299:case 36307:return DR;case 35680:case 36300:case 36308:case 36293:return NR;case 36289:case 36303:case 36311:case 36292:return LR}}function OR(o,e){o.uniform1fv(this.addr,e)}function PR(o,e){const i=Ao(e,this.size,2);o.uniform2fv(this.addr,i)}function IR(o,e){const i=Ao(e,this.size,3);o.uniform3fv(this.addr,i)}function zR(o,e){const i=Ao(e,this.size,4);o.uniform4fv(this.addr,i)}function BR(o,e){const i=Ao(e,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function FR(o,e){const i=Ao(e,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function HR(o,e){const i=Ao(e,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function GR(o,e){o.uniform1iv(this.addr,e)}function VR(o,e){o.uniform2iv(this.addr,e)}function kR(o,e){o.uniform3iv(this.addr,e)}function XR(o,e){o.uniform4iv(this.addr,e)}function WR(o,e){o.uniform1uiv(this.addr,e)}function qR(o,e){o.uniform2uiv(this.addr,e)}function YR(o,e){o.uniform3uiv(this.addr,e)}function ZR(o,e){o.uniform4uiv(this.addr,e)}function KR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);wn(s,c)||(o.uniform1iv(this.addr,c),Dn(s,c));let h;this.type===o.SAMPLER_2D_SHADOW?h=af(Ix):h=Px;for(let d=0;d!==l;++d)i.setTexture2D(e[d]||h,c[d])}function QR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);wn(s,c)||(o.uniform1iv(this.addr,c),Dn(s,c));for(let h=0;h!==l;++h)i.setTexture3D(e[h]||Fx,c[h])}function JR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);wn(s,c)||(o.uniform1iv(this.addr,c),Dn(s,c));let h;this.type===o.SAMPLER_CUBE_SHADOW?h=af(zx):h=Hx;for(let d=0;d!==l;++d)i.setTextureCube(e[d]||h,c[d])}function jR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);wn(s,c)||(o.uniform1iv(this.addr,c),Dn(s,c));for(let h=0;h!==l;++h)i.setTexture2DArray(e[h]||Bx,c[h])}function $R(o){switch(o){case 5126:return OR;case 35664:return PR;case 35665:return IR;case 35666:return zR;case 35674:return BR;case 35675:return FR;case 35676:return HR;case 5124:case 35670:return GR;case 35667:case 35671:return VR;case 35668:case 35672:return kR;case 35669:case 35673:return XR;case 5125:return WR;case 36294:return qR;case 36295:return YR;case 36296:return ZR;case 35678:case 36198:case 36298:case 36306:case 35682:return KR;case 35679:case 36299:case 36307:return QR;case 35680:case 36300:case 36308:case 36293:return JR;case 36289:case 36303:case 36311:case 36292:return jR}}class tC{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.setValue=UR(i.type)}}class eC{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=$R(i.type)}}class nC{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,s){const l=this.seq;for(let c=0,h=l.length;c!==h;++c){const d=l[c];d.setValue(e,i[d.id],s)}}}const up=/(\w+)(\])?(\[|\.)?/g;function OS(o,e){o.seq.push(e),o.map[e.id]=e}function iC(o,e,i){const s=o.name,l=s.length;for(up.lastIndex=0;;){const c=up.exec(s),h=up.lastIndex;let d=c[1];const m=c[2]==="]",p=c[3];if(m&&(d=d|0),p===void 0||p==="["&&h+2===l){OS(i,p===void 0?new tC(d,o,e):new eC(d,o,e));break}else{let g=i.map[d];g===void 0&&(g=new nC(d),OS(i,g)),i=g}}}class qc{constructor(e,i){this.seq=[],this.map={};const s=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let h=0;h<s;++h){const d=e.getActiveUniform(i,h),m=e.getUniformLocation(i,d.name);iC(d,m,this)}const l=[],c=[];for(const h of this.seq)h.type===e.SAMPLER_2D_SHADOW||h.type===e.SAMPLER_CUBE_SHADOW||h.type===e.SAMPLER_2D_ARRAY_SHADOW?l.push(h):c.push(h);l.length>0&&(this.seq=l.concat(c))}setValue(e,i,s,l){const c=this.map[i];c!==void 0&&c.setValue(e,s,l)}setOptional(e,i,s){const l=i[s];l!==void 0&&this.setValue(e,s,l)}static upload(e,i,s,l){for(let c=0,h=i.length;c!==h;++c){const d=i[c],m=s[d.id];m.needsUpdate!==!1&&d.setValue(e,m.value,l)}}static seqWithValue(e,i){const s=[];for(let l=0,c=e.length;l!==c;++l){const h=e[l];h.id in i&&s.push(h)}return s}}function PS(o,e,i){const s=o.createShader(e);return o.shaderSource(s,i),o.compileShader(s),s}const aC=37297;let sC=0;function rC(o,e){const i=o.split(`
`),s=[],l=Math.max(e-6,0),c=Math.min(e+6,i.length);for(let h=l;h<c;h++){const d=h+1;s.push(`${d===e?">":" "} ${d}: ${i[h]}`)}return s.join(`
`)}const IS=new xe;function oC(o){Fe._getMatrix(IS,Fe.workingColorSpace,o);const e=`mat3( ${IS.elements.map(i=>i.toFixed(4))} )`;switch(Fe.getTransfer(o)){case Qc:return[e,"LinearTransferOETF"];case $e:return[e,"sRGBTransferOETF"];default:return ge("WebGLProgram: Unsupported color space: ",o),[e,"LinearTransferOETF"]}}function zS(o,e,i){const s=o.getShaderParameter(e,o.COMPILE_STATUS),c=(o.getShaderInfoLog(e)||"").trim();if(s&&c==="")return"";const h=/ERROR: 0:(\d+)/.exec(c);if(h){const d=parseInt(h[1]);return i.toUpperCase()+`

`+c+`

`+rC(o.getShaderSource(e),d)}else return c}function lC(o,e){const i=oC(e);return[`vec4 ${o}( vec4 value ) {`,`	return ${i[1]}( vec4( ${i[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const uC={[jS]:"Linear",[$S]:"Reinhard",[tx]:"Cineon",[ex]:"ACESFilmic",[ix]:"AgX",[ax]:"Neutral",[nx]:"Custom"};function cC(o,e){const i=uC[e];return i===void 0?(ge("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+o+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const Ic=new rt;function fC(){Fe.getLuminanceCoefficients(Ic);const o=Ic.x.toFixed(4),e=Ic.y.toFixed(4),i=Ic.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function hC(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Nl).join(`
`)}function dC(o){const e=[];for(const i in o){const s=o[i];s!==!1&&e.push("#define "+i+" "+s)}return e.join(`
`)}function pC(o,e){const i={},s=o.getProgramParameter(e,o.ACTIVE_ATTRIBUTES);for(let l=0;l<s;l++){const c=o.getActiveAttrib(e,l),h=c.name;let d=1;c.type===o.FLOAT_MAT2&&(d=2),c.type===o.FLOAT_MAT3&&(d=3),c.type===o.FLOAT_MAT4&&(d=4),i[h]={type:c.type,location:o.getAttribLocation(e,h),locationSize:d}}return i}function Nl(o){return o!==""}function BS(o,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return o.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function FS(o,e){return o.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const mC=/^[ \t]*#include +<([\w\d./]+)>/gm;function am(o){return o.replace(mC,gC)}function gC(o,e){const i=Ce[e];if(i===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return am(i)}const _C=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function HS(o){return o.replace(_C,vC)}function vC(o,e,i,s){let l="";for(let c=parseInt(e);c<parseInt(i);c++)l+=s.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function GS(o){let e=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?e+=`
#define HIGH_PRECISION`:o.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const SC={[Fc]:"SHADOWMAP_TYPE_PCF",[Dl]:"SHADOWMAP_TYPE_VSM"};function xC(o){return SC[o.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const MC={[Il]:"ENVMAP_MODE_REFRACTION"};function yC(o){return o.envMap===!1?"ENVMAP_MODE_REFLECTION":MC[o.envMapMode]||"ENVMAP_MODE_REFLECTION"}const EC={[cm]:"ENVMAP_BLENDING_MULTIPLY",[iT]:"ENVMAP_BLENDING_MIX",[aT]:"ENVMAP_BLENDING_ADD"};function TC(o){return o.envMap===!1?"ENVMAP_BLENDING_NONE":EC[o.combine]||"ENVMAP_BLENDING_NONE"}function bC(o,e,i,s){const l=o.getContext(),c=i.defines;let h=i.vertexShader,d=i.fragmentShader;const m=xC(i),p=i.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",v=yC(i),g=TC(i),S=hC(i),y=dC(c),T=l.createProgram();let C,x,M=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(C=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y].filter(Nl).join(`
`),C.length>0&&(C+=`
`),x=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y].filter(Nl).join(`
`),x.length>0&&(x+=`
`)):(C=[GS(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+v:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+i.diffuseRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexNormals?"#define HAS_NORMAL":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Nl).join(`
`),x=[GS(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+p:"",i.envMap?"#define "+v:"",i.envMap?"#define "+g:"",i.envMapPMREM?"#define ENVMAP_MAX_LOD "+i.envMapMaxLod+".0":"",i.envMapPMREM?"#define ENVMAP_SIZE "+i.envMapSize+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.retroreflection?"#define USE_RETROREFLECTION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas||i.batchingColor?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==Va?"#define TONE_MAPPING":"",i.toneMapping!==Va?Ce.tonemapping_pars_fragment:"",i.toneMapping!==Va?cC("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",Ce.colorspace_pars_fragment,lC("linearToOutputTexel",i.outputColorSpace),fC(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Nl).join(`
`)),h=am(h),h=BS(h,i),h=FS(h,i),d=am(d),d=BS(d,i),d=FS(d,i),h=HS(h),d=HS(d),i.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,C=[S,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+C,x=["#define varying in",i.glslVersion===Yv?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===Yv?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const D=M+C+h,P=M+x+d,U=PS(l,l.VERTEX_SHADER,D),I=PS(l,l.FRAGMENT_SHADER,P);l.attachShader(T,U),l.attachShader(T,I),i.index0AttributeName!==void 0?l.bindAttribLocation(T,0,i.index0AttributeName):i.hasPositionAttribute===!0&&l.bindAttribLocation(T,0,"position"),l.linkProgram(T);function L(X){if(o.debug.checkShaderErrors){const W=l.getProgramInfoLog(T)||"",$=l.getShaderInfoLog(U)||"",ht=l.getShaderInfoLog(I)||"",k=W.trim(),et=$.trim(),q=ht.trim();let H=!0,ct=!0;if(l.getProgramParameter(T,l.LINK_STATUS)===!1)if(H=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(l,T,U,I);else{const it=zS(l,U,"vertex"),ft=zS(l,I,"fragment");Ye("WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(T,l.VALIDATE_STATUS)+`

Material Name: `+X.name+`
Material Type: `+X.type+`

Program Info Log: `+k+`
`+it+`
`+ft)}else k!==""?ge("WebGLProgram: Program Info Log:",k):(et===""||q==="")&&(ct=!1);ct&&(X.diagnostics={runnable:H,programLog:k,vertexShader:{log:et,prefix:C},fragmentShader:{log:q,prefix:x}})}l.deleteShader(U),l.deleteShader(I),E=new qc(l,T),w=pC(l,T)}let E;this.getUniforms=function(){return E===void 0&&L(this),E};let w;this.getAttributes=function(){return w===void 0&&L(this),w};let Z=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return Z===!1&&(Z=l.getProgramParameter(T,aC)),Z},this.destroy=function(){s.releaseStatesOfProgram(this),l.deleteProgram(T),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=sC++,this.cacheKey=e,this.usedTimes=1,this.program=T,this.vertexShader=U,this.fragmentShader=I,this}let AC=0;class RC{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,i,s){const l=this._getShaderCacheForMaterial(e);return l.has(i)===!1&&(l.add(i),i.usedTimes++),l.has(s)===!1&&(l.add(s),s.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const s of i)s.usedTimes--,s.usedTimes===0&&this.shaderCache.delete(s.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let s=i.get(e);return s===void 0&&(s=new Set,i.set(e,s)),s}_getShaderStage(e){const i=this.shaderCache;let s=i.get(e);return s===void 0&&(s=new CC(e),i.set(e,s)),s}}class CC{constructor(e){this.id=AC++,this.code=e,this.usedTimes=0}}function wC(o){return o===lr||o===Yc||o===Zc}function DC(o,e,i,s,l,c){const h=new _x,d=new RC,m=new Set,p=[],v=new Map,g=s.logarithmicDepthBuffer,S={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(E){return m.add(E),E===0?"uv":`uv${E}`}function T(E,w,Z,X,W,$){const ht=X.fog,k=W.geometry,et=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?X.environment:null,q=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap,H=e.get(E.envMap||et,q),ct=S[E.type];let it=s.precision;E.precision!==null&&(it=s.getMaxPrecision(E.precision),it!==E.precision&&ge("WebGLProgram.getParameters:",E.precision,"not supported, using",it,"instead."));const ft=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,yt=ft!==void 0?ft.length:0;let Wt=0;k.morphAttributes.position!==void 0&&(Wt=1),k.morphAttributes.normal!==void 0&&(Wt=2),k.morphAttributes.color!==void 0&&(Wt=3);let re,N,J,St;if(ct){const Ot=ma[ct];re=Ot.vertexShader,N=Ot.fragmentShader}else{re=E.vertexShader,N=E.fragmentShader;const Ot=d.getVertexShaderStage(E),_e=d.getFragmentShaderStage(E);d.update(E,Ot,_e),J=Ot.id,St=_e.id}const Et=o.getRenderTarget(),bt=o.state.buffers.depth.getReversed(),Vt=W.isInstancedMesh===!0,ce=W.isBatchedMesh===!0,xt=!!E.map,kt=!!E.matcap,Me=!!H,Te=Me&&H.isPMREMTexture===!0,Xe=!!E.aoMap,Le=!!E.lightMap,we=!!E.bumpMap&&E.wireframe===!1,$t=!!E.normalMap,un=!!E.displacementMap,en=!!E.emissiveMap,Mt=!!E.metalnessMap,ne=!!E.roughnessMap,ue=E.anisotropy>0,B=E.clearcoat>0,Ft=E.diffuseRoughness>0,te=E.dispersion>0,oe=E.retroreflectivity>0,Ct=E.iridescence>0,he=E.sheen>0,ie=E.transmission>0,fe=ue&&!!E.anisotropyMap,O=B&&!!E.clearcoatMap,b=B&&!!E.clearcoatNormalMap,j=B&&!!E.clearcoatRoughnessMap,Rt=Ft&&!!E.diffuseRoughnessMap,gt=Ct&&!!E.iridescenceMap,Nt=Ct&&!!E.iridescenceThicknessMap,Tt=he&&!!E.sheenColorMap,ot=he&&!!E.sheenRoughnessMap,pt=!!E.specularMap,Lt=!!E.specularColorMap,F=!!E.specularIntensityMap,mt=ie&&!!E.transmissionMap,dt=ie&&!!E.thicknessMap,Dt=!!E.gradientMap,wt=!!E.alphaMap,Ut=E.alphaTest>0,Qt=!!E.alphaHash,ae=!!E.extensions;let At=Va;E.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(At=o.toneMapping);const qt=Te?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,ee={shaderID:ct,shaderType:E.type,shaderName:E.name,vertexShader:re,fragmentShader:N,defines:E.defines,customVertexShaderID:J,customFragmentShaderID:St,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:it,batching:ce,batchingColor:ce&&W._colorsTexture!==null,instancing:Vt,instancingColor:Vt&&W.instanceColor!==null,instancingMorph:Vt&&W.morphTexture!==null,outputColorSpace:Et===null?o.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:Fe.workingColorSpace,alphaToCoverage:!!E.alphaToCoverage,map:xt,matcap:kt,envMap:Me,envMapMode:Me&&H.mapping,envMapPMREM:Te,envMapMaxLod:Te?qt.length-1:null,envMapSize:Te?qt[0].width:null,aoMap:Xe,lightMap:Le,bumpMap:we,normalMap:$t,displacementMap:un,emissiveMap:en,normalMapObjectSpace:$t&&E.normalMapType===oT,normalMapTangentSpace:$t&&E.normalMapType===em,packedNormalMap:$t&&E.normalMapType===em&&wC(E.normalMap.format),metalnessMap:Mt,roughnessMap:ne,anisotropy:ue,anisotropyMap:fe,clearcoat:B,clearcoatMap:O,clearcoatNormalMap:b,clearcoatRoughnessMap:j,diffuseRoughness:Ft,diffuseRoughnessMap:Rt,dispersion:te,retroreflection:oe,iridescence:Ct,iridescenceMap:gt,iridescenceThicknessMap:Nt,sheen:he,sheenColorMap:Tt,sheenRoughnessMap:ot,specularMap:pt,specularColorMap:Lt,specularIntensityMap:F,transmission:ie,transmissionMap:mt,thicknessMap:dt,gradientMap:Dt,opaque:E.transparent===!1&&E.blending===Ul&&E.alphaToCoverage===!1,alphaMap:wt,alphaTest:Ut,alphaHash:Qt,combine:E.combine,mapUv:xt&&y(E.map.channel),aoMapUv:Xe&&y(E.aoMap.channel),lightMapUv:Le&&y(E.lightMap.channel),bumpMapUv:we&&y(E.bumpMap.channel),normalMapUv:$t&&y(E.normalMap.channel),displacementMapUv:un&&y(E.displacementMap.channel),emissiveMapUv:en&&y(E.emissiveMap.channel),metalnessMapUv:Mt&&y(E.metalnessMap.channel),roughnessMapUv:ne&&y(E.roughnessMap.channel),anisotropyMapUv:fe&&y(E.anisotropyMap.channel),clearcoatMapUv:O&&y(E.clearcoatMap.channel),clearcoatNormalMapUv:b&&y(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&y(E.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Rt&&y(E.diffuseRoughnessMap.channel),iridescenceMapUv:gt&&y(E.iridescenceMap.channel),iridescenceThicknessMapUv:Nt&&y(E.iridescenceThicknessMap.channel),sheenColorMapUv:Tt&&y(E.sheenColorMap.channel),sheenRoughnessMapUv:ot&&y(E.sheenRoughnessMap.channel),specularMapUv:pt&&y(E.specularMap.channel),specularColorMapUv:Lt&&y(E.specularColorMap.channel),specularIntensityMapUv:F&&y(E.specularIntensityMap.channel),transmissionMapUv:mt&&y(E.transmissionMap.channel),thicknessMapUv:dt&&y(E.thicknessMap.channel),alphaMapUv:wt&&y(E.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&($t||ue),vertexNormals:!!k.attributes.normal,vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:W.isPoints===!0&&!!k.attributes.uv&&(xt||wt),fog:!!ht,useFog:E.fog===!0,fogExp2:!!ht&&ht.isFogExp2,flatShading:E.wireframe===!1&&(E.flatShading===!0||k.attributes.normal===void 0&&$t===!1&&(E.isMeshLambertMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isMeshPhysicalMaterial)),sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:bt,skinning:W.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:yt,morphTextureStride:Wt,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:$.filter(Ot=>Ot.texture!==null).length,numClippingPlanes:c.numPlanes,numClipIntersection:c.numIntersection,dithering:E.dithering,shadowMapEnabled:o.shadowMap.enabled&&Z.length>0,shadowMapType:o.shadowMap.type,toneMapping:At,decodeVideoTexture:xt&&E.map.isVideoTexture===!0&&Fe.getTransfer(E.map.colorSpace)===$e,decodeVideoTextureEmissive:en&&E.emissiveMap.isVideoTexture===!0&&Fe.getTransfer(E.emissiveMap.colorSpace)===$e,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Fi,flipSided:E.side===di,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:ae&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&E.extensions.multiDraw===!0||ce)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return ee.vertexUv1s=m.has(1),ee.vertexUv2s=m.has(2),ee.vertexUv3s=m.has(3),m.clear(),ee}function C(E){const w=[];if(E.shaderID?w.push(E.shaderID):(w.push(E.customVertexShaderID),w.push(E.customFragmentShaderID)),E.defines!==void 0)for(const Z in E.defines)w.push(Z),w.push(E.defines[Z]);return E.isRawShaderMaterial===!1&&(x(w,E),M(w,E),w.push(o.outputColorSpace)),w.push(E.customProgramCacheKey),w.join()}function x(E,w){E.push(w.precision),E.push(w.outputColorSpace),E.push(w.envMapMode),E.push(w.envMapPMREM),E.push(w.envMapMaxLod),E.push(w.envMapSize),E.push(w.mapUv),E.push(w.alphaMapUv),E.push(w.lightMapUv),E.push(w.aoMapUv),E.push(w.bumpMapUv),E.push(w.normalMapUv),E.push(w.displacementMapUv),E.push(w.emissiveMapUv),E.push(w.metalnessMapUv),E.push(w.roughnessMapUv),E.push(w.anisotropyMapUv),E.push(w.clearcoatMapUv),E.push(w.clearcoatNormalMapUv),E.push(w.clearcoatRoughnessMapUv),E.push(w.diffuseRoughnessMapUv),E.push(w.iridescenceMapUv),E.push(w.iridescenceThicknessMapUv),E.push(w.sheenColorMapUv),E.push(w.sheenRoughnessMapUv),E.push(w.specularMapUv),E.push(w.specularColorMapUv),E.push(w.specularIntensityMapUv),E.push(w.transmissionMapUv),E.push(w.thicknessMapUv),E.push(w.combine),E.push(w.fogExp2),E.push(w.sizeAttenuation),E.push(w.morphTargetsCount),E.push(w.numSunLights),E.push(w.numDirLights),E.push(w.numPointLights),E.push(w.numSpotLights),E.push(w.numSpotLightMaps),E.push(w.numHemiLights),E.push(w.numRectAreaLights),E.push(w.numSunLightShadows),E.push(w.numDirLightShadows),E.push(w.numPointLightShadows),E.push(w.numSpotLightShadows),E.push(w.numSpotLightShadowsWithMaps),E.push(w.numLightProbes),E.push(w.numLightProbeGrids),E.push(w.shadowMapType),E.push(w.toneMapping),E.push(w.numClippingPlanes),E.push(w.numClipIntersection),E.push(w.depthPacking)}function M(E,w){h.disableAll(),w.instancing&&h.enable(0),w.instancingColor&&h.enable(1),w.instancingMorph&&h.enable(2),w.matcap&&h.enable(3),w.envMap&&h.enable(4),w.normalMapObjectSpace&&h.enable(5),w.normalMapTangentSpace&&h.enable(6),w.clearcoat&&h.enable(7),w.iridescence&&h.enable(8),w.alphaTest&&h.enable(9),w.vertexColors&&h.enable(10),w.vertexAlphas&&h.enable(11),w.vertexUv1s&&h.enable(12),w.vertexUv2s&&h.enable(13),w.vertexUv3s&&h.enable(14),w.vertexTangents&&h.enable(15),w.anisotropy&&h.enable(16),w.alphaHash&&h.enable(17),w.batching&&h.enable(18),w.dispersion&&h.enable(19),w.retroreflection&&h.enable(24),w.diffuseRoughness&&h.enable(25),w.batchingColor&&h.enable(20),w.gradientMap&&h.enable(21),w.packedNormalMap&&h.enable(22),w.vertexNormals&&h.enable(23),E.push(h.mask),h.disableAll(),w.fog&&h.enable(0),w.useFog&&h.enable(1),w.flatShading&&h.enable(2),w.logarithmicDepthBuffer&&h.enable(3),w.reversedDepthBuffer&&h.enable(4),w.skinning&&h.enable(5),w.morphTargets&&h.enable(6),w.morphNormals&&h.enable(7),w.morphColors&&h.enable(8),w.premultipliedAlpha&&h.enable(9),w.shadowMapEnabled&&h.enable(10),w.doubleSided&&h.enable(11),w.flipSided&&h.enable(12),w.useDepthPacking&&h.enable(13),w.dithering&&h.enable(14),w.transmission&&h.enable(15),w.sheen&&h.enable(16),w.opaque&&h.enable(17),w.pointsUvs&&h.enable(18),w.decodeVideoTexture&&h.enable(19),w.decodeVideoTextureEmissive&&h.enable(20),w.alphaToCoverage&&h.enable(21),w.numLightProbeGrids>0&&h.enable(22),w.hasPositionAttribute&&h.enable(23),E.push(h.mask)}function D(E){const w=S[E.type];let Z;if(w){const X=ma[w];Z=JT.clone(X.uniforms)}else Z=E.uniforms;return Z}function P(E,w){let Z=v.get(w);return Z!==void 0?++Z.usedTimes:(Z=new bC(o,w,E,l),p.push(Z),v.set(w,Z)),Z}function U(E){if(--E.usedTimes===0){const w=p.indexOf(E);p[w]=p[p.length-1],p.pop(),v.delete(E.cacheKey),E.destroy()}}function I(E){d.remove(E)}function L(){d.dispose()}return{getParameters:T,getProgramCacheKey:C,getUniforms:D,acquireProgram:P,releaseProgram:U,releaseShaderCache:I,programs:p,dispose:L}}function NC(){let o=new WeakMap;function e(h){return o.has(h)}function i(h){let d=o.get(h);return d===void 0&&(d={},o.set(h,d)),d}function s(h){o.delete(h)}function l(h,d,m){o.get(h)[d]=m}function c(){o=new WeakMap}return{has:e,get:i,remove:s,update:l,dispose:c}}function LC(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.material.id!==e.material.id?o.material.id-e.material.id:o.materialVariant!==e.materialVariant?o.materialVariant-e.materialVariant:o.z!==e.z?o.z-e.z:o.id-e.id}function VS(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.z!==e.z?e.z-o.z:o.id-e.id}function kS(){const o=[];let e=0;const i=[],s=[],l=[];function c(){e=0,i.length=0,s.length=0,l.length=0}function h(S){let y=0;return S.isInstancedMesh&&(y+=2),S.isSkinnedMesh&&(y+=1),y}function d(S,y,T,C,x,M){let D=o[e];return D===void 0?(D={id:S.id,object:S,geometry:y,material:T,materialVariant:h(S),groupOrder:C,renderOrder:S.renderOrder,z:x,group:M},o[e]=D):(D.id=S.id,D.object=S,D.geometry=y,D.material=T,D.materialVariant=h(S),D.groupOrder=C,D.renderOrder=S.renderOrder,D.z=x,D.group=M),e++,D}function m(S,y,T,C,x,M,D){D.reversedDepth===!0&&(x=-x);const P=d(S,y,T,C,x,M);T.transmission>0?s.push(P):T.transparent===!0?l.push(P):i.push(P)}function p(S,y,T,C,x,M){const D=d(S,y,T,C,x,M);T.transmission>0?s.unshift(D):T.transparent===!0?l.unshift(D):i.unshift(D)}function v(S,y){i.length>1&&i.sort(S||LC),s.length>1&&s.sort(y||VS),l.length>1&&l.sort(y||VS)}function g(){for(let S=e,y=o.length;S<y;S++){const T=o[S];if(T.id===null)break;T.id=null,T.object=null,T.geometry=null,T.material=null,T.group=null}}return{opaque:i,transmissive:s,transparent:l,init:c,push:m,unshift:p,finish:g,sort:v}}function UC(){let o=new WeakMap;function e(s,l){const c=o.get(s);let h;return c===void 0?(h=new kS,o.set(s,[h])):l>=c.length?(h=new kS,c.push(h)):h=c[l],h}function i(){o=new WeakMap}return{get:e,dispose:i}}function OC(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={direction:new rt,color:new Re};break;case"SpotLight":i={position:new rt,direction:new rt,color:new Re,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new rt,color:new Re,distance:0,decay:0};break;case"HemisphereLight":i={direction:new rt,skyColor:new Re,groundColor:new Re};break;case"RectAreaLight":i={color:new Re,position:new rt,halfWidth:new rt,halfHeight:new rt};break}return o[e.id]=i,i}}}function PC(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[e.id]=i,i}}}let IC=0;function zC(o,e){return(e.castShadow?2:0)-(o.castShadow?2:0)+(e.map?1:0)-(o.map?1:0)}function BC(o){const e=new OC,i=PC(),s={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)s.probe.push(new rt);const l=new rt,c=new sn,h=new sn;function d(p){let v=0,g=0,S=0;for(let $=0;$<9;$++)s.probe[$].set(0,0,0);let y=0,T=0,C=0,x=0,M=0,D=0,P=0,U=0,I=0,L=0,E=0,w=0,Z=0,X=0;p.sort(zC);for(let $=0,ht=p.length;$<ht;$++){const k=p[$],et=k.color,q=k.intensity,H=k.distance;let ct=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===lr?ct=k.shadow.map.texture:ct=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)v+=et.r*q,g+=et.g*q,S+=et.b*q;else if(k.isLightProbe){for(let it=0;it<9;it++)s.probe[it].addScaledVector(k.sh.coefficients[it],q);X++}else if(k.isSunLight){const it=e.get(k);if(it.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const ft=k.shadow,yt=i.get(k);yt.shadowIntensity=ft.intensity,yt.shadowBias=ft.bias,yt.shadowNormalBias=ft.normalBias,yt.shadowRadius=ft.radius,yt.shadowMapSize.copy(ft.mapSize).multiply(ft.getFrameExtents()),s.sunShadow[T]=yt,s.sunShadowMap[T]=ct;const Wt=ft.getViewportCount();for(let re=0;re<Wt;re++)s.sunShadowMatrix[C+re]=ft.getMatrix(re),s.sunShadowCascade[C+re]=ft._cascadeData[re];C+=Wt,T++}s.sun[y]=it,y++}else if(k.isDirectionalLight){const it=e.get(k);if(it.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const ft=k.shadow,yt=i.get(k);yt.shadowIntensity=ft.intensity,yt.shadowBias=ft.bias,yt.shadowNormalBias=ft.normalBias,yt.shadowRadius=ft.radius,yt.shadowMapSize=ft.mapSize,s.directionalShadow[x]=yt,s.directionalShadowMap[x]=ct,s.directionalShadowMatrix[x]=k.shadow.matrix,I++}s.directional[x]=it,x++}else if(k.isSpotLight){const it=e.get(k);it.position.setFromMatrixPosition(k.matrixWorld),it.color.copy(et).multiplyScalar(q),it.distance=H,it.coneCos=Math.cos(k.angle),it.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),it.decay=k.decay,s.spot[D]=it;const ft=k.shadow;if(k.map&&(s.spotLightMap[w]=k.map,w++,ft.updateMatrices(k),k.castShadow&&Z++),s.spotLightMatrix[D]=ft.matrix,k.castShadow){const yt=i.get(k);yt.shadowIntensity=ft.intensity,yt.shadowBias=ft.bias,yt.shadowNormalBias=ft.normalBias,yt.shadowRadius=ft.radius,yt.shadowMapSize=ft.mapSize,s.spotShadow[D]=yt,s.spotShadowMap[D]=ct,E++}D++}else if(k.isRectAreaLight){const it=e.get(k);it.color.copy(et).multiplyScalar(q),it.halfWidth.set(k.width*.5,0,0),it.halfHeight.set(0,k.height*.5,0),s.rectArea[P]=it,P++}else if(k.isPointLight){const it=e.get(k);if(it.color.copy(k.color).multiplyScalar(k.intensity),it.distance=k.distance,it.decay=k.decay,k.castShadow){const ft=k.shadow,yt=i.get(k);yt.shadowIntensity=ft.intensity,yt.shadowBias=ft.bias,yt.shadowNormalBias=ft.normalBias,yt.shadowRadius=ft.radius,yt.shadowMapSize=ft.mapSize,yt.shadowCameraNear=ft.camera.near,yt.shadowCameraFar=ft.camera.far,s.pointShadow[M]=yt,s.pointShadowMap[M]=ct,s.pointShadowMatrix[M]=k.shadow.matrix,L++}s.point[M]=it,M++}else if(k.isHemisphereLight){const it=e.get(k);it.skyColor.copy(k.color).multiplyScalar(q),it.groundColor.copy(k.groundColor).multiplyScalar(q),s.hemi[U]=it,U++}}P>0&&(o.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Xt.LTC_FLOAT_1,s.rectAreaLTC2=Xt.LTC_FLOAT_2):(s.rectAreaLTC1=Xt.LTC_HALF_1,s.rectAreaLTC2=Xt.LTC_HALF_2)),s.ambient[0]=v,s.ambient[1]=g,s.ambient[2]=S;const W=s.hash;(W.sunLength!==y||W.directionalLength!==x||W.pointLength!==M||W.spotLength!==D||W.rectAreaLength!==P||W.hemiLength!==U||W.numSunShadows!==T||W.numDirectionalShadows!==I||W.numPointShadows!==L||W.numSpotShadows!==E||W.numSpotMaps!==w||W.numLightProbes!==X)&&(s.sun.length=y,s.directional.length=x,s.spot.length=D,s.rectArea.length=P,s.point.length=M,s.hemi.length=U,s.sunShadow.length=T,s.sunShadowMap.length=T,s.sunShadowMatrix.length=C,s.sunShadowCascade.length=C,s.directionalShadow.length=I,s.directionalShadowMap.length=I,s.directionalShadowMatrix.length=I,s.pointShadow.length=L,s.pointShadowMap.length=L,s.pointShadowMatrix.length=L,s.spotShadow.length=E,s.spotShadowMap.length=E,s.spotLightMatrix.length=E+w-Z,s.spotLightMap.length=w,s.numSpotLightShadowsWithMaps=Z,s.numLightProbes=X,W.sunLength=y,W.directionalLength=x,W.pointLength=M,W.spotLength=D,W.rectAreaLength=P,W.hemiLength=U,W.numSunShadows=T,W.numDirectionalShadows=I,W.numPointShadows=L,W.numSpotShadows=E,W.numSpotMaps=w,W.numLightProbes=X,s.version=IC++)}function m(p,v){let g=0,S=0,y=0,T=0,C=0,x=0;const M=v.matrixWorldInverse;for(let D=0,P=p.length;D<P;D++){const U=p[D];if(U.isSunLight){const I=s.sun[g];I.direction.setFromMatrixPosition(U.matrixWorld),I.direction.transformDirection(M),g++}else if(U.isDirectionalLight){const I=s.directional[S];I.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),I.direction.sub(l),I.direction.transformDirection(M),S++}else if(U.isSpotLight){const I=s.spot[T];I.position.setFromMatrixPosition(U.matrixWorld),I.position.applyMatrix4(M),I.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),I.direction.sub(l),I.direction.transformDirection(M),T++}else if(U.isRectAreaLight){const I=s.rectArea[C];I.position.setFromMatrixPosition(U.matrixWorld),I.position.applyMatrix4(M),h.identity(),c.copy(U.matrixWorld),c.premultiply(M),h.extractRotation(c),I.halfWidth.set(U.width*.5,0,0),I.halfHeight.set(0,U.height*.5,0),I.halfWidth.applyMatrix4(h),I.halfHeight.applyMatrix4(h),C++}else if(U.isPointLight){const I=s.point[y];I.position.setFromMatrixPosition(U.matrixWorld),I.position.applyMatrix4(M),y++}else if(U.isHemisphereLight){const I=s.hemi[x];I.direction.setFromMatrixPosition(U.matrixWorld),I.direction.transformDirection(M),x++}}}return{setup:d,setupView:m,state:s}}function XS(o){const e=new BC(o),i=[],s=[],l=[];function c(g){v.camera=g,i.length=0,s.length=0,l.length=0}function h(g){g.isLightProbeGrid?l.push(g):i.push(g)}function d(g){s.push(g)}function m(){e.setup(i),l.sort((g,S)=>g.priority-S.priority||g.id-S.id)}function p(g){e.setupView(i,g)}const v={lightsArray:i,shadowsArray:s,lightProbeGridArray:l,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:c,state:v,setupLights:m,setupLightsView:p,pushLight:h,pushShadow:d}}function FC(o){let e=new WeakMap;function i(l,c=0){const h=e.get(l);let d;return h===void 0?(d=new XS(o),e.set(l,[d])):c>=h.length?(d=new XS(o),h.push(d)):d=h[c],d}function s(){e=new WeakMap}return{get:i,dispose:s}}const HC=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,GC=`uniform sampler2D shadow_pass;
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
}`,VC=[new rt(1,0,0),new rt(-1,0,0),new rt(0,1,0),new rt(0,-1,0),new rt(0,0,1),new rt(0,0,-1)],kC=[new rt(0,-1,0),new rt(0,-1,0),new rt(0,0,1),new rt(0,0,-1),new rt(0,-1,0),new rt(0,-1,0)],WS=new sn,Cl=new rt,cp=new rt;function XC(o,e,i){let s=new Hl;const l=new ke,c=new ke,h=new pn,d=new eb,m=new nb,p={},v=i.maxTextureSize,g={[Ls]:di,[di]:Ls,[Fi]:Fi},S=new ur({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ke},radius:{value:4}},vertexShader:HC,fragmentShader:GC}),y=S.clone();y.defines.HORIZONTAL_PASS=1;const T=new xa;T.setAttribute("position",new Ns(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const C=new Sn(T,S),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fc;let M=this.type;this.render=function(L,E,w){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||L.length===0)return;this.type===BE&&(ge("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Fc);const Z=o.getRenderTarget(),X=o.getActiveCubeFace(),W=o.getActiveMipmapLevel(),$=o.state;$.setBlending(go),$.buffers.depth.getReversed()===!0?$.buffers.color.setClear(0,0,0,0):$.buffers.color.setClear(1,1,1,1),$.buffers.depth.setTest(!0),$.setScissorTest(!1);const ht=M!==this.type;ht&&E.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(et=>et.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,et=L.length;k<et;k++){const q=L[k],H=q.shadow;if(H===void 0){ge("WebGLShadowMap:",q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;l.copy(H.mapSize);const ct=H.getFrameExtents();l.multiply(ct),c.copy(H.mapSize),(l.x>v||l.y>v)&&(l.x>v&&(c.x=Math.floor(v/ct.x),l.x=c.x*ct.x,H.mapSize.x=c.x),l.y>v&&(c.y=Math.floor(v/ct.y),l.y=c.y*ct.y,H.mapSize.y=c.y));const it=o.state.buffers.depth.getReversed();if(H.camera._reversedDepth=it,H.map===null||ht===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Dl){if(q.isPointLight){ge("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new _a(l.x,l.y,{format:lr,type:Sa,minFilter:hi,magFilter:hi,generateMipmaps:!1}),H.map.texture.name=q.name+".shadowMap",H.map.depthTexture=new xo(l.x,l.y,$i),H.map.depthTexture.name=q.name+".shadowMapDepth",H.map.depthTexture.format=Us,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=an,H.map.depthTexture.magFilter=an}else q.isPointLight?(H.map=new Am(l.x),H.map.depthTexture=new bx(l.x,va)):(H.map=new _a(l.x,l.y),H.map.depthTexture=new xo(l.x,l.y,va)),H.map.depthTexture.name=q.name+".shadowMap",H.map.depthTexture.format=Us,this.type===Fc?(H.map.depthTexture.compareFunction=it?dx:hx,H.map.depthTexture.minFilter=hi,H.map.depthTexture.magFilter=hi):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=an,H.map.depthTexture.magFilter=an);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==l.x||H.map.height!==l.y)&&H.map.setSize(l.x,l.y);const ft=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();q.isPointLight!==!0&&H.updateMatrices(q,w);const yt=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:w.layers;for(let Wt=0;Wt<ft;Wt++){const re=H.getCamera(Wt);if(q.isPointLight){const N=H.camera,J=H.matrix,St=q.distance||N.far;St!==N.far&&(N.far=St,N.updateProjectionMatrix()),Cl.setFromMatrixPosition(q.matrixWorld),N.position.copy(Cl),cp.copy(N.position),cp.add(VC[Wt]),N.up.copy(kC[Wt]),N.lookAt(cp),N.updateMatrixWorld(),J.makeTranslation(-Cl.x,-Cl.y,-Cl.z),WS.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),H._frustum.setFromProjectionMatrix(WS,N.coordinateSystem,N.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)o.setRenderTarget(H.map,Wt),o.clear();else{Wt===0&&(o.setRenderTarget(H.map),o.clear());const N=H.getViewport(Wt);h.set(c.x*N.x,c.y*N.y,c.x*N.z,c.y*N.w),$.viewport(h)}s=H.getFrustum(Wt),U(E,w,re,q,yt,this.type)}H.isPointLightShadow!==!0&&this.type===Dl&&D(H,w),H.needsUpdate=!1}M=this.type,x.needsUpdate=!1,o.setRenderTarget(Z,X,W)};function D(L,E){const w=e.update(C);S.defines.VSM_SAMPLES!==L.blurSamples&&(S.defines.VSM_SAMPLES=L.blurSamples,y.defines.VSM_SAMPLES=L.blurSamples,S.needsUpdate=!0,y.needsUpdate=!0),L.mapPass===null?L.mapPass=new _a(l.x,l.y,{format:lr,type:Sa}):(L.mapPass.width!==L.map.width||L.mapPass.height!==L.map.height)&&L.mapPass.setSize(L.map.width,L.map.height),S.uniforms.shadow_pass.value=L.map.depthTexture,S.uniforms.resolution.value.set(L.map.width,L.map.height),S.uniforms.radius.value=L.radius,o.setRenderTarget(L.mapPass),o.clear(),o.renderBufferDirect(E,null,w,S,C,null),y.uniforms.shadow_pass.value=L.mapPass.texture,y.uniforms.resolution.value.set(L.map.width,L.map.height),y.uniforms.radius.value=L.radius,o.setRenderTarget(L.map),o.clear(),o.renderBufferDirect(E,null,w,y,C,null)}function P(L,E,w,Z){let X=null;const W=w.isPointLight===!0?L.customDistanceMaterial:L.customDepthMaterial;if(W!==void 0)X=W;else if(X=w.isPointLight===!0?m:d,o.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const $=X.uuid,ht=E.uuid;let k=p[$];k===void 0&&(k={},p[$]=k);let et=k[ht];et===void 0&&(et=X.clone(),k[ht]=et,E.addEventListener("dispose",I)),X=et}if(X.visible=E.visible,X.wireframe=E.wireframe,Z===Dl?X.side=E.shadowSide!==null?E.shadowSide:E.side:X.side=E.shadowSide!==null?E.shadowSide:g[E.side],X.alphaMap=E.alphaMap,X.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,X.map=E.map,X.clipShadows=E.clipShadows,X.clippingPlanes=E.clippingPlanes,X.clipIntersection=E.clipIntersection,X.displacementMap=E.displacementMap,X.displacementScale=E.displacementScale,X.displacementBias=E.displacementBias,X.wireframeLinewidth=E.wireframeLinewidth,X.linewidth=E.linewidth,w.isPointLight===!0&&X.isMeshDistanceMaterial===!0){const $=o.properties.get(X);$.light=w}return X}function U(L,E,w,Z,X,W){if(L.visible===!1)return;if(L.layers.test(X)&&(L.isMesh||L.isLine||L.isPoints)&&(L.castShadow||L.receiveShadow&&W===Dl)&&(!L.frustumCulled||L.intersectsFrustum(s))){L.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,L.matrixWorld);const k=e.update(L),et=L.material;if(Array.isArray(et)){const q=k.groups;for(let H=0,ct=q.length;H<ct;H++){const it=q[H],ft=et[it.materialIndex];if(ft&&ft.visible){const yt=P(L,ft,Z,W);L.onBeforeShadow(o,L,E,w,k,yt,it),o.renderBufferDirect(w,null,k,yt,L,it),L.onAfterShadow(o,L,E,w,k,yt,it)}}}else if(et.visible){const q=P(L,et,Z,W);L.onBeforeShadow(o,L,E,w,k,q,null),o.renderBufferDirect(w,null,k,q,L,null),L.onAfterShadow(o,L,E,w,k,q,null)}}const ht=L.children;for(let k=0,et=ht.length;k<et;k++)U(ht[k],E,w,Z,X,W)}function I(L){L.target.removeEventListener("dispose",I);for(const w in p){const Z=p[w],X=L.target.uuid;X in Z&&(Z[X].dispose(),delete Z[X])}}}function WC(o,e){function i(){let F=!1;const mt=new pn;let dt=null;const Dt=new pn(0,0,0,0);return{setMask:function(wt){dt!==wt&&!F&&(o.colorMask(wt,wt,wt,wt),dt=wt)},setLocked:function(wt){F=wt},setClear:function(wt,Ut,Qt,ae,At){At===!0&&(wt*=ae,Ut*=ae,Qt*=ae),mt.set(wt,Ut,Qt,ae),Dt.equals(mt)===!1&&(o.clearColor(wt,Ut,Qt,ae),Dt.copy(mt))},reset:function(){F=!1,dt=null,Dt.set(-1,0,0,0)}}}function s(){let F=!1,mt=!1,dt=null,Dt=null,wt=null;return{setReversed:function(Ut){if(mt!==Ut){const Qt=e.get("EXT_clip_control");Ut?Qt.clipControlEXT(Qt.LOWER_LEFT_EXT,Qt.ZERO_TO_ONE_EXT):Qt.clipControlEXT(Qt.LOWER_LEFT_EXT,Qt.NEGATIVE_ONE_TO_ONE_EXT),mt=Ut;const ae=wt;wt=null,this.setClear(ae)}},getReversed:function(){return mt},setTest:function(Ut){Ut?bt(o.DEPTH_TEST):Vt(o.DEPTH_TEST)},setMask:function(Ut){dt!==Ut&&!F&&(o.depthMask(Ut),dt=Ut)},setFunc:function(Ut){if(mt&&(Ut=ST[Ut]),Dt!==Ut){switch(Ut){case gp:o.depthFunc(o.NEVER);break;case _p:o.depthFunc(o.ALWAYS);break;case vp:o.depthFunc(o.LESS);break;case Pl:o.depthFunc(o.LEQUAL);break;case Sp:o.depthFunc(o.EQUAL);break;case xp:o.depthFunc(o.GEQUAL);break;case Mp:o.depthFunc(o.GREATER);break;case yp:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}Dt=Ut}},setLocked:function(Ut){F=Ut},setClear:function(Ut){wt!==Ut&&(wt=Ut,mt&&(Ut=1-Ut),o.clearDepth(Ut))},reset:function(){F=!1,dt=null,Dt=null,wt=null,mt=!1}}}function l(){let F=!1,mt=null,dt=null,Dt=null,wt=null,Ut=null,Qt=null,ae=null,At=null;return{setTest:function(qt){F||(qt?bt(o.STENCIL_TEST):Vt(o.STENCIL_TEST))},setMask:function(qt){mt!==qt&&!F&&(o.stencilMask(qt),mt=qt)},setFunc:function(qt,ee,Ot){(dt!==qt||Dt!==ee||wt!==Ot)&&(o.stencilFunc(qt,ee,Ot),dt=qt,Dt=ee,wt=Ot)},setOp:function(qt,ee,Ot){(Ut!==qt||Qt!==ee||ae!==Ot)&&(o.stencilOp(qt,ee,Ot),Ut=qt,Qt=ee,ae=Ot)},setLocked:function(qt){F=qt},setClear:function(qt){At!==qt&&(o.clearStencil(qt),At=qt)},reset:function(){F=!1,mt=null,dt=null,Dt=null,wt=null,Ut=null,Qt=null,ae=null,At=null}}}const c=new i,h=new s,d=new l;let m={};const p=new WeakMap;let v={},g={},S={},y=new WeakMap,T=[],C=null,x=!1,M=null,D=null,P=null,U=null,I=null,L=null,E=null,w=new Re(0,0,0),Z=0,X=!1,W=null,$=null,ht=null,k=null,et=null;const q=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,ct=0;const it=o.getParameter(o.VERSION);it.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(it)[1]),H=ct>=1):it.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(it)[1]),H=ct>=2);let ft=null,yt={};const Wt=o.getParameter(o.SCISSOR_BOX),re=o.getParameter(o.VIEWPORT),N=new pn().fromArray(Wt),J=new pn().fromArray(re);function St(F,mt,dt,Dt){const wt=new Uint8Array(4),Ut=o.createTexture();o.bindTexture(F,Ut),o.texParameteri(F,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(F,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Qt=0;Qt<dt;Qt++)F===o.TEXTURE_3D||F===o.TEXTURE_2D_ARRAY?o.texImage3D(mt,0,o.RGBA,1,1,Dt,0,o.RGBA,o.UNSIGNED_BYTE,wt):o.texImage2D(mt+Qt,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,wt);return Ut}const Et={};Et[o.TEXTURE_2D]=St(o.TEXTURE_2D,o.TEXTURE_2D,1),Et[o.TEXTURE_CUBE_MAP]=St(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[o.TEXTURE_2D_ARRAY]=St(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),Et[o.TEXTURE_3D]=St(o.TEXTURE_3D,o.TEXTURE_3D,1,1),c.setClear(0,0,0,1),h.setClear(1),d.setClear(0),bt(o.DEPTH_TEST),h.setFunc(Pl),we(!1),$t(kv),bt(o.CULL_FACE),Xe(go);function bt(F){v[F]!==!0&&(o.enable(F),v[F]=!0)}function Vt(F){v[F]!==!1&&(o.disable(F),v[F]=!1)}function ce(F,mt){return S[F]!==mt?(o.bindFramebuffer(F,mt),S[F]=mt,F===o.DRAW_FRAMEBUFFER&&(S[o.FRAMEBUFFER]=mt),F===o.FRAMEBUFFER&&(S[o.DRAW_FRAMEBUFFER]=mt),!0):!1}function xt(F,mt){let dt=T,Dt=!1;if(F){dt=y.get(mt),dt===void 0&&(dt=[],y.set(mt,dt));const wt=F.textures;if(dt.length!==wt.length||dt[0]!==o.COLOR_ATTACHMENT0){for(let Ut=0,Qt=wt.length;Ut<Qt;Ut++)dt[Ut]=o.COLOR_ATTACHMENT0+Ut;dt.length=wt.length,Dt=!0}}else dt[0]!==o.BACK&&(dt[0]=o.BACK,Dt=!0);Dt&&o.drawBuffers(dt)}function kt(F){return C!==F?(o.useProgram(F),C=F,!0):!1}const Me={[mo]:o.FUNC_ADD,[HE]:o.FUNC_SUBTRACT,[GE]:o.FUNC_REVERSE_SUBTRACT};Me[VE]=o.MIN,Me[kE]=o.MAX;const Te={[XE]:o.ZERO,[WE]:o.ONE,[qE]:o.SRC_COLOR,[QS]:o.SRC_ALPHA,[jE]:o.SRC_ALPHA_SATURATE,[QE]:o.DST_COLOR,[ZE]:o.DST_ALPHA,[YE]:o.ONE_MINUS_SRC_COLOR,[JS]:o.ONE_MINUS_SRC_ALPHA,[JE]:o.ONE_MINUS_DST_COLOR,[KE]:o.ONE_MINUS_DST_ALPHA,[$E]:o.CONSTANT_COLOR,[tT]:o.ONE_MINUS_CONSTANT_COLOR,[eT]:o.CONSTANT_ALPHA,[nT]:o.ONE_MINUS_CONSTANT_ALPHA};function Xe(F,mt,dt,Dt,wt,Ut,Qt,ae,At,qt){if(F===go){x===!0&&(Vt(o.BLEND),x=!1);return}if(x===!1&&(bt(o.BLEND),x=!0),F!==FE){if(F!==M||qt!==X){if((D!==mo||I!==mo)&&(o.blendEquation(o.FUNC_ADD),D=mo,I=mo),qt)switch(F){case Ul:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Xv:o.blendFunc(o.ONE,o.ONE);break;case Wv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case qv:o.blendFuncSeparate(o.DST_COLOR,o.ONE_MINUS_SRC_ALPHA,o.ZERO,o.ONE);break;default:Ye("WebGLState: Invalid blending: ",F);break}else switch(F){case Ul:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Xv:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE,o.ONE,o.ONE);break;case Wv:Ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case qv:Ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ye("WebGLState: Invalid blending: ",F);break}P=null,U=null,L=null,E=null,w.set(0,0,0),Z=0,M=F,X=qt}return}wt=wt||mt,Ut=Ut||dt,Qt=Qt||Dt,(mt!==D||wt!==I)&&(o.blendEquationSeparate(Me[mt],Me[wt]),D=mt,I=wt),(dt!==P||Dt!==U||Ut!==L||Qt!==E)&&(o.blendFuncSeparate(Te[dt],Te[Dt],Te[Ut],Te[Qt]),P=dt,U=Dt,L=Ut,E=Qt),(ae.equals(w)===!1||At!==Z)&&(o.blendColor(ae.r,ae.g,ae.b,At),w.copy(ae),Z=At),M=F,X=!1}function Le(F,mt){F.side===Fi?Vt(o.CULL_FACE):bt(o.CULL_FACE);let dt=F.side===di;mt&&(dt=!dt),we(dt),F.blending===Ul&&F.transparent===!1?Xe(go):Xe(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),h.setFunc(F.depthFunc),h.setTest(F.depthTest),h.setMask(F.depthWrite),c.setMask(F.colorWrite);const Dt=F.stencilWrite;d.setTest(Dt),Dt&&(d.setMask(F.stencilWriteMask),d.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),d.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),en(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?bt(o.SAMPLE_ALPHA_TO_COVERAGE):Vt(o.SAMPLE_ALPHA_TO_COVERAGE)}function we(F){W!==F&&(F?o.frontFace(o.CW):o.frontFace(o.CCW),W=F)}function $t(F){F!==IE?(bt(o.CULL_FACE),F!==$&&(F===kv?o.cullFace(o.BACK):F===zE?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):Vt(o.CULL_FACE),$=F}function un(F){F!==ht&&(H&&o.lineWidth(F),ht=F)}function en(F,mt,dt){F?(bt(o.POLYGON_OFFSET_FILL),(k!==mt||et!==dt)&&(k=mt,et=dt,h.getReversed()&&(mt=-mt,dt=-dt),o.polygonOffset(mt,dt))):Vt(o.POLYGON_OFFSET_FILL)}function Mt(F){F?bt(o.SCISSOR_TEST):Vt(o.SCISSOR_TEST)}function ne(F){F===void 0&&(F=o.TEXTURE0+q-1),ft!==F&&(o.activeTexture(F),ft=F)}function ue(F,mt,dt){dt===void 0&&(ft===null?dt=o.TEXTURE0+q-1:dt=ft);let Dt=yt[dt];Dt===void 0&&(Dt={type:void 0,texture:void 0},yt[dt]=Dt),(Dt.type!==F||Dt.texture!==mt)&&(ft!==dt&&(o.activeTexture(dt),ft=dt),o.bindTexture(F,mt||Et[F]),Dt.type=F,Dt.texture=mt)}function B(){const F=yt[ft];F!==void 0&&F.type!==void 0&&(o.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Ft(){try{o.compressedTexImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function te(){try{o.compressedTexImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function oe(){try{o.texSubImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Ct(){try{o.texSubImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function he(){try{o.compressedTexSubImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function ie(){try{o.compressedTexSubImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function fe(){try{o.texStorage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function O(){try{o.texStorage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function b(){try{o.texImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function j(){try{o.texImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Rt(F){return g[F]!==void 0?g[F]:o.getParameter(F)}function gt(F,mt){g[F]!==mt&&(o.pixelStorei(F,mt),g[F]=mt)}function Nt(F){N.equals(F)===!1&&(o.scissor(F.x,F.y,F.z,F.w),N.copy(F))}function Tt(F){J.equals(F)===!1&&(o.viewport(F.x,F.y,F.z,F.w),J.copy(F))}function ot(F,mt){let dt=p.get(mt);dt===void 0&&(dt=new WeakMap,p.set(mt,dt));let Dt=dt.get(F);Dt===void 0&&(Dt=o.getUniformBlockIndex(mt,F.name),o.uniformBlockBinding(mt,Dt,Dt),dt.set(F,Dt))}function pt(F,mt,dt){const wt=p.get(mt).get(F);m[wt]!==dt&&(o.bindBufferBase(o.UNIFORM_BUFFER,wt,dt),m[wt]=dt)}function Lt(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),h.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),o.pixelStorei(o.PACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.BROWSER_DEFAULT_WEBGL),o.pixelStorei(o.PACK_ROW_LENGTH,0),o.pixelStorei(o.PACK_SKIP_PIXELS,0),o.pixelStorei(o.PACK_SKIP_ROWS,0),o.pixelStorei(o.UNPACK_ROW_LENGTH,0),o.pixelStorei(o.UNPACK_IMAGE_HEIGHT,0),o.pixelStorei(o.UNPACK_SKIP_PIXELS,0),o.pixelStorei(o.UNPACK_SKIP_ROWS,0),o.pixelStorei(o.UNPACK_SKIP_IMAGES,0),v={},g={},ft=null,yt={},S={},m={},y=new WeakMap,T=[],C=null,x=!1,M=null,D=null,P=null,U=null,I=null,L=null,E=null,w=new Re(0,0,0),Z=0,X=!1,W=null,$=null,ht=null,k=null,et=null,N.set(0,0,o.canvas.width,o.canvas.height),J.set(0,0,o.canvas.width,o.canvas.height),c.reset(),h.reset(),d.reset()}return{buffers:{color:c,depth:h,stencil:d},enable:bt,disable:Vt,bindFramebuffer:ce,drawBuffers:xt,useProgram:kt,setBlending:Xe,setMaterial:Le,setFlipSided:we,setCullFace:$t,setLineWidth:un,setPolygonOffset:en,setScissorTest:Mt,activeTexture:ne,bindTexture:ue,unbindTexture:B,compressedTexImage2D:Ft,compressedTexImage3D:te,texImage2D:b,texImage3D:j,pixelStorei:gt,getParameter:Rt,updateUBOMapping:ot,uniformBlockBinding:pt,texStorage2D:fe,texStorage3D:O,texSubImage2D:oe,texSubImage3D:Ct,compressedTexSubImage2D:he,compressedTexSubImage3D:ie,scissor:Nt,viewport:Tt,reset:Lt}}function qC(o,e,i,s,l,c,h){const d=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,m=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new ke,v=new WeakMap,g=new Set;let S;const y=new WeakMap,T=new Set,C=new FinalizationRegistry(O=>T.delete(O));let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function M(O,b){return x?new OffscreenCanvas(O,b):Fl("canvas")}function D(O,b,j){let Rt=1;const gt=fe(O);if((gt.width>j||gt.height>j)&&(Rt=j/Math.max(gt.width,gt.height)),Rt<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const Nt=Math.floor(Rt*gt.width),Tt=Math.floor(Rt*gt.height);S===void 0&&(S=M(Nt,Tt));const ot=b?M(Nt,Tt):S;return ot.width=Nt,ot.height=Tt,ot.getContext("2d").drawImage(O,0,0,Nt,Tt),ge("WebGLRenderer: Texture has been resized from ("+gt.width+"x"+gt.height+") to ("+Nt+"x"+Tt+")."),ot}else return"data"in O&&ge("WebGLRenderer: Image in DataTexture is too big ("+gt.width+"x"+gt.height+")."),O;return O}function P(O){return O.generateMipmaps}function U(O){o.generateMipmap(O)}function I(O){return O.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?o.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function L(O,b,j,Rt,gt,Nt=!1){if(O!==null){if(o[O]!==void 0)return o[O];ge("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let Tt;Rt&&(Tt=e.get("EXT_texture_norm16"),Tt||ge("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ot=b;if(b===o.RED&&(j===o.FLOAT&&(ot=o.R32F),j===o.HALF_FLOAT&&(ot=o.R16F),j===o.UNSIGNED_BYTE&&(ot=o.R8),j===o.UNSIGNED_SHORT&&Tt&&(ot=Tt.R16_EXT),j===o.SHORT&&Tt&&(ot=Tt.R16_SNORM_EXT)),b===o.RED_INTEGER&&(j===o.UNSIGNED_BYTE&&(ot=o.R8UI),j===o.UNSIGNED_SHORT&&(ot=o.R16UI),j===o.UNSIGNED_INT&&(ot=o.R32UI),j===o.BYTE&&(ot=o.R8I),j===o.SHORT&&(ot=o.R16I),j===o.INT&&(ot=o.R32I)),b===o.RG&&(j===o.FLOAT&&(ot=o.RG32F),j===o.HALF_FLOAT&&(ot=o.RG16F),j===o.UNSIGNED_BYTE&&(ot=o.RG8),j===o.UNSIGNED_SHORT&&Tt&&(ot=Tt.RG16_EXT),j===o.SHORT&&Tt&&(ot=Tt.RG16_SNORM_EXT)),b===o.RG_INTEGER&&(j===o.UNSIGNED_BYTE&&(ot=o.RG8UI),j===o.UNSIGNED_SHORT&&(ot=o.RG16UI),j===o.UNSIGNED_INT&&(ot=o.RG32UI),j===o.BYTE&&(ot=o.RG8I),j===o.SHORT&&(ot=o.RG16I),j===o.INT&&(ot=o.RG32I)),b===o.RGB_INTEGER&&(j===o.UNSIGNED_BYTE&&(ot=o.RGB8UI),j===o.UNSIGNED_SHORT&&(ot=o.RGB16UI),j===o.UNSIGNED_INT&&(ot=o.RGB32UI),j===o.BYTE&&(ot=o.RGB8I),j===o.SHORT&&(ot=o.RGB16I),j===o.INT&&(ot=o.RGB32I)),b===o.RGBA_INTEGER&&(j===o.UNSIGNED_BYTE&&(ot=o.RGBA8UI),j===o.UNSIGNED_SHORT&&(ot=o.RGBA16UI),j===o.UNSIGNED_INT&&(ot=o.RGBA32UI),j===o.BYTE&&(ot=o.RGBA8I),j===o.SHORT&&(ot=o.RGBA16I),j===o.INT&&(ot=o.RGBA32I)),b===o.RGB&&(j===o.UNSIGNED_SHORT&&Tt&&(ot=Tt.RGB16_EXT),j===o.SHORT&&Tt&&(ot=Tt.RGB16_SNORM_EXT),j===o.UNSIGNED_INT_5_9_9_9_REV&&(ot=o.RGB9_E5),j===o.UNSIGNED_INT_10F_11F_11F_REV&&(ot=o.R11F_G11F_B10F)),b===o.RGBA){const pt=Nt?Qc:Fe.getTransfer(gt);j===o.FLOAT&&(ot=o.RGBA32F),j===o.HALF_FLOAT&&(ot=o.RGBA16F),j===o.UNSIGNED_BYTE&&(ot=pt===$e?o.SRGB8_ALPHA8:o.RGBA8),j===o.UNSIGNED_SHORT&&Tt&&(ot=Tt.RGBA16_EXT),j===o.SHORT&&Tt&&(ot=Tt.RGBA16_SNORM_EXT),j===o.UNSIGNED_SHORT_4_4_4_4&&(ot=o.RGBA4),j===o.UNSIGNED_SHORT_5_5_5_1&&(ot=o.RGB5_A1)}return(ot===o.R16F||ot===o.R32F||ot===o.RG16F||ot===o.RG32F||ot===o.RGBA16F||ot===o.RGBA32F)&&e.get("EXT_color_buffer_float"),ot}function E(O,b){let j;return O?b===null||b===va||b===So?j=o.DEPTH24_STENCIL8:b===$i?j=o.DEPTH32F_STENCIL8:b===zl&&(j=o.DEPTH24_STENCIL8,ge("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===va||b===So?j=o.DEPTH_COMPONENT24:b===$i?j=o.DEPTH_COMPONENT32F:b===zl&&(j=o.DEPTH_COMPONENT16),j}function w(O,b){return P(O)===!0||O.isFramebufferTexture&&O.minFilter!==an&&O.minFilter!==hi?Math.log2(Math.max(b.width,b.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?b.mipmaps.length:1}function Z(O){const b=new WeakRef(O);s.get(O).__ref=b,T.add(b),C.register(O,b,b)}function X(O){const b=s.get(O).__ref;b!==void 0&&(T.delete(b),C.unregister(b))}function W(O){ht(O.target)}function $(O){k(O.target)}function ht(O){O.removeEventListener("dispose",W),X(O),q(O),O.isVideoTexture&&v.delete(O),O.isHTMLTexture&&g.delete(O)}function k(O){O.removeEventListener("dispose",$),X(O),ct(O)}function et(){for(const O of T){const b=O.deref();b!==void 0&&(b.isRenderTarget===!0?k(b):ht(b))}T.clear(),g.clear()}function q(O){const b=s.get(O);if(b.__webglInit===void 0)return;const j=O.source,Rt=y.get(j);if(Rt){const gt=Rt[b.__cacheKey];gt.usedTimes--,gt.usedTimes===0&&H(O),Object.keys(Rt).length===0&&y.delete(j)}s.remove(O)}function H(O){const b=s.get(O);o.deleteTexture(b.__webglTexture);const j=O.source,Rt=y.get(j);delete Rt[b.__cacheKey],h.memory.textures--}function ct(O){const b=s.get(O);b.__depthDisposeCallback&&b.__depthDisposeCallback();const j=O.depthTexture;if(j&&j.renderTarget===O&&ht(j),O.isWebGLCubeRenderTarget)for(let gt=0;gt<6;gt++){if(Array.isArray(b.__webglFramebuffer[gt]))for(let Nt=0;Nt<b.__webglFramebuffer[gt].length;Nt++)o.deleteFramebuffer(b.__webglFramebuffer[gt][Nt]);else o.deleteFramebuffer(b.__webglFramebuffer[gt]);b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer[gt])}else{if(Array.isArray(b.__webglFramebuffer))for(let gt=0;gt<b.__webglFramebuffer.length;gt++)o.deleteFramebuffer(b.__webglFramebuffer[gt]);else o.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&o.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let gt=0;gt<b.__webglColorRenderbuffer.length;gt++)b.__webglColorRenderbuffer[gt]&&o.deleteRenderbuffer(b.__webglColorRenderbuffer[gt]);b.__webglDepthRenderbuffer&&o.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const Rt=O.textures;for(let gt=0,Nt=Rt.length;gt<Nt;gt++){const Tt=s.get(Rt[gt]);Tt.__webglTexture&&(o.deleteTexture(Tt.__webglTexture),h.memory.textures--),s.remove(Rt[gt])}s.remove(O)}let it=0;function ft(){it=0}function yt(){return it}function Wt(O){it=O}function re(){const O=it;return O>=l.maxTextures&&ge("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+l.maxTextures),it+=1,O}function N(O){const b=[];return b.push(O.wrapS),b.push(O.wrapT),b.push(O.wrapR||0),b.push(O.magFilter),b.push(O.minFilter),b.push(O.anisotropy),b.push(O.internalFormat),b.push(O.format),b.push(O.type),b.push(O.generateMipmaps),b.push(O.mipmapsAutoUpdate),b.push(O.premultiplyAlpha),b.push(O.flipY),b.push(O.unpackAlignment),b.push(O.colorSpace),b.join()}function J(O,b){const j=s.get(O);if(O.isVideoTexture&&he(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&j.__version!==O.version){const Rt=O.image;if(Rt===null)ge("WebGLRenderer: Texture marked for update but no image data found.");else if(Rt.complete===!1)ge("WebGLRenderer: Texture marked for update but image is incomplete");else{Le(j,O,b);return}}else O.isExternalTexture&&(j.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(o.TEXTURE_2D,j.__webglTexture,o.TEXTURE0+b)}function St(O,b){const j=s.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&j.__version!==O.version){Le(j,O,b);return}else O.isExternalTexture&&(j.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(o.TEXTURE_2D_ARRAY,j.__webglTexture,o.TEXTURE0+b)}function Et(O,b){const j=s.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&j.__version!==O.version){Le(j,O,b);return}i.bindTexture(o.TEXTURE_3D,j.__webglTexture,o.TEXTURE0+b)}function bt(O,b){const j=s.get(O);if(O.version>0&&j.__version!==O.version){we(j,O,b);return}i.bindTexture(o.TEXTURE_CUBE_MAP,j.__webglTexture,o.TEXTURE0+b)}const Vt={[Ep]:o.REPEAT,[Ga]:o.CLAMP_TO_EDGE,[Tp]:o.MIRRORED_REPEAT},ce={[an]:o.NEAREST,[sT]:o.NEAREST_MIPMAP_NEAREST,[uc]:o.NEAREST_MIPMAP_LINEAR,[hi]:o.LINEAR,[Id]:o.LINEAR_MIPMAP_NEAREST,[Cs]:o.LINEAR_MIPMAP_LINEAR},xt={[uT]:o.NEVER,[px]:o.ALWAYS,[cT]:o.LESS,[hx]:o.LEQUAL,[fT]:o.EQUAL,[dx]:o.GEQUAL,[hT]:o.GREATER,[dT]:o.NOTEQUAL};function kt(O,b){if(b.type===$i&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===hi||b.magFilter===Id||b.magFilter===uc||b.magFilter===Cs||b.minFilter===hi||b.minFilter===Id||b.minFilter===uc||b.minFilter===Cs)&&ge("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(O,o.TEXTURE_WRAP_S,Vt[b.wrapS]),o.texParameteri(O,o.TEXTURE_WRAP_T,Vt[b.wrapT]),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,Vt[b.wrapR]),o.texParameteri(O,o.TEXTURE_MAG_FILTER,ce[b.magFilter]),o.texParameteri(O,o.TEXTURE_MIN_FILTER,ce[b.minFilter]),b.compareFunction&&(o.texParameteri(O,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(O,o.TEXTURE_COMPARE_FUNC,xt[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===an||b.minFilter!==uc&&b.minFilter!==Cs||b.type===$i&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||s.get(b).__currentAnisotropy){const j=e.get("EXT_texture_filter_anisotropic");o.texParameterf(O,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,l.getMaxAnisotropy())),s.get(b).__currentAnisotropy=b.anisotropy}}}function Me(O,b){let j=!1;O.__webglInit===void 0&&(O.__webglInit=!0,b.addEventListener("dispose",W),Z(b));const Rt=b.source;let gt=y.get(Rt);gt===void 0&&(gt={},y.set(Rt,gt));const Nt=N(b);if(Nt!==O.__cacheKey){gt[Nt]===void 0&&(gt[Nt]={texture:o.createTexture(),usedTimes:0},h.memory.textures++,j=!0),gt[Nt].usedTimes++;const Tt=gt[O.__cacheKey];Tt!==void 0&&(gt[O.__cacheKey].usedTimes--,Tt.usedTimes===0&&H(b)),O.__cacheKey=Nt,O.__webglTexture=gt[Nt].texture}return j}function Te(O,b,j){return Math.floor(Math.floor(O/j)/b)}function Xe(O,b,j,Rt){const Nt=O.updateRanges;if(Nt.length===0)i.texSubImage2D(o.TEXTURE_2D,0,0,0,b.width,b.height,j,Rt,b.data);else{Nt.sort((F,mt)=>F.start-mt.start);let Tt=0;for(let F=1;F<Nt.length;F++){const mt=Nt[Tt],dt=Nt[F],Dt=mt.start+mt.count,wt=Te(dt.start,b.width,4),Ut=Te(mt.start,b.width,4);dt.start<=Dt+1&&wt===Ut&&Te(dt.start+dt.count-1,b.width,4)===wt?mt.count=Math.max(mt.count,dt.start+dt.count-mt.start):(++Tt,Nt[Tt]=dt)}Nt.length=Tt+1;const ot=i.getParameter(o.UNPACK_ROW_LENGTH),pt=i.getParameter(o.UNPACK_SKIP_PIXELS),Lt=i.getParameter(o.UNPACK_SKIP_ROWS);i.pixelStorei(o.UNPACK_ROW_LENGTH,b.width);for(let F=0,mt=Nt.length;F<mt;F++){const dt=Nt[F],Dt=Math.floor(dt.start/4),wt=Math.ceil(dt.count/4),Ut=Dt%b.width,Qt=Math.floor(Dt/b.width),ae=wt,At=1;i.pixelStorei(o.UNPACK_SKIP_PIXELS,Ut),i.pixelStorei(o.UNPACK_SKIP_ROWS,Qt),i.texSubImage2D(o.TEXTURE_2D,0,Ut,Qt,ae,At,j,Rt,b.data)}O.clearUpdateRanges(),i.pixelStorei(o.UNPACK_ROW_LENGTH,ot),i.pixelStorei(o.UNPACK_SKIP_PIXELS,pt),i.pixelStorei(o.UNPACK_SKIP_ROWS,Lt)}}function Le(O,b,j){let Rt=o.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Rt=o.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Rt=o.TEXTURE_3D);const gt=Me(O,b),Nt=b.source;i.bindTexture(Rt,O.__webglTexture,o.TEXTURE0+j);const Tt=s.get(Nt);if(Nt.version!==Tt.__version||gt===!0){if(i.activeTexture(o.TEXTURE0+j),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const At=Fe.getPrimaries(Fe.workingColorSpace),qt=b.colorSpace===As?null:Fe.getPrimaries(b.colorSpace),ee=b.colorSpace===As||At===qt?o.NONE:o.BROWSER_DEFAULT_WEBGL;i.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee)}i.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment);let pt=D(b.image,!1,l.maxTextureSize);pt=ie(b,pt);const Lt=c.convert(b.format,b.colorSpace),F=c.convert(b.type);let mt=L(b.internalFormat,Lt,F,b.normalized,b.colorSpace,b.isVideoTexture);kt(Rt,b);let dt;const Dt=b.mipmaps,wt=b.isVideoTexture!==!0,Ut=Tt.__version===void 0||gt===!0,Qt=Nt.dataReady,ae=w(b,pt);if(b.isDepthTexture)mt=E(b.format===ws,b.type),Ut&&(wt?i.texStorage2D(o.TEXTURE_2D,1,mt,pt.width,pt.height):i.texImage2D(o.TEXTURE_2D,0,mt,pt.width,pt.height,0,Lt,F,null));else if(b.isDataTexture)if(Dt.length>0){wt&&Ut&&i.texStorage2D(o.TEXTURE_2D,ae,mt,Dt[0].width,Dt[0].height);for(let At=0,qt=Dt.length;At<qt;At++)dt=Dt[At],wt?Qt&&i.texSubImage2D(o.TEXTURE_2D,At,0,0,dt.width,dt.height,Lt,F,dt.data):i.texImage2D(o.TEXTURE_2D,At,mt,dt.width,dt.height,0,Lt,F,dt.data);b.generateMipmaps=!1}else wt?(Ut&&i.texStorage2D(o.TEXTURE_2D,ae,mt,pt.width,pt.height),Qt&&Xe(b,pt,Lt,F)):i.texImage2D(o.TEXTURE_2D,0,mt,pt.width,pt.height,0,Lt,F,pt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){wt&&Ut&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ae,mt,Dt[0].width,Dt[0].height,pt.depth);for(let At=0,qt=Dt.length;At<qt;At++)if(dt=Dt[At],b.format!==ga)if(Lt!==null)if(wt){if(Qt)if(b.layerUpdates.size>0){const ee=TS(dt.width,dt.height,b.format,b.type);for(const Ot of b.layerUpdates){const _e=dt.data.subarray(Ot*ee/dt.data.BYTES_PER_ELEMENT,(Ot+1)*ee/dt.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,At,0,0,Ot,dt.width,dt.height,1,Lt,_e)}}else i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,At,0,0,0,dt.width,dt.height,pt.depth,Lt,dt.data)}else i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,At,mt,dt.width,dt.height,pt.depth,0,dt.data,0,0);else ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else wt?Qt&&i.texSubImage3D(o.TEXTURE_2D_ARRAY,At,0,0,0,dt.width,dt.height,pt.depth,Lt,F,dt.data):i.texImage3D(o.TEXTURE_2D_ARRAY,At,mt,dt.width,dt.height,pt.depth,0,Lt,F,dt.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{wt&&Ut&&i.texStorage2D(o.TEXTURE_2D,ae,mt,Dt[0].width,Dt[0].height);for(let At=0,qt=Dt.length;At<qt;At++)dt=Dt[At],b.format!==ga?Lt!==null?wt?Qt&&i.compressedTexSubImage2D(o.TEXTURE_2D,At,0,0,dt.width,dt.height,Lt,dt.data):i.compressedTexImage2D(o.TEXTURE_2D,At,mt,dt.width,dt.height,0,dt.data):ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):wt?Qt&&i.texSubImage2D(o.TEXTURE_2D,At,0,0,dt.width,dt.height,Lt,F,dt.data):i.texImage2D(o.TEXTURE_2D,At,mt,dt.width,dt.height,0,Lt,F,dt.data)}else if(b.isDataArrayTexture)if(wt){if(Ut&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ae,mt,pt.width,pt.height,pt.depth),Qt)if(b.layerUpdates.size>0){const At=TS(pt.width,pt.height,b.format,b.type);for(const qt of b.layerUpdates){const ee=pt.data.subarray(qt*At/pt.data.BYTES_PER_ELEMENT,(qt+1)*At/pt.data.BYTES_PER_ELEMENT);i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,qt,pt.width,pt.height,1,Lt,F,ee)}b.clearLayerUpdates()}else i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,pt.width,pt.height,pt.depth,Lt,F,pt.data)}else i.texImage3D(o.TEXTURE_2D_ARRAY,0,mt,pt.width,pt.height,pt.depth,0,Lt,F,pt.data);else if(b.isData3DTexture)wt?(Ut&&i.texStorage3D(o.TEXTURE_3D,ae,mt,pt.width,pt.height,pt.depth),Qt&&i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,pt.width,pt.height,pt.depth,Lt,F,pt.data)):i.texImage3D(o.TEXTURE_3D,0,mt,pt.width,pt.height,pt.depth,0,Lt,F,pt.data);else if(b.isFramebufferTexture){if(Ut)if(wt)i.texStorage2D(o.TEXTURE_2D,ae,mt,pt.width,pt.height);else{let At=pt.width,qt=pt.height;for(let ee=0;ee<ae;ee++)i.texImage2D(o.TEXTURE_2D,ee,mt,At,qt,0,Lt,F,null),At>>=1,qt>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in o){const At=o.canvas;if(At.hasAttribute("layoutsubtree")||At.setAttribute("layoutsubtree","true"),pt.parentNode!==At){At.appendChild(pt),g.add(b),At.onpaint=qt=>{const ee=qt.changedElements;for(const Ot of g)ee.includes(Ot.image)&&(Ot.needsUpdate=!0)},At.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,pt);else{const ee=o.RGBA,Ot=o.RGBA,_e=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,ee,Ot,_e,pt)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(Dt.length>0){if(wt&&Ut){const At=fe(Dt[0]);i.texStorage2D(o.TEXTURE_2D,ae,mt,At.width,At.height)}for(let At=0,qt=Dt.length;At<qt;At++)dt=Dt[At],wt?Qt&&i.texSubImage2D(o.TEXTURE_2D,At,0,0,Lt,F,dt):i.texImage2D(o.TEXTURE_2D,At,mt,Lt,F,dt);b.generateMipmaps=!1}else if(wt){if(Ut){const At=fe(pt);i.texStorage2D(o.TEXTURE_2D,ae,mt,At.width,At.height)}Qt&&i.texSubImage2D(o.TEXTURE_2D,0,0,0,Lt,F,pt)}else i.texImage2D(o.TEXTURE_2D,0,mt,Lt,F,pt);P(b)&&b.mipmapsAutoUpdate===!0&&U(Rt),Tt.__version=Nt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function we(O,b,j){if(b.image.length!==6)return;const Rt=Me(O,b),gt=b.source;i.bindTexture(o.TEXTURE_CUBE_MAP,O.__webglTexture,o.TEXTURE0+j);const Nt=s.get(gt);if(gt.version!==Nt.__version||Rt===!0){i.activeTexture(o.TEXTURE0+j);const Tt=Fe.getPrimaries(Fe.workingColorSpace),ot=b.colorSpace===As?null:Fe.getPrimaries(b.colorSpace),pt=b.colorSpace===As||Tt===ot?o.NONE:o.BROWSER_DEFAULT_WEBGL;i.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);const Lt=b.isCompressedTexture||b.image[0].isCompressedTexture,F=b.image[0]&&b.image[0].isDataTexture,mt=[];for(let Ot=0;Ot<6;Ot++)!Lt&&!F?mt[Ot]=D(b.image[Ot],!0,l.maxCubemapSize):mt[Ot]=F?b.image[Ot].image:b.image[Ot],mt[Ot]=ie(b,mt[Ot]);const dt=mt[0],Dt=c.convert(b.format,b.colorSpace),wt=c.convert(b.type);let Ut=L(b.internalFormat,Dt,wt,b.normalized,b.colorSpace);const Qt=b.isVideoTexture!==!0,ae=Nt.__version===void 0||Rt===!0,At=gt.dataReady;let qt=w(b,dt);kt(o.TEXTURE_CUBE_MAP,b);let ee;if(b.isDepthTexture){if(Ut=E(b.format===ws,b.type),ae)if(Qt)i.texStorage2D(o.TEXTURE_CUBE_MAP,1,Ut,dt.width,dt.height);else for(let Ot=0;Ot<6;Ot++)i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,0,Ut,dt.width,dt.height,0,Dt,wt,null)}else if(Lt){Qt&&ae&&i.texStorage2D(o.TEXTURE_CUBE_MAP,qt,Ut,dt.width,dt.height);for(let Ot=0;Ot<6;Ot++){ee=mt[Ot].mipmaps;for(let _e=0;_e<ee.length;_e++){const Pe=ee[_e];b.format!==ga?Dt!==null?Qt?At&&i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e,0,0,Pe.width,Pe.height,Dt,Pe.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e,Ut,Pe.width,Pe.height,0,Pe.data):ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Qt?At&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e,0,0,Pe.width,Pe.height,Dt,wt,Pe.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e,Ut,Pe.width,Pe.height,0,Dt,wt,Pe.data)}}}else{if(ee=b.mipmaps,Qt&&ae){ee.length>0&&qt++;const Ot=fe(mt[0]);i.texStorage2D(o.TEXTURE_CUBE_MAP,qt,Ut,Ot.width,Ot.height)}for(let Ot=0;Ot<6;Ot++)if(F){Qt?At&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,0,0,0,mt[Ot].width,mt[Ot].height,Dt,wt,mt[Ot].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,0,Ut,mt[Ot].width,mt[Ot].height,0,Dt,wt,mt[Ot].data);for(let _e=0;_e<ee.length;_e++){const xn=ee[_e].image[Ot].image;Qt?At&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e+1,0,0,xn.width,xn.height,Dt,wt,xn.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e+1,Ut,xn.width,xn.height,0,Dt,wt,xn.data)}}else{Qt?At&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,0,0,0,Dt,wt,mt[Ot]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,0,Ut,Dt,wt,mt[Ot]);for(let _e=0;_e<ee.length;_e++){const Pe=ee[_e];Qt?At&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e+1,0,0,Dt,wt,Pe.image[Ot]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Ot,_e+1,Ut,Dt,wt,Pe.image[Ot])}}}P(b)&&b.mipmapsAutoUpdate===!0&&U(o.TEXTURE_CUBE_MAP),Nt.__version=gt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function $t(O,b,j,Rt,gt,Nt){const Tt=c.convert(j.format,j.colorSpace),ot=c.convert(j.type),pt=L(j.internalFormat,Tt,ot,j.normalized,j.colorSpace),Lt=s.get(b),F=s.get(j);if(F.__renderTarget=b,!Lt.__hasExternalTextures){const mt=Math.max(1,b.width>>Nt),dt=Math.max(1,b.height>>Nt);gt===o.TEXTURE_3D||gt===o.TEXTURE_2D_ARRAY?i.texImage3D(gt,Nt,pt,mt,dt,b.depth,0,Tt,ot,null):i.texImage2D(gt,Nt,pt,mt,dt,0,Tt,ot,null)}i.bindFramebuffer(o.FRAMEBUFFER,O),Ct(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Rt,gt,F.__webglTexture,0,oe(b)):(gt===o.TEXTURE_2D||gt>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&gt<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,Rt,gt,F.__webglTexture,Nt),i.bindFramebuffer(o.FRAMEBUFFER,null)}function un(O,b,j){if(o.bindRenderbuffer(o.RENDERBUFFER,O),b.depthBuffer){const Rt=b.depthTexture,gt=Rt&&Rt.isDepthTexture?Rt.type:null,Nt=E(b.stencilBuffer,gt),Tt=b.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;Ct(b)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,oe(b),Nt,b.width,b.height):j?o.renderbufferStorageMultisample(o.RENDERBUFFER,oe(b),Nt,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,Nt,b.width,b.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Tt,o.RENDERBUFFER,O)}else{const Rt=b.textures;for(let gt=0;gt<Rt.length;gt++){const Nt=Rt[gt],Tt=c.convert(Nt.format,Nt.colorSpace),ot=c.convert(Nt.type),pt=L(Nt.internalFormat,Tt,ot,Nt.normalized,Nt.colorSpace);Ct(b)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,oe(b),pt,b.width,b.height):j?o.renderbufferStorageMultisample(o.RENDERBUFFER,oe(b),pt,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,pt,b.width,b.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function en(O,b,j){const Rt=b.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(o.FRAMEBUFFER,O),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const gt=s.get(b.depthTexture);gt.__renderTarget=b;const Nt=Rt?b.depthTexture.image[0]:b.depthTexture.image;(!gt.__webglTexture||Nt.width!==b.width||Nt.height!==b.height)&&(Nt.width=b.width,Nt.height=b.height,b.depthTexture.needsUpdate=!0),Rt?bt(b.depthTexture,0):J(b.depthTexture,0);const Tt=gt.__webglTexture,ot=oe(b),pt=Rt?o.TEXTURE_CUBE_MAP_POSITIVE_X+j:o.TEXTURE_2D,Lt=b.depthTexture.format===ws?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(b.depthTexture.format===Us)Ct(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Lt,pt,Tt,0,ot):o.framebufferTexture2D(o.FRAMEBUFFER,Lt,pt,Tt,0);else if(b.depthTexture.format===ws)Ct(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Lt,pt,Tt,0,ot):o.framebufferTexture2D(o.FRAMEBUFFER,Lt,pt,Tt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Mt(O){const b=s.get(O),j=O.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==O.depthTexture){const Rt=O.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Rt){const gt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Rt.removeEventListener("dispose",gt)};Rt.addEventListener("dispose",gt),b.__depthDisposeCallback=gt}b.__boundDepthTexture=Rt}if(O.depthTexture&&!b.__autoAllocateDepthBuffer)if(j)for(let Rt=0;Rt<6;Rt++)en(b.__webglFramebuffer[Rt],O,Rt);else O.texture.mipmaps.length>0?en(b.__webglFramebuffer[0],O,0):en(b.__webglFramebuffer,O,0);else if(j){b.__webglDepthbuffer=[];for(let Rt=0;Rt<6;Rt++)if(i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer[Rt]),b.__webglDepthbuffer[Rt]===void 0)b.__webglDepthbuffer[Rt]=o.createRenderbuffer(),un(b.__webglDepthbuffer[Rt],O,!1);else{const gt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Nt=b.__webglDepthbuffer[Rt];o.bindRenderbuffer(o.RENDERBUFFER,Nt),o.framebufferRenderbuffer(o.FRAMEBUFFER,gt,o.RENDERBUFFER,Nt)}}else if(O.texture.mipmaps.length>0?i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer[0]):i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=o.createRenderbuffer(),un(b.__webglDepthbuffer,O,!1);else{const gt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Nt=b.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,Nt),o.framebufferRenderbuffer(o.FRAMEBUFFER,gt,o.RENDERBUFFER,Nt)}i.bindFramebuffer(o.FRAMEBUFFER,null)}function ne(O,b,j){const Rt=s.get(O);b!==void 0&&$t(Rt.__webglFramebuffer,O,O.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),j!==void 0&&Mt(O)}function ue(O){const b=O.texture,j=s.get(O),Rt=s.get(b);O.addEventListener("dispose",$),Z(O);const gt=O.textures,Nt=O.isWebGLCubeRenderTarget===!0,Tt=gt.length>1;if(Tt||(Rt.__webglTexture===void 0&&(Rt.__webglTexture=o.createTexture()),Rt.__version=b.version,h.memory.textures++),Nt){j.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(b.mipmaps.length>0){j.__webglFramebuffer[ot]=[];for(let pt=0;pt<b.mipmaps.length;pt++)j.__webglFramebuffer[ot][pt]=o.createFramebuffer()}else j.__webglFramebuffer[ot]=o.createFramebuffer()}else{if(b.mipmaps.length>0){j.__webglFramebuffer=[];for(let ot=0;ot<b.mipmaps.length;ot++)j.__webglFramebuffer[ot]=o.createFramebuffer()}else j.__webglFramebuffer=o.createFramebuffer();if(Tt)for(let ot=0,pt=gt.length;ot<pt;ot++){const Lt=s.get(gt[ot]);Lt.__webglTexture===void 0&&(Lt.__webglTexture=o.createTexture(),h.memory.textures++)}if(O.samples>0&&Ct(O)===!1){j.__webglMultisampledFramebuffer=o.createFramebuffer(),j.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let ot=0;ot<gt.length;ot++){const pt=gt[ot];j.__webglColorRenderbuffer[ot]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,j.__webglColorRenderbuffer[ot]);const Lt=c.convert(pt.format,pt.colorSpace),F=c.convert(pt.type),mt=L(pt.internalFormat,Lt,F,pt.normalized,pt.colorSpace,O.isXRRenderTarget===!0),dt=oe(O);o.renderbufferStorageMultisample(o.RENDERBUFFER,dt,mt,O.width,O.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+ot,o.RENDERBUFFER,j.__webglColorRenderbuffer[ot])}o.bindRenderbuffer(o.RENDERBUFFER,null),O.depthBuffer&&(j.__webglDepthRenderbuffer=o.createRenderbuffer(),un(j.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(Nt){i.bindTexture(o.TEXTURE_CUBE_MAP,Rt.__webglTexture),kt(o.TEXTURE_CUBE_MAP,b);for(let ot=0;ot<6;ot++)if(b.mipmaps.length>0)for(let pt=0;pt<b.mipmaps.length;pt++)$t(j.__webglFramebuffer[ot][pt],O,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+ot,pt);else $t(j.__webglFramebuffer[ot],O,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);P(b)?U(o.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),i.unbindTexture()}else if(Tt){for(let ot=0,pt=gt.length;ot<pt;ot++){const Lt=gt[ot],F=s.get(Lt);let mt=o.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(mt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(mt,F.__webglTexture),kt(mt,Lt),$t(j.__webglFramebuffer,O,Lt,o.COLOR_ATTACHMENT0+ot,mt,0),P(Lt)&&U(mt)}i.unbindTexture()}else{let ot=o.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(ot=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(ot,Rt.__webglTexture),kt(ot,b),b.mipmaps.length>0)for(let pt=0;pt<b.mipmaps.length;pt++)$t(j.__webglFramebuffer[pt],O,b,o.COLOR_ATTACHMENT0,ot,pt);else $t(j.__webglFramebuffer,O,b,o.COLOR_ATTACHMENT0,ot,0);P(b)?U(ot):b.mipmaps.length>0&&o.texParameteri(ot,o.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),i.unbindTexture()}O.depthBuffer&&Mt(O)}function B(O){const b=O.textures;for(let j=0,Rt=b.length;j<Rt;j++){const gt=b[j];if(P(gt)&&gt.mipmapsAutoUpdate===!0){const Nt=I(O),Tt=s.get(gt).__webglTexture;i.bindTexture(Nt,Tt),U(Nt),i.unbindTexture()}}}const Ft=[];function te(O){if(O.samples>0){if(Ct(O)===!1){const b=O.textures,j=O.width,Rt=O.height;let gt=o.COLOR_BUFFER_BIT;const Nt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Tt=s.get(O),ot=b.length>1;if(ot)for(let Lt=0;Lt<b.length;Lt++)i.bindFramebuffer(o.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,Tt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer[0]):i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let Lt=0;Lt<b.length;Lt++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(gt|=o.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(gt|=o.STENCIL_BUFFER_BIT)),ot){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Tt.__webglColorRenderbuffer[Lt]);const F=s.get(b[Lt]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,F,0)}o.blitFramebuffer(0,0,j,Rt,0,0,j,Rt,gt,o.NEAREST),m===!0&&(Ft.length=0,Ft.push(o.COLOR_ATTACHMENT0+Lt),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&Ft.push(Nt),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,Ft))}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),ot)for(let Lt=0;Lt<b.length;Lt++){i.bindFramebuffer(o.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.RENDERBUFFER,Tt.__webglColorRenderbuffer[Lt]);const F=s.get(b[Lt]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,Tt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.TEXTURE_2D,F,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&m){const b=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[b])}}}function oe(O){return Math.min(l.maxSamples,O.samples)}function Ct(O){const b=s.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function he(O){const b=h.render.frame;v.get(O)!==b&&(v.set(O,b),O.update())}function ie(O,b){const j=O.colorSpace,Rt=O.format,gt=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||j!==Kc&&j!==As&&(Fe.getTransfer(j)===$e?(Rt!==ga||gt!==bi)&&ge("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ye("WebGLTextures: Unsupported texture color space:",j)),b}function fe(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(p.width=O.naturalWidth||O.width,p.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(p.width=O.displayWidth,p.height=O.displayHeight):(p.width=O.width,p.height=O.height),p}this.allocateTextureUnit=re,this.resetTextureUnits=ft,this.getTextureUnits=yt,this.setTextureUnits=Wt,this.setTexture2D=J,this.setTexture2DArray=St,this.setTexture3D=Et,this.setTextureCube=bt,this.rebindTextures=ne,this.setupRenderTarget=ue,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=te,this.setupDepthRenderbuffer=Mt,this.setupFrameBufferTexture=$t,this.useMultisampledRTT=Ct,this.dispose=et}function YC(o,e){function i(s,l=As){let c;const h=Fe.getTransfer(l);if(s===bi)return o.UNSIGNED_BYTE;if(s===hm)return o.UNSIGNED_SHORT_4_4_4_4;if(s===dm)return o.UNSIGNED_SHORT_5_5_5_1;if(s===lx)return o.UNSIGNED_INT_5_9_9_9_REV;if(s===ux)return o.UNSIGNED_INT_10F_11F_11F_REV;if(s===rx)return o.BYTE;if(s===ox)return o.SHORT;if(s===zl)return o.UNSIGNED_SHORT;if(s===fm)return o.INT;if(s===va)return o.UNSIGNED_INT;if(s===$i)return o.FLOAT;if(s===Sa)return o.HALF_FLOAT;if(s===cx)return o.ALPHA;if(s===fx)return o.RGB;if(s===ga)return o.RGBA;if(s===Us)return o.DEPTH_COMPONENT;if(s===ws)return o.DEPTH_STENCIL;if(s===pm)return o.RED;if(s===mm)return o.RED_INTEGER;if(s===lr)return o.RG;if(s===gm)return o.RG_INTEGER;if(s===_m)return o.RGBA_INTEGER;if(s===Hc||s===Gc||s===Vc||s===kc)if(h===$e)if(c=e.get("WEBGL_compressed_texture_s3tc_srgb"),c!==null){if(s===Hc)return c.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===Gc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===Vc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===kc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(c=e.get("WEBGL_compressed_texture_s3tc"),c!==null){if(s===Hc)return c.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===Gc)return c.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===Vc)return c.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===kc)return c.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===bp||s===Ap||s===Rp||s===Cp)if(c=e.get("WEBGL_compressed_texture_pvrtc"),c!==null){if(s===bp)return c.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===Ap)return c.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Rp)return c.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Cp)return c.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===wp||s===Dp||s===Np||s===Lp||s===Up||s===Yc||s===Op)if(c=e.get("WEBGL_compressed_texture_etc"),c!==null){if(s===wp||s===Dp)return h===$e?c.COMPRESSED_SRGB8_ETC2:c.COMPRESSED_RGB8_ETC2;if(s===Np)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:c.COMPRESSED_RGBA8_ETC2_EAC;if(s===Lp)return c.COMPRESSED_R11_EAC;if(s===Up)return c.COMPRESSED_SIGNED_R11_EAC;if(s===Yc)return c.COMPRESSED_RG11_EAC;if(s===Op)return c.COMPRESSED_SIGNED_RG11_EAC}else return null;if(s===Pp||s===Ip||s===zp||s===Bp||s===Fp||s===Hp||s===Gp||s===Vp||s===kp||s===Xp||s===Wp||s===qp||s===Yp||s===Zp)if(c=e.get("WEBGL_compressed_texture_astc"),c!==null){if(s===Pp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:c.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===Ip)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:c.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===zp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:c.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===Bp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:c.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===Fp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:c.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Hp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:c.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===Gp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:c.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===Vp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:c.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===kp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:c.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Xp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:c.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===Wp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:c.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===qp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:c.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===Yp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:c.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===Zp)return h===$e?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:c.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===Kp||s===Qp||s===Jp)if(c=e.get("EXT_texture_compression_bptc"),c!==null){if(s===Kp)return h===$e?c.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:c.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===Qp)return c.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===Jp)return c.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===jp||s===$p||s===Zc||s===tm)if(c=e.get("EXT_texture_compression_rgtc"),c!==null){if(s===jp)return c.COMPRESSED_RED_RGTC1_EXT;if(s===$p)return c.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===Zc)return c.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===tm)return c.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===So?o.UNSIGNED_INT_24_8:o[s]!==void 0?o[s]:null}return{convert:i}}const ZC=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,KC=`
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

}`;class QC{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i){if(this.texture===null){const s=new Ax(e.texture);(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,s=new ur({vertexShader:ZC,fragmentShader:KC,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Sn(new Mo(20,20),s)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class JC extends cr{constructor(e,i){super();const s=this;let l=null,c=1,h=null,d="local-floor",m=1,p=null,v=null,g=null,S=null,y=null,T=null;const C=typeof XRWebGLBinding<"u",x=new QC,M={},D=i.getContextAttributes();let P=null,U=null;const I=[],L=[],E=new ke;let w=null,Z=null;const X=new Ti;X.viewport=new pn;const W=new Ti;W.viewport=new pn;const $=[X,W],ht=new ub;let k=null,et=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(N){let J=I[N];return J===void 0&&(J=new Xd,I[N]=J),J.getTargetRaySpace()},this.getControllerGrip=function(N){let J=I[N];return J===void 0&&(J=new Xd,I[N]=J),J.getGripSpace()},this.getHand=function(N){let J=I[N];return J===void 0&&(J=new Xd,I[N]=J),J.getHandSpace()};function q(N){const J=L.indexOf(N.inputSource);if(J===-1)return;const St=I[J];St!==void 0&&(St.update(N.inputSource,N.frame,p||h),St.dispatchEvent({type:N.type,data:N.inputSource}))}function H(){l.removeEventListener("select",q),l.removeEventListener("selectstart",q),l.removeEventListener("selectend",q),l.removeEventListener("squeeze",q),l.removeEventListener("squeezestart",q),l.removeEventListener("squeezeend",q),l.removeEventListener("end",H),l.removeEventListener("inputsourceschange",ct);for(let N=0;N<I.length;N++){const J=L[N];J!==null&&(L[N]=null,I[N].disconnect(J))}k=null,et=null,x.reset();for(const N in M)delete M[N];if(e.setRenderTarget(P),y=null,S=null,g=null,l=null,U=null,re.stop(),s.isPresenting=!1,e.setPixelRatio(w),e.setSize(E.width,E.height,!1),Z!==null){const N=Z.camera;N.fov=Z.fov,N.zoom=Z.zoom,N.updateProjectionMatrix(),Z=null}s.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(N){c=N,s.isPresenting===!0&&ge("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(N){d=N,s.isPresenting===!0&&ge("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return p||h},this.setReferenceSpace=function(N){p=N},this.getBaseLayer=function(){return S!==null?S:y},this.getBinding=function(){return g===null&&C&&(g=new XRWebGLBinding(l,i)),g},this.getFrame=function(){return T},this.getSession=function(){return l},this.setSession=async function(N){if(l=N,l!==null){if(P=e.getRenderTarget(),l.addEventListener("select",q),l.addEventListener("selectstart",q),l.addEventListener("selectend",q),l.addEventListener("squeeze",q),l.addEventListener("squeezestart",q),l.addEventListener("squeezeend",q),l.addEventListener("end",H),l.addEventListener("inputsourceschange",ct),D.xrCompatible!==!0&&await i.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(E),C&&"createProjectionLayer"in XRWebGLBinding.prototype){let St=null,Et=null,bt=null;D.depth&&(bt=D.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,St=D.stencil?ws:Us,Et=D.stencil?So:va);const Vt={colorFormat:i.RGBA8,depthFormat:bt,scaleFactor:c};g=this.getBinding(),S=g.createProjectionLayer(Vt),l.updateRenderState({layers:[S]}),e.setPixelRatio(1),e.setSize(S.textureWidth,S.textureHeight,!1),U=new _a(S.textureWidth,S.textureHeight,{format:ga,type:bi,depthTexture:new xo(S.textureWidth,S.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,St),stencilBuffer:D.stencil,colorSpace:e.outputColorSpace,samples:D.antialias?4:0,resolveDepthBuffer:S.ignoreDepthValues===!1,resolveStencilBuffer:S.ignoreDepthValues===!1,storeMultisampledDepthBuffer:S.ignoreDepthValues===!1,storeMultisampledStencilBuffer:S.ignoreDepthValues===!1})}else{const St={antialias:D.antialias,alpha:!0,depth:D.depth,stencil:D.stencil,framebufferScaleFactor:c};y=new XRWebGLLayer(l,i,St),l.updateRenderState({baseLayer:y}),e.setPixelRatio(1),e.setSize(y.framebufferWidth,y.framebufferHeight,!1),U=new _a(y.framebufferWidth,y.framebufferHeight,{format:ga,type:bi,colorSpace:e.outputColorSpace,stencilBuffer:D.stencil,resolveDepthBuffer:y.ignoreDepthValues===!1,resolveStencilBuffer:y.ignoreDepthValues===!1,storeMultisampledDepthBuffer:y.ignoreDepthValues===!1,storeMultisampledStencilBuffer:y.ignoreDepthValues===!1})}U.isXRRenderTarget=!0,this.setFoveation(m),p=null,h=await l.requestReferenceSpace(d),re.setContext(l),re.start(),s.isPresenting=!0,s.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ct(N){for(let J=0;J<N.removed.length;J++){const St=N.removed[J],Et=L.indexOf(St);Et>=0&&(L[Et]=null,I[Et].disconnect(St))}for(let J=0;J<N.added.length;J++){const St=N.added[J];let Et=L.indexOf(St);if(Et===-1){for(let Vt=0;Vt<I.length;Vt++)if(Vt>=L.length){L.push(St),Et=Vt;break}else if(L[Vt]===null){L[Vt]=St,Et=Vt;break}if(Et===-1)break}const bt=I[Et];bt&&bt.connect(St)}}function it(N,J){J===null?N.matrixWorld.copy(N.matrix):N.matrixWorld.multiplyMatrices(J.matrixWorld,N.matrix),N.matrixWorldInverse.copy(N.matrixWorld).invert()}this.updateCamera=function(N){if(l===null)return;let J=N.near,St=N.far;x.texture!==null&&(x.depthNear>0&&(J=x.depthNear),x.depthFar>0&&(St=x.depthFar)),ht.near=W.near=X.near=J,ht.far=W.far=X.far=St,(k!==ht.near||et!==ht.far)&&(l.updateRenderState({depthNear:ht.near,depthFar:ht.far}),k=ht.near,et=ht.far),ht.layers.mask=N.layers.mask|6,X.layers.mask=ht.layers.mask&-5,W.layers.mask=ht.layers.mask&-3;const Et=N.parent,bt=ht.cameras;it(ht,Et);for(let Vt=0;Vt<bt.length;Vt++)it(bt[Vt],Et);ht.projectionMatrix.copy(X.projectionMatrix),ht.projectionMatrixInverse.copy(X.projectionMatrixInverse),Z===null&&N.isPerspectiveCamera&&(Z={camera:N,fov:N.fov,zoom:N.zoom}),ft(N,ht,Et)};function ft(N,J,St){St===null?N.matrix.copy(J.matrixWorld):(N.matrix.copy(St.matrixWorld),N.matrix.invert(),N.matrix.multiply(J.matrixWorld)),N.matrix.decompose(N.position,N.quaternion,N.scale),N.updateMatrixWorld(!0),N.projectionMatrix.copy(J.projectionMatrix),N.projectionMatrixInverse.copy(J.projectionMatrixInverse),N.isPerspectiveCamera&&(N.fov=nm*2*Math.atan(1/N.projectionMatrix.elements[5]),N.zoom=1)}this.getCamera=function(){return ht},this.getFoveation=function(){if(!(S===null&&y===null))return m},this.setFoveation=function(N){m=N,S!==null&&(S.fixedFoveation=N),y!==null&&y.fixedFoveation!==void 0&&(y.fixedFoveation=N)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(ht)},this.getCameraTexture=function(N){return M[N]};let yt=null;function Wt(N,J){if(v=J.getViewerPose(p||h),T=J,v!==null){const St=v.views;y!==null&&(e.setRenderTargetFramebuffer(U,y.framebuffer),e.setRenderTarget(U));let Et=!1;St.length!==ht.cameras.length&&(ht.cameras.length=0,Et=!0);for(let xt=0;xt<St.length;xt++){const kt=St[xt];let Me=null;if(y!==null)Me=y.getViewport(kt);else{const Xe=g.getViewSubImage(S,kt);Me=Xe.viewport,xt===0&&(e.setRenderTargetTextures(U,Xe.colorTexture,Xe.depthStencilTexture),e.setRenderTarget(U))}let Te=$[xt];Te===void 0&&(Te=new Ti,Te.layers.enable(xt),Te.viewport=new pn,$[xt]=Te),Te.matrix.fromArray(kt.transform.matrix),Te.matrix.decompose(Te.position,Te.quaternion,Te.scale),Te.projectionMatrix.fromArray(kt.projectionMatrix),Te.projectionMatrixInverse.copy(Te.projectionMatrix).invert(),Te.viewport.set(Me.x,Me.y,Me.width,Me.height),xt===0&&(ht.matrix.copy(Te.matrix),ht.matrix.decompose(ht.position,ht.quaternion,ht.scale)),Et===!0&&ht.cameras.push(Te)}const bt=l.enabledFeatures;if(bt&&bt.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&C){g=s.getBinding();const xt=g.getDepthInformation(St[0]);xt&&xt.isValid&&xt.texture&&x.init(xt,l.renderState)}if(bt&&bt.includes("camera-access")&&C){e.state.unbindTexture(),g=s.getBinding();for(let xt=0;xt<St.length;xt++){const kt=St[xt].camera;if(kt){let Me=M[kt];Me||(Me=new Ax,M[kt]=Me);const Te=g.getCameraImage(kt);Me.sourceTexture=Te}}}}for(let St=0;St<I.length;St++){const Et=L[St],bt=I[St];Et!==null&&bt!==void 0&&bt.update(Et,J,p||h)}yt&&yt(N,J),J.detectedPlanes&&s.dispatchEvent({type:"planesdetected",data:J}),T=null}const re=new Nx;re.setAnimationLoop(Wt),this.setAnimationLoop=function(N){yt=N},this.dispose=function(){}}}const jC=new sn,Gx=new xe;Gx.set(-1,0,0,0,1,0,0,0,1);function $C(o,e){function i(x,M){x.matrixAutoUpdate===!0&&x.updateMatrix(),M.value.copy(x.matrix)}function s(x,M){M.color.getRGB(x.fogColor.value,Rx(o)),M.isFog?(x.fogNear.value=M.near,x.fogFar.value=M.far):M.isFogExp2&&(x.fogDensity.value=M.density)}function l(x,M,D,P,U){M.isNodeMaterial?M.uniformsNeedUpdate=!1:M.isMeshBasicMaterial?c(x,M):M.isMeshLambertMaterial?(c(x,M),M.envMap&&(x.envMapIntensity.value=M.envMapIntensity)):M.isMeshToonMaterial?(c(x,M),g(x,M)):M.isMeshPhongMaterial?(c(x,M),v(x,M),M.envMap&&(x.envMapIntensity.value=M.envMapIntensity)):M.isMeshStandardMaterial?(c(x,M),S(x,M),M.isMeshPhysicalMaterial&&y(x,M,U)):M.isMeshMatcapMaterial?(c(x,M),T(x,M)):M.isMeshDepthMaterial?c(x,M):M.isMeshDistanceMaterial?(c(x,M),C(x,M)):M.isMeshNormalMaterial?c(x,M):M.isLineBasicMaterial?(h(x,M),M.isLineDashedMaterial&&d(x,M)):M.isPointsMaterial?m(x,M,D,P):M.isSpriteMaterial?p(x,M):M.isShadowMaterial?(x.color.value.copy(M.color),x.opacity.value=M.opacity):M.isShaderMaterial&&(M.uniformsNeedUpdate=!1)}function c(x,M){x.opacity.value=M.opacity,M.color&&x.diffuse.value.copy(M.color),M.emissive&&x.emissive.value.copy(M.emissive).multiplyScalar(M.emissiveIntensity),M.map&&(x.map.value=M.map,i(M.map,x.mapTransform)),M.alphaMap&&(x.alphaMap.value=M.alphaMap,i(M.alphaMap,x.alphaMapTransform)),M.bumpMap&&(x.bumpMap.value=M.bumpMap,i(M.bumpMap,x.bumpMapTransform),x.bumpScale.value=M.bumpScale,M.side===di&&(x.bumpScale.value*=-1)),M.normalMap&&(x.normalMap.value=M.normalMap,i(M.normalMap,x.normalMapTransform),x.normalScale.value.copy(M.normalScale),M.side===di&&x.normalScale.value.negate()),M.displacementMap&&(x.displacementMap.value=M.displacementMap,i(M.displacementMap,x.displacementMapTransform),x.displacementScale.value=M.displacementScale,x.displacementBias.value=M.displacementBias),M.emissiveMap&&(x.emissiveMap.value=M.emissiveMap,i(M.emissiveMap,x.emissiveMapTransform)),M.specularMap&&(x.specularMap.value=M.specularMap,i(M.specularMap,x.specularMapTransform)),M.alphaTest>0&&(x.alphaTest.value=M.alphaTest);const D=e.get(M),P=D.envMap,U=D.envMapRotation;P&&(x.envMap.value=P,x.envMapRotation.value.setFromMatrix4(jC.makeRotationFromEuler(U)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(Gx),x.reflectivity.value=M.reflectivity,x.ior.value=M.ior,x.refractionRatio.value=M.refractionRatio),M.lightMap&&(x.lightMap.value=M.lightMap,x.lightMapIntensity.value=M.lightMapIntensity,i(M.lightMap,x.lightMapTransform)),M.aoMap&&(x.aoMap.value=M.aoMap,x.aoMapIntensity.value=M.aoMapIntensity,i(M.aoMap,x.aoMapTransform))}function h(x,M){x.diffuse.value.copy(M.color),x.opacity.value=M.opacity,M.map&&(x.map.value=M.map,i(M.map,x.mapTransform))}function d(x,M){x.dashSize.value=M.dashSize,x.totalSize.value=M.dashSize+M.gapSize,x.scale.value=M.scale}function m(x,M,D,P){x.diffuse.value.copy(M.color),x.opacity.value=M.opacity,x.size.value=M.size*D,x.scale.value=P*.5,M.map&&(x.map.value=M.map,i(M.map,x.uvTransform)),M.alphaMap&&(x.alphaMap.value=M.alphaMap,i(M.alphaMap,x.alphaMapTransform)),M.alphaTest>0&&(x.alphaTest.value=M.alphaTest)}function p(x,M){x.diffuse.value.copy(M.color),x.opacity.value=M.opacity,x.rotation.value=M.rotation,M.map&&(x.map.value=M.map,i(M.map,x.mapTransform)),M.alphaMap&&(x.alphaMap.value=M.alphaMap,i(M.alphaMap,x.alphaMapTransform)),M.alphaTest>0&&(x.alphaTest.value=M.alphaTest)}function v(x,M){x.specular.value.copy(M.specular),x.shininess.value=Math.max(M.shininess,1e-4)}function g(x,M){M.gradientMap&&(x.gradientMap.value=M.gradientMap)}function S(x,M){x.metalness.value=M.metalness,M.metalnessMap&&(x.metalnessMap.value=M.metalnessMap,i(M.metalnessMap,x.metalnessMapTransform)),x.roughness.value=M.roughness,M.roughnessMap&&(x.roughnessMap.value=M.roughnessMap,i(M.roughnessMap,x.roughnessMapTransform)),M.envMap&&(x.envMapIntensity.value=M.envMapIntensity)}function y(x,M,D){x.ior.value=M.ior,M.diffuseRoughness>0&&(x.diffuseRoughness.value=M.diffuseRoughness,M.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=M.diffuseRoughnessMap,i(M.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),M.sheen>0&&(x.sheenColor.value.copy(M.sheenColor).multiplyScalar(M.sheen),x.sheenRoughness.value=M.sheenRoughness,M.sheenColorMap&&(x.sheenColorMap.value=M.sheenColorMap,i(M.sheenColorMap,x.sheenColorMapTransform)),M.sheenRoughnessMap&&(x.sheenRoughnessMap.value=M.sheenRoughnessMap,i(M.sheenRoughnessMap,x.sheenRoughnessMapTransform))),M.clearcoat>0&&(x.clearcoat.value=M.clearcoat,x.clearcoatRoughness.value=M.clearcoatRoughness,M.clearcoatMap&&(x.clearcoatMap.value=M.clearcoatMap,i(M.clearcoatMap,x.clearcoatMapTransform)),M.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=M.clearcoatRoughnessMap,i(M.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),M.clearcoatNormalMap&&(x.clearcoatNormalMap.value=M.clearcoatNormalMap,i(M.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(M.clearcoatNormalScale),M.side===di&&x.clearcoatNormalScale.value.negate())),M.dispersion>0&&(x.dispersion.value=M.dispersion),M.retroreflectivity>0&&(x.retroreflectivity.value=M.retroreflectivity),M.iridescence>0&&(x.iridescence.value=M.iridescence,x.iridescenceIOR.value=M.iridescenceIOR,x.iridescenceThicknessMinimum.value=M.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=M.iridescenceThicknessMaximum,M.iridescenceMap&&(x.iridescenceMap.value=M.iridescenceMap,i(M.iridescenceMap,x.iridescenceMapTransform)),M.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=M.iridescenceThicknessMap,i(M.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),M.transmission>0&&(x.transmission.value=M.transmission,x.transmissionSamplerMap.value=D.texture,x.transmissionSamplerSize.value.set(D.width,D.height),M.transmissionMap&&(x.transmissionMap.value=M.transmissionMap,i(M.transmissionMap,x.transmissionMapTransform)),x.thickness.value=M.thickness,M.thicknessMap&&(x.thicknessMap.value=M.thicknessMap,i(M.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=M.attenuationDistance,x.attenuationColor.value.copy(M.attenuationColor)),M.anisotropy>0&&(x.anisotropyVector.value.set(M.anisotropy*Math.cos(M.anisotropyRotation),M.anisotropy*Math.sin(M.anisotropyRotation)),M.anisotropyMap&&(x.anisotropyMap.value=M.anisotropyMap,i(M.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=M.specularIntensity,x.specularColor.value.copy(M.specularColor),M.specularColorMap&&(x.specularColorMap.value=M.specularColorMap,i(M.specularColorMap,x.specularColorMapTransform)),M.specularIntensityMap&&(x.specularIntensityMap.value=M.specularIntensityMap,i(M.specularIntensityMap,x.specularIntensityMapTransform))}function T(x,M){M.matcap&&(x.matcap.value=M.matcap)}function C(x,M){const D=e.get(M).light;x.referencePosition.value.setFromMatrixPosition(D.matrixWorld),x.nearDistance.value=D.shadow.camera.near,x.farDistance.value=D.shadow.camera.far}return{refreshFogUniforms:s,refreshMaterialUniforms:l}}function t3(o,e,i,s){let l={},c={};function h(D,P){const U=P.program;s.uniformBlockBinding(D,U,l[D.id])}function d(D,P){let U=l[D.id];U===void 0&&(T(D),U=m(D),l[D.id]=U,D.addEventListener("dispose",x));const I=P.program;s.updateUBOMapping(D,I);const L=e.render.frame;c[D.id]!==L&&(p(D),c[D.id]=L)}function m(D){const P=o.createBuffer(),U=D.__size,I=D.usage;return o.bindBuffer(o.UNIFORM_BUFFER,P),o.bufferData(o.UNIFORM_BUFFER,U,I),o.bindBuffer(o.UNIFORM_BUFFER,null),P}function p(D){const P=l[D.id],U=D.uniforms,I=D.__cache;o.bindBuffer(o.UNIFORM_BUFFER,P);for(let L=0,E=U.length;L<E;L++){const w=U[L];if(Array.isArray(w))for(let Z=0,X=w.length;Z<X;Z++)v(w[Z],L,Z,I);else v(w,L,0,I)}o.bindBuffer(o.UNIFORM_BUFFER,null)}function v(D,P,U,I){if(S(D,P,U,I)===!0){const L=D.__offset,E=D.value;if(Array.isArray(E)){let w=0;for(let Z=0;Z<E.length;Z++){const X=E[Z],W=C(X,!0);g(X,D.__data,w),w+=W.storage/Float32Array.BYTES_PER_ELEMENT}}else g(E,D.__data,0);o.bufferSubData(o.UNIFORM_BUFFER,L,D.__data)}}function g(D,P,U){typeof D=="number"||typeof D=="boolean"?P[U]=D:D.isMatrix3?(P[U]=D.elements[0],P[U+1]=D.elements[1],P[U+2]=D.elements[2],P[U+3]=0,P[U+4]=D.elements[3],P[U+5]=D.elements[4],P[U+6]=D.elements[5],P[U+7]=0,P[U+8]=D.elements[6],P[U+9]=D.elements[7],P[U+10]=D.elements[8],P[U+11]=0):ArrayBuffer.isView(D)?P.set(D.subarray(0,P.length-U),U):D.toArray(P,U)}function S(D,P,U,I){const L=D.value,E=P+"_"+U;if(Array.isArray(L)){I[E]===void 0&&(I[E]=[]);const w=I[E];let Z=!1;for(let X=0;X<L.length;X++)y(L[X],w,X)===!0&&(Z=!0);return Z}return y(L,I,E)}function y(D,P,U){if(P[U]===void 0)return typeof D=="number"||typeof D=="boolean"?P[U]=D:ArrayBuffer.isView(D)?P[U]=D.slice():P[U]=D.clone(),!0;{const I=P[U];if(typeof D=="number"||typeof D=="boolean"){if(I!==D)return P[U]=D,!0}else{if(ArrayBuffer.isView(D))return!0;if(I.equals(D)===!1)return I.copy(D),!0}}return!1}function T(D){const P=D.uniforms;let U=0;const I=16;for(let E=0,w=P.length;E<w;E++){const Z=Array.isArray(P[E])?P[E]:[P[E]];for(let X=0,W=Z.length;X<W;X++){const $=Z[X],ht=Array.isArray($.value)?$.value:[$.value],k=Array.isArray(P[E])||Array.isArray($.value);let et=U;for(let H=0,ct=ht.length;H<ct;H++){const it=ht[H],ft=C(it,k),yt=U%I,Wt=yt%ft.boundary,re=yt+Wt;U+=Wt,re!==0&&I-re<ft.storage&&(U+=I-re),H===0&&(et=U),U+=ft.storage}const q=$.type==="int"?Int32Array:$.type==="uint"?Uint32Array:Float32Array;$.__data=new q((U-et)/Float32Array.BYTES_PER_ELEMENT),$.__offset=et}}const L=U%I;return L>0&&(U+=I-L),D.__size=U,D.__cache={},this}function C(D,P){const U={boundary:0,storage:0};return typeof D=="number"||typeof D=="boolean"?(U.boundary=4,U.storage=4):D.isVector2?(U.boundary=8,U.storage=8):D.isVector3||D.isColor?(U.boundary=16,U.storage=12):D.isVector4?(U.boundary=16,U.storage=16):D.isMatrix3?(U.boundary=16,U.storage=48):D.isMatrix4?(U.boundary=16,U.storage=64):D.isTexture?ge("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(D)?(U.boundary=16,U.storage=D.byteLength):ge("WebGLRenderer: Unsupported uniform value type.",D),P===!0&&(U.boundary=16,U.storage=Math.ceil(U.storage/16)*16),U}function x(D){const P=D.target;P.removeEventListener("dispose",x),o.deleteBuffer(l[P.id]),delete l[P.id],delete c[P.id]}function M(){for(const D in l)o.deleteBuffer(l[D]);l={},c={}}return{bind:h,update:d,dispose:M}}const e3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let pa=null;function n3(){return pa===null&&(pa=new yx(e3,16,16,lr,Sa),pa.name="DFG_LUT",pa.minFilter=hi,pa.magFilter=hi,pa.wrapS=Ga,pa.wrapT=Ga,pa.generateMipmaps=!1,pa.needsUpdate=!0),pa}class Vx{constructor(e={}){const{canvas:i=_T(),context:s=null,depth:l=!0,stencil:c=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:m=!0,preserveDrawingBuffer:p=!1,powerPreference:v="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:S=!1,outputBufferType:y=bi}=e;this.isWebGLRenderer=!0;let T;if(s!==null){if(typeof WebGLRenderingContext<"u"&&s instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");T=s.getContextAttributes().alpha}else T=h;const C=y,x=new Set([_m,gm,mm]),M=new Set([bi,va,zl,So,hm,dm]),D=new Uint32Array(4),P=new Int32Array(4),U={textures:[],min:[],max:[],resolution:[]};let I=null,L=null;const E=[],w=[];let Z=null;this.domElement=i,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Va,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const X=this;let W=!1,$=null,ht=null,k=null,et=null;this._outputColorSpace=fi;let q=0,H=0,ct=null,it=-1,ft=null;const yt=new pn,Wt=new pn;let re=null;const N=new Re(0);let J=0,St=i.width,Et=i.height,bt=1,Vt=null,ce=null;const xt=new pn(0,0,St,Et),kt=new pn(0,0,St,Et);let Me=!1;const Te=new Hl,Xe=new ym;let Le=!1,we=!1;const $t=new sn,un=new rt,en=new pn,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ne=!1;function ue(){return ct===null?bt:1}let B=s;function Ft(R,G){return i.getContext(R,G)}let te,oe,Ct,he,ie,fe,O,b,j,Rt,gt,Nt,Tt,ot,pt,Lt,F,mt,dt,Dt,wt,Ut,Qt;try{const R={alpha:!0,depth:l,stencil:c,antialias:d,premultipliedAlpha:m,preserveDrawingBuffer:p,powerPreference:v,failIfMajorPerformanceCaveat:g};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${um}`),i.addEventListener("webglcontextlost",qt,!1),i.addEventListener("webglcontextrestored",ee,!1),i.addEventListener("webglcontextcreationerror",Ot,!1),B===null){const G="webgl2";if(B=Ft(G,R),B===null)throw Ft(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(R){throw i.removeEventListener("webglcontextlost",qt,!1),i.removeEventListener("webglcontextrestored",ee,!1),i.removeEventListener("webglcontextcreationerror",Ot,!1),Ye("WebGLRenderer: "+R.message),R}function ae(){te=new rR(B),te.init(),wt=new YC(B,te),oe=new KA(B,te,e,wt),Ct=new WC(B,te),oe.reversedDepthBuffer&&S&&Ct.buffers.depth.setReversed(!0),ht=B.createFramebuffer(),k=B.createFramebuffer(),et=B.createFramebuffer(),he=new uR(B),ie=new NC,fe=new qC(B,te,Ct,ie,oe,wt,he),O=new sR(X),b=new fb(B),Ut=new YA(B,b),j=new oR(B,b,he,Ut),Rt=new fR(B,j,b,Ut,he),mt=new cR(B,oe,fe),pt=new QA(ie),gt=new DC(X,O,te,oe,Ut,pt),Nt=new $C(X,ie),Tt=new UC,ot=new FC(te),F=new qA(X,O,Ct,Rt,T,m),Lt=new XC(X,Rt,oe),Qt=new t3(B,he,oe,Ct),dt=new ZA(B,te,he),Dt=new lR(B,te,he),he.programs=gt.programs,X.capabilities=oe,X.extensions=te,X.properties=ie,X.renderLists=Tt,X.shadowMap=Lt,X.state=Ct,X.info=he}C!==bi&&(Z=new dR(C,i.width,i.height,d,l,c));const At=new JC(X,B);this.xr=At,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const R=te.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=te.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return bt},this.setPixelRatio=function(R){R!==void 0&&(bt=R,this.setSize(St,Et,!1))},this.getSize=function(R){return R.set(St,Et)},this.setSize=function(R,G,ut=!0){if(At.isPresenting){ge("WebGLRenderer: Can't change size while VR device is presenting.");return}St=R,Et=G,i.width=Math.floor(R*bt),i.height=Math.floor(G*bt),ut===!0&&(i.style.width=R+"px",i.style.height=G+"px"),Z!==null&&Z.setSize(i.width,i.height),this.setViewport(0,0,R,G)},this.getDrawingBufferSize=function(R){return R.set(St*bt,Et*bt).floor()},this.setDrawingBufferSize=function(R,G,ut){St=R,Et=G,bt=ut,i.width=Math.floor(R*ut),i.height=Math.floor(G*ut),this.setViewport(0,0,R,G)},this.setEffects=function(R){if(C===bi){Ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let G=0;G<R.length;G++)if(R[G].isOutputPass===!0){ge("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}Z.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(yt)},this.getViewport=function(R){return R.copy(xt)},this.setViewport=function(R,G,ut,nt){R.isVector4?xt.set(R.x,R.y,R.z,R.w):xt.set(R,G,ut,nt),Ct.viewport(yt.copy(xt).multiplyScalar(ue()).round())},this.getScissor=function(R){return R.copy(kt)},this.setScissor=function(R,G,ut,nt){R.isVector4?kt.set(R.x,R.y,R.z,R.w):kt.set(R,G,ut,nt),Ct.scissor(Wt.copy(kt).multiplyScalar(ue()).round())},this.getScissorTest=function(){return Me},this.setScissorTest=function(R){Ct.setScissorTest(Me=R)},this.setOpaqueSort=function(R){Vt=R},this.setTransparentSort=function(R){ce=R},this.getClearColor=function(R){return R.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(R=!0,G=!0,ut=!0){let nt=0;if(R){let at=!1;if(ct!==null){const It=ct.texture.format;at=x.has(It)}if(at){const It=ct.texture.type,Yt=M.has(It),zt=F.getClearColor(),Ht=F.getClearAlpha(),Kt=zt.r,de=zt.g,ye=zt.b;Yt?(D[0]=Kt,D[1]=de,D[2]=ye,D[3]=Ht,B.clearBufferuiv(B.COLOR,0,D)):(P[0]=Kt,P[1]=de,P[2]=ye,P[3]=Ht,B.clearBufferiv(B.COLOR,0,P))}else nt|=B.COLOR_BUFFER_BIT}G&&(nt|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ut&&(nt|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),nt!==0&&B.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),$=R},this.dispose=function(){i.removeEventListener("webglcontextlost",qt,!1),i.removeEventListener("webglcontextrestored",ee,!1),i.removeEventListener("webglcontextcreationerror",Ot,!1),F.dispose(),Tt.dispose(),ot.dispose(),fe.dispose(),ie.dispose(),O.dispose(),Rt.dispose(),j.dispose(),Ut.dispose(),Qt.dispose(),gt.dispose(),At.dispose(),At.removeEventListener("sessionstart",Gi),At.removeEventListener("sessionend",Wa),Ai.stop()};function qt(R){R.preventDefault(),Kv("WebGLRenderer: Context Lost."),W=!0}function ee(){Kv("WebGLRenderer: Context Restored."),W=!1;const R=he.autoReset,G=Lt.enabled,ut=Lt.autoUpdate,nt=Lt.needsUpdate,at=Lt.type;ae(),he.autoReset=R,Lt.enabled=G,Lt.autoUpdate=ut,Lt.needsUpdate=nt,Lt.type=at}function Ot(R){Ye("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function _e(R){const G=R.target;G.removeEventListener("dispose",_e),Pe(G)}function Pe(R){xn(R),ie.remove(R)}function xn(R){const G=ie.get(R).programs;G!==void 0&&(G.forEach(function(ut){gt.releaseProgram(ut)}),R.isShaderMaterial&&gt.releaseShaderCache(R))}this.renderBufferDirect=function(R,G,ut,nt,at,It){G===null&&(G=Mt);const Yt=at.isMesh&&at.matrixWorld.determinantAffine()<0,zt=kl(R,G,ut,nt,at);Ct.setMaterial(nt,Yt);let Ht=ut.index,Kt=1;if(nt.wireframe===!0){if(Ht=j.getWireframeAttribute(ut),Ht===void 0)return;Kt=2}const de=ut.drawRange,ye=ut.attributes.position;let Bt=de.start*Kt,De=(de.start+de.count)*Kt;It!==null&&(Bt=Math.max(Bt,It.start*Kt),De=Math.min(De,(It.start+It.count)*Kt)),Ht!==null?(Bt=Math.max(Bt,0),De=Math.min(De,Ht.count)):ye!=null&&(Bt=Math.max(Bt,0),De=Math.min(De,ye.count));const fn=De-Bt;if(fn<0||fn===1/0)return;Ut.setup(at,nt,zt,ut,Ht);let Ke,Be=dt;if(Ht!==null&&(Ke=b.get(Ht),Be=Dt,Be.setIndex(Ke)),at.isMesh)nt.wireframe===!0?(Ct.setLineWidth(nt.wireframeLinewidth*ue()),Be.setMode(B.LINES)):Be.setMode(B.TRIANGLES);else if(at.isLine){let hn=nt.linewidth;hn===void 0&&(hn=1),Ct.setLineWidth(hn*ue()),at.isLineSegments?Be.setMode(B.LINES):at.isLineLoop?Be.setMode(B.LINE_LOOP):Be.setMode(B.LINE_STRIP)}else at.isPoints?Be.setMode(B.POINTS):at.isSprite&&Be.setMode(B.TRIANGLES);if(at.isBatchedMesh)if(te.get("WEBGL_multi_draw"))Be.renderMultiDraw(at._multiDrawStarts,at._multiDrawCounts,at._multiDrawCount);else{const hn=at._multiDrawStarts,Jt=at._multiDrawCounts,Nn=at._multiDrawCount,Ge=Ht?b.get(Ht).bytesPerElement:1,ya=ie.get(nt).currentProgram.getUniforms();for(let me=0;me<Nn;me++)ya.setValue(B,"_gl_DrawID",me),Be.render(hn[me]/Ge,Jt[me])}else if(at.isInstancedMesh)Be.renderInstances(Bt,fn,at.count);else if(ut.isInstancedBufferGeometry){const hn=ut._maxInstanceCount!==void 0?ut._maxInstanceCount:1/0,Jt=Math.min(ut.instanceCount,hn);Be.renderInstances(Bt,fn,Jt)}else Be.render(Bt,fn)};function ai(R,G,ut,nt){$!==null&&R.isNodeMaterial&&$.setObject(nt,R),Le===!0&&pt.setState(R,ut,!1),R.transparent===!0&&R.side===Fi&&R.forceSinglePass===!1?(R.side=di,R.needsUpdate=!0,Ya(R,G,nt),R.side=Ls,R.needsUpdate=!0,Ya(R,G,nt),R.side=Fi):Ya(R,G,nt)}this.compile=function(R,G,ut=null){ut===null&&(ut=R),$!==null&&$.renderStart(R,G,ut),L=ot.get(ut),L.init(G),w.push(L),ut.traverseVisible(function(at){at.isLight&&at.layers.test(G.layers)&&(L.pushLight(at),at.castShadow&&L.pushShadow(at))}),R!==ut&&R.traverseVisible(function(at){at.isLight&&at.layers.test(G.layers)&&(L.pushLight(at),at.castShadow&&L.pushShadow(at))}),L.setupLights(),$!==null&&$.updateLights(L.state.lightsArray),we=this.localClippingEnabled,Le=pt.init(this.clippingPlanes,we),Le===!0&&pt.setGlobalState(this.clippingPlanes,G),$!==null&&Lt.render(L.state.shadowsArray,ut,G);const nt=new Set;return R.traverse(function(at){if(!(at.isMesh||at.isPoints||at.isLine||at.isSprite))return;const It=at.material;if(It)if(Array.isArray(It))for(let Yt=0;Yt<It.length;Yt++){const zt=It[Yt];ai(zt,ut,G,at),nt.add(zt)}else ai(It,ut,G,at),nt.add(It)}),L=w.pop(),$!==null&&$.renderEnd(),nt},this.compileAsync=function(R,G,ut=null){const nt=this.compile(R,G,ut);return new Promise(at=>{function It(){if(nt.forEach(function(Yt){const Ht=ie.get(Yt).currentProgram;(Ht===void 0||Ht.isReady())&&nt.delete(Yt)}),nt.size===0){at(R);return}setTimeout(It,10)}te.get("KHR_parallel_shader_compile")!==null?It():setTimeout(It,10)})};let qn=null;function ea(R){qn&&qn(R)}function Gi(){Ai.stop()}function Wa(){Ai.start()}const Ai=new Nx;Ai.setAnimationLoop(ea),typeof self<"u"&&Ai.setContext(self),this.setAnimationLoop=function(R){qn=R,At.setAnimationLoop(R),R===null?Ai.stop():Ai.start()},At.addEventListener("sessionstart",Gi),At.addEventListener("sessionend",Wa),this.render=function(R,G){if(G!==void 0&&G.isCamera!==!0){Ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(W===!0)return;$!==null&&$.renderStart(R,G);const ut=At.enabled===!0&&At.isPresenting===!0,nt=Z!==null&&(ct===null||ut)&&Z.begin(X,ct);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),At.enabled===!0&&At.isPresenting===!0&&(Z===null||Z.isCompositing()===!1)&&(At.cameraAutoUpdate===!0&&At.updateCamera(G),G=At.getCamera()),R.isScene===!0&&R.onBeforeRender(X,R,G,ct),L=ot.get(R,w.length),L.init(G),L.state.textureUnits=fe.getTextureUnits(),w.push(L),$t.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),G.isArrayCamera?Xe.setFromArrayCamera(G):Te.setFromProjectionMatrix($t,ta,G.reversedDepth),we=this.localClippingEnabled,Le=pt.init(this.clippingPlanes,we),I=Tt.get(R,E.length),I.init(),E.push(I),this.info.render.frame++,At.enabled===!0&&At.isPresenting===!0){const Yt=X.xr.getDepthSensingMesh();Yt!==null&&qa(Yt,G,-1/0,X.sortObjects)}qa(R,G,0,X.sortObjects),I.finish(),$!==null&&$.updateLights(L.state.lightsArray),X.sortObjects===!0&&I.sort(Vt,ce),ne=At.enabled===!1||At.isPresenting===!1||At.hasDepthSensing()===!1,ne&&F.addToRenderList(I,R),this.info.autoReset===!0&&this.info.reset(),Le===!0&&pt.beginShadows();const at=L.state.shadowsArray;if(Lt.render(at,R,G),Le===!0&&pt.endShadows(),(nt&&Z.hasRenderPass())===!1){const Yt=I.opaque,zt=I.transmissive;if(L.setupLights(),G.isArrayCamera){const Ht=G.cameras;if(zt.length>0)for(let Kt=0,de=Ht.length;Kt<de;Kt++){const ye=Ht[Kt];Vi(Yt,zt,R,ye)}ne&&F.render(R);for(let Kt=0,de=Ht.length;Kt<de;Kt++){const ye=Ht[Kt];Ma(I,R,ye,ye.viewport)}}else zt.length>0&&Vi(Yt,zt,R,G),ne&&F.render(R),Ma(I,R,G)}ct!==null&&H===0&&(fe.updateMultisampleRenderTarget(ct),fe.updateRenderTargetMipmap(ct)),nt&&Z.end(X),R.isScene===!0&&R.onAfterRender(X,R,G),Ut.resetDefaultState(),it=-1,ft=null,w.pop(),w.length>0?(L=w[w.length-1],fe.setTextureUnits(L.state.textureUnits),Le===!0&&pt.setGlobalState(X.clippingPlanes,L.state.camera)):L=null,E.pop(),E.length>0?I=E[E.length-1]:I=null,$!==null&&$.renderEnd()};function qa(R,G,ut,nt){if(R.visible===!1)return;if(R.layers.test(G.layers)){if(R.isGroup)ut=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(G);else if(R.isLight)L.pushLight(R),R.castShadow&&L.pushShadow(R);else if(R.isSprite){const Yt=G.isArrayCamera?Xe:Te;if(!R.frustumCulled||R.intersectsFrustum(Yt)){nt&&en.setFromMatrixPosition(R.matrixWorld).applyMatrix4($t);const zt=Rt.update(R),Ht=R.material;Ht.visible&&I.push(R,zt,Ht,ut,en.z,null,G)}}else if(R.isMesh||R.isLine||R.isPoints){const Yt=G.isArrayCamera?Xe:Te;if(!R.frustumCulled||R.intersectsFrustum(Yt)){const zt=Rt.update(R),Ht=R.material;if(nt&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),en.copy(R.boundingSphere.center)):(zt.boundingSphere===null&&zt.computeBoundingSphere(),en.copy(zt.boundingSphere.center)),en.applyMatrix4(R.matrixWorld).applyMatrix4($t)),Array.isArray(Ht)){const Kt=zt.groups;for(let de=0,ye=Kt.length;de<ye;de++){const Bt=Kt[de],De=Ht[Bt.materialIndex];De&&De.visible&&I.push(R,zt,De,ut,en.z,Bt,G)}}else Ht.visible&&I.push(R,zt,Ht,ut,en.z,null,G)}}}const It=R.children;for(let Yt=0,zt=It.length;Yt<zt;Yt++)qa(It[Yt],G,ut,nt)}function Ma(R,G,ut,nt){const{opaque:at,transmissive:It,transparent:Yt}=R;L.setupLightsView(ut),Le===!0&&pt.setGlobalState(X.clippingPlanes,ut),nt&&Ct.viewport(yt.copy(nt)),at.length>0&&hr(at,G,ut),It.length>0&&hr(It,G,ut),Yt.length>0&&hr(Yt,G,ut),Ct.buffers.depth.setTest(!0),Ct.buffers.depth.setMask(!0),Ct.buffers.color.setMask(!0),Ct.setPolygonOffset(!1)}function Vi(R,G,ut,nt){if((ut.isScene===!0?ut.overrideMaterial:null)!==null)return;if(L.state.transmissionRenderTarget[nt.id]===void 0){const Bt=te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float");L.state.transmissionRenderTarget[nt.id]=new _a(1,1,{generateMipmaps:!0,type:Bt?Sa:bi,minFilter:Cs,samples:Math.max(4,oe.samples),stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Fe.workingColorSpace})}const It=L.state.transmissionRenderTarget[nt.id],Yt=nt.viewport||yt;It.setSize(Yt.z*X.transmissionResolutionScale,Yt.w*X.transmissionResolutionScale);const zt=X.getRenderTarget(),Ht=X.getActiveCubeFace(),Kt=X.getActiveMipmapLevel();X.setRenderTarget(It),X.getClearColor(N),J=X.getClearAlpha(),J<1&&X.setClearColor(16777215,.5),X.clear(),ne&&F.render(ut);const de=X.toneMapping;X.toneMapping=Va;const ye=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),L.setupLightsView(nt),Le===!0&&pt.setGlobalState(X.clippingPlanes,nt),hr(R,ut,nt),fe.updateMultisampleRenderTarget(It),fe.updateRenderTargetMipmap(It),te.has("WEBGL_multisampled_render_to_texture")===!1){let Bt=!1;for(let De=0,fn=G.length;De<fn;De++){const Ke=G[De],{object:Be,geometry:hn,material:Jt,group:Nn}=Ke;if(Jt.side===Fi&&Be.layers.test(nt.layers)){const Ge=Jt.side;Jt.side=di,Jt.needsUpdate=!0,Ro(Be,ut,nt,hn,Jt,Nn),Jt.side=Ge,Jt.needsUpdate=!0,Bt=!0}}Bt===!0&&(fe.updateMultisampleRenderTarget(It),fe.updateRenderTargetMipmap(It))}X.setRenderTarget(zt,Ht,Kt),X.setClearColor(N,J),ye!==void 0&&(nt.viewport=ye),X.toneMapping=de}function hr(R,G,ut){const nt=G.isScene===!0?G.overrideMaterial:null;for(let at=0,It=R.length;at<It;at++){const Yt=R[at],{object:zt,geometry:Ht,group:Kt}=Yt;let de=Yt.material;de.allowOverride===!0&&nt!==null&&(de=nt),zt.layers.test(ut.layers)&&Ro(zt,G,ut,Ht,de,Kt)}}function Ro(R,G,ut,nt,at,It){$!==null&&at.isNodeMaterial&&$.setObject(R,at),R.onBeforeRender(X,G,ut,nt,at,It),R.modelViewMatrix.multiplyMatrices(ut.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),at.onBeforeRender(X,G,ut,nt,R,It),at.transparent===!0&&at.side===Fi&&at.forceSinglePass===!1?(at.side=di,at.needsUpdate=!0,X.renderBufferDirect(ut,G,nt,at,R,It),at.side=Ls,at.needsUpdate=!0,X.renderBufferDirect(ut,G,nt,at,R,It),at.side=Fi):X.renderBufferDirect(ut,G,nt,at,R,It),R.onAfterRender(X,G,ut,nt,at,It)}function Co(R){let G=0;for(const ut of R)ut.texture!==null&&G++;return G}function Ya(R,G,ut){G.isScene!==!0&&(G=Mt);const nt=ie.get(R),at=L.state.lights,It=L.state.shadowsArray,Yt=at.state.version,zt=gt.getParameters(R,at.state,It,G,ut,L.state.lightProbeGridArray),Ht=gt.getProgramCacheKey(zt);let Kt=nt.programs;nt.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?G.environment:null,nt.fog=G.fog;const de=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;nt.envMap=O.get(R.envMap||nt.environment,de),nt.envMapRotation=nt.environment!==null&&R.envMap===null?G.environmentRotation:R.envMapRotation,Kt===void 0&&(R.addEventListener("dispose",_e),Kt=new Map,nt.programs=Kt,nt.programVariants=new Map);let ye=Kt.get(Ht);if(ye!==void 0){if(nt.currentProgram===ye&&nt.lightsStateVersion===Yt)return Do(R,zt),ye}else zt.uniforms=gt.getUniforms(R),$!==null&&R.isNodeMaterial&&$.build(R,ut,zt),R.onBeforeCompile(zt,X),ye=gt.acquireProgram(zt,Ht),Kt.set(Ht,ye),nt.uniforms=zt.uniforms;const Bt=nt.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Bt.clippingPlanes=pt.uniform),Do(R,zt),nt.needsLights=An(R),nt.lightsStateVersion=Yt,nt.needsLights&&(Bt.ambientLightColor.value=at.state.ambient,Bt.lightProbe.value=at.state.probe,Bt.sunLights.value=at.state.sun,Bt.sunLightShadows.value=at.state.sunShadow,Bt.directionalLights.value=at.state.directional,Bt.directionalLightShadows.value=at.state.directionalShadow,Bt.spotLights.value=at.state.spot,Bt.spotLightShadows.value=at.state.spotShadow,Bt.rectAreaLights.value=at.state.rectArea,Bt.ltc_1.value=at.state.rectAreaLTC1,Bt.ltc_2.value=at.state.rectAreaLTC2,Bt.pointLights.value=at.state.point,Bt.pointLightShadows.value=at.state.pointShadow,Bt.hemisphereLights.value=at.state.hemi,Bt.sunShadowMatrix.value=at.state.sunShadowMatrix,Bt.sunShadowCascade.value=at.state.sunShadowCascade,Bt.directionalShadowMatrix.value=at.state.directionalShadowMatrix,Bt.spotLightMatrix.value=at.state.spotLightMatrix,Bt.spotLightMap.value=at.state.spotLightMap,Bt.pointShadowMatrix.value=at.state.pointShadowMatrix),nt.numLightProbeGrids=Co(L.state.lightProbeGridArray),nt.currentProgram=ye,nt.uniformsList=null,ye}function wo(R,G,ut,nt,at){const It=ie.get(R),Yt=It.currentProgram.id+","+nt+","+at;let zt=It.programVariants.get(Yt);return zt===void 0?(zt=Ya(R,G,ut),It.programVariants.set(Yt,zt)):(It.currentProgram=zt,It.uniformsList=null,It.outputColorSpace=nt,It.toneMapping=at),zt}function dr(R){if(R.uniformsList===null){const G=R.currentProgram.getUniforms();R.uniformsList=qc.seqWithValue(G.seq,R.uniforms)}return R.uniformsList}function Do(R,G){const ut=ie.get(R);ut.outputColorSpace=G.outputColorSpace,ut.batching=G.batching,ut.batchingColor=G.batchingColor,ut.instancing=G.instancing,ut.instancingColor=G.instancingColor,ut.instancingMorph=G.instancingMorph,ut.skinning=G.skinning,ut.morphTargets=G.morphTargets,ut.morphNormals=G.morphNormals,ut.morphColors=G.morphColors,ut.morphTargetsCount=G.morphTargetsCount,ut.numClippingPlanes=G.numClippingPlanes,ut.numIntersection=G.numClipIntersection,ut.vertexAlphas=G.vertexAlphas,ut.vertexTangents=G.vertexTangents,ut.toneMapping=G.toneMapping}function kl(R,G,ut,nt,at){G.isScene!==!0&&(G=Mt),fe.resetTextureUnits();const It=G.fog,Yt=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial?G.environment:null,zt=ct===null?X.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:Fe.workingColorSpace,Ht=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial&&!nt.envMap||nt.isMeshPhongMaterial&&!nt.envMap,Kt=O.get(nt.envMap||Yt,Ht),de=nt.vertexColors===!0&&!!ut.attributes.color&&ut.attributes.color.itemSize===4,ye=!!ut.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),Bt=!!ut.morphAttributes.position,De=!!ut.morphAttributes.normal,fn=!!ut.morphAttributes.color;let Ke=Va;nt.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(Ke=X.toneMapping);const Be=ut.morphAttributes.position||ut.morphAttributes.normal||ut.morphAttributes.color,hn=Be!==void 0?Be.length:0,Jt=ie.get(nt),Nn=L.state.lights;if(Le===!0&&(we===!0||R!==ft)){const ln=R===ft&&nt.id===it;pt.setState(nt,R,ln)}let Ge=!1,ya=!1;nt.version===Jt.__version?Jt.needsLights&&Jt.lightsStateVersion!==Nn.state.version||at.isBatchedMesh&&Jt.batching===!1||!at.isBatchedMesh&&Jt.batching===!0||at.isBatchedMesh&&Jt.batchingColor===!0&&at._colorsTexture===null||at.isBatchedMesh&&Jt.batchingColor===!1&&at._colorsTexture!==null||at.isInstancedMesh&&Jt.instancing===!1||!at.isInstancedMesh&&Jt.instancing===!0||at.isSkinnedMesh&&Jt.skinning===!1||!at.isSkinnedMesh&&Jt.skinning===!0||at.isInstancedMesh&&Jt.instancingColor===!0&&at.instanceColor===null||at.isInstancedMesh&&Jt.instancingColor===!1&&at.instanceColor!==null||at.isInstancedMesh&&Jt.instancingMorph===!0&&at.morphTexture===null||at.isInstancedMesh&&Jt.instancingMorph===!1&&at.morphTexture!==null||Jt.envMap!==Kt||nt.fog===!0&&Jt.fog!==It||Jt.numClippingPlanes!==void 0&&(Jt.numClippingPlanes!==pt.numPlanes||Jt.numIntersection!==pt.numIntersection)||Jt.vertexAlphas!==de||Jt.vertexTangents!==ye||Jt.morphTargets!==Bt||Jt.morphNormals!==De||Jt.morphColors!==fn||Jt.morphTargetsCount!==hn||Jt.numLightProbeGrids!==Co(L.state.lightProbeGridArray)?Ge=!0:(Jt.outputColorSpace!==zt||Jt.toneMapping!==Ke)&&(ya=!0):(Ge=!0,Jt.__version=nt.version);let me=Jt.currentProgram;(Ge===!0||ya===!0)&&(me=ya===!0?wo(nt,G,at,zt,Ke):Ya(nt,G,at),$&&nt.isNodeMaterial&&$.onUpdateProgram(nt,me,Jt));let Ps=!1,pi=!1,Ri=!1;const Ee=me.getUniforms(),We=Jt.uniforms;if(Ct.useProgram(me.program)&&(Ps=!0,pi=!0,Ri=!0),nt.id!==it&&(it=nt.id,pi=!0),Ps||ft!==R){Ct.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),Ee.setValue(B,"projectionMatrix",R.projectionMatrix),Ee.setValue(B,"viewMatrix",R.matrixWorldInverse);const mn=Ee.map.cameraPosition;mn!==void 0&&mn.setValue(B,un.setFromMatrixPosition(R.matrixWorld)),oe.logarithmicDepthBuffer&&Ee.setValue(B,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&Ee.setValue(B,"isOrthographic",R.isOrthographicCamera===!0),ft!==R&&(ft=R,pi=!0,Ri=!0)}if(Jt.needsLights&&(Nn.state.sunShadowMap.length>0&&Ee.setValue(B,"sunShadowMap",Nn.state.sunShadowMap,fe),Nn.state.directionalShadowMap.length>0&&Ee.setValue(B,"directionalShadowMap",Nn.state.directionalShadowMap,fe),Nn.state.spotShadowMap.length>0&&Ee.setValue(B,"spotShadowMap",Nn.state.spotShadowMap,fe),Nn.state.pointShadowMap.length>0&&Ee.setValue(B,"pointShadowMap",Nn.state.pointShadowMap,fe)),at.isSkinnedMesh){Ee.setOptional(B,at,"bindMatrix"),Ee.setOptional(B,at,"bindMatrixInverse");const ln=at.skeleton;ln&&(ln.boneTexture===null&&ln.computeBoneTexture(),Ee.setValue(B,"boneTexture",ln.boneTexture,fe))}at.isBatchedMesh&&(Ee.setOptional(B,at,"batchingTexture"),Ee.setValue(B,"batchingTexture",at._matricesTexture,fe),Ee.setOptional(B,at,"batchingIdTexture"),Ee.setValue(B,"batchingIdTexture",at._indirectTexture,fe),Ee.setOptional(B,at,"batchingColorTexture"),at._colorsTexture!==null&&Ee.setValue(B,"batchingColorTexture",at._colorsTexture,fe));const si=ut.morphAttributes;if((si.position!==void 0||si.normal!==void 0||si.color!==void 0)&&mt.update(at,ut,me),(pi||Jt.receiveShadow!==at.receiveShadow)&&(Jt.receiveShadow=at.receiveShadow,Ee.setValue(B,"receiveShadow",at.receiveShadow)),(nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial)&&nt.envMap===null&&G.environment!==null&&(We.envMapIntensity.value=G.environmentIntensity),We.dfgLUT!==void 0&&(We.dfgLUT.value=n3()),pi){if(Ee.setValue(B,"toneMappingExposure",X.toneMappingExposure),Jt.needsLights&&ki(We,Ri),It&&nt.fog===!0&&Nt.refreshFogUniforms(We,It),Nt.refreshMaterialUniforms(We,nt,bt,Et,L.state.transmissionRenderTarget[R.id]),Jt.needsLights&&Jt.numLightProbeGrids>0){const ln=U;let mn=0;for(const Ci of L.state.lightProbeGridArray)Ci.texture!==null&&(ln.textures[mn]=Ci.texture,ln.min[mn]=Ci.boundingBox.min,ln.max[mn]=Ci.boundingBox.max,ln.resolution[mn]=Ci.resolution,mn++);for(const Ci in ln)ln[Ci].length=mn;We.probesSH.value=ln.textures,We.probesMin.value=ln.min,We.probesMax.value=ln.max,We.probesResolution.value=ln.resolution}qc.upload(B,dr(Jt),We,fe)}if(nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(qc.upload(B,dr(Jt),We,fe),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&Ee.setValue(B,"center",at.center),Ee.setValue(B,"modelViewMatrix",at.modelViewMatrix),Ee.setValue(B,"normalMatrix",at.normalMatrix),Ee.setValue(B,"modelMatrix",at.matrixWorld),nt.uniformsGroups!==void 0){const ln=nt.uniformsGroups;for(let mn=0,Ci=ln.length;mn<Ci;mn++){const Xl=ln[mn];Qt.update(Xl,me),Qt.bind(Xl,me)}}return me}function ki(R,G){R.ambientLightColor.needsUpdate=G,R.lightProbe.needsUpdate=G,R.sunLights.needsUpdate=G,R.sunLightShadows.needsUpdate=G,R.directionalLights.needsUpdate=G,R.directionalLightShadows.needsUpdate=G,R.pointLights.needsUpdate=G,R.pointLightShadows.needsUpdate=G,R.spotLights.needsUpdate=G,R.spotLightShadows.needsUpdate=G,R.rectAreaLights.needsUpdate=G,R.hemisphereLights.needsUpdate=G}function An(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(R,G,ut){const nt=ie.get(R);nt.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,nt.__autoAllocateDepthBuffer===!1&&(nt.__useRenderToTexture=!1),ie.get(R.texture).__webglTexture=G,ie.get(R.depthTexture).__webglTexture=nt.__autoAllocateDepthBuffer?void 0:ut,nt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,G){const ut=ie.get(R);ut.__webglFramebuffer=G,ut.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(R,G=0,ut=0){ct=R,q=G,H=ut;let nt=null,at=!1,It=!1;if(R){const zt=ie.get(R);if(zt.__useDefaultFramebuffer!==void 0){Ct.bindFramebuffer(B.FRAMEBUFFER,zt.__webglFramebuffer),yt.copy(R.viewport),Wt.copy(R.scissor),re=R.scissorTest,Ct.viewport(yt),Ct.scissor(Wt),Ct.setScissorTest(re),it=-1;return}else if(zt.__webglFramebuffer===void 0)fe.setupRenderTarget(R);else if(zt.__hasExternalTextures)fe.rebindTextures(R,ie.get(R.texture).__webglTexture,ie.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const de=R.depthTexture;if(zt.__boundDepthTexture!==de){if(de!==null&&ie.has(de)&&(R.width!==de.image.width||R.height!==de.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");fe.setupDepthRenderbuffer(R)}}const Ht=R.texture;(Ht.isData3DTexture||Ht.isDataArrayTexture||Ht.isCompressedArrayTexture)&&(It=!0);const Kt=ie.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Kt[G])?nt=Kt[G][ut]:nt=Kt[G],at=!0):R.samples>0&&fe.useMultisampledRTT(R)===!1?nt=ie.get(R).__webglMultisampledFramebuffer:Array.isArray(Kt)?nt=Kt[ut]:nt=Kt,yt.copy(R.viewport),Wt.copy(R.scissor),re=R.scissorTest}else yt.copy(xt).multiplyScalar(bt).floor(),Wt.copy(kt).multiplyScalar(bt).floor(),re=Me;if(ut!==0&&(nt=ht),Ct.bindFramebuffer(B.FRAMEBUFFER,nt)&&Ct.drawBuffers(R,nt),Ct.viewport(yt),Ct.scissor(Wt),Ct.setScissorTest(re),at){const zt=ie.get(R.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+G,zt.__webglTexture,ut)}else if(It){const zt=G;for(let Ht=0;Ht<R.textures.length;Ht++){const Kt=ie.get(R.textures[Ht]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Ht,Kt.__webglTexture,ut,zt)}}else if(R!==null&&ut!==0){const zt=ie.get(R.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,zt.__webglTexture,ut)}it=-1};function zn(R){const G=ie.get(R);return(G.__readFormat!==R.format||G.__readType!==R.type)&&(G.__readFormat=R.format,G.__readType=R.type,G.__formatReadable=oe.textureFormatReadable(R.format),G.__typeReadable=oe.textureTypeReadable(R.type)),G}this.readRenderTargetPixels=function(R,G,ut,nt,at,It,Yt,zt=0){if(!(R&&R.isWebGLRenderTarget)){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ht=ie.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Yt!==void 0&&(Ht=Ht[Yt],Array.isArray(Ht)&&(Ht=Ht[0])),Ht){Ct.bindFramebuffer(B.FRAMEBUFFER,Ht);try{const Kt=R.textures[zt],de=Kt.format,ye=Kt.type;R.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+zt);const Bt=zn(Kt);if(Bt.__formatReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Bt.__typeReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=R.width-nt&&ut>=0&&ut<=R.height-at&&B.readPixels(G,ut,nt,at,wt.convert(de),wt.convert(ye),It)}finally{const Kt=ct!==null?ie.get(ct).__webglFramebuffer:null;Ct.bindFramebuffer(B.FRAMEBUFFER,Kt)}}},this.readRenderTargetPixelsAsync=async function(R,G,ut,nt,at,It,Yt,zt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ht=ie.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Yt!==void 0&&(Ht=Ht[Yt],Array.isArray(Ht)&&(Ht=Ht[0])),Ht)if(G>=0&&G<=R.width-nt&&ut>=0&&ut<=R.height-at){Ct.bindFramebuffer(B.FRAMEBUFFER,Ht);const Kt=R.textures[zt],de=Kt.format,ye=Kt.type;R.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+zt);const Bt=zn(Kt);if(Bt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Bt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const De=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,De),B.bufferData(B.PIXEL_PACK_BUFFER,It.byteLength,B.STREAM_READ),B.readPixels(G,ut,nt,at,wt.convert(de),wt.convert(ye),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const fn=ct!==null?ie.get(ct).__webglFramebuffer:null;Ct.bindFramebuffer(B.FRAMEBUFFER,fn);const Ke=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await vT(B,Ke,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,De),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,It),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(De),B.deleteSync(Ke),It}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,G=null,ut=0){const nt=Math.pow(2,-ut),at=Math.floor(R.image.width*nt),It=Math.floor(R.image.height*nt),Yt=G!==null?G.x:0,zt=G!==null?G.y:0;fe.setTexture2D(R,0),B.copyTexSubImage2D(B.TEXTURE_2D,ut,0,0,Yt,zt,at,It),Ct.unbindTexture()},this.copyTextureToTexture=function(R,G,ut=null,nt=null,at=0,It=0){let Yt,zt,Ht,Kt,de,ye,Bt,De,fn;const Ke=R.isCompressedTexture?R.mipmaps[It]:R.image;if(ut!==null)Yt=ut.max.x-ut.min.x,zt=ut.max.y-ut.min.y,Ht=ut.isBox3?ut.max.z-ut.min.z:1,Kt=ut.min.x,de=ut.min.y,ye=ut.isBox3?ut.min.z:0;else{const Ee=Math.pow(2,-at);Yt=Math.floor(Ke.width*Ee),zt=Math.floor(Ke.height*Ee),R.isDataArrayTexture?Ht=Ke.depth:R.isData3DTexture?Ht=Math.floor(Ke.depth*Ee):Ht=1,Kt=0,de=0,ye=0}nt!==null?(Bt=nt.x,De=nt.y,fn=nt.z):(Bt=0,De=0,fn=0);const Be=wt.convert(G.format),hn=wt.convert(G.type);let Jt;G.isData3DTexture?(fe.setTexture3D(G,0),Jt=B.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(fe.setTexture2DArray(G,0),Jt=B.TEXTURE_2D_ARRAY):(fe.setTexture2D(G,0),Jt=B.TEXTURE_2D),Ct.activeTexture(B.TEXTURE0),Ct.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,G.flipY),Ct.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),Ct.pixelStorei(B.UNPACK_ALIGNMENT,G.unpackAlignment);const Nn=Ct.getParameter(B.UNPACK_ROW_LENGTH),Ge=Ct.getParameter(B.UNPACK_IMAGE_HEIGHT),ya=Ct.getParameter(B.UNPACK_SKIP_PIXELS),me=Ct.getParameter(B.UNPACK_SKIP_ROWS),Ps=Ct.getParameter(B.UNPACK_SKIP_IMAGES);Ct.pixelStorei(B.UNPACK_ROW_LENGTH,Ke.width),Ct.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ke.height),Ct.pixelStorei(B.UNPACK_SKIP_PIXELS,Kt),Ct.pixelStorei(B.UNPACK_SKIP_ROWS,de),Ct.pixelStorei(B.UNPACK_SKIP_IMAGES,ye);const pi=R.isDataArrayTexture||R.isData3DTexture,Ri=G.isDataArrayTexture||G.isData3DTexture;if(R.isDepthTexture){const Ee=ie.get(R),We=ie.get(G),si=ie.get(Ee.__renderTarget),ln=ie.get(We.__renderTarget);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,si.__webglFramebuffer),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,ln.__webglFramebuffer);for(let mn=0;mn<Ht;mn++)pi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ie.get(R).__webglTexture,at,ye+mn),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ie.get(G).__webglTexture,It,fn+mn)),B.blitFramebuffer(Kt,de,Kt+Yt,de+zt,Bt,De,Bt+Yt,De+zt,B.DEPTH_BUFFER_BIT,B.NEAREST);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(at!==0||R.isRenderTargetTexture||ie.has(R)){const Ee=ie.get(R),We=ie.get(G);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,k),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,et);for(let si=0;si<Ht;si++)pi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Ee.__webglTexture,at,ye+si):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Ee.__webglTexture,at),Ri?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,We.__webglTexture,It,fn+si):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,We.__webglTexture,It),at!==0?B.blitFramebuffer(Kt,de,Kt+Yt,de+zt,Bt,De,Bt+Yt,De+zt,B.COLOR_BUFFER_BIT,B.NEAREST):Ri?B.copyTexSubImage3D(Jt,It,Bt,De,fn+si,Kt,de,Yt,zt):B.copyTexSubImage2D(Jt,It,Bt,De,Kt,de,Yt,zt);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Ri?R.isDataTexture||R.isData3DTexture?B.texSubImage3D(Jt,It,Bt,De,fn,Yt,zt,Ht,Be,hn,Ke.data):G.isCompressedArrayTexture?B.compressedTexSubImage3D(Jt,It,Bt,De,fn,Yt,zt,Ht,Be,Ke.data):B.texSubImage3D(Jt,It,Bt,De,fn,Yt,zt,Ht,Be,hn,Ke):R.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,It,Bt,De,Yt,zt,Be,hn,Ke.data):R.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,It,Bt,De,Ke.width,Ke.height,Be,Ke.data):B.texSubImage2D(B.TEXTURE_2D,It,Bt,De,Yt,zt,Be,hn,Ke);Ct.pixelStorei(B.UNPACK_ROW_LENGTH,Nn),Ct.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ge),Ct.pixelStorei(B.UNPACK_SKIP_PIXELS,ya),Ct.pixelStorei(B.UNPACK_SKIP_ROWS,me),Ct.pixelStorei(B.UNPACK_SKIP_IMAGES,Ps),It===0&&G.generateMipmaps===!0&&G.mipmapsAutoUpdate===!0&&B.generateMipmap(Jt),Ct.unbindTexture()},this.initRenderTarget=function(R){ie.get(R).__webglFramebuffer===void 0&&fe.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?fe.setTextureCube(R,0):R.isData3DTexture?fe.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?fe.setTexture2DArray(R,0):fe.setTexture2D(R,0),Ct.unbindTexture()},this.resetState=function(){q=0,H=0,ct=null,Ct.reset(),Ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ta}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorSpace=Fe._getDrawingBufferColorSpace(e),i.unpackColorSpace=Fe._getUnpackColorSpace()}}const Xn=0,Xa={0:{id:0,name:"air",nameJa:"空気",solid:!1,color:[0,0,0],textures:["","",""],soundType:"stone",breakTime:0},1:{id:1,name:"grass",nameJa:"草ブロック",solid:!0,color:[91,156,63],textures:["grass_carried","grass_side_carried","dirt"],hotbar:!0,soundType:"grass",breakTime:.35},2:{id:2,name:"dirt",nameJa:"土",solid:!0,color:[134,96,67],textures:["dirt","dirt","dirt"],hotbar:!0,soundType:"sand",breakTime:.3},3:{id:3,name:"stone",nameJa:"石",solid:!0,color:[125,125,125],textures:["stone","stone","stone"],hotbar:!0,soundType:"stone",breakTime:.65},4:{id:4,name:"cobblestone",nameJa:"丸石",solid:!0,color:[112,112,112],textures:["cobblestone","cobblestone","cobblestone"],hotbar:!0,soundType:"stone",breakTime:.7},5:{id:5,name:"oak_planks",nameJa:"オークの木材",solid:!0,color:[162,130,78],textures:["planks_oak","planks_oak","planks_oak"],hotbar:!0,soundType:"wood",breakTime:.5},6:{id:6,name:"oak_log",nameJa:"オークの原木",solid:!0,color:[102,81,51],textures:["log_oak_top","log_oak","log_oak_top"],hotbar:!0,soundType:"wood",breakTime:.6},7:{id:7,name:"oak_leaves",nameJa:"オークの葉",solid:!0,color:[60,120,50],textures:["leaves_oak_opaque","leaves_oak_opaque","leaves_oak_opaque"],hotbar:!0,soundType:"grass",breakTime:.2},8:{id:8,name:"sand",nameJa:"砂",solid:!0,color:[219,211,160],textures:["sand","sand","sand"],hotbar:!0,soundType:"sand",breakTime:.3},9:{id:9,name:"glass",nameJa:"ガラス",solid:!0,color:[180,220,230],textures:["glass","glass","glass"],hotbar:!0,soundType:"glass",breakTime:.15},10:{id:10,name:"brick",nameJa:"レンガ",solid:!0,color:[150,97,83],textures:["brick","brick","brick"],hotbar:!0,soundType:"stone",breakTime:.65},11:{id:11,name:"bedrock",nameJa:"岩盤",solid:!0,color:[40,40,40],textures:["bedrock","bedrock","bedrock"],soundType:"stone",breakTime:-1},12:{id:12,name:"crafting_table",nameJa:"作業台",solid:!0,color:[140,100,60],textures:["crafting_table_top","crafting_table_side","planks_oak"],hotbar:!0,soundType:"wood",breakTime:.5},13:{id:13,name:"diamond_block",nameJa:"ダイヤブロック",solid:!0,color:[90,230,220],textures:["diamond_block","diamond_block","diamond_block"],hotbar:!0,soundType:"stone",breakTime:.8},14:{id:14,name:"tnt",nameJa:"TNT",solid:!0,color:[200,50,40],textures:["tnt_top","tnt_side","tnt_bottom"],hotbar:!0,soundType:"grass",breakTime:.1}},qS=[1,2,3,4,5,6,12,13,14],i3=[1,2,3,4,5,6,7,8,9,10,11,12,13,14];function a3(o){switch(o){case"#":case"b":return 1;case"=":return 2;case"-":return 8;case"^":return 3;case"+":return Xn;case"u":return 4;case"g":return Xn;case"s":return 5;default:return Xn}}const s3={"minecraft:grass_block":1,"minecraft:dirt":2,"minecraft:coarse_dirt":2,"minecraft:rooted_dirt":2,"minecraft:farmland":2,"minecraft:grass_path":2,"minecraft:dirt_path":2,"minecraft:stone":3,"minecraft:deepslate":3,"minecraft:andesite":3,"minecraft:diorite":3,"minecraft:granite":3,"minecraft:basalt":3,"minecraft:polished_basalt":3,"minecraft:blackstone":3,"minecraft:netherrack":3,"minecraft:end_stone":3,"minecraft:obsidian":3,"minecraft:crying_obsidian":3,"minecraft:reinforced_deepslate":3,"minecraft:cobblestone":4,"minecraft:oak_planks":5,"minecraft:spruce_planks":5,"minecraft:birch_planks":5,"minecraft:jungle_planks":5,"minecraft:acacia_planks":5,"minecraft:dark_oak_planks":5,"minecraft:mangrove_planks":5,"minecraft:cherry_planks":5,"minecraft:bamboo_planks":5,"minecraft:bamboo_mosaic":5,"minecraft:oak_log":6,"minecraft:spruce_log":6,"minecraft:birch_log":6,"minecraft:jungle_log":6,"minecraft:acacia_log":6,"minecraft:dark_oak_log":6,"minecraft:mangrove_log":6,"minecraft:cherry_log":6,"minecraft:crimson_stem":6,"minecraft:warped_stem":6,"minecraft:bamboo_block":6,"minecraft:oak_leaves":7,"minecraft:spruce_leaves":7,"minecraft:birch_leaves":7,"minecraft:jungle_leaves":7,"minecraft:acacia_leaves":7,"minecraft:dark_oak_leaves":7,"minecraft:mangrove_leaves":7,"minecraft:cherry_leaves":7,"minecraft:azalea_leaves":7,"minecraft:flowering_azalea_leaves":7,"minecraft:sand":8,"minecraft:red_sand":8,"minecraft:gravel":8,"minecraft:suspicious_sand":8,"minecraft:suspicious_gravel":8,"minecraft:glass":9,"minecraft:ice":9,"minecraft:packed_ice":9,"minecraft:blue_ice":9,"minecraft:brick_block":10,"minecraft:bedrock":11,"minecraft:crafting_table":12,"minecraft:diamond_block":13,"minecraft:diamond_ore":13,"minecraft:tnt":14};function r3(o){return o?s3[o]??Xn:Xn}class o3{constructor(){le(this,"scene",new Mm);le(this,"camera");le(this,"root",new ii);le(this,"itemGroup",new ii);le(this,"armMesh",null);le(this,"blockMesh",null);le(this,"currentBlockId",1);le(this,"equipProgress",1);le(this,"equipTarget",1);le(this,"swingProgress",1);le(this,"isSwinging",!1);le(this,"bobPhase",0);le(this,"baseX",.32);le(this,"baseY",-.26);le(this,"baseZ",-.48);this.camera=new Ti(54,1,.01,10),this.camera.position.set(0,0,0);const e=new Dx(16777215,.9);this.scene.add(e);const i=new bm(16777215,1.1);i.position.set(1,2,1),this.scene.add(i),this.root.add(this.itemGroup),this.scene.add(this.root),this.createSteveArm(),this.setBlock(1)}createSteveArm(){const e=new Qn(.13,.42,.13),i=e.attributes.position,s=[];for(let c=0;c<i.count;c++)i.getY(c)>.05?s.push(0/255,170/255,170/255):s.push(219/255,154/255,118/255);e.setAttribute("color",new Wn(s,3));const l=new Rs({vertexColors:!0});this.armMesh=new Sn(e,l),this.armMesh.position.set(.08,-.06,.05),this.armMesh.rotation.set(-.25,-.3,.3),this.armMesh.visible=!1,this.itemGroup.add(this.armMesh)}setBlock(e){if(this.currentBlockId===e&&this.blockMesh)return;if(this.currentBlockId=e,this.equipProgress=0,this.blockMesh){if(this.itemGroup.remove(this.blockMesh),this.blockMesh.geometry.dispose(),Array.isArray(this.blockMesh.material))for(const d of this.blockMesh.material)d.dispose();else this.blockMesh.material.dispose();this.blockMesh=null}if(e===0){this.armMesh&&(this.armMesh.visible=!0);return}this.armMesh&&(this.armMesh.visible=!1);const i=Xa[e];if(!i)return;const s=new Qn(.24,.24,.24),l=new ef,h=[i.textures[1],i.textures[1],i.textures[0],i.textures[2],i.textures[1],i.textures[1]].map(d=>{const[m,p,v]=i.color,g=new Rs({color:new Re(m/255,p/255,v/255),transparent:e===9,opacity:e===9?.45:1,alphaTest:e===7?.5:0,depthWrite:e!==9}),S=d.split("/").map(encodeURIComponent).join("/");return l.load(`/mc-textures/blocks/${S}.png`,y=>{y.magFilter=an,y.minFilter=an,y.colorSpace=fi,g.map=y,g.color.set(16777215),g.needsUpdate=!0}),g});this.blockMesh=new Sn(s,h),this.blockMesh.position.set(.02,0,0),this.blockMesh.rotation.set(.35,-.65,.15),this.itemGroup.add(this.blockMesh)}swing(){this.isSwinging=!0,this.swingProgress=0}resize(e,i){this.camera.aspect=e/Math.max(i,1),this.camera.updateProjectionMatrix()}update(e,i,s){this.equipProgress<1&&(this.equipProgress=Math.min(1,this.equipProgress+e*5)),i?this.bobPhase+=e*(s?14:9.5):this.bobPhase+=e*2;const l=Math.sin(this.bobPhase)*(i?.016:.003),c=Math.abs(Math.sin(this.bobPhase))*(i?.016:.003);let h=0;this.isSwinging&&(this.swingProgress+=e*4.2,this.swingProgress>=1&&(this.swingProgress=1,this.isSwinging=!1),h=Math.sin(this.swingProgress*Math.PI));const d=(1-this.equipProgress)*-.35;this.root.position.x=this.baseX+l-h*.08,this.root.position.y=this.baseY+c+d-h*.12,this.root.position.z=this.baseZ+h*.1,this.root.rotation.x=h*.75,this.root.rotation.y=-h*.45,this.root.rotation.z=h*.35}render(e){e.autoClear=!1,e.clearDepth(),e.render(this.scene,this.camera),e.autoClear=!0}dispose(){this.blockMesh&&(this.blockMesh.geometry.dispose(),this.itemGroup.remove(this.blockMesh)),this.armMesh&&(this.armMesh.geometry.dispose(),this.armMesh.material.dispose(),this.itemGroup.remove(this.armMesh))}}class l3{constructor(e){le(this,"canvas");le(this,"renderer");le(this,"scene");le(this,"camera");le(this,"head");le(this,"body");le(this,"leftArm");le(this,"rightArm");le(this,"leftLeg");le(this,"rightLeg");le(this,"modelRoot");le(this,"walkPhase",0);le(this,"swingPhase",0);le(this,"opacity",0);le(this,"targetOpacity",0);this.canvas=e,this.renderer=new Vx({canvas:e,alpha:!0,antialias:!1}),this.renderer.setSize(e.clientWidth||70,e.clientHeight||100,!1),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.scene=new Mm,this.camera=new Ti(28,(e.clientWidth||70)/(e.clientHeight||100),.1,20),this.camera.position.set(0,.2,4.4),this.camera.lookAt(0,0,0);const i=new Dx(16777215,.95);this.scene.add(i);const s=new bm(16777215,.95);s.position.set(1.5,3,2),this.scene.add(s),this.modelRoot=new ii,this.modelRoot.position.set(0,-.15,0),this.modelRoot.rotation.y=.28,this.scene.add(this.modelRoot);const l=new Rs({color:16777215});new ef().load("/mc-textures/entity/steve.png",x=>{x.magFilter=an,x.minFilter=an,l.map=x,l.needsUpdate=!0});const h=new Rs({color:43178}),d=new Rs({color:3028349}),m=new Rs({color:14391926}),p=new Rs({color:4862489});this.head=new ii;const v=new Sn(new Qn(.38,.38,.38),[m,m,p,m,m,p]);v.position.y=.2,this.head.position.y=.6,this.head.add(v),this.modelRoot.add(this.head),this.body=new ii;const g=new Sn(new Qn(.38,.56,.2),h);this.body.position.y=.3,this.body.add(g),this.modelRoot.add(this.body),this.rightArm=new ii,this.rightArm.position.set(-.29,.54,0);const S=new Sn(new Qn(.19,.56,.19),m);S.position.y=-.24,this.rightArm.add(S),this.modelRoot.add(this.rightArm),this.leftArm=new ii,this.leftArm.position.set(.29,.54,0);const y=new Sn(new Qn(.19,.56,.19),m);y.position.y=-.24,this.leftArm.add(y),this.modelRoot.add(this.leftArm),this.rightLeg=new ii,this.rightLeg.position.set(-.1,.02,0);const T=new Sn(new Qn(.19,.58,.19),d);T.position.y=-.26,this.rightLeg.add(T),this.modelRoot.add(this.rightLeg),this.leftLeg=new ii,this.leftLeg.position.set(.1,.02,0);const C=new Sn(new Qn(.19,.58,.19),d);C.position.y=-.26,this.leftLeg.add(C),this.modelRoot.add(this.leftLeg)}update(e,i){const s=i.isMoving||i.isSprinting||i.isSneaking||!i.isOnGround||i.isSwinging;this.targetOpacity=s?1:.25,this.opacity+=(this.targetOpacity-this.opacity)*Math.min(1,e*7),i.isMoving?this.walkPhase+=e*(i.isSprinting?14:9):(this.walkPhase=this.walkPhase%(Math.PI*2),this.walkPhase+=(0-this.walkPhase)*Math.min(1,e*5));const l=Math.sin(this.walkPhase)*(i.isSprinting?.85:.55);if(this.leftLeg.rotation.x=l,this.rightLeg.rotation.x=-l,this.leftArm.rotation.x=-l*.8,this.rightArm.rotation.x=l*.8,i.isSneaking?(this.modelRoot.position.y=-.28,this.body.rotation.x=.35,this.head.rotation.x=-.35,this.head.position.z=.1):i.isSprinting?(this.modelRoot.position.y=-.15,this.body.rotation.x=.2,this.head.rotation.x=-.15,this.head.position.z=.05):(this.modelRoot.position.y=-.15,this.body.rotation.x=0,this.head.rotation.x=0,this.head.position.z=0),i.isSwinging){this.swingPhase+=e*8;const c=Math.sin(Math.min(Math.PI,this.swingPhase));this.rightArm.rotation.x=-c*1.2,this.rightArm.rotation.y=-c*.4,this.swingPhase>=Math.PI&&(this.swingPhase=0)}else this.rightArm.rotation.y=0;this.renderer.render(this.scene,this.camera)}getOpacity(){return this.opacity}dispose(){this.renderer.dispose()}}const Ds=.6,Ll=1.8,sm=1.62,u3=28,c3=9.2,f3=4.4,h3=5.8,d3=1.8;function zc(o){return o-sm}function Bc(o,e,i,s){const l=Math.floor(e-Ds/2),c=Math.floor(e+Ds/2),h=Math.floor(i),d=Math.floor(i+Ll-.01),m=Math.floor(s-Ds/2),p=Math.floor(s+Ds/2);for(let v=h;v<=d;v++)for(let g=l;g<=c;g++)for(let S=m;S<=p;S++)if(o.isSolid(g,v,S))return!0;return!1}function fp(o,e,i,s){if(s===0)return 0;const l={...e};l[i]+=s;const c=zc(l.y),h={x:l.x,y:c,z:l.z};if(i==="y"){if(!Bc(o,h.x,h.y,h.z))return e.y=l.y,s;const d=Math.floor(h.x-Ds/2),m=Math.floor(h.x+Ds/2),p=Math.floor(h.z-Ds/2),v=Math.floor(h.z+Ds/2);if(s<0){let g=-1/0;for(let S=Math.floor(c);S<=Math.floor(c+Ll);S++)for(let y=d;y<=m;y++)for(let T=p;T<=v;T++)o.isSolid(y,S,T)&&S+1<=zc(e.y)+.001&&(g=Math.max(g,S+1));g>-1/0&&(e.y=g+sm)}else{let g=1/0;for(let S=Math.floor(c);S<=Math.floor(c+Ll);S++)for(let y=d;y<=m;y++)for(let T=p;T<=v;T++)o.isSolid(y,S,T)&&S>=zc(e.y)+Ll-.001&&(g=Math.min(g,S));g<1/0&&(e.y=g-Ll+sm)}return 0}return Bc(o,h.x,h.y,h.z)?!Bc(o,h.x,h.y+1,h.z)&&!Bc(o,e.x,zc(e.y)+1,e.z)?(e.y+=1,e[i]=l[i],s):0:(e[i]=l[i],s)}function p3(o,e,i,s){const l=i.sneak?d3:i.sprint?h3:f3,c=Math.sin(e.yaw),h=Math.cos(e.yaw),d=i.strafe*h-i.forward*c,m=-i.strafe*c-i.forward*h,p=Math.hypot(d,m),v=p>0?d/p*l:0,g=p>0?m/p*l:0;if(e.vel.x=v,e.vel.z=g,e.vel.y-=u3*s,e.sneaking=i.sneak,i.jump&&e.onGround&&(e.vel.y=c3,e.onGround=!1),fp(o,e.pos,"x",e.vel.x*s),fp(o,e.pos,"z",e.vel.z*s),fp(o,e.pos,"y",e.vel.y*s)===0?(e.vel.y<0&&(e.onGround=!0),e.vel.y=0):e.onGround=!1,e.pos.y<-20){const y=o.spawnPoint();e.pos={...y},e.vel={x:0,y:0,z:0}}}function m3(o,e,i,s,l=5){const c=-Math.sin(i)*Math.cos(s),h=-Math.sin(s),d=-Math.cos(i)*Math.cos(s);let m=Math.floor(e.x),p=Math.floor(e.y),v=Math.floor(e.z);const g=c>0?1:c<0?-1:0,S=h>0?1:h<0?-1:0,y=d>0?1:d<0?-1:0,T=g===0?1/0:Math.abs(1/c),C=S===0?1/0:Math.abs(1/h),x=y===0?1/0:Math.abs(1/d);let M=g===0?1/0:(g>0?m+1-e.x:e.x-m)/Math.abs(c)||0,D=S===0?1/0:(S>0?p+1-e.y:e.y-p)/Math.abs(h)||0,P=y===0?1/0:(y>0?v+1-e.z:e.z-v)/Math.abs(d)||0,U=0,I=0,L=0,E=0;for(let w=0;w<64;w++){if(o.isSolid(m,p,v))return{x:m,y:p,z:v,nx:U,ny:I,nz:L,distance:E};if(M<D)if(M<P){if(E=M,E>l)return null;m+=g,M+=T,U=-g,I=0,L=0}else{if(E=P,E>l)return null;v+=y,P+=x,U=0,I=0,L=-y}else if(D<P){if(E=D,E>l)return null;p+=S,D+=C,U=0,I=-S,L=0}else{if(E=P,E>l)return null;v+=y,P+=x,U=0,I=0,L=-y}}return null}class g3{constructor(){le(this,"group",new ii);le(this,"particles",[]);le(this,"instancedMesh");le(this,"maxParticles",256);le(this,"dummy",new Cn);le(this,"colorBuffer",new Float32Array(256*3));const e=new Qn(.08,.08,.08),i=new Ol({color:16777215});this.instancedMesh=new WT(e,i,this.maxParticles),this.instancedMesh.instanceMatrix.setUsage(mT),this.instancedMesh.count=0,this.group.add(this.instancedMesh)}spawnBreakParticles(e,i,s,l){const c=Xa[l];if(!c||l===0)return;const[h,d,m]=c.color,p=new Re(h/255,d/255,m/255),v=14;for(let g=0;g<v&&!(this.particles.length>=this.maxParticles);g++){const S=e+.2+Math.random()*.6,y=i+.2+Math.random()*.6,T=s+.2+Math.random()*.6,C=Math.random()*Math.PI*2,x=1.2+Math.random()*2.2,M=Math.cos(C)*x,D=Math.sin(C)*x,P=1.5+Math.random()*3.5,U=this.particles.length;this.instancedMesh.setColorAt(U,p),this.particles.push({pos:new rt(S,y,T),vel:new rt(M,P,D),rot:new rt(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI),rotVel:new rt((Math.random()-.5)*10,(Math.random()-.5)*10,(Math.random()-.5)*10),scale:.8+Math.random()*.5,life:0,maxLife:.45+Math.random()*.25})}this.instancedMesh.instanceColor&&(this.instancedMesh.instanceColor.needsUpdate=!0)}spawnPlaceParticles(e,i,s){const l=new Re(.85,.85,.85),c=8;for(let h=0;h<c&&!(this.particles.length>=this.maxParticles);h++){const d=e+.1+Math.random()*.8,m=i+.1+Math.random()*.8,p=s+.1+Math.random()*.8,v=this.particles.length;this.instancedMesh.setColorAt(v,l),this.particles.push({pos:new rt(d,m,p),vel:new rt((Math.random()-.5)*1.5,.8+Math.random()*1.2,(Math.random()-.5)*1.5),rot:new rt,rotVel:new rt,scale:.6,life:0,maxLife:.25})}this.instancedMesh.instanceColor&&(this.instancedMesh.instanceColor.needsUpdate=!0)}update(e){if(this.particles.length===0){this.instancedMesh.count=0;return}const i=-14;let s=0;for(let l=0;l<this.particles.length;l++){const c=this.particles[l];if(c.life+=e,c.life>=c.maxLife)continue;c.vel.y+=i*e,c.pos.x+=c.vel.x*e,c.pos.y+=c.vel.y*e,c.pos.z+=c.vel.z*e,c.rot.x+=c.rotVel.x*e,c.rot.y+=c.rotVel.y*e,c.rot.z+=c.rotVel.z*e;const h=c.life/c.maxLife,d=c.scale*(1-h*.7);if(this.dummy.position.copy(c.pos),this.dummy.rotation.set(c.rot.x,c.rot.y,c.rot.z),this.dummy.scale.setScalar(Math.max(.001,d)),this.dummy.updateMatrix(),this.instancedMesh.setMatrixAt(s,this.dummy.matrix),s!==l){this.particles[s]=c;const m=new Re;this.instancedMesh.getColorAt(l,m),this.instancedMesh.setColorAt(s,m)}s++}this.particles.length=s,this.instancedMesh.count=s,this.instancedMesh.instanceMatrix.needsUpdate=!0,this.instancedMesh.instanceColor&&(this.instancedMesh.instanceColor.needsUpdate=!0)}dispose(){this.instancedMesh.geometry.dispose(),this.instancedMesh.material.dispose()}}const _3=[{dir:[0,1,0],corners:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],shade:1,uvFace:0},{dir:[0,-1,0],corners:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],shade:.55,uvFace:2},{dir:[0,0,1],corners:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],shade:.8,uvFace:1},{dir:[0,0,-1],corners:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],shade:.8,uvFace:1},{dir:[1,0,0],corners:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],shade:.7,uvFace:1},{dir:[-1,0,0],corners:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],shade:.7,uvFace:1}],hp=new Map,wl=new Map;function v3(o,e){if(!o)return;const i=hp.get(o);if(i!=null&&i.userData.loaded){e(i);return}if(i){const c=wl.get(o);c&&c.add(e);return}const l=new ef().load(`/mc-textures/blocks/${o.split("/").map(encodeURIComponent).join("/")}.png`,c=>{c.userData.loaded=!0;for(const h of wl.get(o)??[])h(c);wl.delete(o)},void 0,()=>{hp.delete(o),wl.delete(o)});l.magFilter=an,l.minFilter=an,l.colorSpace=fi,hp.set(o,l),wl.set(o,new Set([e]))}function S3(o,e){const i=Xa[o],[s,l,c]=i.color,h=new Rs({color:new Re(s/255,l/255,c/255),transparent:o===9,opacity:o===9?.45:1,alphaTest:o===7?.5:0,depthWrite:o!==9,side:o===7||o===9?Fi:Ls});return v3(i.textures[e],d=>{h.map=d,h.color.set(16777215),h.needsUpdate=!0}),h}class x3{constructor(){le(this,"group",new ii);le(this,"particles",new g3);le(this,"mesh",null);le(this,"materials",[]);le(this,"highlight");le(this,"crackMesh");le(this,"crackMaterials",[]);le(this,"dirty",!0);le(this,"sunMesh");le(this,"moonMesh");const e=new KT(new Qn(1.002,1.002,1.002));this.highlight=new ZT(e,new Ex({color:0,transparent:!0,opacity:.55})),this.highlight.visible=!1,this.group.add(this.highlight);const i=new ef;for(let m=0;m<10;m++){const p=i.load(`/mc-textures/environment/destroy_stage_${m}.png`);p.magFilter=an,p.minFilter=an;const v=new Ol({map:p,transparent:!0,opacity:.85,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});this.crackMaterials.push(v)}const s=new Qn(1.004,1.004,1.004);this.crackMesh=new Sn(s,this.crackMaterials[0]),this.crackMesh.visible=!1,this.group.add(this.crackMesh),this.group.add(this.particles.group);const l=i.load("/mc-textures/environment/sun.png");l.magFilter=an;const c=new Ol({map:l,transparent:!0,side:Fi});this.sunMesh=new Sn(new Mo(16,16),c),this.sunMesh.position.set(60,110,30),this.sunMesh.lookAt(0,0,0),this.group.add(this.sunMesh);const h=i.load("/mc-textures/environment/moon_phases.png");h.magFilter=an;const d=new Ol({map:h,transparent:!0,side:Fi});this.moonMesh=new Sn(new Mo(14,14),d),this.moonMesh.position.set(-60,-100,-30),this.moonMesh.lookAt(0,0,0),this.group.add(this.moonMesh)}markDirty(){this.dirty=!0}rebuild(e){var y;if(!this.dirty)return;if(this.dirty=!1,this.mesh){this.group.remove(this.mesh),this.mesh.geometry.dispose();for(const T of this.materials)T.dispose();this.materials=[],this.mesh=null}const i=new Map,s=T=>{let C=i.get(T);return C||(C={positions:[],normals:[],uvs:[],colors:[],indices:[],vertex:0},i.set(T,C)),C};for(let T=0;T<e.sizeY;T++)for(let C=0;C<e.sizeZ;C++)for(let x=0;x<e.sizeX;x++){const M=e.get(x,T,C);if(M!==Xn)for(const D of _3){const[P,U,I]=D.dir,L=e.get(x+P,T+U,C+I);if((y=Xa[L])!=null&&y.solid&&L!==9&&M!==9)continue;const E=`${M}-${D.uvFace}`,w=s(E),Z=D.shade,X=[[0,1],[1,1],[1,0],[0,0]],W=w.vertex;for(let $=0;$<4;$++){const[ht,k,et]=D.corners[$];w.positions.push(x+ht,T+k,C+et),w.normals.push(P,U,I),w.uvs.push(...X[$]),w.colors.push(Z,Z,Z)}w.indices.push(W,W+1,W+2,W,W+2,W+3),w.vertex+=4}}const l=new xa,c=[],h=[],d=[],m=[],p=[],v=[];let g=0,S=0;for(const[T,C]of i){if(C.indices.length===0)continue;const[x,M]=T.split("-"),D=Number(x),P=Number(M),U=S;for(const L of C.indices)p.push(L+g);c.push(...C.positions),h.push(...C.normals),d.push(...C.uvs),m.push(...C.colors);const I=C.indices.length;l.addGroup(U,I,v.length),v.push(S3(D,P)),g+=C.vertex,S+=I}l.setAttribute("position",new Wn(c,3)),l.setAttribute("normal",new Wn(h,3)),l.setAttribute("uv",new Wn(d,2)),l.setAttribute("color",new Wn(m,3)),l.setIndex(p),this.materials=v,this.mesh=new Sn(l,v),this.group.add(this.mesh)}setHighlight(e){if(!e){this.highlight.visible=!1;return}this.highlight.visible=!0,this.highlight.position.set(e.x+.5,e.y+.5,e.z+.5)}setBreakProgress(e,i){if(!e||i===null||i<0){this.crackMesh.visible=!1;return}const s=Math.min(9,Math.floor(i*10));this.crackMesh.visible=!0,this.crackMesh.position.set(e.x+.5,e.y+.5,e.z+.5);const l=this.crackMaterials[s];l&&(this.crackMesh.material=l)}update(e){this.particles.update(e)}dispose(){if(this.mesh){this.mesh.geometry.dispose();for(const e of this.materials)e.dispose()}this.highlight.geometry.dispose(),this.highlight.material.dispose(),this.crackMesh.geometry.dispose();for(const e of this.crackMaterials)e.dispose();this.particles.dispose(),this.sunMesh.geometry.dispose(),this.sunMesh.material.dispose(),this.moonMesh.geometry.dispose(),this.moonMesh.material.dispose()}}class M3{constructor(){le(this,"ctx",null);le(this,"enabled",!0);le(this,"volume",.5)}initCtx(){if(typeof window>"u")return null;if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;e&&(this.ctx=new e)}return this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}setEnabled(e){this.enabled=e}getEnabled(){return this.enabled}setVolume(e){this.volume=Math.max(0,Math.min(1,e))}getVolume(){return this.volume}playClick(){if(!this.enabled)return;const e=this.initCtx();if(!e)return;const i=e.currentTime,s=e.createOscillator(),l=e.createGain();s.type="sine",s.frequency.setValueAtTime(1e3,i),s.frequency.exponentialRampToValueAtTime(320,i+.05),l.gain.setValueAtTime(.3*this.volume,i),l.gain.exponentialRampToValueAtTime(.001,i+.06),s.connect(l),l.connect(e.destination),s.start(i),s.stop(i+.06)}playSlotSwitch(){if(!this.enabled)return;const e=this.initCtx();if(!e)return;const i=e.currentTime,s=e.createOscillator(),l=e.createGain();s.type="triangle",s.frequency.setValueAtTime(800,i),s.frequency.exponentialRampToValueAtTime(1200,i+.03),l.gain.setValueAtTime(.15*this.volume,i),l.gain.exponentialRampToValueAtTime(.001,i+.035),s.connect(l),l.connect(e.destination),s.start(i),s.stop(i+.035)}playStep(e="grass"){if(!this.enabled)return;const i=this.initCtx();if(!i)return;const s=i.currentTime,l=i.sampleRate*.06,c=i.createBuffer(1,l,i.sampleRate),h=c.getChannelData(0);for(let v=0;v<l;v++)h[v]=Math.random()*2-1;const d=i.createBufferSource();d.buffer=c;const m=i.createBiquadFilter(),p=i.createGain();e==="grass"?(m.type="lowpass",m.frequency.setValueAtTime(1100,s),m.frequency.linearRampToValueAtTime(400,s+.06)):e==="wood"?(m.type="bandpass",m.frequency.setValueAtTime(450,s),m.Q.setValueAtTime(2.5,s)):e==="sand"?(m.type="lowpass",m.frequency.setValueAtTime(800,s)):(m.type="bandpass",m.frequency.setValueAtTime(1400,s),m.Q.setValueAtTime(1.8,s)),p.gain.setValueAtTime(.18*this.volume,s),p.gain.exponentialRampToValueAtTime(.001,s+.06),d.connect(m),m.connect(p),p.connect(i.destination),d.start(s),d.stop(s+.06)}playPlace(e="grass"){if(!this.enabled)return;const i=this.initCtx();if(!i)return;const s=i.currentTime,l=i.createOscillator(),c=i.createGain();l.type="sine";const h=e==="wood"?220:e==="stone"?280:180;l.frequency.setValueAtTime(h,s),l.frequency.exponentialRampToValueAtTime(45,s+.12),c.gain.setValueAtTime(.35*this.volume,s),c.gain.exponentialRampToValueAtTime(.001,s+.12),l.connect(c),c.connect(i.destination),l.start(s),l.stop(s+.12);const d=i.sampleRate*.08,m=i.createBuffer(1,d,i.sampleRate),p=m.getChannelData(0);for(let y=0;y<d;y++)p[y]=Math.random()*2-1;const v=i.createBufferSource();v.buffer=m;const g=i.createBiquadFilter();g.type="lowpass",g.frequency.setValueAtTime(e==="stone"?1600:700,s);const S=i.createGain();S.gain.setValueAtTime(.25*this.volume,s),S.gain.exponentialRampToValueAtTime(.001,s+.08),v.connect(g),g.connect(S),S.connect(i.destination),v.start(s),v.stop(s+.08)}playBreak(e="grass"){if(!this.enabled)return;const i=this.initCtx();if(!i)return;const s=i.currentTime;if(e==="glass"){const v=i.createOscillator(),g=i.createGain();v.type="square",v.frequency.setValueAtTime(3200,s),v.frequency.exponentialRampToValueAtTime(600,s+.15),g.gain.setValueAtTime(.2*this.volume,s),g.gain.exponentialRampToValueAtTime(.001,s+.15),v.connect(g),g.connect(i.destination),v.start(s),v.stop(s+.15);return}const l=i.sampleRate*.14,c=i.createBuffer(1,l,i.sampleRate),h=c.getChannelData(0);for(let v=0;v<l;v++)h[v]=(Math.random()*2-1)*(1-v/l);const d=i.createBufferSource();d.buffer=c;const m=i.createBiquadFilter();m.type="bandpass",m.frequency.setValueAtTime(e==="stone"?1800:850,s),m.Q.setValueAtTime(2,s);const p=i.createGain();p.gain.setValueAtTime(.4*this.volume,s),p.gain.exponentialRampToValueAtTime(.001,s+.14),d.connect(m),m.connect(p),p.connect(i.destination),d.start(s),d.stop(s+.14)}playHit(){if(!this.enabled)return;const e=this.initCtx();if(!e)return;const i=e.currentTime,s=e.createOscillator(),l=e.createGain();s.type="triangle",s.frequency.setValueAtTime(240,i),s.frequency.exponentialRampToValueAtTime(60,i+.05),l.gain.setValueAtTime(.18*this.volume,i),l.gain.exponentialRampToValueAtTime(.001,i+.05),s.connect(l),l.connect(e.destination),s.start(i),s.stop(i+.05)}playLevelUp(){if(!this.enabled)return;const e=this.initCtx();if(!e)return;[523.25,659.25,783.99,1046.5].forEach((s,l)=>{const c=e.currentTime+l*.08,h=e.createOscillator(),d=e.createGain();h.type="sine",h.frequency.setValueAtTime(s,c),d.gain.setValueAtTime(.25*this.volume,c),d.gain.exponentialRampToValueAtTime(.001,c+.25),h.connect(d),d.connect(e.destination),h.start(c),h.stop(c+.25)})}}const YS=new M3,rr=64,or=64,po=48;function rm(o,e){let i=Math.imul(o|0,374761393)^Math.imul(e|0,668265263);return i=Math.imul(i^i>>>13,1274126177),(i>>>0)/4294967296}function y3(o,e){const i=Math.sin(o*.17)*Math.cos(e*.13)*3,s=Math.sin((o+e)*.09)*2,l=rm(o,e)*1.4;return Math.floor(8+i+s+l)}class E3{constructor(){le(this,"sizeX",rr);le(this,"sizeY",po);le(this,"sizeZ",or);le(this,"cells");le(this,"botOrigin");le(this,"onlineSpawn",null);this.cells=new Uint8Array(rr*po*or),this.generate(),this.botOrigin=[Math.floor((rr-33)/2),8,Math.floor((or-33)/2)]}index(e,i,s){return(i*or+s)*rr+e}inBounds(e,i,s){return e>=0&&i>=0&&s>=0&&e<rr&&i<po&&s<or}get(e,i,s){return this.inBounds(e,i,s)?this.cells[this.index(e,i,s)]:Xn}set(e,i,s,l){return!this.inBounds(e,i,s)||this.get(e,i,s)===11&&l===Xn?!1:(this.cells[this.index(e,i,s)]=l,!0)}breakBlock(e,i,s){if(!this.inBounds(e,i,s))return null;const l=this.get(e,i,s);return l===Xn||l===11?null:(this.cells[this.index(e,i,s)]=Xn,l)}placeBlock(e,i,s,l,c){if(!this.inBounds(e,i,s)||l===Xn||!Xa[l]||this.get(e,i,s)!==Xn)return!1;if(c){const h=c.y-1.62;if(e+1>c.x-.3&&e<c.x+.3&&i+1>h&&i<h+1.8&&s+1>c.z-.3&&s<c.z+.3)return!1}return this.cells[this.index(e,i,s)]=l,!0}isSolid(e,i,s){var c;const l=this.get(e,i,s);return((c=Xa[l])==null?void 0:c.solid)??!1}generate(){this.cells.fill(0);for(let e=0;e<or;e++)for(let i=0;i<rr;i++){const s=y3(i,e);for(let l=0;l<=s&&l<po;l++){let c=3;l===0?c=11:l===s?c=1:l>=s-3&&(c=2),this.set(i,l,e,c)}if(s>6&&s<po-6&&rm(i*3,e*7)>.97){const l=3+Math.floor(rm(i,e)*2);for(let c=1;c<=l;c++)this.set(i,s+c,e,6);for(let c=0;c<3;c++)for(let h=-2;h<=2;h++)for(let d=-2;d<=2;d++)Math.abs(h)+Math.abs(d)+c>4||h===0&&d===0&&c<2||this.set(i+h,s+l+c,e+d,7)}}}applyOnlineTerrain(e){var v,g,S,y;const{layers:i,cells:s,palette:l}=e,[c,h,d]=this.botOrigin,m=((v=i[0])==null?void 0:v.length)??0,p=((S=(g=i[0])==null?void 0:g[0])==null?void 0:S.length)??0;if(!(!p||!m)){this.cells.fill(Xn),this.onlineSpawn=e.player?{x:c+e.player[0],y:h+e.player[1]+1.62,z:d+e.player[2]}:null;for(let T=0;T<i.length;T++){const C=i[T];if(C)for(let x=0;x<C.length;x++){const M=C[x];if(M)for(let D=0;D<M.length;D++){const P=c+D,U=h+T,I=d+x;if(!this.inBounds(P,U,I))continue;this.cells[this.index(P,U,I)]=Xn;let L=Xn;const E=s==null?void 0:s[(T*p+x)*p+D];if(E&&l)for(const w of E){const Z=(y=l[String(w)])==null?void 0:y.name;if(Z&&Z!=="minecraft:air"){L=r3(Z);break}}L===Xn&&(L=a3(M[D]??" ")),L!==Xn&&(this.cells[this.index(P,U,I)]=L)}}}}}resetOnlineTerrain(){this.onlineSpawn=null,this.generate()}spawnPoint(){if(this.onlineSpawn)return{...this.onlineSpawn};const e=Math.floor(rr/2),i=Math.floor(or/2);let s=po-2;for(;s>1&&!this.isSolid(e,s-1,i);)s--;return{x:e+.5,y:s+1.62,z:i+.5}}}function dp(o){let e=o;const i=new Set;return{get(){return e},set(s){const l=typeof s=="function"?s(e):s;if(!Object.is(e,l)){e=l;for(const c of i)c(e)}},subscribe(s){return i.add(s),()=>{i.delete(s)}}}}function pp(o){const[e,i]=Se.useState(()=>o.get());return Se.useEffect(()=>(i(o.get()),o.subscribe(i)),[o]),e}function In({variant:o="secondary",size:e="md",className:i="",children:s,...l}){const c=o==="primary"?"ore-btn--primary":o==="danger"?"ore-btn--danger":"",h=e==="sm"?"ore-btn--sm":e==="lg"?"ore-btn--lg":"";return Pt.jsx("button",{type:"button",className:`ore-btn ${c} ${h} ${i}`.trim(),...l,children:s})}function om({className:o="",children:e,...i}){return Pt.jsx("div",{className:`ore-panel ${o}`.trim(),...i,children:e})}function mp({open:o,title:e,onClose:i,children:s}){return o?Pt.jsx("div",{className:"ore-modal-backdrop",role:"dialog","aria-modal":"true","aria-label":e,children:Pt.jsxs(om,{className:"ore-modal",children:[Pt.jsxs("div",{className:"ore-modal__header",children:[Pt.jsx("h2",{className:"ore-modal__title",children:e}),i&&Pt.jsx(In,{size:"sm",onClick:i,"aria-label":"Close",children:"✕"})]}),Pt.jsx("div",{className:"ore-modal__body",children:s})]})}):null}function T3({checked:o,onChange:e,label:i}){return Pt.jsxs("label",{className:"ore-toggle",children:[Pt.jsx("input",{type:"checkbox",checked:o,onChange:s=>e(s.target.checked),style:{display:"none"}}),Pt.jsx("span",{className:"ore-toggle__track","data-checked":o,children:Pt.jsx("span",{className:"ore-toggle__thumb"})}),Pt.jsx("span",{style:{fontSize:14,fontWeight:600},children:i})]})}function ZS({state:o,label:e}){return Pt.jsxs("span",{className:"ore-badge",children:[Pt.jsx("span",{className:"ore-badge__dot","data-state":o}),Pt.jsx("span",{children:e})]})}const KS=.0022;function b3(o,e){const i=(-o*180/Math.PI+180+360)%360,s=e*180/Math.PI;return{yaw:i,pitch:s}}function A3(){return new Intl.DateTimeFormat("ja-JP",{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date)}function R3({client:o,connectionSettings:e,onApplyConnectionSettings:i}){const s=Se.useRef(null),l=Se.useRef(null),c=Se.useRef(null),h=Se.useRef(new E3),d=Se.useRef(null),m=Se.useRef(null),p=Se.useRef(null),v=Se.useRef(null),g=Se.useRef({w:!1,a:!1,s:!1,d:!1,space:!1,shift:!1,ctrl:!1}),S=Se.useRef(!1),y=Se.useRef(0),T=Se.useRef([...qS]),C=Se.useRef(0),x=Se.useRef(0),M=Se.useRef(0),D=Se.useRef(""),P=Se.useMemo(()=>dp(null),[]),U=Se.useMemo(()=>dp(""),[]),I=Se.useMemo(()=>dp({x:0,y:0,z:0}),[]),L=pp(P),E=pp(U),w=pp(I),[Z,X]=Se.useState(!1),[W,$]=Se.useState(!1),[ht,k]=Se.useState(!1),[et,q]=Se.useState(!1),[H,ct]=Se.useState(!1),[it,ft]=Se.useState(0),[yt,Wt]=Se.useState([...qS]),[re,N]=Se.useState(""),[J,St]=Se.useState([]),[Et,bt]=Se.useState(!1),[Vt,ce]=Se.useState(!1),[xt,kt]=Se.useState(75),[Me,Te]=Se.useState(1),[Xe,Le]=Se.useState(()=>e??{mode:o.mode,wsUrl:"ws://127.0.0.1:8787/ws",server:"127.0.0.1:19132",authMode:"offline",playerName:"mcbe-rs"});Se.useEffect(()=>{e&&Le(e)},[e]);const we=Se.useCallback((Mt,ne)=>{St(ue=>[...ue.slice(-40),{id:Date.now()+Math.random(),time:A3(),text:Mt,source:ne}])},[]),$t=Se.useCallback(async Mt=>{const ne=Mt.op==="connect"||Mt.op==="disconnect"||Mt.op==="reconnect"||Mt.op==="clear_account";ne&&bt(!0);try{const ue=await o.sendCommand(Mt);return Mt.op==="chat"?(N(""),we(`You: ${Mt.text}`)):Mt.op==="disconnect"?P.set({connected:!1,loaded_sub_chunks:0,terrain:null}):Mt.op==="connect"||Mt.op==="reconnect"?P.set({connected:!0,phase:"ResourcePacks",loaded_sub_chunks:0,terrain:null}):ne&&ue&&typeof ue=="object"&&P.set(B=>({...B??{connected:!1},...ue})),U.set(""),!0}catch(ue){const B=ue instanceof Error?ue.message:"Command failed";return U.set(B),we(`[Error] ${B}`),!1}finally{ne&&bt(!1)}},[we,o,U,P]);Se.useEffect(()=>{let Mt=!0,ne=null;const ue=o.subscribeEvents(Ft=>{if(Mt)switch(Ft.type){case"text_received":we(Ft.text,Ft.source);break;case"disconnected":we(`Disconnected (code ${Ft.reason_code}): ${Ft.message??""}`),P.set(te=>te&&{...te,connected:!1,terrain:null});break;case"status_changed":Ft.status!=="active"&&P.set(te=>te&&{...te,connected:!1,terrain:null});break;case"phase_changed":P.set(te=>te&&{...te,phase:Ft.phase});break;case"sub_chunks_received":P.set(te=>te&&{...te,loaded_sub_chunks:Ft.loaded_sub_chunks});break;case"world_reset":P.set(te=>te&&{...te,terrain:null,loaded_sub_chunks:0});break}});async function B(){try{const Ft=await o.getStatus();if(!Mt)return;P.set(Ft),U.set("")}catch(Ft){if(!Mt)return;U.set(Ft instanceof Error?Ft.message:"Server unreachable")}finally{Mt&&(ne=setTimeout(B,document.hidden?2500:600))}}return B(),()=>{Mt=!1,ue(),ne&&clearTimeout(ne)}},[we,o,U,P]),Se.useEffect(()=>{var B,Ft,te;if(!Z)return;const Mt=L==null?void 0:L.terrain;if(!Mt||!Array.isArray(Mt.layers)||Mt.layers.length===0){if(D.current){D.current="",h.current.resetOnlineTerrain(),(B=m.current)==null||B.markDirty();const oe=d.current;oe&&(oe.pos=h.current.spawnPoint(),oe.vel={x:0,y:0,z:0})}return}const ne=`${((Ft=Mt.origin)==null?void 0:Ft.join(","))??""}:${Mt.layers.length}:${(L==null?void 0:L.loaded_sub_chunks)??0}`;if(ne===D.current)return;D.current=ne,h.current.applyOnlineTerrain({layers:Mt.layers,player:Mt.player,cells:Mt.cells,palette:Mt.palette}),(te=m.current)==null||te.markDirty();const ue=d.current;if(ue){ue.pos=h.current.spawnPoint(),ue.vel={x:0,y:0,z:0};const oe=L==null?void 0:L.rotation;oe&&(ue.pitch=oe[0]*Math.PI/180,ue.yaw=(180-oe[1])*Math.PI/180)}},[Z,L==null?void 0:L.loaded_sub_chunks,L==null?void 0:L.terrain]),Se.useEffect(()=>{var ae,At,qt;if(!Z)return;const Mt=s.current;if(!Mt)return;const ne=h.current,ue=(ae=P.get())==null?void 0:ae.terrain;(At=ue==null?void 0:ue.layers)!=null&&At.length?ne.applyOnlineTerrain({layers:ue.layers,player:ue.player,cells:ue.cells,palette:ue.palette}):ne.generate();const B=ne.spawnPoint(),Ft={pos:{x:B.x,y:B.y,z:B.z},vel:{x:0,y:0,z:0},yaw:0,pitch:0,onGround:!1,sneaking:!1},te=(qt=P.get())==null?void 0:qt.rotation;te&&(Ft.pitch=te[0]*Math.PI/180,Ft.yaw=(180-te[1])*Math.PI/180),d.current=Ft;const oe=new Mm;oe.background=new Re(7907327),oe.fog=new xm(7907327,28,72);const Ct=new Ti(xt,Mt.clientWidth/Math.max(1,Mt.clientHeight),.05,150);Ct.rotation.order="YXZ";const he=new Vx({antialias:!1,powerPreference:"high-performance"});he.setPixelRatio(Math.min(window.devicePixelRatio,2)),he.setSize(Mt.clientWidth,Mt.clientHeight),Mt.appendChild(he.domElement);const ie=new rb(16777215,4473941,.9);oe.add(ie);const fe=new bm(16774624,.85);fe.position.set(24,48,16),oe.add(fe);const O=new x3;m.current=O,O.rebuild(ne),oe.add(O.group);const b=new o3;b.resize(Mt.clientWidth,Mt.clientHeight),p.current=b,oe.add(Ct);let j=null;l.current&&(j=new l3(l.current),v.current=j);const Rt=()=>{Mt&&(Ct.aspect=Mt.clientWidth/Math.max(1,Mt.clientHeight),Ct.updateProjectionMatrix(),he.setSize(Mt.clientWidth,Mt.clientHeight),b.resize(Mt.clientWidth,Mt.clientHeight))};window.addEventListener("resize",Rt);const gt=()=>{S.current=document.pointerLockElement===he.domElement};document.addEventListener("pointerlockchange",gt);const Nt=ee=>{var Ot;if(S.current&&(Ft.yaw-=ee.movementX*KS*Me,Ft.pitch=Math.max(-Math.PI/2+.01,Math.min(Math.PI/2-.01,Ft.pitch-ee.movementY*KS*Me)),(Ot=P.get())!=null&&Ot.connected)){const _e=performance.now();if(_e-C.current>=180){C.current=_e;const Pe=b3(Ft.yaw,Ft.pitch);$t({op:"look",pitch:Pe.pitch,yaw:Pe.yaw})}}};window.addEventListener("mousemove",Nt);let Tt=null,ot=null,pt=!1;const Lt=ee=>{var Ot,_e;if(!(W||ht||et||H)){if(!S.current){(_e=(Ot=he.domElement).requestPointerLock)==null||_e.call(Ot);return}if(Tt){if(ee.button===0)pt=!0,ot={x:Tt.x,y:Tt.y,z:Tt.z,elapsed:0};else if(ee.button===2){const Pe=T.current[y.current]??1,xn=Tt.x+Tt.nx,ai=Tt.y+Tt.ny,qn=Tt.z+Tt.nz;ne.placeBlock(xn,ai,qn,Pe,Ft.pos)&&(O.markDirty(),b.swing(),YS.playPlace())}}}},F=ee=>{ee.button===0&&(pt=!1,ot=null,O.setBreakProgress(null,null))},mt=()=>{pt=!1,ot=null,O.setBreakProgress(null,null)},dt=ee=>ee.preventDefault();he.domElement.addEventListener("mousedown",Lt),he.domElement.addEventListener("contextmenu",dt),window.addEventListener("mouseup",F),window.addEventListener("blur",mt);let Dt=0,wt=performance.now(),Ut=0;const Qt=ee=>{var Wa,Ai;Dt=requestAnimationFrame(Qt);const Ot=Math.min(.05,(ee-wt)/1e3);wt=ee;const _e=g.current,Pe=W||ht||et||H,xn=Pe?0:(_e.w?1:0)-(_e.s?1:0),ai=Pe?0:(_e.d?1:0)-(_e.a?1:0),qn=!Pe&&_e.space;if(p3(ne,Ft,{forward:xn,strafe:ai,jump:qn,sneak:!Pe&&_e.shift,sprint:!Pe&&_e.ctrl},Ot),(Wa=P.get())!=null&&Wa.connected&&!Pe&&(ee-x.current>=220&&(xn!==0||ai!==0)&&(x.current=ee,Math.abs(xn)>=Math.abs(ai)?$t({op:"walk",distance:xn<0?-1:1}):$t({op:"walk_x",distance:ai<0?-1:1})),qn&&ee-M.current>=200&&(M.current=ee,$t({op:"jump"}))),Ct.position.set(Ft.pos.x,Ft.pos.y,Ft.pos.z),Ct.rotation.set(Ft.pitch,Ft.yaw,0,"YXZ"),Tt=m3(ne,Ft.pos,Ft.yaw,Ft.pitch,5),O.setHighlight(Tt),pt&&Tt){(!ot||ot.x!==Tt.x||ot.y!==Tt.y||ot.z!==Tt.z)&&(ot={x:Tt.x,y:Tt.y,z:Tt.z,elapsed:0});const qa=ne.get(Tt.x,Tt.y,Tt.z),Ma=((Ai=Xa[qa])==null?void 0:Ai.breakTime)??-1;if(Ma>0&&ot){ot.elapsed+=Ot;const Vi=Math.min(1,ot.elapsed/Ma);O.setBreakProgress(Tt,Vi),Vi>=1&&ne.breakBlock(Tt.x,Tt.y,Tt.z)!==null&&(O.markDirty(),O.setBreakProgress(null,null),ot=null,b.swing(),YS.playBreak())}else O.setBreakProgress(null,null)}else Tt||(ot=null),O.setBreakProgress(null,null);O.rebuild(ne),O.update(Ot);const ea=Math.hypot(Ft.vel.x,Ft.vel.z)>.2,Gi=ea&&!Pe&&_e.ctrl;b.update(Ot,ea,Gi),j==null||j.update(Ot,{isMoving:ea,isSprinting:Gi,isSneaking:Ft.sneaking,isOnGround:Ft.onGround,isSwinging:!1}),ee-Ut>120&&(Ut=ee,I.set({x:Math.round(Ft.pos.x*10)/10,y:Math.round(Ft.pos.y*10)/10,z:Math.round(Ft.pos.z*10)/10})),he.render(oe,Ct),b.render(he)};return Dt=requestAnimationFrame(Qt),()=>{cancelAnimationFrame(Dt),window.removeEventListener("resize",Rt),window.removeEventListener("mousemove",Nt),document.removeEventListener("pointerlockchange",gt),he.domElement.removeEventListener("mousedown",Lt),he.domElement.removeEventListener("contextmenu",dt),window.removeEventListener("mouseup",F),window.removeEventListener("blur",mt),O.dispose(),m.current===O&&(m.current=null),j==null||j.dispose(),he.dispose(),he.domElement.parentNode===Mt&&Mt.removeChild(he.domElement)}},[H,I,xt,ht,W,Z,$t,Me,et,P]),Se.useEffect(()=>{if(!Z)return;const Mt=B=>{var te;if(B.code==="Escape"){if(H){ct(!1);return}if(ht){k(!1);return}if(et){q(!1);return}$(oe=>{var he;const Ct=!oe;return Ct&&((he=document.exitPointerLock)==null||he.call(document)),Ct});return}if(H)return;if(B.code==="KeyT"||B.code==="Enter"){B.preventDefault(),(te=document.exitPointerLock)==null||te.call(document),ct(!0),setTimeout(()=>{var oe;return(oe=c.current)==null?void 0:oe.focus()},0);return}if(B.code==="KeyE"){B.preventDefault(),k(oe=>{var he;const Ct=!oe;return Ct&&((he=document.exitPointerLock)==null||he.call(document)),Ct});return}if(B.code.startsWith("Digit")){const oe=Number(B.code.replace("Digit",""))-1;oe>=0&&oe<9&&(y.current=oe,ft(oe))}const Ft=g.current;B.code==="KeyW"&&(Ft.w=!0),B.code==="KeyA"&&(Ft.a=!0),B.code==="KeyS"&&(Ft.s=!0),B.code==="KeyD"&&(Ft.d=!0),B.code==="Space"&&(Ft.space=!0),(B.code==="ShiftLeft"||B.code==="ShiftRight")&&(Ft.shift=!0),(B.code==="ControlLeft"||B.code==="ControlRight")&&(Ft.ctrl=!0)},ne=B=>{const Ft=g.current;B.code==="KeyW"&&(Ft.w=!1),B.code==="KeyA"&&(Ft.a=!1),B.code==="KeyS"&&(Ft.s=!1),B.code==="KeyD"&&(Ft.d=!1),B.code==="Space"&&(Ft.space=!1),(B.code==="ShiftLeft"||B.code==="ShiftRight")&&(Ft.shift=!1),(B.code==="ControlLeft"||B.code==="ControlRight")&&(Ft.ctrl=!1)},ue=B=>{if(W||ht||et||H)return;const Ft=B.deltaY>0?1:-1,te=(y.current+Ft+9)%9;y.current=te,ft(te)};return window.addEventListener("keydown",Mt),window.addEventListener("keyup",ne),window.addEventListener("wheel",ue,{passive:!0}),()=>{window.removeEventListener("keydown",Mt),window.removeEventListener("keyup",ne),window.removeEventListener("wheel",ue)}},[H,ht,W,Z,et]);const un=E?"error":L!=null&&L.connected?"online":"offline",en=E?`Error: ${E}`:L!=null&&L.connected?`Connected (${L.phase??"active"})`:"Offline / Standby";return Pt.jsxs("div",{className:"ore-shell",children:[!Z&&Pt.jsx("div",{className:"ore-modal-backdrop",style:{background:"radial-gradient(circle at 50% 35%, #233022 0%, #101214 70%, #090a0c 100%)"},children:Pt.jsx(om,{style:{width:"min(480px, 100%)",padding:24},children:Pt.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[Pt.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[Pt.jsx("h1",{style:{margin:0,fontSize:28,fontWeight:900,letterSpacing:"0.04em"},children:"MCBE-RS"}),Pt.jsx(ZS,{state:un,label:o.mode.toUpperCase()})]}),Pt.jsxs("p",{style:{margin:0,color:"var(--ore-text-muted)",fontSize:13},children:["Ore UI + Rust Bedrock Client (",en,")"]}),Pt.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[Pt.jsx(In,{variant:"primary",size:"lg",disabled:Et,onClick:()=>{if(L!=null&&L.connected){X(!0);return}$t({op:"connect"}).then(Mt=>{Mt&&X(!0)})},children:L!=null&&L.connected?"サーバーのワールドに参加":"サーバーへ接続して参加"}),Pt.jsx(In,{size:"md",disabled:Et,onClick:()=>void $t({op:"connect"}),children:L!=null&&L.connected?"サーバー接続済み":"接続のみ"}),(L==null?void 0:L.connected)&&Pt.jsx(In,{variant:"danger",size:"md",disabled:Et,onClick:()=>void $t({op:"disconnect"}),children:"サーバーから切断"}),Pt.jsx(In,{size:"md",onClick:()=>q(!0),children:"設定・接続先 (Settings)"})]})]})})}),Z&&Pt.jsx("div",{ref:s,className:"ore-viewport",tabIndex:0}),Z&&Pt.jsxs(Pt.Fragment,{children:[Pt.jsxs("div",{className:"ore-hud-top",children:[Pt.jsxs("div",{className:"ore-telemetry",children:[Pt.jsx(ZS,{state:un,label:en}),Pt.jsxs("div",{children:["XYZ: ",w.x.toFixed(1)," / ",w.y.toFixed(1)," / ",w.z.toFixed(1)]}),(L==null?void 0:L.loaded_sub_chunks)!==void 0&&Pt.jsxs("div",{children:["SubChunks: ",L.loaded_sub_chunks]})]}),Pt.jsxs("div",{style:{display:"flex",gap:8},children:[Pt.jsx(In,{size:"sm",onClick:()=>ct(Mt=>!Mt),children:"Chat (T)"}),Pt.jsx(In,{size:"sm",onClick:()=>k(Mt=>!Mt),children:"Inv (E)"}),Pt.jsx(In,{size:"sm",onClick:()=>$(!0),children:"Menu (Esc)"})]})]}),Pt.jsx("canvas",{ref:l,className:"ore-paperdoll",width:96,height:128}),Pt.jsx("div",{className:"ore-crosshair"}),(J.length>0||H)&&Pt.jsxs("div",{className:"ore-chat-panel",children:[J.length>0&&Pt.jsx("div",{className:"ore-chat-log",children:J.slice(-8).map(Mt=>Pt.jsxs("div",{children:[Pt.jsxs("span",{style:{color:"var(--ore-text-muted)",marginRight:6},children:["[",Mt.time,"]"]}),Mt.source&&Pt.jsxs("strong",{style:{marginRight:4},children:["<",Mt.source,">"]}),Pt.jsx("span",{children:Mt.text})]},Mt.id))}),H&&Pt.jsxs("form",{onSubmit:Mt=>{Mt.preventDefault(),re.trim()&&($t({op:"chat",text:re}),ct(!1))},style:{display:"flex",gap:6},children:[Pt.jsx("input",{ref:c,className:"ore-input",value:re,onChange:Mt=>N(Mt.target.value),placeholder:"チャットメッセージを入力..."}),Pt.jsx(In,{type:"submit",variant:"primary",size:"sm",children:"送信"})]})]}),Pt.jsxs("div",{className:"ore-hud-bottom",children:[Pt.jsx("div",{className:"ore-xp-bar",children:Pt.jsx("div",{className:"ore-xp-bar__fill",style:{width:L!=null&&L.connected?"100%":"25%"}})}),Pt.jsx("div",{className:"ore-hotbar",children:yt.map((Mt,ne)=>{var B;const ue=Xa[Mt];return Pt.jsx("button",{type:"button",className:"ore-hotbar-slot","data-selected":it===ne,onClick:()=>{y.current=ne,ft(ne)},title:(ue==null?void 0:ue.name)??`Block ${Mt}`,children:((B=ue==null?void 0:ue.name)==null?void 0:B.slice(0,5))??Mt},`${Mt}-${ne}`)})})]})]}),Pt.jsxs(mp,{open:W,title:"ゲームメニュー",onClose:()=>$(!1),children:[Pt.jsx(In,{variant:"primary",onClick:()=>$(!1),children:"ゲームに戻る"}),Pt.jsxs("div",{className:"ore-grid-2",children:[Pt.jsx(In,{disabled:Et,onClick:()=>void $t({op:L!=null&&L.connected?"reconnect":"connect"}),children:L!=null&&L.connected?"再接続":"サーバーに接続"}),Pt.jsx(In,{variant:"danger",disabled:Et||!(L!=null&&L.connected),onClick:()=>void $t({op:"disconnect"}),children:"切断"})]}),Pt.jsx(In,{onClick:()=>{$(!1),q(!0)},children:"設定 (Settings)"}),Pt.jsx(In,{onClick:()=>{$(!1),X(!1)},children:"タイトル画面へ戻る"})]}),Pt.jsx(mp,{open:ht,title:"ブロックインベントリ",onClose:()=>k(!1),children:Pt.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(6, 1fr)",gap:6},children:i3.map(Mt=>{var ue;const ne=Xa[Mt];return Pt.jsx(In,{size:"sm",onClick:()=>{Wt(B=>{const Ft=[...B];return Ft[it]=Mt,T.current=Ft,Ft}),k(!1)},children:((ue=ne==null?void 0:ne.name)==null?void 0:ue.slice(0,6))??Mt},Mt)})})}),Pt.jsxs(mp,{open:et,title:"設定・接続構成",onClose:()=>q(!1),children:[Pt.jsx(T3,{checked:Vt,onChange:Mt=>{ce(Mt),$t({op:"set_auto_jump",enabled:Mt})},label:"オートジャンプ (Auto-Jump)"}),Pt.jsxs("label",{style:{display:"flex",flexDirection:"column",gap:4,fontSize:13},children:[Pt.jsxs("span",{children:["FOV: ",xt]}),Pt.jsx("input",{type:"range",min:55,max:110,value:xt,onChange:Mt=>kt(Number(Mt.target.value))})]}),Pt.jsxs("label",{style:{display:"flex",flexDirection:"column",gap:4,fontSize:13},children:[Pt.jsxs("span",{children:["マウス感度: ",Me.toFixed(1),"x"]}),Pt.jsx("input",{type:"range",min:.3,max:2.5,step:.1,value:Me,onChange:Mt=>Te(Number(Mt.target.value))})]}),i&&Pt.jsxs(om,{style:{padding:12,display:"flex",flexDirection:"column",gap:10},children:[Pt.jsx("strong",{style:{fontSize:13},children:"バックエンド接続モード"}),Pt.jsxs("div",{className:"ore-grid-2",children:[Pt.jsx(In,{size:"sm",variant:Xe.mode==="tauri"?"primary":"secondary",onClick:()=>Le(Mt=>({...Mt,mode:"tauri"})),children:"インプロセス (Tauri)"}),Pt.jsx(In,{size:"sm",variant:Xe.mode==="websocket"?"primary":"secondary",onClick:()=>Le(Mt=>({...Mt,mode:"websocket"})),children:"外部 API (WebSocket)"})]}),Xe.mode==="tauri"?Pt.jsxs(Pt.Fragment,{children:[Pt.jsx("input",{className:"ore-input",value:Xe.server,onChange:Mt=>Le(ne=>({...ne,server:Mt.target.value})),placeholder:"Bedrock Server (例: 127.0.0.1:19132)"}),Pt.jsx("input",{className:"ore-input",value:Xe.playerName,onChange:Mt=>Le(ne=>({...ne,playerName:Mt.target.value})),placeholder:"オフラインプレイヤー名"})]}):Pt.jsx("input",{className:"ore-input",value:Xe.wsUrl,onChange:Mt=>Le(ne=>({...ne,wsUrl:Mt.target.value})),placeholder:"WebSocket URL (例: ws://127.0.0.1:8787/ws)"}),Pt.jsx(In,{variant:"primary",size:"sm",onClick:()=>{i(Xe),q(!1)},children:"接続設定を適用"})]})]})]})}function C3(){const o=Se.useMemo(()=>PE(),[]);return Se.useEffect(()=>()=>{var e;(e=o.dispose)==null||e.call(o)},[o]),Pt.jsx(R3,{client:o})}LE.createRoot(document.getElementById("root")).render(Pt.jsx(Se.StrictMode,{children:Pt.jsx(C3,{})}));
