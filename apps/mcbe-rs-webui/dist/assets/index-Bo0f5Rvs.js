var GE=Object.defineProperty;var VE=(o,t,i)=>t in o?GE(o,t,{enumerable:!0,configurable:!0,writable:!0,value:i}):o[t]=i;var Ft=(o,t,i)=>VE(o,typeof t!="symbol"?t+"":t,i);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const h of c.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&s(h)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function s(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var Ld={exports:{}},Tl={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Bv;function kE(){if(Bv)return Tl;Bv=1;var o=Symbol.for("react.transitional.element"),t=Symbol.for("react.fragment");function i(s,l,c){var h=null;if(c!==void 0&&(h=""+c),l.key!==void 0&&(h=""+l.key),"key"in l){c={};for(var d in l)d!=="key"&&(c[d]=l[d])}else c=l;return l=c.ref,{$$typeof:o,type:s,key:h,ref:l!==void 0?l:null,props:c}}return Tl.Fragment=t,Tl.jsx=i,Tl.jsxs=i,Tl}var Fv;function XE(){return Fv||(Fv=1,Ld.exports=kE()),Ld.exports}var Lt=XE(),Ud={exports:{}},ve={};/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Hv;function WE(){if(Hv)return ve;Hv=1;var o=Symbol.for("react.transitional.element"),t=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),p=Symbol.for("react.memo"),_=Symbol.for("react.lazy"),g=Symbol.for("react.activity"),v=Symbol.for("react.view_transition"),y=Symbol.iterator;function T(L){return L===null||typeof L!="object"?null:(L=y&&L[y]||L["@@iterator"],typeof L=="function"?L:null)}var D={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},S=Object.assign,M={};function N(L,tt,vt){this.props=L,this.context=tt,this.refs=M,this.updater=vt||D}N.prototype.isReactComponent={},N.prototype.setState=function(L,tt){if(typeof L!="object"&&typeof L!="function"&&L!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,L,tt,"setState")},N.prototype.forceUpdate=function(L){this.updater.enqueueForceUpdate(this,L,"forceUpdate")};function C(){}C.prototype=N.prototype;function U(L,tt,vt){this.props=L,this.context=tt,this.refs=M,this.updater=vt||D}var z=U.prototype=new C;z.constructor=U,S(z,N.prototype),z.isPureReactComponent=!0;var I=Array.isArray;function E(){}var A={H:null,A:null,T:null,S:null},Y=Object.prototype.hasOwnProperty;function H(L,tt,vt){var Tt=vt.ref;return{$$typeof:o,type:L,key:tt,ref:Tt!==void 0?Tt:null,props:vt}}function W(L,tt){return H(L.type,tt,L.props)}function $(L){return typeof L=="object"&&L!==null&&L.$$typeof===o}function lt(L){var tt={"=":"=0",":":"=2"};return"$"+L.replace(/[=:]/g,function(vt){return tt[vt]})}var G=/\/+/g;function et(L,tt){return typeof L=="object"&&L!==null&&L.key!=null?lt(""+L.key):tt.toString(36)}function q(L){switch(L.status){case"fulfilled":return L.value;case"rejected":throw L.reason;default:switch(typeof L.status=="string"?L.then(E,E):(L.status="pending",L.then(function(tt){L.status==="pending"&&(L.status="fulfilled",L.value=tt)},function(tt){L.status==="pending"&&(L.status="rejected",L.reason=tt)})),L.status){case"fulfilled":return L.value;case"rejected":throw L.reason}}throw L}function k(L,tt,vt,Tt,yt){var qt=typeof L;(qt==="undefined"||qt==="boolean")&&(L=null);var ue=!1;if(L===null)ue=!0;else switch(qt){case"bigint":case"string":case"number":ue=!0;break;case"object":switch(L.$$typeof){case o:case t:ue=!0;break;case _:return ue=L._init,k(ue(L._payload),tt,vt,Tt,yt)}}if(ue)return yt=yt(L),ue=Tt===""?"."+et(L,0):Tt,I(yt)?(vt="",ue!=null&&(vt=ue.replace(G,"$&/")+"/"),k(yt,tt,vt,"",function(Ce){return Ce})):yt!=null&&($(yt)&&(yt=W(yt,vt+(yt.key==null||L&&L.key===yt.key?"":(""+yt.key).replace(G,"$&/")+"/")+ue)),tt.push(yt)),1;ue=0;var Et=Tt===""?".":Tt+":";if(I(L))for(var kt=0;kt<L.length;kt++)Tt=L[kt],qt=Et+et(Tt,kt),ue+=k(Tt,tt,vt,qt,yt);else if(kt=T(L),typeof kt=="function")for(L=kt.call(L),kt=0;!(Tt=L.next()).done;)Tt=Tt.value,qt=Et+et(Tt,kt++),ue+=k(Tt,tt,vt,qt,yt);else if(qt==="object"){if(typeof L.then=="function")return k(q(L),tt,vt,Tt,yt);throw tt=String(L),Error("Objects are not valid as a React child (found: "+(tt==="[object Object]"?"object with keys {"+Object.keys(L).join(", ")+"}":tt)+"). If you meant to render a collection of children, use an array instead.")}return ue}function ft(L,tt,vt){if(L==null)return L;var Tt=[],yt=0;return k(L,Tt,"","",function(qt){return tt.call(vt,qt,yt++)}),Tt}function at(L){if(L._status===-1){var tt=L._result,vt=tt();vt.then(function(Tt){(L._status===0||L._status===-1)&&(L._status=1,L._result=Tt,vt.status===void 0&&(vt.status="fulfilled",vt.value=Tt))},function(Tt){(L._status===0||L._status===-1)&&(L._status=2,L._result=Tt,vt.status===void 0&&(vt.status="rejected",vt.reason=Tt))}),L._status===-1&&(L._status=0,L._result=vt)}if(L._status===1)return L._result.default;throw L._result}var ht=typeof reportError=="function"?reportError:function(L){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var tt=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof L=="object"&&L!==null&&typeof L.message=="string"?String(L.message):String(L),error:L});if(!window.dispatchEvent(tt))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",L);return}console.error(L)};function St(L){var tt=A.T,vt={};vt.types=tt!==null?tt.types:null,A.T=vt;try{var Tt=L(),yt=A.S;yt!==null&&yt(vt,Tt),typeof Tt=="object"&&Tt!==null&&typeof Tt.then=="function"&&Tt.then(E,ht)}catch(qt){ht(qt)}finally{tt!==null&&vt.types!==null&&(tt.types=vt.types),A.T=tt}}function Kt(L){var tt=A.T;if(tt!==null){var vt=tt.types;vt===null?tt.types=[L]:vt.indexOf(L)===-1&&vt.push(L)}else St(Kt.bind(null,L))}var le={map:ft,forEach:function(L,tt,vt){ft(L,function(){tt.apply(this,arguments)},vt)},count:function(L){var tt=0;return ft(L,function(){tt++}),tt},toArray:function(L){return ft(L,function(tt){return tt})||[]},only:function(L){if(!$(L))throw Error("React.Children.only expected to receive a single React element child.");return L}};return ve.Activity=g,ve.Children=le,ve.Component=N,ve.Fragment=i,ve.Profiler=l,ve.PureComponent=U,ve.StrictMode=s,ve.Suspense=m,ve.ViewTransition=v,ve.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=A,ve.__COMPILER_RUNTIME={__proto__:null,c:function(L){return A.H.useMemoCache(L)}},ve.addTransitionType=Kt,ve.cache=function(L){return function(){return L.apply(null,arguments)}},ve.cacheSignal=function(){return null},ve.cloneElement=function(L,tt,vt){if(L==null)throw Error("The argument must be a React element, but you passed "+L+".");var Tt=S({},L.props),yt=L.key;if(tt!=null)for(qt in tt.key!==void 0&&(yt=""+tt.key),tt)!Y.call(tt,qt)||qt==="key"||qt==="__self"||qt==="__source"||qt==="ref"&&tt.ref===void 0||(Tt[qt]=tt[qt]);var qt=arguments.length-2;if(qt===1)Tt.children=vt;else if(1<qt){for(var ue=Array(qt),Et=0;Et<qt;Et++)ue[Et]=arguments[Et+2];Tt.children=ue}return H(L.type,yt,Tt)},ve.createContext=function(L){return L={$$typeof:h,_currentValue:L,_currentValue2:L,_threadCount:0,Provider:null,Consumer:null},L.Provider=L,L.Consumer={$$typeof:c,_context:L},L},ve.createElement=function(L,tt,vt){var Tt,yt={},qt=null;if(tt!=null)for(Tt in tt.key!==void 0&&(qt=""+tt.key),tt)Y.call(tt,Tt)&&Tt!=="key"&&Tt!=="__self"&&Tt!=="__source"&&(yt[Tt]=tt[Tt]);var ue=arguments.length-2;if(ue===1)yt.children=vt;else if(1<ue){for(var Et=Array(ue),kt=0;kt<ue;kt++)Et[kt]=arguments[kt+2];yt.children=Et}if(L&&L.defaultProps)for(Tt in ue=L.defaultProps,ue)yt[Tt]===void 0&&(yt[Tt]=ue[Tt]);return H(L,qt,yt)},ve.createRef=function(){return{current:null}},ve.forwardRef=function(L){return{$$typeof:d,render:L}},ve.isValidElement=$,ve.lazy=function(L){return{$$typeof:_,_payload:{_status:-1,_result:L},_init:at}},ve.memo=function(L,tt){return{$$typeof:p,type:L,compare:tt===void 0?null:tt}},ve.startTransition=St,ve.unstable_useCacheRefresh=function(){return A.H.useCacheRefresh()},ve.use=function(L){return A.H.use(L)},ve.useActionState=function(L,tt,vt){return A.H.useActionState(L,tt,vt)},ve.useCallback=function(L,tt){return A.H.useCallback(L,tt)},ve.useContext=function(L){return A.H.useContext(L)},ve.useDebugValue=function(){},ve.useDeferredValue=function(L,tt){return A.H.useDeferredValue(L,tt)},ve.useEffect=function(L,tt){return A.H.useEffect(L,tt)},ve.useEffectEvent=function(L){return A.H.useEffectEvent(L)},ve.useId=function(){return A.H.useId()},ve.useImperativeHandle=function(L,tt,vt){return A.H.useImperativeHandle(L,tt,vt)},ve.useInsertionEffect=function(L,tt){return A.H.useInsertionEffect(L,tt)},ve.useLayoutEffect=function(L,tt){return A.H.useLayoutEffect(L,tt)},ve.useMemo=function(L,tt){return A.H.useMemo(L,tt)},ve.useOptimistic=function(L,tt){return A.H.useOptimistic(L,tt)},ve.useReducer=function(L,tt,vt){return A.H.useReducer(L,tt,vt)},ve.useRef=function(L){return A.H.useRef(L)},ve.useState=function(L){return A.H.useState(L)},ve.useSyncExternalStore=function(L,tt,vt){return A.H.useSyncExternalStore(L,tt,vt)},ve.useTransition=function(){return A.H.useTransition()},ve.version="19.3.1",ve}var Gv;function cm(){return Gv||(Gv=1,Ud.exports=WE()),Ud.exports}var pe=cm(),Od={exports:{}},bl={},Pd={exports:{}},Id={};/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Vv;function qE(){return Vv||(Vv=1,(function(o){function t(q,k){var ft=q.length;q.push(k);t:for(;0<ft;){var at=ft-1>>>1,ht=q[at];if(0<l(ht,k))q[at]=k,q[ft]=ht,ft=at;else break t}}function i(q){return q.length===0?null:q[0]}function s(q){if(q.length===0)return null;var k=q[0],ft=q.pop();if(ft!==k){q[0]=ft;t:for(var at=0,ht=q.length,St=ht>>>1;at<St;){var Kt=2*(at+1)-1,le=q[Kt],L=Kt+1,tt=q[L];if(0>l(le,ft))L<ht&&0>l(tt,le)?(q[at]=tt,q[L]=ft,at=L):(q[at]=le,q[Kt]=ft,at=Kt);else if(L<ht&&0>l(tt,ft))q[at]=tt,q[L]=ft,at=L;else break t}}return k}function l(q,k){var ft=q.sortIndex-k.sortIndex;return ft!==0?ft:q.id-k.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;o.unstable_now=function(){return c.now()}}else{var h=Date,d=h.now();o.unstable_now=function(){return h.now()-d}}var m=[],p=[],_=1,g=null,v=3,y=!1,T=!1,D=!1,S=!1,M=typeof setTimeout=="function"?setTimeout:null,N=typeof clearTimeout=="function"?clearTimeout:null,C=typeof setImmediate<"u"?setImmediate:null;function U(q){for(var k=i(p);k!==null;){if(k.callback===null)s(p);else if(k.startTime<=q)s(p),k.sortIndex=k.expirationTime,t(m,k);else break;k=i(p)}}function z(q){if(D=!1,U(q),!T)if(i(m)!==null)T=!0,I||(I=!0,$());else{var k=i(p);k!==null&&et(z,k.startTime-q)}}var I=!1,E=-1,A=5,Y=-1;function H(){return S?!0:!(o.unstable_now()-Y<A)}function W(){if(S=!1,I){var q=o.unstable_now();Y=q;var k=!0;try{t:{T=!1,D&&(D=!1,N(E),E=-1),y=!0;var ft=v;try{e:{for(U(q),g=i(m);g!==null&&!(g.expirationTime>q&&H());){var at=g.callback;if(typeof at=="function"){g.callback=null,v=g.priorityLevel;var ht=at(g.expirationTime<=q);if(q=o.unstable_now(),typeof ht=="function"){g.callback=ht,U(q),k=!0;break e}g===i(m)&&s(m),U(q)}else s(m);g=i(m)}if(g!==null)k=!0;else{var St=i(p);St!==null&&et(z,St.startTime-q),k=!1}}break t}finally{g=null,v=ft,y=!1}k=void 0}}finally{k?$():I=!1}}}var $;if(typeof C=="function")$=function(){C(W)};else if(typeof MessageChannel<"u"){var lt=new MessageChannel,G=lt.port2;lt.port1.onmessage=W,$=function(){G.postMessage(null)}}else $=function(){M(W,0)};function et(q,k){E=M(function(){q(o.unstable_now())},k)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(q){q.callback=null},o.unstable_forceFrameRate=function(q){0>q||125<q?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):A=0<q?Math.floor(1e3/q):5},o.unstable_getCurrentPriorityLevel=function(){return v},o.unstable_next=function(q){switch(v){case 1:case 2:case 3:var k=3;break;default:k=v}var ft=v;v=k;try{return q()}finally{v=ft}},o.unstable_requestPaint=function(){S=!0},o.unstable_runWithPriority=function(q,k){switch(q){case 1:case 2:case 3:case 4:case 5:break;default:q=3}var ft=v;v=q;try{return k()}finally{v=ft}},o.unstable_scheduleCallback=function(q,k,ft){var at=o.unstable_now();switch(typeof ft=="object"&&ft!==null?(ft=ft.delay,ft=typeof ft=="number"&&0<ft?at+ft:at):ft=at,q){case 1:var ht=-1;break;case 2:ht=250;break;case 5:ht=1073741823;break;case 4:ht=1e4;break;default:ht=5e3}return ht=ft+ht,q={id:_++,callback:k,priorityLevel:q,startTime:ft,expirationTime:ht,sortIndex:-1},ft>at?(q.sortIndex=ft,t(p,q),i(m)===null&&q===i(p)&&(D?(N(E),E=-1):D=!0,et(z,ft-at))):(q.sortIndex=ht,t(m,q),T||y||(T=!0,I||(I=!0,$()))),q},o.unstable_shouldYield=H,o.unstable_wrapCallback=function(q){var k=v;return function(){var ft=v;v=k;try{return q.apply(this,arguments)}finally{v=ft}}}})(Id)),Id}var kv;function YE(){return kv||(kv=1,Pd.exports=qE()),Pd.exports}var zd={exports:{}},Kn={};/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Xv;function ZE(){if(Xv)return Kn;Xv=1;var o=cm();function t(_){var g="https://react.dev/errors/"+_;if(1<arguments.length){g+="?args[]="+encodeURIComponent(arguments[1]);for(var v=2;v<arguments.length;v++)g+="&args[]="+encodeURIComponent(arguments[v])}return"Minified React error #"+_+"; visit "+g+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var s={d:{f:i,r:function(){throw Error(t(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),h=Symbol.for("react.optimistic_key");function d(_,g,v){var y=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:y==null?null:y===h?h:""+y,children:_,containerInfo:g,implementation:v}}var m=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function p(_,g){if(_==="font")return"";if(typeof g=="string")return g==="use-credentials"?g:""}return Kn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=s,Kn.browser=function(_){return{$$typeof:c,_reason:_}},Kn.createPortal=function(_,g){var v=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!g||g.nodeType!==1&&g.nodeType!==9&&g.nodeType!==11)throw Error(t(299));return d(_,g,null,v)},Kn.flushSync=function(_){var g=m.T,v=s.p;try{if(m.T=null,s.p=2,_)return _()}finally{m.T=g,s.p=v,s.d.f()}},Kn.preconnect=function(_,g){typeof _=="string"&&(g?(g=g.crossOrigin,g=typeof g=="string"?g==="use-credentials"?g:"":void 0):g=null,s.d.C(_,g))},Kn.prefetchDNS=function(_){typeof _=="string"&&s.d.D(_)},Kn.preinit=function(_,g){if(typeof _=="string"&&g&&typeof g.as=="string"){var v=g.as,y=p(v,g.crossOrigin),T=typeof g.integrity=="string"?g.integrity:void 0,D=typeof g.fetchPriority=="string"?g.fetchPriority:void 0;v==="style"?s.d.S(_,typeof g.precedence=="string"?g.precedence:void 0,{crossOrigin:y,integrity:T,fetchPriority:D}):v==="script"&&s.d.X(_,{crossOrigin:y,integrity:T,fetchPriority:D,nonce:typeof g.nonce=="string"?g.nonce:void 0})}},Kn.preinitModule=function(_,g){if(typeof _=="string")if(typeof g=="object"&&g!==null){if(g.as==null||g.as==="script"){var v=p(g.as,g.crossOrigin);s.d.M(_,{crossOrigin:v,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}}else g==null&&s.d.M(_)},Kn.preload=function(_,g){if(typeof _=="string"&&typeof g=="object"&&g!==null&&typeof g.as=="string"){var v=g.as,y=p(v,g.crossOrigin);s.d.L(_,v,{crossOrigin:y,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,type:typeof g.type=="string"?g.type:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0,referrerPolicy:typeof g.referrerPolicy=="string"?g.referrerPolicy:void 0,imageSrcSet:typeof g.imageSrcSet=="string"?g.imageSrcSet:void 0,imageSizes:typeof g.imageSizes=="string"?g.imageSizes:void 0,media:typeof g.media=="string"?g.media:void 0})}},Kn.preloadModule=function(_,g){if(typeof _=="string")if(g){var v=p(g.as,g.crossOrigin);s.d.m(_,{as:typeof g.as=="string"&&g.as!=="script"?g.as:void 0,crossOrigin:v,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}else s.d.m(_)},Kn.requestFormReset=function(_){s.d.r(_)},Kn.unstable_batchedUpdates=function(_,g){return _(g)},Kn.useFormState=function(_,g,v){return m.H.useFormState(_,g,v)},Kn.useFormStatus=function(){return m.H.useHostTransitionStatus()},Kn.version="19.3.1",Kn}var Wv;function KE(){if(Wv)return zd.exports;Wv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(t){console.error(t)}}return o(),zd.exports=ZE(),zd.exports}/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var qv;function QE(){if(qv)return bl;qv=1;var o=YE(),t=cm(),i=KE();function s(e){var n="https://react.dev/errors/"+e;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function c(e){for(var n=e,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(e=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?e:null}function h(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function d(e){if(e.tag===31){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function m(e){if(c(e)!==e)throw Error(s(188))}function p(e){var n=e.alternate;if(!n){if(n=c(e),n===null)throw Error(s(188));return n!==e?null:e}for(var a=e,r=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(r=u.return,r!==null){a=r;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return m(u),e;if(f===r)return m(u),n;f=f.sibling}throw Error(s(188))}if(a.return!==r.return)a=u,r=f;else{for(var x=!1,w=u.child;w;){if(w===a){x=!0,a=u,r=f;break}if(w===r){x=!0,r=u,a=f;break}w=w.sibling}if(!x){for(w=f.child;w;){if(w===a){x=!0,a=f,r=u;break}if(w===r){x=!0,r=f,a=u;break}w=w.sibling}if(!x)throw Error(s(189))}}if(a.alternate!==r)throw Error(s(190))}if(a.tag!==3)throw Error(s(188));return a.stateNode.current===a?e:n}function _(e){var n=e.tag;if(n===5||n===26||n===27||n===6)return e;for(e=e.child;e!==null;){if(n=_(e),n!==null)return n;e=e.sibling}return null}function g(e,n,a,r,u,f){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&a(e,r,u,f)||(e.tag!==22||e.memoizedState===null)&&(n||e.tag!==5&&e.tag!==27)&&g(e.child,n,a,r,u,f))return!0;e=e.sibling}return!1}function v(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function y(e){var n=!1;for(e=e.return;e!==null&&(e.tag===4&&(n=!0),!(e.tag===3||e.tag===5||e.tag===27));)e=e.return;return n}function T(e){var n=[null,null],a=v(e);return a===null||D(n,e,a.child,{foundSelf:!1}),n}function D(e,n,a,r){for(;a!==null;){if(a===n)r.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(r.foundSelf)return e[1]=a,!0;e[0]=a}else if((a.tag!==22||a.memoizedState===null)&&D(e,n,a.child,r))return!0;a=a.sibling}return!1}function S(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(s(559))}}var M=null,N=null;function C(e,n,a){return e===a?!0:e===n?(M=e,!0):!1}function U(e,n,a){return e===a?(N=e,!1):e===n?(N!==null&&(M=e),!0):!1}function z(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function I(e,n,a){for(var r=0,u=e;u;u=a(u))r++;u=0;for(var f=n;f;f=a(f))u++;for(;0<r-u;)e=a(e),r--;for(;0<u-r;)n=a(n),u--;for(;r--;){if(e===n||n!==null&&e===n.alternate)return e;e=a(e),n=a(n)}return null}var E=Object.assign,A=Symbol.for("react.element"),Y=Symbol.for("react.transitional.element"),H=Symbol.for("react.portal"),W=Symbol.for("react.fragment"),$=Symbol.for("react.strict_mode"),lt=Symbol.for("react.profiler"),G=Symbol.for("react.consumer"),et=Symbol.for("react.context"),q=Symbol.for("react.forward_ref"),k=Symbol.for("react.suspense"),ft=Symbol.for("react.suspense_list"),at=Symbol.for("react.memo"),ht=Symbol.for("react.lazy"),St=Symbol.for("react.activity"),Kt=Symbol.for("react.legacy_hidden"),le=Symbol.for("react.memo_cache_sentinel"),L=Symbol.for("react.view_transition"),tt=Symbol.for("react.recoverable"),vt=Symbol.iterator;function Tt(e){return e===null||typeof e!="object"?null:(e=vt&&e[vt]||e["@@iterator"],typeof e=="function"?e:null)}var yt=Symbol.for("react.client.reference");function qt(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===yt?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case W:return"Fragment";case lt:return"Profiler";case $:return"StrictMode";case k:return"Suspense";case ft:return"SuspenseList";case St:return"Activity";case L:return"ViewTransition"}if(typeof e=="object")switch(e.$$typeof){case H:return"Portal";case et:return e.displayName||"Context";case G:return(e._context.displayName||"Context")+".Consumer";case q:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case at:return n=e.displayName||null,n!==null?n:qt(e.type)||"Memo";case ht:n=e._payload,e=e._init;try{return qt(e(n))}catch{}}return null}var ue=Array.isArray,Et=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,kt=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Ce={pending:!1,data:null,method:null,action:null},ge=[],cn=-1;function Re(e){return{current:e}}function Ne(e){0>cn||(e.current=ge[cn],ge[cn]=null,cn--)}function se(e,n){cn++,ge[cn]=e.current,e.current=n}var an=Re(null),ke=Re(null),Ve=Re(null),An=Re(null);function Rn(e,n){switch(se(Ve,n),se(ke,e),se(an,null),n.nodeType){case 9:case 11:e=(e=n.documentElement)&&(e=e.namespaceURI)?Y_(e):0;break;default:if(e=n.tagName,n=n.namespaceURI)n=Y_(n),e=Z_(n,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}Ne(an),se(an,e)}function P(){Ne(an),Ne(ke),Ne(Ve)}function te(e){var n=e.memoizedState;n!==null&&(io._currentValue=n.memoizedState,se(An,e)),n=an.current;var a=Z_(n,e.type);n!==a&&(se(ke,e),se(an,a))}function wt(e){ke.current===e&&(Ne(an),Ne(ke)),An.current===e&&(Ne(An),io._currentValue=Ce)}var bt,Mt;function Yt(e){if(bt===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);bt=n&&n[1]||"",Mt=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+bt+e+Mt}var Gt=!1;function re(e,n){if(!e||Gt)return"";Gt=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(n){var xt=function(){throw Error()};if(Object.defineProperty(xt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(xt,[])}catch(Wt){var K=Wt}Reflect.construct(e,[],xt)}else{try{xt.call()}catch(Wt){K=Wt}xt=!1;try{var ot=Object.getOwnPropertyDescriptor(e.prototype,"props");Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),xt=!0,new e}finally{xt&&(ot!==void 0?Object.defineProperty(e.prototype,"props",ot):delete e.prototype.props)}}}else{try{throw Error()}catch(Wt){K=Wt}(xt=e())&&typeof xt.catch=="function"&&xt.catch(function(){})}}catch(Wt){if(Wt&&K&&typeof Wt.stack=="string")return[Wt.stack,K.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=r.DetermineComponentFrameRoot(),x=f[0],w=f[1];if(x&&w){var B=x.split(`
`),J=w.split(`
`);for(u=r=0;r<B.length&&!B[r].includes("DetermineComponentFrameRoot");)r++;for(;u<J.length&&!J[u].includes("DetermineComponentFrameRoot");)u++;if(r===B.length||u===J.length)for(r=B.length-1,u=J.length-1;1<=r&&0<=u&&B[r]!==J[u];)u--;for(;1<=r&&0<=u;r--,u--)if(B[r]!==J[u]){if(r!==1||u!==1)do if(r--,u--,0>u||B[r]!==J[u]){var ut=`
`+B[r].replace(" at new "," at ");return e.displayName&&ut.includes("<anonymous>")&&(ut=ut.replace("<anonymous>",e.displayName)),ut}while(1<=r&&0<=u);break}}}finally{Gt=!1,Error.prepareStackTrace=a}return(a=e?e.displayName||e.name:"")?Yt(a):""}function O(e,n){switch(e.tag){case 26:case 27:case 5:return Yt(e.type);case 16:return Yt("Lazy");case 13:return e.child!==n&&n!==null?Yt("Suspense Fallback"):Yt("Suspense");case 19:return Yt("SuspenseList");case 0:case 15:return re(e.type,!1);case 11:return re(e.type.render,!1);case 1:return re(e.type,!0);case 31:return Yt("Activity");case 30:return Yt("ViewTransition");default:return""}}function b(e){try{var n="",a=null;do n+=O(e,a),a=e,e=e.return;while(e);return n}catch(r){return`
Error generating stack: `+r.message+`
`+r.stack}}var j=Object.prototype.hasOwnProperty,At=o.unstable_scheduleCallback,gt=o.unstable_cancelCallback,zt=o.unstable_shouldYield,Ht=o.unstable_requestPaint,dt=o.unstable_now,mt=o.unstable_getCurrentPriorityLevel,Bt=o.unstable_ImmediatePriority,F=o.unstable_UserBlockingPriority,pt=o.unstable_NormalPriority,ct=o.unstable_LowPriority,Ut=o.unstable_IdlePriority,Dt=o.log,Nt=o.unstable_setDisableYieldValue,ee=null,ae=null;function Rt(e){if(typeof Dt=="function"&&Nt(e),ae&&typeof ae.setStrictMode=="function")try{ae.setStrictMode(ee,e)}catch{}}var Jt=Math.clz32?Math.clz32:ze,_e=Math.log,Xt=Math.LN2;function ze(e){return e>>>=0,e===0?32:31-(_e(e)/Xt|0)|0}var fn=256,Qn=262144,Oi=4194304;function ui(e){var n=e&42;if(n!==0)return n;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function Ia(e,n,a){var r=e.pendingLanes;if(r===0)return 0;var u=0,f=e.suspendedLanes,x=e.pingedLanes;e=e.warmLanes;var w=r&134217727;return w!==0?(r=w&~f,r!==0?u=ui(r):(x&=w,x!==0?u=ui(x):a||(a=w&~e,a!==0&&(u=ui(a))))):(w=r&~f,w!==0?u=ui(w):x!==0?u=ui(x):a||(a=r&~e,a!==0&&(u=ui(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function ji(e,n){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&n)===0}function za(e,n){(n&8)!==0&&(n|=n&32);var a=e.entangledLanes;if(a!==0)for(e=e.entanglements,a&=n;0<a;){var r=31-Jt(a),u=1<<r;n|=e[r],a&=~u}return n}function Si(e,n){switch(e){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function ci(){var e=Oi;return Oi<<=1,(Oi&62914560)===0&&(Oi=4194304),e}function $i(e){for(var n=[],a=0;31>a;a++)n.push(e);return n}function ta(e,n){e.pendingLanes|=n,n!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function Se(e,n,a,r,u,f){var x=e.pendingLanes;e.pendingLanes=a,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=a,e.entangledLanes&=a,e.errorRecoveryDisabledLanes&=a,e.shellSuspendCounter=0;var w=e.entanglements,B=e.expirationTimes,J=e.hiddenUpdates;for(a=x&~a;0<a;){var ut=31-Jt(a),xt=1<<ut;w[ut]=0,B[ut]=-1;var K=J[ut];if(K!==null)for(J[ut]=null,ut=0;ut<K.length;ut++){var ot=K[ut];ot!==null&&(ot.lane&=-536870913)}a&=~xt}r!==0&&Qe(e,r,0),f!==0&&u===0&&e.tag!==0&&(e.suspendedLanes|=f&~(x&~n))}function Qe(e,n,a){e.pendingLanes|=n,e.suspendedLanes&=~n;var r=31-Jt(n);e.entangledLanes|=n,e.entanglements[r]=e.entanglements[r]|1073741824|a&261930}function Xe(e,n){var a=e.entangledLanes|=n;for(e=e.entanglements;a;){var r=31-Jt(a),u=1<<r;u&n|e[r]&n&&(e[r]|=n),a&=~u}}function ni(e,n){var a=n&-n;return a=(a&42)!==0?1:ea(a),(a&(e.suspendedLanes|n))!==0?0:a}function ea(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function _n(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function Pi(){var e=kt.p;return e!==0?e:(e=window.event,e===void 0?32:Nv(e.type))}function fi(e,n){var a=kt.p;try{return kt.p=e,n()}finally{kt.p=a}}var wn=Math.random().toString(36).slice(2),rn="__reactFiber$"+wn,mn="__reactProps$"+wn,R="__reactContainer$"+wn,V="__reactEvents$"+wn,st="__reactListeners$"+wn,Z="__reactHandles$"+wn,rt="__reactResources$"+wn,Ot="__reactMarker$"+wn,Qt="__reactLoad$"+wn;function Pt(e){delete e[rn],delete e[mn],delete e[st],delete e[Z]}function Ct(e){var n;if(n=e[rn])return n;for(var a=e.parentNode;a;){if(n=a[R]||a[rn]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(e=fv(e);e!==null;){if(a=e[rn])return a;e=fv(e)}return n}e=a,a=e.parentNode}return null}function Vt(e){if(e=e[rn]||e[R]){var n=e.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return e}return null}function ne(e){var n=e.tag;if(n===5||n===26||n===27||n===6)return e.stateNode;throw Error(s(33))}function ce(e){var n=e[rt];return n||(n=e[rt]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function It(e){e[Ot]=!0}function ye(e){e[Qt]=void 0}var Ze=new Set,Me={};function me(e,n){on(e,n),on(e+"Capture",n)}function on(e,n){for(Me[e]=n,e=0;e<n.length;e++)Ze.add(n[e])}var jt=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Fn={},Fe={};function Ba(e){return j.call(Fe,e)?!0:j.call(Fn,e)?!1:jt.test(e)?Fe[e]=!0:(Fn[e]=!0,!1)}var he=!1;function qs(){var e=he;return he=!1,e}function Mi(e,n,a){if(Ba(n))if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":e.removeAttribute(n);return;case"boolean":var r=n.toLowerCase().slice(0,5);if(r!=="data-"&&r!=="aria-"){e.removeAttribute(n);return}}e.setAttribute(n,a)}}function Ii(e,n,a){if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(n);return}e.setAttribute(n,a)}}function Ee(e,n,a,r){if(r===null)e.removeAttribute(a);else{switch(typeof r){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(a);return}e.setAttributeNS(n,a,r)}}function We(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function hi(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function pn(e,n,a){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,n);if(!e.hasOwnProperty(n)&&typeof r<"u"&&typeof r.get=="function"&&typeof r.set=="function"){var u=r.get,f=r.set;return Object.defineProperty(e,n,{configurable:!0,get:function(){return u.call(this)},set:function(x){a=""+x,f.call(this,x)}}),Object.defineProperty(e,n,{enumerable:r.enumerable}),{getValue:function(){return a},setValue:function(x){a=""+x},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function Sn(e){if(!e._valueTracker){var n=hi(e)?"checked":"value";e._valueTracker=pn(e,n,""+e[n])}}function zi(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var a=n.getValue(),r="";return e&&(r=hi(e)?e.checked?"true":"false":e.value),e=r,e!==a?(n.setValue(e),!0):!1}var Zl=/[\n"\\]/g;function Bi(e){return e.replace(Zl,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function uf(e,n,a,r,u,f,x,w){e.name="",x!=null&&typeof x!="function"&&typeof x!="symbol"&&typeof x!="boolean"?e.type=x:e.removeAttribute("type"),n!=null?x==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+We(n)):e.value!==""+We(n)&&(e.value=""+We(n)):x!=="submit"&&x!=="reset"||e.removeAttribute("value"),n!=null?x==="number"&&e.value==n?cf(e,We(e.value)):cf(e,We(n)):a!=null?cf(e,We(a)):r!=null&&e.removeAttribute("value"),u==null&&f!=null&&(e.defaultChecked=!!f),u!=null&&(e.checked=u&&typeof u!="function"&&typeof u!="symbol"),w!=null&&typeof w!="function"&&typeof w!="symbol"&&typeof w!="boolean"?e.name=""+We(w):e.removeAttribute("name")}function Im(e,n,a,r,u,f,x,w){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(e.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){Sn(e);return}a=a!=null?""+We(a):"",n=n!=null?""+We(n):a,w||n===e.value||(e.value=n),e.defaultValue=n}r=r??u,r=typeof r!="function"&&typeof r!="symbol"&&!!r,e.checked=w?e.checked:!!r,e.defaultChecked=!!r,x!=null&&typeof x!="function"&&typeof x!="symbol"&&typeof x!="boolean"&&(e.name=x),Sn(e)}function cf(e,n){e.defaultValue!==""+n&&(e.defaultValue=""+n)}function Mr(e,n,a,r){if(e=e.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<e.length;a++)u=n.hasOwnProperty("$"+e[a].value),e[a].selected!==u&&(e[a].selected=u),u&&r&&(e[a].defaultSelected=!0)}else{for(a=""+We(a),n=null,u=0;u<e.length;u++){if(e[u].value===a){e[u].selected=!0,r&&(e[u].defaultSelected=!0);return}n!==null||e[u].disabled||(n=e[u])}n!==null&&(n.selected=!0)}}function zm(e,n,a){if(n!=null&&(n=""+We(n),n!==e.value&&(e.value=n),a==null)){e.defaultValue!==n&&(e.defaultValue=n);return}e.defaultValue=a!=null?""+We(a):""}function Bm(e,n,a,r){if(n==null){if(r!=null){if(a!=null)throw Error(s(92));if(ue(r)){if(1<r.length)throw Error(s(93));r=r[0]}a=r}a==null&&(a=""),n=a}a=We(n),e.defaultValue=a,r=e.textContent,r===a&&r!==""&&r!==null&&(e.value=r),Sn(e)}function yr(e,n){if(n){var a=e.firstChild;if(a&&a===e.lastChild&&a.nodeType===3){a.nodeValue=n;return}}e.textContent=n}var uM=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Fm(e,n,a){var r=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?r?e.setProperty(n,""):n==="float"?e.cssFloat="":e[n]="":r?e.setProperty(n,a):typeof a!="number"||a===0||uM.has(n)?n==="float"?e.cssFloat=a:e[n]=(""+a).trim():e[n]=a+"px"}function Hm(e,n,a){if(n!=null&&typeof n!="object")throw Error(s(62));if(e=e.style,a!=null){for(var r in a)!a.hasOwnProperty(r)||n!=null&&n.hasOwnProperty(r)||(r.indexOf("--")===0?e.setProperty(r,""):r==="float"?e.cssFloat="":e[r]="",he=!0);for(var u in n)r=n[u],n.hasOwnProperty(u)&&a[u]!==r&&(Fm(e,u,r),he=!0)}else for(var f in n)n.hasOwnProperty(f)&&Fm(e,f,n[f])}function ff(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var cM=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),fM=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Kl(e){return fM.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function pa(){}var hf=null;function df(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Er=null,Tr=null;function Gm(e){var n=Vt(e);if(n&&(e=n.stateNode)){var a=e[mn]||null;t:switch(e=n.stateNode,n.type){case"input":if(uf(e,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=e;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+Bi(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var r=a[n];if(r!==e&&r.form===e.form){var u=r[mn]||null;if(!u)throw Error(s(90));uf(r,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)r=a[n],r.form===e.form&&zi(r)}break t;case"textarea":zm(e,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&Mr(e,!!a.multiple,n,!1)}}}var pf=!1;function Vm(e,n,a){if(pf)return e(n,a);pf=!0;try{var r=e(n);return r}finally{if(pf=!1,(Er!==null||Tr!==null)&&(Ku(),Er&&(n=Er,e=Tr,Tr=Er=null,Gm(n),e)))for(n=0;n<e.length;n++)Gm(e[n])}}function Io(e,n){var a=e.stateNode;if(a===null)return null;var r=a[mn]||null;if(r===null)return null;a=r[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break t;default:e=!1}if(e)return null;if(a&&typeof a!="function")throw Error(s(231,n,typeof a));return a}var Fa=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),mf=!1;if(Fa)try{var zo={};Object.defineProperty(zo,"passive",{get:function(){mf=!0}}),window.addEventListener("test",zo,zo),window.removeEventListener("test",zo,zo)}catch{mf=!1}var ls=null,gf=null,Ql=null;function km(){if(Ql)return Ql;var e,n=gf,a=n.length,r,u="value"in ls?ls.value:ls.textContent,f=u.length;for(e=0;e<a&&n[e]===u[e];e++);var x=a-e;for(r=1;r<=x&&n[a-r]===u[f-r];r++);return Ql=u.slice(e,1<r?1-r:void 0)}function Jl(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function jl(){return!0}function Xm(){return!1}function ii(e){function n(a,r,u,f,x){this._reactName=a,this._targetInst=u,this.type=r,this.nativeEvent=f,this.target=x,this.currentTarget=null;for(var w in e)e.hasOwnProperty(w)&&(a=e[w],this[w]=a?a(f):f[w]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?jl:Xm,this.isPropagationStopped=Xm,this}return E(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=jl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=jl)},persist:function(){},isPersistent:jl}),n}var us={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},$l=ii(us),Bo=E({},us,{view:0,detail:0}),hM=ii(Bo),_f,vf,Fo,tu=E({},Bo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Sf,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==Fo&&(Fo&&e.type==="mousemove"?(_f=e.screenX-Fo.screenX,vf=e.screenY-Fo.screenY):vf=_f=0,Fo=e),_f)},movementY:function(e){return"movementY"in e?e.movementY:vf}}),Wm=ii(tu),dM=E({},tu,{dataTransfer:0}),pM=ii(dM),mM=E({},Bo,{relatedTarget:0}),xf=ii(mM),gM=E({},us,{animationName:0,elapsedTime:0,pseudoElement:0}),_M=ii(gM),vM=E({},us,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),xM=ii(vM),SM=E({},us,{data:0}),qm=ii(SM),MM={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},yM={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},EM={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function TM(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=EM[e])?!!n[e]:!1}function Sf(){return TM}var bM=E({},Bo,{key:function(e){if(e.key){var n=MM[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=Jl(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?yM[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Sf,charCode:function(e){return e.type==="keypress"?Jl(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Jl(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),AM=ii(bM),RM=E({},tu,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Ym=ii(RM),wM=E({},us,{submitter:0}),CM=ii(wM),DM=E({},Bo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Sf}),NM=ii(DM),LM=E({},us,{propertyName:0,elapsedTime:0,pseudoElement:0}),UM=ii(LM),OM=E({},tu,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),PM=ii(OM),IM=E({},us,{newState:0,oldState:0,source:0}),zM=ii(IM),BM=[9,13,27,32],Mf=Fa&&"CompositionEvent"in window,Ho=null;Fa&&"documentMode"in document&&(Ho=document.documentMode);var FM=Fa&&"TextEvent"in window&&!Ho,Zm=Fa&&(!Mf||Ho&&8<Ho&&11>=Ho),Km=" ",Qm=!1;function Jm(e,n){switch(e){case"keyup":return BM.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function jm(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var br=!1;function HM(e,n){switch(e){case"compositionend":return jm(n);case"keypress":return n.which!==32?null:(Qm=!0,Km);case"textInput":return e=n.data,e===Km&&Qm?null:e;default:return null}}function GM(e,n){if(br)return e==="compositionend"||!Mf&&Jm(e,n)?(e=km(),Ql=gf=ls=null,br=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Zm&&n.locale!=="ko"?null:n.data;default:return null}}var VM={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function $m(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!VM[e.type]:n==="textarea"}function t0(e,n,a,r){Er?Tr?Tr.push(r):Tr=[r]:Er=r,n=ec(n,"onChange"),0<n.length&&(a=new $l("onChange","change",null,a,r),e.push({event:a,listeners:n}))}var Go=null,Vo=null;function kM(e){G_(e,0)}function eu(e){var n=ne(e);if(zi(n))return e}function e0(e,n){if(e==="change")return n}var n0=!1;if(Fa){var yf;if(Fa){var Ef="oninput"in document;if(!Ef){var i0=document.createElement("div");i0.setAttribute("oninput","return;"),Ef=typeof i0.oninput=="function"}yf=Ef}else yf=!1;n0=yf&&(!document.documentMode||9<document.documentMode)}function a0(){Go&&(Go.detachEvent("onpropertychange",s0),Vo=Go=null)}function s0(e){if(e.propertyName==="value"&&eu(Vo)){var n=[];t0(n,Vo,e,df(e)),Vm(kM,n)}}function XM(e,n,a){e==="focusin"?(a0(),Go=n,Vo=a,Go.attachEvent("onpropertychange",s0)):e==="focusout"&&a0()}function WM(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return eu(Vo)}function qM(e,n){if(e==="click")return eu(n)}function YM(e,n){if(e==="input"||e==="change")return eu(n)}function ZM(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}var yi=typeof Object.is=="function"?Object.is:ZM;function ko(e,n){if(yi(e,n))return!0;if(typeof e!="object"||e===null||typeof n!="object"||n===null)return!1;var a=Object.keys(e),r=Object.keys(n);if(a.length!==r.length)return!1;for(r=0;r<a.length;r++){var u=a[r];if(!j.call(n,u)||!yi(e[u],n[u]))return!1}return!0}function Tf(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function r0(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function o0(e,n){var a=r0(e);e=0;for(var r;a;){if(a.nodeType===3){if(r=e+a.textContent.length,e<=n&&r>=n)return{node:a,offset:n-e};e=r}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=r0(a)}}function l0(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?l0(e,n.parentNode):"contains"in e?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function u0(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var n=Tf(e.document);n instanceof e.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)e=n.contentWindow;else break;n=Tf(e.document)}return n}function bf(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}var KM=Fa&&"documentMode"in document&&11>=document.documentMode,Ar=null,Af=null,Xo=null,Rf=!1;function c0(e,n,a){var r=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;Rf||Ar==null||Ar!==Tf(r)||(r=Ar,"selectionStart"in r&&bf(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Xo&&ko(Xo,r)||(Xo=r,r=ec(Af,"onSelect"),0<r.length&&(n=new $l("onSelect","select",null,n,a),e.push({event:n,listeners:r}),n.target=Ar)))}function Ys(e,n){var a={};return a[e.toLowerCase()]=n.toLowerCase(),a["Webkit"+e]="webkit"+n,a["Moz"+e]="moz"+n,a}var Rr={animationend:Ys("Animation","AnimationEnd"),animationiteration:Ys("Animation","AnimationIteration"),animationstart:Ys("Animation","AnimationStart"),transitionrun:Ys("Transition","TransitionRun"),transitionstart:Ys("Transition","TransitionStart"),transitioncancel:Ys("Transition","TransitionCancel"),transitionend:Ys("Transition","TransitionEnd")},wf={},f0={};Fa&&(f0=document.createElement("div").style,"AnimationEvent"in window||(delete Rr.animationend.animation,delete Rr.animationiteration.animation,delete Rr.animationstart.animation),"TransitionEvent"in window||delete Rr.transitionend.transition);function Zs(e){if(wf[e])return wf[e];if(!Rr[e])return e;var n=Rr[e],a;for(a in n)if(n.hasOwnProperty(a)&&a in f0)return wf[e]=n[a];return e}var h0=Zs("animationend"),d0=Zs("animationiteration"),p0=Zs("animationstart"),QM=Zs("transitionrun"),JM=Zs("transitionstart"),jM=Zs("transitioncancel"),m0=Zs("transitionend"),g0=new Map,Cf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Cf.push("scrollEnd");function na(e,n){g0.set(e,n),me(n,[e])}var $M=0;function Ha(e,n){if(e.name!=null&&e.name!=="auto")return e.name;if(n.autoName!==null)return n.autoName;e=ra.identifierPrefix;var a=$M++;return e="_"+e+"t_"+a.toString(32)+"_",n.autoName=e}function _0(e){if(e==null||typeof e=="string")return e;var n=null,a=Yr;if(a!==null)for(var r=0;r<a.length;r++){var u=e[a[r]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??e.default}function Ga(e,n){return e=_0(e),n=_0(n),n==null?e==="auto"?null:e:n==="auto"?null:n}var nu=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},Fi=[],wr=0,Df=0;function iu(){for(var e=wr,n=Df=wr=0;n<e;){var a=Fi[n];Fi[n++]=null;var r=Fi[n];Fi[n++]=null;var u=Fi[n];Fi[n++]=null;var f=Fi[n];if(Fi[n++]=null,r!==null&&u!==null){var x=r.pending;x===null?u.next=u:(u.next=x.next,x.next=u),r.pending=u}f!==0&&v0(a,u,f)}}function au(e,n,a,r){Fi[wr++]=e,Fi[wr++]=n,Fi[wr++]=a,Fi[wr++]=r,Df|=r,e.lanes|=r,e=e.alternate,e!==null&&(e.lanes|=r)}function Nf(e,n,a,r){return au(e,n,a,r),su(e)}function Ks(e,n){return au(e,null,null,n),su(e)}function v0(e,n,a){e.lanes|=a;var r=e.alternate;r!==null&&(r.lanes|=a);for(var u=!1,f=e.return;f!==null;)f.childLanes|=a,r=f.alternate,r!==null&&(r.childLanes|=a),f.tag===22&&(e=f.stateNode,e===null||e._visibility&1||(u=!0)),e=f,f=f.return;return e.tag===3?(f=e.stateNode,u&&n!==null&&(u=31-Jt(a),e=f.hiddenUpdates,r=e[u],r===null?e[u]=[n]:r.push(n),n.lane=a|536870912),f):null}function su(e){if(50<hl)throw hl=0,Zu=null,Error(s(185));for(var n=e.return;n!==null;)e=n,n=e.return;return e.tag===3?e.stateNode:null}var Cr={};function ty(e,n,a,r){this.tag=e,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function di(e,n,a,r){return new ty(e,n,a,r)}function Lf(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Va(e,n){var a=e.alternate;return a===null?(a=di(e.tag,n,e.key,e.mode),a.elementType=e.elementType,a.type=e.type,a.stateNode=e.stateNode,a.alternate=e,e.alternate=a):(a.pendingProps=n,a.type=e.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=e.flags&1206910976,a.childLanes=e.childLanes,a.lanes=e.lanes,a.child=e.child,a.memoizedProps=e.memoizedProps,a.memoizedState=e.memoizedState,a.updateQueue=e.updateQueue,n=e.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=e.sibling,a.index=e.index,a.ref=e.ref,a.refCleanup=e.refCleanup,a}function x0(e,n){e.flags&=1206910978;var a=e.alternate;return a===null?(e.childLanes=0,e.lanes=n,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=a.childLanes,e.lanes=a.lanes,e.child=a.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=a.memoizedProps,e.memoizedState=a.memoizedState,e.updateQueue=a.updateQueue,e.type=a.type,n=a.dependencies,e.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),e}function ru(e,n,a,r,u,f){var x=0;if(r=e,typeof r=="function")Lf(r)&&(x=1);else if(typeof r=="string")x=wE(e,a,an.current)?26:e==="html"||e==="head"||e==="body"?27:5;else t:switch(r){case St:return e=di(31,a,n,u),e.elementType=St,e.lanes=f,e;case W:return Qs(a.children,u,f,n);case $:x=8,u|=24;break;case lt:return e=di(12,a,n,u|2),e.elementType=lt,e.lanes=f,e;case k:return e=di(13,a,n,u),e.elementType=k,e.lanes=f,e;case ft:return e=di(19,a,n,u),e.elementType=ft,e.lanes=f,e;case Kt:case L:return e=u|32,e=di(30,a,n,e),e.elementType=L,e.lanes=f,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r=="object"&&r!==null)switch(r.$$typeof){case et:x=10;break t;case G:x=9;break t;case q:x=11;break t;case at:x=14;break t;case ht:x=16,r=null;break t}x=29,a=Error(s(130,e===null?"null":typeof e,"")),r=null}return n=di(x,a,n,u),n.elementType=e,n.type=r,n.lanes=f,n}function Qs(e,n,a,r){return e=di(7,e,r,n),e.lanes=a,e}function Uf(e,n,a){return e=di(6,e,null,n),e.lanes=a,e}function S0(e){var n=di(18,null,null,0);return n.stateNode=e,n}function Of(e,n,a){return n=di(4,e.children!==null?e.children:[],e.key,n),n.lanes=a,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}var M0=new WeakMap;function Hi(e,n){if(typeof e=="object"&&e!==null){var a=M0.get(e);return a!==void 0?a:(n={value:e,source:n,stack:b(n)},M0.set(e,n),n)}return{value:e,source:n,stack:b(n)}}var Dr=[],Nr=0,ou=null,Wo=0,Gi=[],Vi=0,cs=null,ma=1,ga="";function ka(e,n){Dr[Nr++]=Wo,Dr[Nr++]=ou,ou=e,Wo=n}function y0(e,n,a){Gi[Vi++]=ma,Gi[Vi++]=ga,Gi[Vi++]=cs,cs=e;var r=ma;e=ga;var u=32-Jt(r)-1;r&=~(1<<u),a+=1;var f=32-Jt(n)+u;if(30<f){var x=u-u%5;f=(r&(1<<x)-1).toString(32),r>>=x,u-=x,ma=1<<32-Jt(n)+u|a<<u|r,ga=f+e}else ma=1<<f|a<<u|r,ga=e}function lu(e){e.return!==null&&(ka(e,1),y0(e,1,0))}function Pf(e){for(;e===ou;)ou=Dr[--Nr],Dr[Nr]=null,Wo=Dr[--Nr],Dr[Nr]=null;for(;e===cs;)cs=Gi[--Vi],Gi[Vi]=null,ga=Gi[--Vi],Gi[Vi]=null,ma=Gi[--Vi],Gi[Vi]=null}function E0(e,n){Gi[Vi++]=ma,Gi[Vi++]=ga,Gi[Vi++]=cs,ma=n.id,ga=n.overflow,cs=e}var Hn=null,hn=null,De=!1,fs=null,ki=!1,If=Error(s(519));function hs(e){var n=Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw qo(Hi(n,e)),If}function T0(e){var n=e.stateNode,a=e.type,r=e.memoizedProps;switch(n[rn]=e,n[mn]=r,a){case"dialog":Ue("cancel",n),Ue("close",n);break;case"iframe":case"object":case"embed":Ue("load",n);break;case"video":case"audio":for(a=0;a<pl.length;a++)Ue(pl[a],n);break;case"source":Ue("error",n);break;case"img":case"image":case"link":Ue("error",n),Ue("load",n);break;case"details":Ue("toggle",n);break;case"input":Ue("invalid",n),Im(n,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case"select":Ue("invalid",n);break;case"textarea":Ue("invalid",n),Bm(n,r.value,r.defaultValue,r.children)}a=r.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||r.suppressHydrationWarning===!0||W_(n.textContent,a)?(r.popover!=null&&(Ue("beforetoggle",n),Ue("toggle",n)),r.onScroll!=null&&Ue("scroll",n),r.onScrollEnd!=null&&Ue("scrollend",n),r.onClick!=null&&(n.onclick=pa),n=!0):n=!1,n||hs(e,!0)}function uu(e){for(Hn=e.return;Hn;)switch(Hn.tag){case 5:case 31:case 13:ki=!1;return;case 27:case 3:ki=!0;return;default:Hn=Hn.return}}function Lr(e){if(e!==Hn)return!1;if(!De)return uu(e),De=!0,!1;var n=e.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=e.type,a=!(a!=="form"&&a!=="button")||hd(e.type,e.memoizedProps)),a=!a),a&&hn&&hs(e),uu(e),n===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(s(317));hn=cv(e)}else if(n===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(s(317));hn=cv(e)}else n===27?(n=hn,ws(e.type)?(e=Md,Md=null,hn=e):hn=n):hn=Hn?Wi(e.stateNode.nextSibling):null;return!0}function Js(){hn=Hn=null,De=!1}function zf(){var e=fs;return e!==null&&(gi===null?gi=e:gi.push.apply(gi,e),fs=null),e}function qo(e){fs===null?fs=[e]:fs.push(e)}var Bf=Re(null),js=null,Xa=null;function ds(e,n,a){se(Bf,n._currentValue),n._currentValue=a}function Wa(e){e._currentValue=Bf.current,Ne(Bf)}function cu(e,n,a){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===a)break;e=e.return}}function Ff(e,n,a,r){var u=e.child;for(u!==null&&(u.return=e);u!==null;){var f=u.dependencies;if(f!==null){var x=u.child;f=f.firstContext;t:for(;f!==null;){var w=f;f=u;for(var B=0;B<n.length;B++)if(w.context===n[B]){f.lanes|=a,w=f.alternate,w!==null&&(w.lanes|=a),cu(f.return,a,e),r||(x=null);break t}f=w.next}}else if(u.tag===18){if(x=u.return,x===null)throw Error(s(341));x.lanes|=a,f=x.alternate,f!==null&&(f.lanes|=a),cu(x,a,e),x=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,x=u.alternate,x!==null&&(x.lanes|=a),cu(u.return,a,e),x=u.child,x=x!==null?x.sibling:null):x=u.child;if(x!==null)x.return=u;else for(x=u;x!==null;){if(x===e){x=null;break}if(u=x.sibling,u!==null){u.return=x.return,x=u;break}x=x.return}u=x}}function $s(e,n,a,r){e=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var x=u.alternate;if(x===null)throw Error(s(387));if(x=x.memoizedProps,x!==null){var w=u.type;yi(u.pendingProps.value,x.value)||(e!==null?e.push(w):e=[w])}}else if(u===An.current){if(x=u.alternate,x===null)throw Error(s(387));x.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(e!==null?e.push(io):e=[io])}u=u.return}return e!==null&&Ff(n,e,a,r),n.flags|=262144,e!==null}function fu(e){for(e=e.firstContext;e!==null;){if(!yi(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function tr(e){js=e,Xa=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function Xn(e){return b0(js,e)}function hu(e,n){return js===null&&tr(e),b0(e,n)}function b0(e,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},Xa===null){if(e===null)throw Error(s(308));Xa=n,e.dependencies={lanes:0,firstContext:n},e.flags|=524288}else Xa=Xa.next=n;return a}var ey=typeof AbortController<"u"?AbortController:function(){var e=[],n=this.signal={aborted:!1,addEventListener:function(a,r){e.push(r)}};this.abort=function(){n.aborted=!0,e.forEach(function(a){return a()})}},ny=o.unstable_scheduleCallback,iy=o.unstable_NormalPriority,Cn={$$typeof:et,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Hf(){return{controller:new ey,data:new Map,refCount:0}}function Yo(e){e.refCount--,e.refCount===0&&ny(iy,function(){e.controller.abort()})}function A0(e,n){if((e.pendingLanes&4194048)!==0){var a=e.transitionTypes;for(a===null&&(a=e.transitionTypes=[]),e=0;e<n.length;e++){var r=n[e];a.indexOf(r)===-1&&a.push(r)}}}var Zo=null;function ay(e){var n=e.transitionTypes;return e.transitionTypes=null,n}var Ko=null,Gf=0,er=0,Ur=null;function sy(e,n){if(Ko===null){var a=Ko=[];Gf=0,er=id(),Ur={status:"pending",value:void 0,then:function(r){a.push(r)}}}return Gf++,n.then(R0,R0),n}function R0(){if(--Gf===0&&(Zo=null,Ko!==null)){Ur!==null&&(Ur.status="fulfilled");var e=Ko;Ko=null,er=0,Ur=null;for(var n=0;n<e.length;n++)(0,e[n])()}}function ry(e,n){var a=[],r={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return e.then(function(){r.status="fulfilled",r.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(r.status="rejected",r.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),r}var w0=Et.S;Et.S=function(e,n){if(S_=dt(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&sy(e,n),Zo!==null)for(var a=Jr;a!==null;)A0(a,Zo),a=a.next;if(a=e.types,a!==null){for(var r=Jr;r!==null;)A0(r,a),r=r.next;if(er!==0){r=Zo,r===null&&(r=Zo=[]);for(var u=0;u<a.length;u++){var f=a[u];r.indexOf(f)===-1&&r.push(f)}}}w0!==null&&w0(e,n)};var nr=Re(null);function Vf(){var e=nr.current;return e!==null?e:ln.pooledCache}function du(e,n){n===null?se(nr,nr.current):se(nr,n.pool)}function C0(){var e=Vf();return e===null?null:{parent:Cn._currentValue,pool:e}}var Or=Error(s(460)),kf=Error(s(474)),pu=Error(s(542)),mu={then:function(){}};function D0(e){return e=e.status,e==="fulfilled"||e==="rejected"}function N0(e,n,a){switch(a=e[a],a===void 0?e.push(n):a!==n&&(n.then(pa,pa),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw e=n.reason,U0(e),e===void 0&&!("reason"in n)?Error(s(600)):e;default:if(typeof n.status=="string")n.then(pa,pa);else{if(e=ln,e!==null&&100<e.shellSuspendCounter)throw Error(s(482));e=n,e.status="pending",e.then(function(r){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=r}},function(r){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=r}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw e=n.reason,U0(e),e}throw ar=n,Or}}function ir(e){try{var n=e._init;return n(e._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(ar=a,Or):a}}var ar=null;function L0(){if(ar===null)throw Error(s(459));var e=ar;return ar=null,e}function U0(e){if(e===Or||e===pu)throw Error(s(483))}var Pr=null,Qo=0;function gu(e){var n=Qo;return Qo+=1,Pr===null&&(Pr=[]),N0(Pr,e,n)}function ps(e,n){n=n.props.ref,e.ref=n!==void 0?n:null}function _u(e,n){throw n.$$typeof===A?Error(s(525)):(e=Object.prototype.toString.call(n),Error(s(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e)))}function O0(e){function n(Q,X){if(e){var nt=Q.deletions;nt===null?(Q.deletions=[X],Q.flags|=16):nt.push(X)}}function a(Q,X){if(!e)return null;for(;X!==null;)n(Q,X),X=X.sibling;return null}function r(Q){for(var X=new Map;Q!==null;)Q.key===null?X.set(Q.index,Q):X.set(Q.key,Q),Q=Q.sibling;return X}function u(Q,X){return Q=Va(Q,X),Q.index=0,Q.sibling=null,Q}function f(Q,X,nt){return Q.index=nt,e?(nt=Q.alternate,nt!==null?(nt=nt.index,nt<X?(Q.flags|=2,X):nt):(Q.flags|=134217730,X)):(Q.flags|=1048576,X)}function x(Q){return e&&Q.alternate===null&&(Q.flags|=134217730),Q}function w(Q,X,nt,_t){return X===null||X.tag!==6?(X=Uf(nt,Q.mode,_t),X.return=Q,X):(X=u(X,nt),X.return=Q,X)}function B(Q,X,nt,_t){var $t=nt.type;return $t===W?(Q=ut(Q,X,nt.props.children,_t,nt.key),ps(Q,nt),Q):X!==null&&(X.elementType===$t||typeof $t=="object"&&$t!==null&&$t.$$typeof===ht&&ir($t)===X.type)?(X=u(X,nt.props),ps(X,nt),X.return=Q,X):(X=ru(nt.type,nt.key,nt.props,null,Q.mode,_t),ps(X,nt),X.return=Q,X)}function J(Q,X,nt,_t){return X===null||X.tag!==4||X.stateNode.containerInfo!==nt.containerInfo||X.stateNode.implementation!==nt.implementation?(X=Of(nt,Q.mode,_t),X.return=Q,X):(X=u(X,nt.children||[]),X.return=Q,X)}function ut(Q,X,nt,_t,$t){return X===null||X.tag!==7?(X=Qs(nt,Q.mode,_t,$t),X.return=Q,X):(X=u(X,nt),X.return=Q,X)}function xt(Q,X,nt){if(typeof X=="string"&&X!==""||typeof X=="number"||typeof X=="bigint")return X=Uf(""+X,Q.mode,nt),X.return=Q,X;if(typeof X=="object"&&X!==null){switch(X.$$typeof){case Y:return nt=ru(X.type,X.key,X.props,null,Q.mode,nt),ps(nt,X),nt.return=Q,nt;case H:return X=Of(X,Q.mode,nt),X.return=Q,X;case ht:return X=ir(X),xt(Q,X,nt)}if(ue(X)||Tt(X))return X=Qs(X,Q.mode,nt,null),X.return=Q,X;if(typeof X.then=="function")return xt(Q,gu(X),nt);if(X.$$typeof===et)return xt(Q,hu(Q,X),nt);_u(Q,X)}return null}function K(Q,X,nt,_t){var $t=X!==null?X.key:null;if(typeof nt=="string"&&nt!==""||typeof nt=="number"||typeof nt=="bigint")return $t!==null?null:w(Q,X,""+nt,_t);if(typeof nt=="object"&&nt!==null){switch(nt.$$typeof){case Y:return nt.key===$t?B(Q,X,nt,_t):null;case H:return nt.key===$t?J(Q,X,nt,_t):null;case ht:return nt=ir(nt),K(Q,X,nt,_t)}if(ue(nt)||Tt(nt))return $t!==null?null:ut(Q,X,nt,_t,null);if(typeof nt.then=="function")return K(Q,X,gu(nt),_t);if(nt.$$typeof===et)return K(Q,X,hu(Q,nt),_t);_u(Q,nt)}return null}function ot(Q,X,nt,_t,$t){if(typeof _t=="string"&&_t!==""||typeof _t=="number"||typeof _t=="bigint")return Q=Q.get(nt)||null,w(X,Q,""+_t,$t);if(typeof _t=="object"&&_t!==null){switch(_t.$$typeof){case Y:return Q=Q.get(_t.key===null?nt:_t.key)||null,B(X,Q,_t,$t);case H:return Q=Q.get(_t.key===null?nt:_t.key)||null,J(X,Q,_t,$t);case ht:return _t=ir(_t),ot(Q,X,nt,_t,$t)}if(ue(_t)||Tt(_t))return Q=Q.get(nt)||null,ut(X,Q,_t,$t,null);if(typeof _t.then=="function")return ot(Q,X,nt,gu(_t),$t);if(_t.$$typeof===et)return ot(Q,X,nt,hu(X,_t),$t);_u(X,_t)}return null}function Wt(Q,X,nt,_t){for(var $t=null,Pe=null,oe=X,fe=X=0,Ln=null;oe!==null&&fe<nt.length;fe++){oe.index>fe?(Ln=oe,oe=null):Ln=oe.sibling;var He=K(Q,oe,nt[fe],_t);if(He===null){oe===null&&(oe=Ln);break}e&&oe&&He.alternate===null&&n(Q,oe),X=f(He,X,fe),Pe===null?$t=He:Pe.sibling=He,Pe=He,oe=Ln}if(fe===nt.length)return a(Q,oe),De&&ka(Q,fe),$t;if(oe===null){for(;fe<nt.length;fe++)oe=xt(Q,nt[fe],_t),oe!==null&&(X=f(oe,X,fe),Pe===null?$t=oe:Pe.sibling=oe,Pe=oe);return De&&ka(Q,fe),$t}for(oe=r(oe);fe<nt.length;fe++)Ln=ot(oe,Q,fe,nt[fe],_t),Ln!==null&&(e&&(He=Ln.alternate,He!==null&&oe.delete(He.key===null?fe:He.key)),X=f(Ln,X,fe),Pe===null?$t=Ln:Pe.sibling=Ln,Pe=Ln);return e&&oe.forEach(function(Us){return n(Q,Us)}),De&&ka(Q,fe),$t}function ie(Q,X,nt,_t){if(nt==null)throw Error(s(151));for(var $t=null,Pe=null,oe=X,fe=X=0,Ln=null,He=nt.next();oe!==null&&!He.done;fe++,He=nt.next()){oe.index>fe?(Ln=oe,oe=null):Ln=oe.sibling;var Us=K(Q,oe,He.value,_t);if(Us===null){oe===null&&(oe=Ln);break}e&&oe&&Us.alternate===null&&n(Q,oe),X=f(Us,X,fe),Pe===null?$t=Us:Pe.sibling=Us,Pe=Us,oe=Ln}if(He.done)return a(Q,oe),De&&ka(Q,fe),$t;if(oe===null){for(;!He.done;fe++,He=nt.next())He=xt(Q,He.value,_t),He!==null&&(X=f(He,X,fe),Pe===null?$t=He:Pe.sibling=He,Pe=He);return De&&ka(Q,fe),$t}for(oe=r(oe);!He.done;fe++,He=nt.next())He=ot(oe,Q,fe,He.value,_t),He!==null&&(e&&(Ln=He.alternate,Ln!==null&&oe.delete(Ln.key===null?fe:Ln.key)),X=f(He,X,fe),Pe===null?$t=He:Pe.sibling=He,Pe=He);return e&&oe.forEach(function(HE){return n(Q,HE)}),De&&ka(Q,fe),$t}function be(Q,X,nt,_t){if(typeof nt=="object"&&nt!==null&&nt.type===W&&nt.key===null&&nt.props.ref===void 0&&(nt=nt.props.children),typeof nt=="object"&&nt!==null){switch(nt.$$typeof){case Y:t:{for(var $t=nt.key;X!==null;){if(X.key===$t){if($t=nt.type,$t===W){if(X.tag===7){a(Q,X.sibling),_t=u(X,nt.props.children),ps(_t,nt),_t.return=Q,Q=_t;break t}}else if(X.elementType===$t||typeof $t=="object"&&$t!==null&&$t.$$typeof===ht&&ir($t)===X.type){a(Q,X.sibling),_t=u(X,nt.props),ps(_t,nt),_t.return=Q,Q=_t;break t}a(Q,X);break}else n(Q,X);X=X.sibling}nt.type===W?(_t=Qs(nt.props.children,Q.mode,_t,nt.key),ps(_t,nt),_t.return=Q,Q=_t):(_t=ru(nt.type,nt.key,nt.props,null,Q.mode,_t),ps(_t,nt),_t.return=Q,Q=_t)}return x(Q);case H:t:{for($t=nt.key;X!==null;){if(X.key===$t)if(X.tag===4&&X.stateNode.containerInfo===nt.containerInfo&&X.stateNode.implementation===nt.implementation){a(Q,X.sibling),_t=u(X,nt.children||[]),_t.return=Q,Q=_t;break t}else{a(Q,X);break}else n(Q,X);X=X.sibling}_t=Of(nt,Q.mode,_t),_t.return=Q,Q=_t}return x(Q);case ht:return nt=ir(nt),be(Q,X,nt,_t)}if(ue(nt))return Wt(Q,X,nt,_t);if(Tt(nt)){if($t=Tt(nt),typeof $t!="function")throw Error(s(150));return nt=$t.call(nt),ie(Q,X,nt,_t)}if(typeof nt.then=="function")return be(Q,X,gu(nt),_t);if(nt.$$typeof===et)return be(Q,X,hu(Q,nt),_t);_u(Q,nt)}return typeof nt=="string"&&nt!==""||typeof nt=="number"||typeof nt=="bigint"?(nt=""+nt,X!==null&&X.tag===6?(a(Q,X.sibling),_t=u(X,nt),_t.return=Q,Q=_t):(a(Q,X),_t=Uf(nt,Q.mode,_t),_t.return=Q,Q=_t),x(Q)):a(Q,X)}return function(Q,X,nt,_t){try{Qo=0;var $t=be(Q,X,nt,_t);return Pr=null,$t}catch(oe){if(oe===Or||oe===pu)throw oe;var Pe=di(29,oe,null,Q.mode);return Pe.lanes=_t,Pe.return=Q,Pe}finally{}}}var sr=O0(!0),P0=O0(!1),ms=!1;function Xf(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Wf(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function gs(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function _s(e,n,a){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(qe&2)!==0){var u=r.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),r.pending=n,n=su(e),v0(e,null,a),n}return au(e,r,n,a),su(e)}function Jo(e,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var r=n.lanes;r&=e.pendingLanes,a|=r,n.lanes=a,Xe(e,a)}}function qf(e,n){var a=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,a===r)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var x={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=x:f=f.next=x,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:r.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:r.shared,callbacks:r.callbacks},e.updateQueue=a;return}e=a.lastBaseUpdate,e===null?a.firstBaseUpdate=n:e.next=n,a.lastBaseUpdate=n}var Yf=!1;function jo(){if(Yf){var e=Ur;if(e!==null)throw e}}function $o(e,n,a,r){Yf=!1;var u=e.updateQueue;ms=!1;var f=u.firstBaseUpdate,x=u.lastBaseUpdate,w=u.shared.pending;if(w!==null){u.shared.pending=null;var B=w,J=B.next;B.next=null,x===null?f=J:x.next=J,x=B;var ut=e.alternate;ut!==null&&(ut=ut.updateQueue,w=ut.lastBaseUpdate,w!==x&&(w===null?ut.firstBaseUpdate=J:w.next=J,ut.lastBaseUpdate=B))}if(f!==null){var xt=u.baseState;x=0,ut=J=B=null,w=f;do{var K=w.lane&-536870913,ot=K!==w.lane;if(ot?(Oe&K)===K:(r&K)===K){K!==0&&K===er&&(Yf=!0),ut!==null&&(ut=ut.next={lane:0,tag:w.tag,payload:w.payload,callback:null,next:null});t:{var Wt=e,ie=w;K=n;var be=a;switch(ie.tag){case 1:if(Wt=ie.payload,typeof Wt=="function"){xt=Wt.call(be,xt,K);break t}xt=Wt;break t;case 3:Wt.flags=Wt.flags&-65537|128;case 0:if(Wt=ie.payload,K=typeof Wt=="function"?Wt.call(be,xt,K):Wt,K==null)break t;xt=E({},xt,K);break t;case 2:ms=!0}}K=w.callback,K!==null&&(e.flags|=64,ot&&(e.flags|=8192),ot=u.callbacks,ot===null?u.callbacks=[K]:ot.push(K))}else ot={lane:K,tag:w.tag,payload:w.payload,callback:w.callback,next:null},ut===null?(J=ut=ot,B=xt):ut=ut.next=ot,x|=K;if(w=w.next,w===null){if(w=u.shared.pending,w===null)break;ot=w,w=ot.next,ot.next=null,u.lastBaseUpdate=ot,u.shared.pending=null}}while(!0);ut===null&&(B=xt),u.baseState=B,u.firstBaseUpdate=J,u.lastBaseUpdate=ut,f===null&&(u.shared.lanes=0),Ts|=x,e.lanes=x,e.memoizedState=xt}}function I0(e,n){if(typeof e!="function")throw Error(s(191,e));e.call(n)}function z0(e,n){var a=e.callbacks;if(a!==null)for(e.callbacks=null,e=0;e<a.length;e++)I0(a[e],n)}var vs=Re(null),vu=Re(0);function B0(e,n){e=Qa,se(vu,e),se(vs,n),Qa=e|n.baseLanes}function Zf(){se(vu,Qa),se(vs,vs.current)}function Kf(){Qa=vu.current,Ne(vs),Ne(vu)}var Wn=Re(null),Jn=null;function xs(e){var n=e.alternate;se(qn,qn.current&1),se(Wn,e),Jn===null&&(n===null||vs.current!==null||n.memoizedState!==null)&&(Jn=e)}function Qf(e){se(qn,qn.current),se(Wn,e),Jn===null&&(Jn=e)}function F0(e){e.tag===22?(se(qn,qn.current),se(Wn,e),Jn===null&&(Jn=e)):Ss()}function Ss(){se(qn,qn.current),se(Wn,Wn.current)}function Ei(e){Ne(Wn),Jn===e&&(Jn=null),Ne(qn)}var qn=Re(0);function tl(e,n){se(Wn,Wn.current),se(qn,n)}function Jf(e){Ne(qn),Ne(Wn),Jn===e&&(Jn=null)}function xu(e){for(var n=e;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||xd(a)||Sd(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var qa=0,Te=null,sn=null,Dn=null,Su=!1,Ir=!1,rr=!1,Mu=0,el=0,zr=null,oy=0;function Mn(){throw Error(s(321))}function jf(e,n){if(n===null)return!1;for(var a=0;a<n.length&&a<e.length;a++)if(!yi(e[a],n[a]))return!1;return!0}function $f(e,n,a,r,u,f){return qa=f,Te=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Et.H=e===null||e.memoizedState===null?yg:Eg,rr=!1,f=a(r,u),rr=!1,Ir&&(f=G0(n,a,r,u)),H0(e),f}function H0(e){Et.H=wu;var n=sn!==null&&sn.next!==null;if(qa=0,Dn=sn=Te=null,Su=!1,el=0,zr=null,n)throw Error(s(300));e===null||Nn||(e=e.dependencies,e!==null&&fu(e)&&(Nn=!0))}function G0(e,n,a,r){Te=e;var u=0;do{if(Ir&&(zr=null),el=0,Ir=!1,25<=u)throw Error(s(301));if(u+=1,Dn=sn=null,e.updateQueue!=null){var f=e.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}Et.H=my,f=n(a,r)}while(Ir);return f}function ly(){var e=Et.H,n=e.useState()[0];return n=typeof n.then=="function"?nl(n):n,e=e.useState()[0],(sn!==null?sn.memoizedState:null)!==e&&(Te.flags|=1024),n}function th(){var e=Mu!==0;return Mu=0,e}function eh(e,n,a){n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~a}function nh(e){if(Su){for(e=e.memoizedState;e!==null;){var n=e.queue;n!==null&&(n.pending=null),e=e.next}Su=!1}qa=0,Dn=sn=Te=null,Ir=!1,el=Mu=0,zr=null}function ai(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Dn===null?Te.memoizedState=Dn=e:Dn=Dn.next=e,Dn}function Tn(){if(sn===null){var e=Te.alternate;e=e!==null?e.memoizedState:null}else e=sn.next;var n=Dn===null?Te.memoizedState:Dn.next;if(n!==null)Dn=n,sn=e;else{if(e===null)throw Te.alternate===null?Error(s(467)):Error(s(310));sn=e,e={memoizedState:sn.memoizedState,baseState:sn.baseState,baseQueue:sn.baseQueue,queue:sn.queue,next:null},Dn===null?Te.memoizedState=Dn=e:Dn=Dn.next=e}return Dn}function yu(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function nl(e){var n=el;return el+=1,zr===null&&(zr=[]),e=N0(zr,e,n),n=Te,(Dn===null?n.memoizedState:Dn.next)===null&&(n=n.alternate,Et.H=n===null||n.memoizedState===null?yg:Eg),e}function Eu(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return nl(e);if(e.$$typeof===tt)return;if(e.$$typeof===et)return Xn(e)}throw Error(s(438,String(e)))}function ih(e){var n=null,a=Te.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var r=Te.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(n={data:r.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=yu(),Te.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(e),r=0;r<e;r++)a[r]=le;return n.index++,a}function Ya(e,n){return typeof n=="function"?n(e):n}function Tu(e){var n=Tn();return ah(n,sn,e)}function ah(e,n,a){var r=e.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=a;var u=e.baseQueue,f=r.pending;if(f!==null){if(u!==null){var x=u.next;u.next=f.next,f.next=x}n.baseQueue=u=f,r.pending=null}if(f=e.baseState,u===null)e.memoizedState=f;else{n=u.next;var w=x=null,B=null,J=n,ut=!1;do{var xt=J.lane&-536870913;if(xt!==J.lane?(Oe&xt)===xt:(qa&xt)===xt){var K=J.revertLane;if(K===0)B!==null&&(B=B.next={lane:0,revertLane:0,gesture:null,action:J.action,hasEagerState:J.hasEagerState,eagerState:J.eagerState,next:null}),xt===er&&(ut=!0);else if((qa&K)===K){J=J.next,K===er&&(ut=!0);continue}else xt={lane:0,revertLane:J.revertLane,gesture:null,action:J.action,hasEagerState:J.hasEagerState,eagerState:J.eagerState,next:null},B===null?(w=B=xt,x=f):B=B.next=xt,Te.lanes|=K,Ts|=K;xt=J.action,rr&&a(f,xt),f=J.hasEagerState?J.eagerState:a(f,xt)}else K={lane:xt,revertLane:J.revertLane,gesture:J.gesture,action:J.action,hasEagerState:J.hasEagerState,eagerState:J.eagerState,next:null},B===null?(w=B=K,x=f):B=B.next=K,Te.lanes|=xt,Ts|=xt;J=J.next}while(J!==null&&J!==n);if(B===null?x=f:B.next=w,!yi(f,e.memoizedState)&&(Nn=!0,ut&&(a=Ur,a!==null)))throw a;e.memoizedState=f,e.baseState=x,e.baseQueue=B,r.lastRenderedState=f}return u===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function sh(e){var n=Tn(),a=n.queue;if(a===null)throw Error(s(311));a.lastRenderedReducer=e;var r=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var x=u=u.next;do f=e(f,x.action),x=x.next;while(x!==u);yi(f,n.memoizedState)||(Nn=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,r]}function V0(e,n,a){var r=Te,u=Tn(),f=De;if(f){if(a===void 0)throw Error(s(407));a=a()}else a=n();var x=!yi((sn||u).memoizedState,a);if(x&&(u.memoizedState=a,Nn=!0),u=u.queue,lh(W0.bind(null,r,u,e),[e]),e=u.getSnapshot!==n||x||Dn!==null&&(Dn.memoizedState.tag&1)!==0,Br(e?9:8,{destroy:void 0},X0.bind(null,r,u,a,n),null),e){if(r.flags|=2048,ln===null)throw Error(s(349));f||(qa&127)!==0||k0(r,n,a)}return a}function k0(e,n,a){e.flags|=16384,e={getSnapshot:n,value:a},n=Te.updateQueue,n===null?(n=yu(),Te.updateQueue=n,n.stores=[e]):(a=n.stores,a===null?n.stores=[e]:a.push(e))}function X0(e,n,a,r){n.value=a,n.getSnapshot=r,q0(n)&&Y0(e)}function W0(e,n,a){return a(function(){q0(n)&&Y0(e)})}function q0(e){var n=e.getSnapshot;e=e.value;try{var a=n();return!yi(e,a)}catch{return!0}}function Y0(e){var n=Ks(e,2);n!==null&&_i(n,e,2)}function rh(e){var n=ai();if(typeof e=="function"){var a=e;if(e=a(),rr){Rt(!0);try{a()}finally{Rt(!1)}}}return n.memoizedState=n.baseState=e,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ya,lastRenderedState:e},n}function Z0(e,n,a,r){return e.baseState=a,ah(e,sn,typeof r=="function"?r:Ya)}function uy(e,n,a,r,u){if(Ru(e))throw Error(s(485));if(e=n.action,e!==null){var f={payload:u,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(x){f.listeners.push(x)}};Et.T!==null?a(!0):f.isTransition=!1,r(f),a=n.pending,a===null?(f.next=n.pending=f,K0(n,f)):(f.next=a.next,n.pending=a.next=f)}}function K0(e,n){var a=n.action,r=n.payload,u=e.state;if(n.isTransition){var f=Et.T,x={};x.types=f!==null?f.types:null,Et.T=x;try{var w=a(u,r),B=Et.S;B!==null&&B(x,w),Q0(e,n,w)}catch(J){oh(e,n,J)}finally{f!==null&&x.types!==null&&(f.types=x.types),Et.T=f}}else try{f=a(u,r),Q0(e,n,f)}catch(J){oh(e,n,J)}}function Q0(e,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(r){J0(e,n,r)},function(r){return oh(e,n,r)}):J0(e,n,a)}function J0(e,n,a){n.status="fulfilled",n.value=a,j0(n),e.state=a,n=e.pending,n!==null&&(a=n.next,a===n?e.pending=null:(a=a.next,n.next=a,K0(e,a)))}function oh(e,n,a){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do n.status="rejected",n.reason=a,j0(n),n=n.next;while(n!==r)}e.action=null}function j0(e){e=e.listeners;for(var n=0;n<e.length;n++)(0,e[n])()}function $0(e,n){return n}function tg(e,n){if(De){var a=ln.formState;if(a!==null){t:{var r=Te;if(De){if(hn){e:{for(var u=hn,f=ki;u.nodeType!==8;){if(!f){u=null;break e}if(u=Wi(u.nextSibling),u===null){u=null;break e}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){hn=Wi(u.nextSibling),r=u.data==="F!";break t}}hs(r)}r=!1}r&&(n=a[0])}}return a=ai(),a.memoizedState=a.baseState=n,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:$0,lastRenderedState:n},a.queue=r,a=xg.bind(null,Te,r),r.dispatch=a,r=rh(!1),f=dh.bind(null,Te,!1,r.queue),r=ai(),u={state:n,dispatch:null,action:e,pending:null},r.queue=u,a=uy.bind(null,Te,u,f,a),u.dispatch=a,r.memoizedState=e,[n,a,!1]}function eg(e){var n=Tn();return ng(n,sn,e)}function ng(e,n,a){if(n=ah(e,n,$0)[0],e=Tu(Ya)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var r=nl(n)}catch(x){throw x===Or?pu:x}else r=n;n=Tn();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(Te.flags|=2048,Br(9,{destroy:void 0},cy.bind(null,u,a),null)),[r,f,e]}function cy(e,n){e.action=n}function ig(e){var n=Tn(),a=sn;if(a!==null)return ng(n,a,e);Tn(),n=n.memoizedState,a=Tn();var r=a.queue.dispatch;return a.memoizedState=e,[n,r,!1]}function Br(e,n,a,r){return e={tag:e,create:a,deps:r,inst:n,next:null},n=Te.updateQueue,n===null&&(n=yu(),Te.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=e.next=e:(r=a.next,a.next=e,e.next=r,n.lastEffect=e),e}function ag(){return Tn().memoizedState}function bu(e,n,a,r){var u=ai();Te.flags|=e,u.memoizedState=Br(1|n,{destroy:void 0},a,r===void 0?null:r)}function Au(e,n,a,r){var u=Tn();r=r===void 0?null:r;var f=u.memoizedState.inst;sn!==null&&r!==null&&jf(r,sn.memoizedState.deps)?u.memoizedState=Br(n,f,a,r):(Te.flags|=e,u.memoizedState=Br(1|n,f,a,r))}function sg(e,n){bu(8390656,8,e,n)}function lh(e,n){Au(2048,8,e,n)}function fy(e){Te.flags|=4;var n=Te.updateQueue;if(n===null)n=yu(),Te.updateQueue=n,n.events=[e];else{var a=n.events;a===null?n.events=[e]:a.push(e)}}function rg(e){var n=Tn().memoizedState;return fy({ref:n,nextImpl:e}),function(){if((qe&2)!==0)throw Error(s(440));return n.impl.apply(void 0,arguments)}}function og(e,n){return Au(4,2,e,n)}function lg(e,n){return Au(4,4,e,n)}function ug(e,n){if(typeof n=="function"){e=e();var a=n(e);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return e=e(),n.current=e,function(){n.current=null}}function cg(e,n,a){a=a!=null?a.concat([e]):null,Au(4,4,ug.bind(null,n,e),a)}function uh(){}function fg(e,n){var a=Tn();n=n===void 0?null:n;var r=a.memoizedState;return n!==null&&jf(n,r[1])?r[0]:(a.memoizedState=[e,n],e)}function hg(e,n){var a=Tn();n=n===void 0?null:n;var r=a.memoizedState;if(n!==null&&jf(n,r[1]))return r[0];if(r=e(),rr){Rt(!0);try{e()}finally{Rt(!1)}}return a.memoizedState=[r,n],r}function ch(e,n,a){return a===void 0||(qa&1073741824)!==0&&(Oe&261930)===0?e.memoizedState=n:(e.memoizedState=a,e=y_(),Te.lanes|=e,Ts|=e,a)}function dg(e,n,a,r){return yi(a,n)?a:vs.current!==null?(e=ch(e,a,r),yi(e,n)||(Nn=!0),e):(qa&106)===0||(qa&1073741824)!==0&&(Oe&261930)===0?(Nn=!0,e.memoizedState=a):(e=y_(),Te.lanes|=e,Ts|=e,n)}function pg(e,n,a,r,u){var f=kt.p;kt.p=f!==0&&8>f?f:8;var x=Et.T,w={};w.types=x!==null?x.types:null,Et.T=w,dh(e,!1,n,a);try{var B=u(),J=Et.S;if(J!==null&&J(w,B),B!==null&&typeof B=="object"&&typeof B.then=="function"){var ut=ry(B,r);il(e,n,ut,Ri(e))}else il(e,n,r,Ri(e))}catch(xt){il(e,n,{then:function(){},status:"rejected",reason:xt},Ri())}finally{kt.p=f,x!==null&&w.types!==null&&(x.types=w.types),Et.T=x}}function hy(){}function fh(e,n,a,r){if(e.tag!==5)throw Error(s(476));var u=mg(e).queue;pg(e,u,n,Ce,a===null?hy:function(){return gg(e),a(r)})}function mg(e){var n=e.memoizedState;if(n!==null)return n;n={memoizedState:Ce,baseState:Ce,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ya,lastRenderedState:Ce},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ya,lastRenderedState:a},next:null},e.memoizedState=n,e=e.alternate,e!==null&&(e.memoizedState=n),n}function gg(e){var n=mg(e);n.next===null&&(n=e.alternate.memoizedState),il(e,n.next.queue,{},Ri())}function hh(){return Xn(io)}function _g(){return Tn().memoizedState}function vg(){return Tn().memoizedState}function dy(e){for(var n=e.return;n!==null;){switch(n.tag){case 24:case 3:var a=Ri();e=gs(a);var r=_s(n,e,a);r!==null&&(_i(r,n,a),Jo(r,n,a)),n={cache:Hf()},e.payload=n;return}n=n.return}}function py(e,n,a){var r=Ri();a={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Ru(e)?Sg(n,a):(a=Nf(e,n,a,r),a!==null&&(_i(a,e,r),Mg(a,n,r)))}function xg(e,n,a){var r=Ri();il(e,n,a,r)}function il(e,n,a,r){var u={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(Ru(e))Sg(n,u);else{var f=e.alternate;if(e.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var x=n.lastRenderedState,w=f(x,a);if(u.hasEagerState=!0,u.eagerState=w,yi(w,x))return au(e,n,u,0),ln===null&&iu(),!1}catch{}finally{}if(a=Nf(e,n,u,r),a!==null)return _i(a,e,r),Mg(a,n,r),!0}return!1}function dh(e,n,a,r){if(r={lane:2,revertLane:id(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},Ru(e)){if(n)throw Error(s(479))}else n=Nf(e,a,r,2),n!==null&&_i(n,e,2)}function Ru(e){var n=e.alternate;return e===Te||n!==null&&n===Te}function Sg(e,n){Ir=Su=!0;var a=e.pending;a===null?n.next=n:(n.next=a.next,a.next=n),e.pending=n}function Mg(e,n,a){if((a&4194048)!==0){var r=n.lanes;r&=e.pendingLanes,a|=r,n.lanes=a,Xe(e,a)}}var wu={readContext:Xn,use:Eu,useCallback:Mn,useContext:Mn,useEffect:Mn,useImperativeHandle:Mn,useLayoutEffect:Mn,useInsertionEffect:Mn,useMemo:Mn,useReducer:Mn,useRef:Mn,useState:Mn,useDebugValue:Mn,useDeferredValue:Mn,useTransition:Mn,useSyncExternalStore:Mn,useId:Mn,useHostTransitionStatus:Mn,useFormState:Mn,useActionState:Mn,useOptimistic:Mn,useMemoCache:Mn,useCacheRefresh:Mn,useEffectEvent:Mn},yg={readContext:Xn,use:Eu,useCallback:function(e,n){return ai().memoizedState=[e,n===void 0?null:n],e},useContext:Xn,useEffect:sg,useImperativeHandle:function(e,n,a){a=a!=null?a.concat([e]):null,bu(4194308,4,ug.bind(null,n,e),a)},useLayoutEffect:function(e,n){return bu(4194308,4,e,n)},useInsertionEffect:function(e,n){bu(4,2,e,n)},useMemo:function(e,n){var a=ai();n=n===void 0?null:n;var r=e();if(rr){Rt(!0);try{e()}finally{Rt(!1)}}return a.memoizedState=[r,n],r},useReducer:function(e,n,a){var r=ai();if(a!==void 0){var u=a(n);if(rr){Rt(!0);try{a(n)}finally{Rt(!1)}}}else u=n;return r.memoizedState=r.baseState=u,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:u},r.queue=e,e=e.dispatch=py.bind(null,Te,e),[r.memoizedState,e]},useRef:function(e){var n=ai();return e={current:e},n.memoizedState=e},useState:function(e){e=rh(e);var n=e.queue,a=xg.bind(null,Te,n);return n.dispatch=a,[e.memoizedState,a]},useDebugValue:uh,useDeferredValue:function(e,n){var a=ai();return ch(a,e,n)},useTransition:function(){var e=rh(!1);return e=pg.bind(null,Te,e.queue,!0,!1),ai().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,n,a){var r=Te,u=ai();if(De){if(a===void 0)throw Error(s(407));a=a()}else{if(a=n(),ln===null)throw Error(s(349));(Oe&127)!==0||k0(r,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,sg(W0.bind(null,r,f,e),[e]),r.flags|=2048,Br(9,{destroy:void 0},X0.bind(null,r,f,a,n),null),a},useId:function(){var e=ai(),n=ln.identifierPrefix;if(De){var a=ga,r=ma;a=(r&~(1<<32-Jt(r)-1)).toString(32)+a,n="_"+n+"R_"+a,a=Mu++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=oy++,n="_"+n+"r_"+a.toString(32)+"_";return e.memoizedState=n},useHostTransitionStatus:hh,useFormState:tg,useActionState:tg,useOptimistic:function(e){var n=ai();n.memoizedState=n.baseState=e;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=dh.bind(null,Te,!0,a),a.dispatch=n,[e,n]},useMemoCache:ih,useCacheRefresh:function(){return ai().memoizedState=dy.bind(null,Te)},useEffectEvent:function(e){var n=ai(),a={impl:e};return n.memoizedState=a,function(){if((qe&2)!==0)throw Error(s(440));return a.impl.apply(void 0,arguments)}}},Eg={readContext:Xn,use:Eu,useCallback:fg,useContext:Xn,useEffect:lh,useImperativeHandle:cg,useInsertionEffect:og,useLayoutEffect:lg,useMemo:hg,useReducer:Tu,useRef:ag,useState:function(){return Tu(Ya)},useDebugValue:uh,useDeferredValue:function(e,n){var a=Tn();return dg(a,sn.memoizedState,e,n)},useTransition:function(){var e=Tu(Ya)[0],n=Tn().memoizedState;return[typeof e=="boolean"?e:nl(e),n]},useSyncExternalStore:V0,useId:_g,useHostTransitionStatus:hh,useFormState:eg,useActionState:eg,useOptimistic:function(e,n){var a=Tn();return Z0(a,sn,e,n)},useMemoCache:ih,useCacheRefresh:vg,useEffectEvent:rg},my={readContext:Xn,use:Eu,useCallback:fg,useContext:Xn,useEffect:lh,useImperativeHandle:cg,useInsertionEffect:og,useLayoutEffect:lg,useMemo:hg,useReducer:sh,useRef:ag,useState:function(){return sh(Ya)},useDebugValue:uh,useDeferredValue:function(e,n){var a=Tn();return sn===null?ch(a,e,n):dg(a,sn.memoizedState,e,n)},useTransition:function(){var e=sh(Ya)[0],n=Tn().memoizedState;return[typeof e=="boolean"?e:nl(e),n]},useSyncExternalStore:V0,useId:_g,useHostTransitionStatus:hh,useFormState:ig,useActionState:ig,useOptimistic:function(e,n){var a=Tn();return sn!==null?Z0(a,sn,e,n):(a.baseState=e,[e,a.queue.dispatch])},useMemoCache:ih,useCacheRefresh:vg,useEffectEvent:rg};function ph(e,n,a,r){n=e.memoizedState,a=a(r,n),a=a==null?n:E({},n,a),e.memoizedState=a,e.lanes===0&&(e.updateQueue.baseState=a)}var mh={enqueueSetState:function(e,n,a){e=e._reactInternals;var r=Ri(),u=gs(r);u.payload=n,a!=null&&(u.callback=a),n=_s(e,u,r),n!==null&&(_i(n,e,r),Jo(n,e,r))},enqueueReplaceState:function(e,n,a){e=e._reactInternals;var r=Ri(),u=gs(r);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=_s(e,u,r),n!==null&&(_i(n,e,r),Jo(n,e,r))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var a=Ri(),r=gs(a);r.tag=2,n!=null&&(r.callback=n),n=_s(e,r,a),n!==null&&(_i(n,e,a),Jo(n,e,a))}};function Tg(e,n,a,r,u,f,x){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,f,x):n.prototype&&n.prototype.isPureReactComponent?!ko(a,r)||!ko(u,f):!0}function bg(e,n,a,r){e=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,r),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,r),n.state!==e&&mh.enqueueReplaceState(n,n.state,null)}function or(e,n){var a=n;if("ref"in n){a={};for(var r in n)r!=="ref"&&(a[r]=n[r])}if(e=e.defaultProps){a===n&&(a=E({},a));for(var u in e)a[u]===void 0&&(a[u]=e[u])}return a}function Ag(e){nu(e)}function Rg(e){console.error(e)}function wg(e){nu(e)}function Cu(e,n){try{var a=e.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(r){setTimeout(function(){throw r})}}function Cg(e,n,a){try{var r=e.onCaughtError;r(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function gh(e,n,a){return a=gs(a),a.tag=3,a.payload={element:null},a.callback=function(){Cu(e,n)},a}function Dg(e){return e=gs(e),e.tag=3,e}function Ng(e,n,a,r){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=r.value;e.payload=function(){return u(f)},e.callback=function(){Cg(n,a,r)}}var x=a.stateNode;x!==null&&typeof x.componentDidCatch=="function"&&(e.callback=function(){Cg(n,a,r),typeof u!="function"&&(bs===null?bs=new Set([this]):bs.add(this));var w=r.stack;this.componentDidCatch(r.value,{componentStack:w!==null?w:""})})}function gy(e,n,a,r,u){if(a.flags|=32768,r!==null&&typeof r=="object"&&typeof r.then=="function"){if(n=a.alternate,n!==null&&$s(n,a,u,!0),a=Wn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Jn===null?Qu():a.alternate===null&&yn===0&&(yn=3),a.flags&=-257,a.flags|=65536,a.lanes=u,r===mu?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([r]):n.add(r),td(e,r,u)),!1;case 22:return a.flags|=65536,r===mu?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([r])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([r]):a.add(r)),td(e,r,u)),!1}throw Error(s(435,a.tag))}return td(e,r,u),Qu(),!1}if(De)return n=Wn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,r!==If&&(e=Error(s(422),{cause:r}),qo(Hi(e,a)))):(r!==If&&(n=Error(s(423),{cause:r}),qo(Hi(n,a))),e=e.current.alternate,e.flags|=65536,u&=-u,e.lanes|=u,r=Hi(r,a),u=gh(e.stateNode,r,u),qf(e,u),yn!==4&&(yn=2)),!1;var f=Error(s(520),{cause:r});if(f=Hi(f,a),fl===null?fl=[f]:fl.push(f),yn!==4&&(yn=2),n===null)return!0;r=Hi(r,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,e=u&-u,a.lanes|=e,e=gh(a.stateNode,r,e),qf(a,e),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(bs===null||!bs.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=Dg(u),Ng(u,e,a,r),qf(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var _h=Error(s(461)),Nn=!1;function On(e,n,a,r){n.child=e===null?P0(n,null,a,r):sr(n,e.child,a,r)}function Lg(e,n,a,r,u){a=a.render;var f=n.ref;if("ref"in r){var x={};for(var w in r)w!=="ref"&&(x[w]=r[w])}else x=r;return tr(n),r=$f(e,n,a,x,f,u),w=th(),e!==null&&!Nn?(eh(e,n,u),Za(e,n,u)):(De&&w&&lu(n),n.flags|=1,On(e,n,r,u),n.child)}function Ug(e,n,a,r,u){if(e===null){var f=a.type;return typeof f=="function"&&!Lf(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,Og(e,n,f,r,u)):(e=ru(a.type,null,r,n,n.mode,u),e.ref=n.ref,e.return=n,n.child=e)}if(f=e.child,!bh(e,u)){var x=f.memoizedProps;if(a=a.compare,a=a!==null?a:ko,a(x,r)&&e.ref===n.ref)return Za(e,n,u)}return n.flags|=1,e=Va(f,r),e.ref=n.ref,e.return=n,n.child=e}function Og(e,n,a,r,u){if(e!==null){var f=e.memoizedProps;if(ko(f,r)&&e.ref===n.ref)if(Nn=!1,n.pendingProps=r=f,bh(e,u))(e.flags&131072)!==0&&(Nn=!0);else return n.lanes=e.lanes,Za(e,n,u)}return vh(e,n,a,r,u)}function Pg(e,n,a,r){var u=r.children,f=e!==null?e.memoizedState:null;if(e===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,e!==null){for(r=n.child=e.child,u=0;r!==null;)u=u|r.lanes|r.childLanes,r=r.sibling;r=u&~f}else r=0,n.child=null;return Ig(e,n,f,a,r)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},e!==null&&du(n,f!==null?f.cachePool:null),f!==null?B0(n,f):Zf(),F0(n);else return r=n.lanes=536870912,Ig(e,n,f!==null?f.baseLanes|a:a,a,r)}else f!==null?(du(n,f.cachePool),B0(n,f),Ss(),n.memoizedState=null):(e!==null&&du(n,null),Zf(),Ss());return On(e,n,u,a),n.child}function al(e,n){return e!==null&&e.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function Ig(e,n,a,r,u){var f=Vf();return f=f===null?null:{parent:Cn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},e!==null&&du(n,null),Zf(),F0(n),e!==null&&$s(e,n,r,!0),n.childLanes=u,null}function Du(e,n){return n=Nu({mode:n.mode,children:n.children},e.mode),n.ref=e.ref,e.child=n,n.return=e,n}function zg(e,n,a){return sr(n,e.child,null,a),e=Du(n,n.pendingProps),e.flags|=2,Ei(n),n.memoizedState=null,e}function _y(e,n,a){var r=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,e===null){if(De){if(r.mode==="hidden")return e=Du(n,r),n.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},al(null,e);if(Qf(n),(e=hn)?(e=uv(e,ki),e=e!==null&&e.data==="&"?e:null,e!==null&&(n.memoizedState={dehydrated:e,treeContext:cs!==null?{id:ma,overflow:ga}:null,retryLane:536870912,hydrationErrors:null},a=S0(e),a.return=n,n.child=a,Hn=n,hn=null)):e=null,e===null)throw hs(n);return n.lanes=536870912,null}return Du(n,r)}var f=e.memoizedState;if(f!==null){var x=f.dehydrated;if(Qf(n),u)if(n.flags&256)n.flags&=-257,n=zg(e,n,a);else if(n.memoizedState!==null)n.child=e.child,n.flags|=128,n=null;else throw Error(s(558));else if(Nn||$s(e,n,a,!1),u=(a&e.childLanes)!==0,Nn||u){if(vs.current===null){if(r=ln,r!==null&&(x=ni(r,a),x!==0&&x!==f.retryLane))throw f.retryLane=x,Ks(e,x),_i(r,e,x),_h;Qu()}n=zg(e,n,a)}else e=f.treeContext,hn=Wi(x.nextSibling),Hn=n,De=!0,fs=null,ki=!1,e!==null&&E0(n,e),n=Du(n,r),n.flags|=134221824;return n}return e=Va(e.child,{mode:r.mode,children:r.children}),e.ref=n.ref,n.child=e,e.return=n,e}function Fr(e,n){var a=n.ref;if(a===null)e!==null&&e.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(s(284));(e===null||e.ref!==a)&&(n.flags|=4194816)}}function vh(e,n,a,r,u){return tr(n),a=$f(e,n,a,r,void 0,u),r=th(),e!==null&&!Nn?(eh(e,n,u),Za(e,n,u)):(De&&r&&lu(n),n.flags|=1,On(e,n,a,u),n.child)}function Bg(e,n,a,r,u,f){return tr(n),n.updateQueue=null,a=G0(n,r,a,u),H0(e),r=th(),e!==null&&!Nn?(eh(e,n,f),Za(e,n,f)):(De&&r&&lu(n),n.flags|=1,On(e,n,a,f),n.child)}function Fg(e,n,a,r,u){if(tr(n),n.stateNode===null){var f=Cr,x=a.contextType;typeof x=="object"&&x!==null&&(f=Xn(x)),f=new a(r,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=mh,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=r,f.state=n.memoizedState,f.refs={},Xf(n),x=a.contextType,f.context=typeof x=="object"&&x!==null?Xn(x):Cr,f.state=n.memoizedState,x=a.getDerivedStateFromProps,typeof x=="function"&&(ph(n,a,x,r),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(x=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),x!==f.state&&mh.enqueueReplaceState(f,f.state,null),$o(n,r,f,u),jo(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!0}else if(e===null){f=n.stateNode;var w=n.memoizedProps,B=or(a,w);f.props=B;var J=f.context,ut=a.contextType;x=Cr,typeof ut=="object"&&ut!==null&&(x=Xn(ut));var xt=a.getDerivedStateFromProps;ut=typeof xt=="function"||typeof f.getSnapshotBeforeUpdate=="function",w=n.pendingProps!==w,ut||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(w||J!==x)&&bg(n,f,r,x),ms=!1;var K=n.memoizedState;f.state=K,$o(n,r,f,u),jo(),J=n.memoizedState,w||K!==J||ms?(typeof xt=="function"&&(ph(n,a,xt,r),J=n.memoizedState),(B=ms||Tg(n,a,B,r,K,J,x))?(ut||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=J),f.props=r,f.state=J,f.context=x,r=B):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!1)}else{f=n.stateNode,Wf(e,n),x=n.memoizedProps,ut=or(a,x),f.props=ut,xt=n.pendingProps,K=f.context,J=a.contextType,B=Cr,typeof J=="object"&&J!==null&&(B=Xn(J)),w=a.getDerivedStateFromProps,(J=typeof w=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(x!==xt||K!==B)&&bg(n,f,r,B),ms=!1,K=n.memoizedState,f.state=K,$o(n,r,f,u),jo();var ot=n.memoizedState;x!==xt||K!==ot||ms||e!==null&&e.dependencies!==null&&fu(e.dependencies)?(typeof w=="function"&&(ph(n,a,w,r),ot=n.memoizedState),(ut=ms||Tg(n,a,ut,r,K,ot,B)||e!==null&&e.dependencies!==null&&fu(e.dependencies))?(J||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(r,ot,B),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(r,ot,B)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||x===e.memoizedProps&&K===e.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||x===e.memoizedProps&&K===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=ot),f.props=r,f.state=ot,f.context=B,r=ut):(typeof f.componentDidUpdate!="function"||x===e.memoizedProps&&K===e.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||x===e.memoizedProps&&K===e.memoizedState||(n.flags|=1024),r=!1)}return f=r,Fr(e,n),r=(n.flags&128)!==0,f||r?(f=n.stateNode,a=r&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,e!==null&&r?(n.child=sr(n,e.child,null,u),n.child=sr(n,null,a,u)):On(e,n,a,u),n.memoizedState=f.state,e=n.child):e=Za(e,n,u),e}function Hg(e,n,a,r){return Js(),n.flags|=256,On(e,n,a,r),n.child}var xh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Sh(e){return{baseLanes:e,cachePool:C0()}}function Mh(e,n,a){return e=e!==null?e.childLanes&~a:0,n&&(e|=Ai),e}function Gg(e,n,a){var r=n.pendingProps,u=!1,f=(n.flags&128)!==0,x;if((x=f)||(x=e!==null&&e.memoizedState===null?!1:(qn.current&2)!==0),x&&(u=!0,n.flags&=-129),x=(n.flags&32)!==0,n.flags&=-33,e===null){if(De){if(u?xs(n):Ss(),(e=hn)?(e=uv(e,ki),e=e!==null&&e.data!=="&"?e:null,e!==null&&(n.memoizedState={dehydrated:e,treeContext:cs!==null?{id:ma,overflow:ga}:null,retryLane:536870912,hydrationErrors:null},a=S0(e),a.return=n,n.child=a,Hn=n,hn=null)):e=null,e===null)throw hs(n);return Sd(e)?n.lanes=32:n.lanes=536870912,null}return f=r.children,r=r.fallback,u?(Ss(),u=n.mode,f=Nu({mode:"hidden",children:f},u),r=Qs(r,u,a,null),f.return=n,r.return=n,f.sibling=r,n.child=f,r=n.child,r.memoizedState=Sh(a),r.childLanes=Mh(e,x,a),n.memoizedState=xh,al(null,r)):(xs(n),yh(n,f))}var w=e.memoizedState;if(w!==null){var B=w.dehydrated;if(B!==null)return vy(e,n,f,x,r,B,w,a)}return u?(Ss(),u=r.fallback,f=n.mode,w=e.child,B=w.sibling,r=Va(w,{mode:"hidden",children:r.children}),r.subtreeFlags=w.subtreeFlags&1206910976,B!==null?u=Va(B,u):(u=Qs(u,f,a,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,al(null,r),r=n.child,u=e.child.memoizedState,u===null?u=Sh(a):(f=u.cachePool,f!==null?(w=Cn._currentValue,f=f.parent!==w?{parent:w,pool:w}:f):f=C0(),u={baseLanes:u.baseLanes|a,cachePool:f}),r.memoizedState=u,r.childLanes=Mh(e,x,a),n.memoizedState=xh,al(e.child,r)):(xs(n),a=e.child,e=a.sibling,a=Va(a,{mode:"visible",children:r.children}),a.return=n,a.sibling=null,e!==null&&(x=n.deletions,x===null?(n.deletions=[e],n.flags|=16):x.push(e)),n.child=a,n.memoizedState=null,a)}function yh(e,n){return n=Nu({mode:"visible",children:n},e.mode),n.return=e,e.child=n}function Nu(e,n){return e=di(22,e,null,n),e.lanes=0,e}function Lu(e,n,a){return sr(n,e.child,null,a),e=yh(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function vy(e,n,a,r,u,f,x,w){if(a)return n.flags&256?(xs(n),n.flags&=-257,Lu(e,n,w)):n.memoizedState!==null?(Ss(),n.child=e.child,n.flags|=128,null):(Ss(),f=u.fallback,x=n.mode,u=Nu({mode:"visible",children:u.children},x),f=Qs(f,x,w,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,sr(n,e.child,null,w),u=n.child,u.memoizedState=Sh(w),u.childLanes=Mh(e,r,w),n.memoizedState=xh,al(null,u));if(xs(n),Sd(f)){if(r=f.nextSibling&&f.nextSibling.dataset,r)var B=r.dgst;return r=B,r!==""&&(u=Error(s(419)),u.stack="",u.digest=r,qo({value:u,source:null,stack:null})),Lu(e,n,w)}if(Nn||$s(e,n,w,!1),r=(w&e.childLanes)!==0,Nn||r){if(vs.current!==null)return Lu(e,n,w);if(r=ln,r!==null&&(u=ni(r,w),u!==0&&u!==x.retryLane))throw x.retryLane=u,Ks(e,u),_i(r,e,u),_h;return xd(f)||Qu(),Lu(e,n,w)}return xd(f)?(n.flags|=192,n.child=e.child,null):(e=x.treeContext,hn=Wi(f.nextSibling),Hn=n,De=!0,fs=null,ki=!1,e!==null&&E0(n,e),n=yh(n,u.children),n.flags|=134221824,n)}function Vg(e,n,a){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),cu(e.return,n,a)}function kg(e){for(var n=null;e!==null;){var a=e.alternate;a!==null&&xu(a)===null&&(n=e),e=e.sibling}return n}function Uu(e,n,a,r,u,f){var x=e.memoizedState;x===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:a,tailMode:u,treeForkCount:f}:(x.isBackwards=n,x.rendering=null,x.renderingStartTime=0,x.last=r,x.tail=a,x.tailMode=u,x.treeForkCount=f)}function Eh(e){var n=e.child;for(e.child=null;n!==null;){var a=n.sibling;n.sibling=e.child,e.child=n,n=a}}function Th(e,n,a){var r=n.pendingProps,u=r.revealOrder,f=r.tail;r=r.children;var x=qn.current;if(n.flags&128)return tl(n,x),null;var w=(x&2)!==0;if(w?(x=x&1|2,n.flags|=128):x&=1,tl(n,x),u==="backwards"&&e!==null?(Eh(e),On(e,n,r,a),Eh(e)):On(e,n,r,a),r=De?Wo:0,!w&&e!==null&&(e.flags&128)!==0)t:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Vg(e,a,n);else if(e.tag===19)Vg(e,a,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break t;for(;e.sibling===null;){if(e.return===null||e.return===n)break t;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(u){case"backwards":a=kg(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,Eh(n)),Uu(n,!0,u,null,f,r);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(e=u.alternate,e!==null&&xu(e)===null){n.child=u;break}e=u.sibling,u.sibling=a,a=u,u=e}Uu(n,!0,a,null,f,r);break;case"together":Uu(n,!1,null,null,void 0,r);break;case"independent":n.memoizedState=null;break;default:a=kg(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),Uu(n,!1,u,a,f,r)}return n.child}function Xg(e,n,a){var r=n.pendingProps;return ds(n,n.type,r.value),On(e,n,r.children,a),n.child}function Za(e,n,a){if(e!==null&&(n.dependencies=e.dependencies),Ts|=n.lanes,(a&n.childLanes)===0)if(e!==null){if($s(e,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(e!==null&&n.child!==e.child)throw Error(s(153));if(n.child!==null){for(e=n.child,a=Va(e,e.pendingProps),n.child=a,a.return=n;e.sibling!==null;)e=e.sibling,a=a.sibling=Va(e,e.pendingProps),a.return=n;a.sibling=null}return n.child}function bh(e,n){return(e.lanes&n)!==0?!0:(e=e.dependencies,!!(e!==null&&fu(e)))}function xy(e,n,a){switch(n.tag){case 3:Rn(n,n.stateNode.containerInfo),ds(n,Cn,e.memoizedState.cache),Js();break;case 27:case 5:te(n);break;case 4:Rn(n,n.stateNode.containerInfo);break;case 10:ds(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,Qf(n),null;break;case 13:var r=n.memoizedState;if(r!==null){if(r.dehydrated!==null)return xs(n),n.flags|=128,null;r=$s(e,n,a,!1);var u=n.child.childLanes;return r||(a&u)!==0?Gg(e,n,a):(xs(n),e=Za(e,n,a),e!==null?e.sibling:null)}xs(n);break;case 19:if(n.flags&128)return Th(e,n,a);if(u=(e.flags&128)!==0,r=(a&n.childLanes)!==0,r||($s(e,n,a,!1),r=(a&n.childLanes)!==0),u){if(r)return Th(e,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),tl(n,qn.current),r)break;return null;case 22:return n.lanes=0,Pg(e,n,a,n.pendingProps);case 24:ds(n,Cn,e.memoizedState.cache)}return Za(e,n,a)}function Wg(e,n,a){if(e!==null)if(e.memoizedProps!==n.pendingProps)Nn=!0;else{if(!bh(e,a)&&(n.flags&128)===0)return Nn=!1,xy(e,n,a);Nn=(e.flags&131072)!==0}else Nn=!1,De&&(n.flags&1048576)!==0&&y0(n,Wo,n.index);switch(n.lanes=0,n.tag){case 16:t:{var r=n.pendingProps;if(e=ir(n.elementType),n.type=e,typeof e=="function")Lf(e)?(r=or(e,r),n.tag=1,n=Fg(null,n,e,r,a)):(n.tag=0,n=vh(null,n,e,r,a));else{if(e!=null){var u=e.$$typeof;if(u===q){n.tag=11,n=Lg(null,n,e,r,a);break t}else if(u===at){n.tag=14,n=Ug(null,n,e,r,a);break t}else if(u===et){n.tag=10,n.type=e,n=Xg(null,n,a);break t}}throw n=qt(e)||e,Error(s(306,n,""))}}return n;case 0:return vh(e,n,n.type,n.pendingProps,a);case 1:return r=n.type,u=or(r,n.pendingProps),Fg(e,n,r,u,a);case 3:t:{if(Rn(n,n.stateNode.containerInfo),e===null)throw Error(s(387));r=n.pendingProps;var f=n.memoizedState;u=f.element,Wf(e,n),$o(n,r,null,a);var x=n.memoizedState;if(r=x.cache,ds(n,Cn,r),r!==f.cache&&Ff(n,[Cn],a,!0),jo(),r=x.element,f.isDehydrated)if(f={element:r,isDehydrated:!1,cache:x.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=Hg(e,n,r,a);break t}else if(r!==u){u=Hi(Error(s(424)),n),qo(u),n=Hg(e,n,r,a);break t}else{switch(e=n.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName==="HTML"?e.ownerDocument.body:e}for(hn=Wi(e.firstChild),Hn=n,De=!0,fs=null,ki=!0,a=P0(n,null,r,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(Js(),r===u){n=Za(e,n,a);break t}On(e,n,r,a)}n=n.child}return n;case 26:return Fr(e,n),e===null?(a=gv(n.type,null,n.pendingProps,null))?n.memoizedState=a:De||(n.stateNode=K_(n.type,n.pendingProps,Ve.current,n)):n.memoizedState=gv(n.type,e.memoizedProps,n.pendingProps,e.memoizedState),null;case 27:return te(n),e===null&&De&&(r=n.stateNode=hv(n.type,n.pendingProps,Ve.current),Hn=n,ki=!0,u=hn,ws(n.type)?(Md=u,hn=Wi(r.firstChild)):hn=u),On(e,n,n.pendingProps.children,a),Fr(e,n),e===null&&(n.flags|=4194304),n.child;case 5:return e===null&&De&&((u=r=hn)&&(r=dE(r,n.type,n.pendingProps,ki),r!==null?(n.stateNode=r,Hn=n,hn=Wi(r.firstChild),ki=!1,u=!0):u=!1),u||hs(n)),te(n),u=n.type,f=n.pendingProps,x=e!==null?e.memoizedProps:null,r=f.children,hd(u,f)?r=null:x!==null&&hd(u,x)&&(n.flags|=32),n.memoizedState!==null&&(u=$f(e,n,ly,null,null,a),io._currentValue=u),Fr(e,n),On(e,n,r,a),n.child;case 6:return e===null&&De&&((e=a=hn)&&(a=pE(a,n.pendingProps,ki),a!==null?(n.stateNode=a,Hn=n,hn=null,e=!0):e=!1),e||hs(n)),null;case 13:return Gg(e,n,a);case 4:return Rn(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=sr(n,null,r,a):On(e,n,r,a),n.child;case 11:return Lg(e,n,n.type,n.pendingProps,a);case 7:return r=n.pendingProps,Fr(e,n),On(e,n,r,a),n.child;case 8:return On(e,n,n.pendingProps.children,a),n.child;case 12:return On(e,n,n.pendingProps.children,a),n.child;case 10:return Xg(e,n,a);case 9:return u=n.type._context,r=n.pendingProps.children,tr(n),u=Xn(u),r=r(u),n.flags|=1,On(e,n,r,a),n.child;case 14:return Ug(e,n,n.type,n.pendingProps,a);case 15:return Og(e,n,n.type,n.pendingProps,a);case 19:return Th(e,n,a);case 31:return _y(e,n,a);case 22:return Pg(e,n,a,n.pendingProps);case 24:return tr(n),r=Xn(Cn),e===null?(u=Vf(),u===null&&(u=ln,f=Hf(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:r,cache:u},Xf(n),ds(n,Cn,u)):((e.lanes&a)!==0&&(Wf(e,n),$o(n,null,null,a),jo()),u=e.memoizedState,f=n.memoizedState,u.parent!==r?(u={parent:r,cache:r},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),ds(n,Cn,r)):(r=f.cache,ds(n,Cn,r),r!==u.cache&&Ff(n,[Cn],a,!0))),On(e,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),r=n.pendingProps,r.name!=null&&r.name!=="auto"?n.flags|=e===null?18882560:18874368:De&&lu(n),e!==null&&e.memoizedProps.name!==r.name?n.flags|=4194816:Fr(e,n),On(e,n,r.children,a),n.child;case 29:throw n.pendingProps}throw Error(s(156,n.tag))}function Ka(e){e.flags|=4}function Ah(e,n,a,r,u){var f;if((f=(e.mode&32)!==0)&&(f=a===null?Sv(n,r):Sv(n,r)&&(r.src!==a.src||r.srcSet!==a.srcSet)),f){if(e.flags|=16777216,(u&335544128)===u)if(e.stateNode.complete)e.flags|=8192;else if(A_())e.flags|=8192;else throw ar=mu,kf}else e.flags&=-16777217}function qg(e,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!Mv(n))if(A_())e.flags|=8192;else throw ar=mu,kf}function Ou(e,n){n!==null&&(e.flags|=4),e.flags&16384&&(n=e.tag!==22?ci():536870912,e.lanes|=n,Xr|=n)}function sl(e,n){if(!De)switch(e.tailMode){case"visible":break;case"collapsed":for(var a=e.tail,r=null;a!==null;)a.alternate!==null&&(r=a),a=a.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(n=e.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?e.tail=null:a.sibling=null}}function dn(e){var n=e.alternate!==null&&e.alternate.child===e.child,a=0,r=0;if(n)for(var u=e.child;u!==null;)a|=u.lanes|u.childLanes,r|=u.subtreeFlags&1206910976,r|=u.flags&1206910976,u.return=e,u=u.sibling;else for(u=e.child;u!==null;)a|=u.lanes|u.childLanes,r|=u.subtreeFlags,r|=u.flags,u.return=e,u=u.sibling;return e.subtreeFlags|=r,e.childLanes=a,n}function Sy(e,n,a){var r=n.pendingProps;switch(Pf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return dn(n),null;case 1:return dn(n),null;case 3:return a=n.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),n.memoizedState.cache!==r&&(n.flags|=2048),Wa(Cn),P(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(e===null||e.child===null)&&(Lr(n)?Ka(n):e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,zf())),dn(n),null;case 26:var u=n.type,f=n.memoizedState;return e===null?(Ka(n),f!==null?(dn(n),qg(n,f)):(dn(n),Ah(n,u,null,r,a))):f?f!==e.memoizedState?(Ka(n),dn(n),qg(n,f)):(dn(n),n.flags&=-16777217):(e=e.memoizedProps,e!==r&&Ka(n),dn(n),Ah(n,u,e,r,a)),null;case 27:if(wt(n),a=Ve.current,u=n.type,e!==null&&n.stateNode!=null)e.memoizedProps!==r&&Ka(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return dn(n),n.subtreeFlags&=-33554433,null}e=an.current,Lr(n)?T0(n):(e=hv(u,r,a),n.stateNode=e,Ka(n))}return dn(n),n.subtreeFlags&=-33554433,null;case 5:if(wt(n),u=n.type,e!==null&&n.stateNode!=null)e.memoizedProps!==r&&Ka(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return dn(n),n.subtreeFlags&=-33554433,null}if(f=an.current,Lr(n))T0(n);else{var x=gl(Ve.current);switch(f){case 1:f=x.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=x.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=x.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=x.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=x.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof r.is=="string"?x.createElement("select",{is:r.is}):x.createElement("select"),r.multiple?f.multiple=!0:r.size&&(f.size=r.size);break;default:f=typeof r.is=="string"?x.createElement(u,{is:r.is}):x.createElement(u)}}f[rn]=n,f[mn]=r;t:for(x=n.child;x!==null;){if(x.tag===5||x.tag===6)f.appendChild(x.stateNode);else if(x.tag!==4&&x.tag!==27&&x.child!==null){x.child.return=x,x=x.child;continue}if(x===n)break t;for(;x.sibling===null;){if(x.return===null||x.return===n)break t;x=x.return}x.sibling.return=x.return,x=x.sibling}n.stateNode=f;t:switch(Zn(f,u,r),u){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break t;case"img":r=!0;break t;default:r=!1}r&&Ka(n)}}return dn(n),n.subtreeFlags&=-33554433,Ah(n,n.type,e===null?null:e.memoizedProps,n.pendingProps,a),null;case 6:if(e&&n.stateNode!=null)e.memoizedProps!==r&&Ka(n);else{if(typeof r!="string"&&n.stateNode===null)throw Error(s(166));if(e=Ve.current,Lr(n)){if(e=n.stateNode,a=n.memoizedProps,r=null,u=Hn,u!==null)switch(u.tag){case 27:case 5:r=u.memoizedProps}e[rn]=n,e=!!(e.nodeValue===a||r!==null&&r.suppressHydrationWarning===!0||W_(e.nodeValue,a)),e||hs(n,!0)}else e=gl(e).createTextNode(r),e[rn]=n,n.stateNode=e}return dn(n),null;case 31:if(a=n.memoizedState,e===null||e.memoizedState!==null){if(r=Lr(n),a!==null){if(e===null){if(!r)throw Error(s(318));if(e=n.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(s(557));e[rn]=n}else Js(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;dn(n),e=!1}else a=zf(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),e=!0;if(!e)return n.flags&256?(Ei(n),n):(Ei(n),null);if((n.flags&128)!==0)throw Error(s(558))}return dn(n),null;case 13:if(r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(u=Lr(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(s(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[rn]=n}else Js(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;dn(n),u=!1}else u=zf(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?(Ei(n),n):(Ei(n),null)}return Ei(n),(n.flags&128)!==0?(n.lanes=a,n):(a=r!==null,e=e!==null&&e.memoizedState!==null,a&&(r=n.child,u=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(u=r.alternate.memoizedState.cachePool.pool),f=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(f=r.memoizedState.cachePool.pool),f!==u&&(r.flags|=2048)),a!==e&&a&&(n.child.flags|=8192),Ou(n,n.updateQueue),dn(n),null);case 4:return P(),e===null&&od(n.stateNode.containerInfo),n.flags|=67108864,dn(n),null;case 10:return Wa(n.type),dn(n),null;case 19:if(Jf(n),r=n.memoizedState,r===null)return dn(n),null;if(u=(n.flags&128)!==0,f=r.rendering,f===null)if(u)sl(r,!1);else{if(yn!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(f=xu(e),f!==null){for(n.flags|=128,sl(r,!1),e=f.updateQueue,n.updateQueue=e,Ou(n,e),n.subtreeFlags=0,e=a,a=n.child;a!==null;)x0(a,e),a=a.sibling;return tl(n,qn.current&1|2),De&&ka(n,r.treeForkCount),n.child}e=e.sibling}r.tail!==null&&dt()>qu&&(n.flags|=128,u=!0,sl(r,!1),n.lanes=4194304)}else{if(!u)if(e=xu(f),e!==null){if(n.flags|=128,u=!0,e=e.updateQueue,n.updateQueue=e,Ou(n,e),sl(r,!0),r.tail===null&&r.tailMode!=="collapsed"&&r.tailMode!=="visible"&&!f.alternate&&!De)return dn(n),null}else 2*dt()-r.renderingStartTime>qu&&a!==536870912&&(n.flags|=128,u=!0,sl(r,!1),n.lanes=4194304);r.isBackwards?(f.sibling=n.child,n.child=f):(e=r.last,e!==null?e.sibling=f:n.child=f,r.last=f)}if(r.tail!==null){e=r.tail;t:{for(a=e;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=dt(),e.sibling=null,f=qn.current,f=u?f&1|2:f&1,r.tailMode==="visible"||r.tailMode==="collapsed"||!a||De?tl(n,f):(a=f,se(Wn,n),se(qn,a),Jn===null&&(Jn=n)),De&&ka(n,r.treeForkCount),e}return dn(n),null;case 22:case 23:return Ei(n),Kf(),r=n.memoizedState!==null,e!==null?e.memoizedState!==null!==r&&(n.flags|=8192):r&&(n.flags|=8192),r?(a&536870912)!==0&&(n.flags&128)===0&&(dn(n),n.subtreeFlags&6&&(n.flags|=8192)):dn(n),a=n.updateQueue,a!==null&&Ou(n,a.retryQueue),a=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),r=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(r=n.memoizedState.cachePool.pool),r!==a&&(n.flags|=2048),e!==null&&Ne(nr),null;case 24:return a=null,e!==null&&(a=e.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),Wa(Cn),dn(n),null;case 25:return null;case 30:return n.flags|=33554432,dn(n),null}throw Error(s(156,n.tag))}function My(e,n){switch(Pf(n),n.tag){case 1:return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return Wa(Cn),P(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 26:case 27:case 5:return wt(n),null;case 31:if(n.memoizedState!==null){if(Ei(n),n.alternate===null)throw Error(s(340));Js()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 13:if(Ei(n),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(s(340));Js()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return Jf(n),e=n.flags,e&65536?(n.flags=e&-65537|128,e=n.memoizedState,e!==null&&(e.rendering=null,e.tail=null),n.flags|=4,n):null;case 4:return P(),null;case 10:return Wa(n.type),null;case 22:case 23:return Ei(n),Kf(),e!==null&&Ne(nr),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 24:return Wa(Cn),null;case 25:return null;default:return null}}function Yg(e,n){switch(Pf(n),n.tag){case 3:Wa(Cn),P();break;case 26:case 27:case 5:wt(n);break;case 4:P();break;case 31:n.memoizedState!==null&&Ei(n);break;case 13:Ei(n);break;case 19:Jf(n);break;case 10:Wa(n.type);break;case 22:case 23:Ei(n),Kf(),e!==null&&Ne(nr);break;case 24:Wa(Cn)}}function rl(e,n){try{var a=n.updateQueue,r=a!==null?a.lastEffect:null;if(r!==null){var u=r.next;a=u;do{if((a.tag&e)===e){r=void 0;var f=a.create,x=a.inst;r=f(),x.destroy=r}a=a.next}while(a!==u)}}catch(w){je(n,n.return,w)}}function Ms(e,n,a){try{var r=n.updateQueue,u=r!==null?r.lastEffect:null;if(u!==null){var f=u.next;r=f;do{if((r.tag&e)===e){var x=r.inst,w=x.destroy;if(w!==void 0){x.destroy=void 0,u=n;var B=a,J=w;try{J()}catch(ut){je(u,B,ut)}}}r=r.next}while(r!==f)}}catch(ut){je(n,n.return,ut)}}function Zg(e){var n=e.updateQueue;if(n!==null){var a=e.stateNode;try{z0(n,a)}catch(r){je(e,e.return,r)}}}function Kg(e,n,a){a.props=or(e.type,e.memoizedProps),a.state=e.memoizedState;try{a.componentWillUnmount()}catch(r){je(e,n,r)}}function _a(e,n){try{var a=e.ref;if(a!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var u=e.stateNode,f=Ha(e.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=nv(f)),r=u.ref;break;case 7:if(e.stateNode===null){var x=new wi(e);g(e.child,!1,fE,x,void 0,void 0),e.stateNode=x}r=e.stateNode;break;default:r=e.stateNode}typeof a=="function"?e.refCleanup=a(r):a.current=r}}catch(w){je(e,n,w)}}function Yn(e,n){var a=e.ref,r=e.refCleanup;if(a!==null)if(typeof r=="function")try{r()}catch(u){je(e,n,u)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){je(e,n,u)}else a.current=null}function Pu(e,n){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&n!==null)for(var a=0;a<n.length;a++)lv(e.stateNode,n[a])}function Qg(e){for(var n=e.return;n!==null&&(wh(n)&&lv(e.stateNode,n.stateNode),!Rh(n));)n=n.return}function ol(e){for(var n=e.return;n!==null&&(wh(n)&&hE(e.stateNode,n.stateNode),!Rh(n));)n=n.return}function Rh(e){return e.tag===5||e.tag===3||e.tag===27}function wh(e){return e&&e.tag===7&&e.stateNode!==null}function Ch(e){var n=e.type,a=e.memoizedProps,r=e.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&r.focus();break t;case"img":a.src?r.src=a.src:a.srcSet&&(r.srcset=a.srcSet)}}catch(u){je(e,e.return,u)}}function Dh(e,n,a){try{var r=e.stateNode;Yy(r,e.type,a,n),r[mn]=n}catch(u){je(e,e.return,u)}}function Jg(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&ws(e.type)||e.tag===4}function Nh(e){t:for(;;){for(;e.sibling===null;){if(e.return===null||Jg(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&ws(e.type)||e.flags&2||e.child===null||e.tag===4)continue t;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Lh(e,n,a,r){var u=e.tag;if(u===5||u===6)u=e.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=pa)),Pu(e,r),he=!0;else if(u!==4&&(u===27&&(Pu(e,r),r=null,ws(e.type)&&(a=e.stateNode,n=null)),e=e.child,e!==null))for(Lh(e,n,a,r),e=e.sibling;e!==null;)Lh(e,n,a,r),e=e.sibling}function Iu(e,n,a,r){var u=e.tag;if(u===5||u===6)u=e.stateNode,n?a.insertBefore(u,n):a.appendChild(u),Pu(e,r),he=!0;else if(u!==4&&(u===27&&(Pu(e,r),r=null,ws(e.type)&&(a=e.stateNode)),e=e.child,e!==null))for(Iu(e,n,a,r),e=e.sibling;e!==null;)Iu(e,n,a,r),e=e.sibling}function jg(e){var n=e.stateNode,a=e.memoizedProps;try{for(var r=e.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Zn(n,r,a),n[rn]=e,n[mn]=a}catch(f){je(e,e.return,f)}}var zu=!1,Ti=null;function $g(e){(e.tag===30||(e.subtreeFlags&33554432)!==0)&&(zu=!0)}var va=null;function t_(){var e=va;return va=null,e}var pi=0;function Hr(e,n,a,r,u){return pi=0,e_(e.child,n,a,r,u)}function e_(e,n,a,r,u){for(var f=!1;e!==null;){if(e.tag===5){var x=e.stateNode;if(r!==null){var w=md(x);r.push(w),w.view&&(f=!0)}else f||md(x).view&&(f=!0);zu=!0,tv(x,pi===0?n:n+"_"+pi,a),pi++}else(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&u||e_(e.child,n,a,r,u)&&(f=!0));e=e.sibling}return f}function xa(e,n){for(;e!==null;)e.tag===5?ev(e.stateNode,e.memoizedProps):(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&n||xa(e.child,n)),e=e.sibling}function Bu(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(Bu(e),e.tag===30&&(e.flags&18874368)!==0&&e.stateNode.paired)){var n=e.memoizedProps;if(n.name==null||n.name==="auto")throw Error(s(544));var a=n.name;n=Ga(n.default,n.share),n!=="none"&&(Hr(e,a,n,null,!1)||xa(e.child,!1))}e=e.sibling}}function Uh(e,n){if(e.tag===30){var a=e.stateNode,r=e.memoizedProps,u=Ha(r,a),f=Ga(r.default,a.paired?r.share:r.enter);f!=="none"?Hr(e,u,f,null,!1)?(Bu(e),a.paired||n||Zr(e,r.onEnter)):xa(e.child,!1):Bu(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Uh(e,n),e=e.sibling;else Bu(e)}function Oh(e){if(Ti!==null&&Ti.size!==0){var n=Ti;if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var a=e.memoizedProps,r=a.name;if(r!=null&&r!=="auto"){var u=n.get(r);if(u!==void 0){var f=Ga(a.default,a.share);if(f!=="none"&&(Hr(e,r,f,null,!1)?(f=e.stateNode,u.paired=f,f.paired=u,Zr(e,a.onShare)):xa(e.child,!1)),n.delete(r),n.size===0)break}}}Oh(e)}e=e.sibling}}}function Ph(e){if(e.tag===30){var n=e.memoizedProps,a=Ha(n,e.stateNode),r=Ti!==null?Ti.get(a):void 0,u=Ga(n.default,r!==void 0?n.share:n.exit);u!=="none"&&(Hr(e,a,u,null,!1)?r!==void 0?(u=e.stateNode,r.paired=u,u.paired=r,Ti.delete(a),Zr(e,n.onShare)):Zr(e,n.onExit):xa(e.child,!1)),Ti!==null&&Oh(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Ph(e),e=e.sibling;else Ti!==null&&Oh(e)}function n_(e){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,a=Ha(n,e.stateNode);n=Ga(n.default,n.update),e.flags&=-5,n!=="none"&&Hr(e,a,n,e.memoizedState=[],!1)}else(e.subtreeFlags&33554432)!==0&&n_(e);e=e.sibling}}function Ih(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var n=e.stateNode;n.paired!==null&&(n.paired=null,xa(e.child,!1))}Ih(e)}e=e.sibling}}function Fu(e){if(e.tag===30)e.stateNode.paired=null,xa(e.child,!1),Ih(e);else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Fu(e),e=e.sibling;else Ih(e)}function i_(e){for(e=e.child;e!==null;)e.tag===30?xa(e.child,!1):(e.subtreeFlags&33554432)!==0&&i_(e),e=e.sibling}function zh(e,n,a,r,u,f,x){for(var w=!1;n!==null;){if(n.tag===5){var B=n.stateNode;if(f!==null&&pi<f.length){var J=f[pi],ut=md(B);(J.view||ut.view)&&(w=!0);var xt;if(xt=(e.flags&4)===0)if(ut.clip)xt=!0;else{xt=J.rect;var K=ut.rect;xt=xt.y!==K.y||xt.x!==K.x||xt.height!==K.height||xt.width!==K.width}xt&&(e.flags|=4),ut.abs?ut=!J.abs:(J=J.rect,ut=ut.rect,ut=J.height!==ut.height||J.width!==ut.width),ut&&(e.flags|=32)}else e.flags|=32;(e.flags&4)!==0&&tv(B,pi===0?a:a+"_"+pi,u),w&&(e.flags&4)!==0||(va===null&&(va=[]),va.push(B,pi===0?r:r+"_"+pi,n.memoizedProps)),pi++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&x?e.flags|=n.flags&32:zh(e,n.child,a,r,u,f,x)&&(w=!0));n=n.sibling}return w}function a_(e,n){for(e=e.child;e!==null;){if(e.tag===30){var a=e.memoizedProps,r=e.stateNode,u=Ha(a,r),f=Ga(a.default,a.update),x;x=e.memoizedState,e.memoizedState=null,r=e;var w=e.child;pi=0,u=zh(r,w,u,u,f,x,!1),(e.flags&4)!==0&&u&&Zr(e,a.onUpdate)}else(e.subtreeFlags&33554432)!==0&&a_(e);e=e.sibling}}var Gn=!1,Ke=!1,Sa=!1,Bh=!1,s_=typeof WeakSet=="function"?WeakSet:Set,Vn=null,Ma=!1,ll=!1,Hu=!1,Fh=!1;function yy(e,n,a){if(e=e.containerInfo,cd=ao,e=u0(e),bf(e)){if("selectionStart"in e)var r={start:e.selectionStart,end:e.selectionEnd};else t:{r=(r=e.ownerDocument)&&r.defaultView||window;var u=r.getSelection&&r.getSelection();if(u&&u.rangeCount!==0){r=u.anchorNode;var f=u.anchorOffset,x=u.focusNode;u=u.focusOffset;try{r.nodeType,x.nodeType}catch{r=null;break t}var w=0,B=-1,J=-1,ut=0,xt=0,K=e,ot=null;e:for(;;){for(var Wt;K!==r||f!==0&&K.nodeType!==3||(B=w+f),K!==x||u!==0&&K.nodeType!==3||(J=w+u),K.nodeType===3&&(w+=K.nodeValue.length),(Wt=K.firstChild)!==null;)ot=K,K=Wt;for(;;){if(K===e)break e;if(ot===r&&++ut===f&&(B=w),ot===x&&++xt===u&&(J=w),(Wt=K.nextSibling)!==null)break;K=ot,ot=K.parentNode}K=Wt}r=B===-1||J===-1?null:{start:B,end:J}}else r=null}r=r||{start:0,end:0}}else r=null;for(fd={focusedElem:e,selectionRange:r},ao=!1,a=(a&335544064)===a,Vn=n,n=a?9270:1024;Vn!==null;){if(e=Vn,a&&(r=e.deletions,r!==null))for(f=0;f<r.length;f++)a&&Ph(r[f]);if(e.alternate===null&&(e.flags&2)!==0)a&&$g(e),Gu(a);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&a&&Ph(r),Gu(a);continue}else if(r!==null&&r.memoizedState!==null){a&&$g(e),Gu(a);continue}}r=e.child,(e.subtreeFlags&n)!==0&&r!==null?(r.return=e,Vn=r):(a&&n_(e),Gu(a))}}Ti=null}function Gu(e){for(;Vn!==null;){var n=Vn,a=e,r=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&r!==null){a=void 0,u=r.memoizedProps,r=r.memoizedState;var f=n.stateNode;try{var x=or(n.type,u);a=f.getSnapshotBeforeUpdate(x,r),f.__reactInternalSnapshotBeforeUpdate=a}catch(w){je(n,n.return,w)}}break;case 3:if((u&1024)!==0){if(r=n.stateNode.containerInfo,a=r.nodeType,a===9)vd(r);else if(a===1)switch(r.nodeName){case"HEAD":case"HTML":case"BODY":vd(r);break;default:r.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&r!==null&&(a=Ha(r.memoizedProps,r.stateNode),u=n.memoizedProps,u=Ga(u.default,u.update),u!=="none"&&Hr(r,a,u,r.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(s(163))}if(r=n.sibling,r!==null){r.return=n.return,Vn=r;break}Vn=n.return}}function r_(e,n,a){var r=a.flags;switch(a.tag){case 0:case 11:case 15:ya(e,a),r&4&&rl(5,a);break;case 1:if(ya(e,a),r&4)if(e=a.stateNode,n===null)try{e.componentDidMount()}catch(x){je(a,a.return,x)}else{var u=or(a.type,n.memoizedProps);n=n.memoizedState;try{e.componentDidUpdate(u,n,e.__reactInternalSnapshotBeforeUpdate)}catch(x){je(a,a.return,x)}}r&64&&Zg(a),r&512&&_a(a,a.return);break;case 3:if(ya(e,a),r&64&&(e=a.updateQueue,e!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{z0(e,n)}catch(x){je(a,a.return,x)}}break;case 27:n===null&&r&4&&jg(a);case 26:case 5:ya(e,a),n===null&&r&4&&Ch(a),r&512&&_a(a,a.return);break;case 12:ya(e,a);break;case 31:ya(e,a),r&4&&c_(e,a);break;case 13:ya(e,a),r&4&&f_(e,a),r&64&&(e=a.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(a=Oy.bind(null,a),mE(e,a))));break;case 22:if(r=a.memoizedState!==null||Gn,!r){var f=n!==null&&n.memoizedState!==null||Ke;n=Gn,u=Ke,Gn=r,(Ke=f)&&!u?(r=2,(a.subtreeFlags&8772)!==0&&(r|=1),sa(e,a,r)):ya(e,a),Gn=n,Ke=u}break;case 30:ya(e,a),r&512&&_a(a,a.return);break;case 7:r&512&&_a(a,a.return);default:ya(e,a)}}function Hh(e,n){for(e=e.child;e!==null;)o_(e,n),e=e.sibling}function o_(e,n){switch(e.tag){case 5:case 26:try{var a=e.stateNode;if(n){var r=a.style;typeof r.setProperty=="function"?r.setProperty("display","none","important"):r.display="none"}else{var u=e.stateNode,f=e.memoizedProps.style,x=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=x==null||typeof x=="boolean"?"":(""+x).trim()}}catch(B){je(e,e.return,B)}Gh(e,n);break;case 6:try{e.stateNode.nodeValue=n?"":e.memoizedProps,he=!0}catch(B){je(e,e.return,B)}break;case 18:try{var w=e.stateNode;n?$_(w,!0):$_(e.stateNode,!1)}catch(B){je(e,e.return,B)}break;case 22:case 23:e.memoizedState===null&&Hh(e,n);break;default:Hh(e,n)}}function Gh(e,n){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){t:{var a=e,r=n;switch(a.tag){case 4:o_(a,r);break t;case 22:a.memoizedState===null&&Gh(a,r);break t;default:Gh(a,r)}}e=e.sibling}}function l_(e){var n=e.alternate;n!==null&&(e.alternate=null,l_(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&Pt(n)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var gn=null,mi=!1;function ia(e,n,a){for(a=a.child;a!==null;)u_(e,n,a),a=a.sibling}function u_(e,n,a){if(ae&&typeof ae.onCommitFiberUnmount=="function")try{ae.onCommitFiberUnmount(ee,a)}catch{}switch(a.tag){case 26:Ke||Yn(a,n),ia(e,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Ke&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Ke||Yn(a,n),ol(a);var r=gn,u=mi;ws(a.type)&&(gn=a.stateNode,mi=!1),ia(e,n,a),dv(a.stateNode,a.type,a.memoizedProps),gn=r,mi=u;break;case 5:Ke||Yn(a,n),ol(a);case 6:if(a.tag===6&&ol(a),r=gn,u=mi,gn=null,ia(e,n,a),gn=r,mi=u,gn!==null)if(mi)try{(gn.nodeType===9?gn.body:gn.nodeName==="HTML"?gn.ownerDocument.body:gn).removeChild(a.stateNode),he=!0}catch(f){je(a,n,f)}else try{gn.removeChild(a.stateNode),he=!0}catch(f){je(a,n,f)}break;case 18:gn!==null&&(mi?(e=gn,j_(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,a.stateNode),so(e)):j_(gn,a.stateNode));break;case 4:r=gn,u=mi,gn=a.stateNode.containerInfo,mi=!0,ia(e,n,a),gn=r,mi=u;break;case 0:case 11:case 14:case 15:Ms(2,a,n),Ke||Ms(4,a,n),ia(e,n,a);break;case 1:Ke||(Yn(a,n),r=a.stateNode,typeof r.componentWillUnmount=="function"&&Kg(a,n,r)),ia(e,n,a);break;case 21:ia(e,n,a);break;case 22:Ke=(r=Ke)||a.memoizedState!==null,ia(e,n,a),Ke=r;break;case 30:Yn(a,n),ia(e,n,a);break;case 7:Ke||Yn(a,n),ia(e,n,a);break;default:ia(e,n,a)}}function c_(e,n){if(n.memoizedState===null&&(e=n.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{so(e)}catch(a){je(n,n.return,a)}}}function f_(e,n){if(n.memoizedState===null&&(e=n.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{so(e)}catch(a){je(n,n.return,a)}}function Ey(e){switch(e.tag){case 31:case 13:case 19:var n=e.stateNode;return n===null&&(n=e.stateNode=new s_),n;case 22:return e=e.stateNode,n=e._retryCache,n===null&&(n=e._retryCache=new s_),n;default:throw Error(s(435,e.tag))}}function Vu(e,n){var a=Ey(e);n.forEach(function(r){if(!a.has(r)){a.add(r);var u=Py.bind(null,e,r);r.then(u,u)}})}function si(e,n,a){var r=n.deletions;if(r!==null)for(var u=0;u<r.length;u++){var f=r[u],x=e,w=n,B=w;t:for(;B!==null;){switch(B.tag){case 27:if(ws(B.type)){gn=B.stateNode,mi=!1;break t}break;case 5:gn=B.stateNode,mi=!1;break t;case 3:case 4:gn=B.stateNode.containerInfo,mi=!0;break t}B=B.return}if(gn===null)throw Error(s(160));u_(x,w,f),gn=null,mi=!1,x=f.alternate,x!==null&&(x.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)h_(n,e,a),n=n.sibling}var aa=null;function h_(e,n,a){var r=e.alternate,u=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(u&4&&(r=e.updateQueue,r=r!==null?r.events:null,r!==null))for(var f=0;f<r.length;f++){var x=r[f];x.ref.impl=x.nextImpl}si(n,e,a),ri(e),u&4&&(Ms(3,e,e.return),rl(3,e),Ms(5,e,e.return));break;case 1:si(n,e,a),ri(e),u&512&&(Ke||r===null||Yn(r,r.return)),u&64&&Gn&&(e=e.updateQueue,e!==null&&(n=e.callbacks,n!==null&&(a=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=aa,si(n,e,a),ri(e),u&512&&(Ke||r===null||Yn(r,r.return)),u&4)if(u=r!==null?r.memoizedState:null,a=e.memoizedState,r===null)if(a===null)if(e.stateNode===null)if(Gn)e.stateNode=K_(e.type,e.memoizedProps,n.containerInfo,e);else{t:{n=e.type,a=e.memoizedProps,u=f.ownerDocument||f;e:switch(n){case"title":r=u.getElementsByTagName("title")[0],(!r||r[Ot]||r[rn]||r.namespaceURI==="http://www.w3.org/2000/svg"||r.hasAttribute("itemprop"))&&(r=u.createElement(n),u.head.insertBefore(r,u.querySelector("head > title"))),Zn(r,n,a),r[rn]=e,It(r),n=r;break t;case"link":if(f=xv("link","href",u).get(n+(a.href||""))){for(x=0;x<f.length;x++)if(r=f[x],r.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&r.getAttribute("rel")===(a.rel==null?null:a.rel)&&r.getAttribute("title")===(a.title==null?null:a.title)&&r.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(x,1);break e}}r=u.createElement(n),Zn(r,n,a),u.head.appendChild(r);break;case"meta":if(f=xv("meta","content",u).get(n+(a.content||""))){for(x=0;x<f.length;x++)if(r=f[x],r.getAttribute("content")===(a.content==null?null:""+a.content)&&r.getAttribute("name")===(a.name==null?null:a.name)&&r.getAttribute("property")===(a.property==null?null:a.property)&&r.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&r.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(x,1);break e}}r=u.createElement(n),Zn(r,n,a),u.head.appendChild(r);break;default:throw Error(s(468,n))}r[rn]=e,It(r),n=r}e.stateNode=n}else Gn||bd(f,e.type,e.stateNode);else e.stateNode=vv(f,a,e.memoizedProps);else u!==a?(u===null?(n=r.stateNode,n===null||Ke||n.parentNode.removeChild(n)):u.count--,a===null?Gn||bd(f,e.type,e.stateNode):vv(f,a,e.memoizedProps)):a===null&&e.stateNode!==null&&Dh(e,e.memoizedProps,r.memoizedProps);break;case 27:si(n,e,a),ri(e),u&512&&(Ke||r===null||Yn(r,r.return)),r!==null&&u&4&&Dh(e,e.memoizedProps,r.memoizedProps);break;case 5:if(f=Sa,Sa=!1,si(n,e,a),Sa=f,ri(e),u&512&&(Ke||r===null||Yn(r,r.return)),e.flags&32){n=e.stateNode;try{yr(n,""),he=!0}catch(ut){je(e,e.return,ut)}}u&4&&e.stateNode!=null&&(n=e.memoizedProps,Dh(e,n,r!==null?r.memoizedProps:n)),u&1024&&(Bh=!0);break;case 6:if(si(n,e,a),ri(e),u&4){if(e.stateNode===null)throw Error(s(162));n=e.memoizedProps,a=e.stateNode;try{a.nodeValue=n,he=!0}catch(ut){je(e,e.return,ut)}}break;case 3:if(he=!1,ic=null,f=aa,aa=_l(n.containerInfo),si(n,e,a),aa=f,ri(e),u&4&&r!==null&&r.memoizedState.isDehydrated)try{so(n.containerInfo)}catch(ut){je(e,e.return,ut)}Bh&&(Bh=!1,d_(e)),he=!1;break;case 4:u=Sa,Sa=Gn,r=qs(),f=aa,aa=_l(e.stateNode.containerInfo),si(n,e,a),ri(e),aa=f,he&&ll&&(Hu=!0),he=r,Sa=u;break;case 12:si(n,e,a),ri(e);break;case 31:si(n,e,a),ri(e),u&4&&(n=e.updateQueue,n!==null&&(e.updateQueue=null,Vu(e,n)));break;case 13:si(n,e,a),ri(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(Wu=dt()),u&4&&(n=e.updateQueue,n!==null&&(e.updateQueue=null,Vu(e,n)));break;case 22:f=e.memoizedState!==null,x=r!==null&&r.memoizedState!==null;var w=Gn,B=Ke,J=Sa;Gn=w||f,Sa=J||f,Ke=B||x,si(n,e,a),Ke=B,Sa=J,Gn=w,ri(e),u&8192&&(n=e.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||r===null||x||Gn||Ke||(n=x||Ke,a=Gn,r=Ke,Gn=f||Gn,Ke=n,ys(e,2),Gn=a,Ke=r),!f&&Sa||Hh(e,f)),u&4&&(n=e.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Vu(e,a))));break;case 19:si(n,e,a),ri(e),u&4&&(n=e.updateQueue,n!==null&&(e.updateQueue=null,Vu(e,n)));break;case 30:u&512&&(Ke||r===null||Yn(r,r.return)),u=qs(),f=ll,x=(a&335544064)===a,w=e.memoizedProps,ll=x&&Ga(w.default,w.update)!=="none",si(n,e,a),ri(e),x&&r!==null&&he&&(e.flags|=4),ll=f,he=u;break;case 21:break;case 7:u&512&&(Ke||r===null||Yn(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:si(n,e,a),ri(e)}}function ri(e){var n=e.flags;if(n&2){try{for(var a,r=e.return;r!==null;){if(Jg(r)){a=r;break}r=r.return}r=null;for(var u=e.return;u!==null;){if(wh(u)){var f=u.stateNode;r===null?r=[f]:r.push(f)}if(Rh(u))break;u=u.return}var x=r;if(a==null)throw Error(s(160));switch(a.tag){case 27:var w=a.stateNode,B=Nh(e);Iu(e,B,w,x);break;case 5:var J=a.stateNode;a.flags&32&&(yr(J,""),a.flags&=-33);var ut=Nh(e);Iu(e,ut,J,x);break;case 3:case 4:var xt=a.stateNode.containerInfo,K=Nh(e);Lh(e,K,xt,x);break;default:throw Error(s(161))}}catch(ot){je(e,e.return,ot)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function d_(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var n=e;d_(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,ao=!0,n.reset(),ao=!1),e=e.sibling}}function Gr(e,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)p_(n,e),n=n.sibling;else a_(n)}function p_(e,n){var a=e.alternate;if(a===null)Uh(e,!1);else switch(e.tag){case 3:if(Fh=Ma=!1,t_(),Gr(n,e),!Ma&&!Hu){if(e=va,e!==null)for(var r=0;r<e.length;r+=3){a=e[r];var u=e[r+1];ev(a,e[r+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}e=n.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===""&&(e.style.viewTransitionName="none",e.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Fh=!0}va=null;break;case 5:Gr(n,e);break;case 4:r=Ma,Ma=!1,Gr(n,e),Ma&&(Hu=!0),Ma=r;break;case 22:e.memoizedState===null&&(a.memoizedState!==null?Uh(e,!1):Gr(n,e));break;case 30:r=Ma,u=t_(),Ma=!1,Gr(n,e),Ma&&(e.flags|=4);var f=e.memoizedProps,x=e.stateNode;n=Ha(f,x),x=Ha(a.memoizedProps,x);var w=Ga(f.default,f.update);w==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=e.child,pi=0,n=zh(e,a,n,x,w,f,!0),pi!==(f===null?0:f.length)&&(e.flags|=32)),(e.flags&4)!==0&&n?(Zr(e,e.memoizedProps.onUpdate),va=u):u!==null&&(u.push.apply(u,va),va=u),Ma=(e.flags&32)!==0?!0:r;break;default:Gr(n,e)}}function ya(e,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)r_(e,n.alternate,n),n=n.sibling}function ys(e,n){for(e=e.child;e!==null;){var a=e,r=n;switch(a.tag){case 0:case 11:case 14:case 15:Ms(4,a,a.return),ys(a,r);break;case 1:Yn(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&Kg(a,a.return,u),ys(a,r);break;case 27:(r&2)!==0&&dv(a.stateNode,a.type,a.memoizedProps);case 5:Yn(a,a.return),a.tag!==5&&a.tag!==27||ol(a),ys(a,r);break;case 6:ol(a);break;case 26:Yn(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||Ke||u.parentNode.removeChild(u),ys(a,r);break;case 22:a.memoizedState===null&&ys(a,r);break;case 30:Yn(a,a.return),ys(a,r);break;case 7:Yn(a,a.return);default:ys(a,r)}e=e.sibling}}function sa(e,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var r=n.alternate,u=e,f=n,x=f.flags,w=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:sa(u,f,a),rl(4,f);break;case 1:if(sa(u,f,a),r=f,u=r.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(ut){je(r,r.return,ut)}if(r=f,u=r.updateQueue,u!==null){var B=r.stateNode;try{var J=u.shared.hiddenCallbacks;if(J!==null)for(u.shared.hiddenCallbacks=null,u=0;u<J.length;u++)I0(J[u],B)}catch(ut){je(r,r.return,ut)}}w&&x&64&&Zg(f),_a(f,f.return);break;case 27:(a&2)!==0&&jg(f);case 5:f.tag!==5&&f.tag!==27||Qg(f),sa(u,f,a),w&&r===null&&x&4&&Ch(f),_a(f,f.return);break;case 6:Qg(f);break;case 26:B=f.stateNode,f.memoizedState!==null||B===null||Gn||bd(_l(B.ownerDocument),f.type,B),sa(u,f,a),w&&r===null&&x&4&&Ch(f),_a(f,f.return);break;case 12:sa(u,f,a);break;case 31:sa(u,f,a),w&&x&4&&c_(u,f);break;case 13:sa(u,f,a),w&&x&4&&f_(u,f);break;case 22:f.memoizedState===null&&sa(u,f,a),_a(f,f.return);break;case 30:sa(u,f,a),_a(f,f.return);break;case 7:_a(f,f.return);default:sa(u,f,a)}n=n.sibling}}function Vh(e,n){var a=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),e=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(e=n.memoizedState.cachePool.pool),e!==a&&(e!=null&&e.refCount++,a!=null&&Yo(a))}function kh(e,n){e=null,n.alternate!==null&&(e=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==e&&(n.refCount++,e!=null&&Yo(e))}function Xi(e,n,a,r){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)m_(e,n,a,r),n=n.sibling;else u&&i_(n)}function m_(e,n,a,r){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&Fu(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:Xi(e,n,a,r),f&2048&&rl(9,n);break;case 1:Xi(e,n,a,r);break;case 3:Xi(e,n,a,r),u&&Fh&&(e=e.containerInfo,e=e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,e.style.viewTransitionName==="root"&&(e.style.viewTransitionName=""),e=e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName==="none"&&(e.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&Yo(f)));break;case 12:if(f&2048){Xi(e,n,a,r),f=n.stateNode;try{var x=n.memoizedProps,w=x.id,B=x.onPostCommit;typeof B=="function"&&B(w,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(J){je(n,n.return,J)}}else Xi(e,n,a,r);break;case 31:Xi(e,n,a,r);break;case 13:Xi(e,n,a,r);break;case 23:break;case 22:x=n.stateNode,w=n.alternate,n.memoizedState!==null?(u&&w!==null&&w.memoizedState===null&&Fu(w),x._visibility&2?Xi(e,n,a,r):ul(e,n)):(u&&w!==null&&w.memoizedState!==null&&Fu(n),x._visibility&2?Xi(e,n,a,r):(x._visibility|=2,Vr(e,n,a,r,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Vh(w,n);break;case 24:Xi(e,n,a,r),f&2048&&kh(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(xa(f.child,!0),xa(n.child,!0))),Xi(e,n,a,r);break;default:Xi(e,n,a,r)}}function Vr(e,n,a,r,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=e,x=n,w=a,B=r,J=x.flags;switch(x.tag){case 0:case 11:case 15:Vr(f,x,w,B,u),rl(8,x);break;case 23:break;case 22:var ut=x.stateNode;x.memoizedState!==null?ut._visibility&2?Vr(f,x,w,B,u):ul(f,x):(ut._visibility|=2,Vr(f,x,w,B,u)),u&&J&2048&&Vh(x.alternate,x);break;case 24:Vr(f,x,w,B,u),u&&J&2048&&kh(x.alternate,x);break;default:Vr(f,x,w,B,u)}n=n.sibling}}function ul(e,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=e,r=n,u=r.flags;switch(r.tag){case 22:ul(a,r),u&2048&&Vh(r.alternate,r);break;case 24:ul(a,r),u&2048&&kh(r.alternate,r);break;default:ul(a,r)}n=n.sibling}}var lr=8192;function ur(e,n,a){if(e.subtreeFlags&lr)for(e=e.child;e!==null;)g_(e,n,a),e=e.sibling}function g_(e,n,a){switch(e.tag){case 26:ur(e,n,a),e.flags&lr&&(e.memoizedState!==null?CE(a,aa,e.memoizedState,e.memoizedProps):(e=e.stateNode,(n&335544128)===n&&Ev(a,e)));break;case 5:ur(e,n,a),e.flags&lr&&(e=e.stateNode,(n&335544128)===n&&Ev(a,e));break;case 3:case 4:var r=aa;aa=_l(e.stateNode.containerInfo),ur(e,n,a),aa=r;break;case 22:e.memoizedState===null&&(r=e.alternate,r!==null&&r.memoizedState!==null?(r=lr,lr=16777216,ur(e,n,a),lr=r):ur(e,n,a));break;case 30:if((e.flags&lr)!==0&&(r=e.memoizedProps.name,r!=null&&r!=="auto")){var u=e.stateNode;u.paired=null,Ti===null&&(Ti=new Map),Ti.set(r,u)}ur(e,n,a);break;default:ur(e,n,a)}}function __(e){var n=e.alternate;if(n!==null&&(e=n.child,e!==null)){n.child=null;do n=e.sibling,e.sibling=null,e=n;while(e!==null)}}function cl(e){var n=e.deletions;if((e.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];Vn=r,x_(r,e)}__(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)v_(e),e=e.sibling}function v_(e){switch(e.tag){case 0:case 11:case 15:cl(e),e.flags&2048&&Ms(9,e,e.return);break;case 3:cl(e);break;case 12:cl(e);break;case 22:var n=e.stateNode;e.memoizedState!==null&&n._visibility&2&&(e.return===null||e.return.tag!==13)?(n._visibility&=-3,ku(e)):cl(e);break;default:cl(e)}}function ku(e){var n=e.deletions;if((e.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];Vn=r,x_(r,e)}__(e)}for(e=e.child;e!==null;){switch(n=e,n.tag){case 0:case 11:case 15:Ms(8,n,n.return),ku(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,ku(n));break;default:ku(n)}e=e.sibling}}function x_(e,n){for(;Vn!==null;){var a=Vn;switch(a.tag){case 0:case 11:case 15:Ms(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var r=a.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:Yo(a.memoizedState.cache)}if(r=a.child,r!==null)r.return=a,Vn=r;else t:for(a=e;Vn!==null;){r=Vn;var u=r.sibling,f=r.return;if(l_(r),r===a){Vn=null;break t}if(u!==null){u.return=f,Vn=u;break t}Vn=f}}}var Ty={getCacheForType:function(e){var n=Xn(Cn),a=n.data.get(e);return a===void 0&&(a=e(),n.data.set(e,a)),a},cacheSignal:function(){return Xn(Cn).controller.signal}},by=typeof WeakMap=="function"?WeakMap:Map,qe=0,ln=null,Le=null,Oe=0,Je=0,bi=null,Es=!1,kr=!1,Xh=!1,Qa=0,yn=0,Ts=0,cr=0,Xu=0,Ai=0,Xr=0,fl=null,gi=null,Wh=!1,Wu=0,S_=0,qu=1/0,Yu=null,bs=null,vn=0,ra=null,fr=null,Ea=0,qh=0,Yh=null,M_=null,Wr=null,qr=null,Yr=null,hl=0,Zu=null;function Ri(){return(qe&2)!==0&&Oe!==0?Oe&-Oe:Et.T!==null?id():Pi()}function y_(){if(Ai===0)if((Oe&536870912)===0||De){var e=Qn;Qn<<=1,(Qn&3932160)===0&&(Qn=262144),Ai=e}else Ai=536870912;return e=Wn.current,e!==null&&(e.flags|=32),Ai}function Zr(e,n){if(n!=null){var a=e.stateNode,r=a.ref;r===null&&(r=a.ref=nv(Ha(e.memoizedProps,a))),qr===null&&(qr=[]),qr.push(n.bind(null,r))}}function _i(e,n,a){(e===ln&&(Je===2||Je===9)||e.cancelPendingCommit!==null)&&(Kr(e,0),As(e,Oe,Ai,!1)),ta(e,a),((qe&2)===0||e!==ln)&&(e===ln&&((qe&2)===0&&(cr|=a),yn===4&&As(e,Oe,Ai,!1)),Ta(e))}function E_(e,n,a){if((qe&6)!==0)throw Error(s(327));var r=!a&&(n&127)===0&&(n&e.expiredLanes)===0||ji(e,n),u=r?wy(e,n):Kh(e,n,!0),f=r;do{if(u===0){kr&&!r&&As(e,n,0,!1);break}else{if(a=e.current.alternate,f&&!Ay(a)){u=Kh(e,n,!1),f=!1;continue}if(u===2){if(f=n,e.errorRecoveryDisabledLanes&f)var x=0;else x=e.pendingLanes&-536870913,x=x!==0?x:x&536870912?536870912:0;if(x!==0){n=x;t:{var w=e;u=fl;var B=w.current.memoizedState.isDehydrated;if(B&&(Kr(w,x).flags|=256),x=Kh(w,x,!1),x!==2&&x!==6){if(Xh&&!B){w.errorRecoveryDisabledLanes|=f,cr|=f,u=4;break t}f=gi,gi=u,f!==null&&(gi===null?gi=f:gi.push.apply(gi,f))}u=x}if(f=!1,u!==2)continue}}if(u===1){Kr(e,0),As(e,n,0,!0);break}t:{switch(r=e,f=u,f){case 0:case 1:throw Error(s(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:As(r,n,Ai,!Es);break t;case 2:gi=null;break;case 3:case 5:break;default:throw Error(s(329))}if((n&62914560)===n&&(u=Wu+300-dt(),10<u)){if(As(r,n,Ai,!Es),Ia(r,0,!0)!==0)break t;Ea=n,r.timeoutHandle=pd(T_.bind(null,r,a,gi,Yu,Wh,n,Ai,cr,Xr,Es,f,"Throttled",-0,0),u);break t}T_(r,a,gi,Yu,Wh,n,Ai,cr,Xr,Es,f,null,-0,0)}}break}while(!0);Ta(e)}function T_(e,n,a,r,u,f,x,w,B,J,ut,xt,K,ot){e.timeoutHandle=-1;var Wt=n.subtreeFlags,ie=(f&335544064)===f;if(xt=null,(ie||Wt&8192||(Wt&16785408)===16785408)&&(xt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:pa},Ti=null,g_(n,f,xt),ie&&(Wt=xt,ie=e.containerInfo,ie=(ie.nodeType===9?ie:ie.ownerDocument).__reactViewTransition,ie!=null&&(Wt.count++,Wt.waitingForViewTransition=!0,Wt=Sl.bind(Wt),ie.finished.then(Wt,Wt))),Wt=(f&62914560)===f?Wu-dt():(f&4194048)===f?S_-dt():0,Wt=DE(xt,Wt),Wt!==null)){Ea=f,e.cancelPendingCommit=Wt(L_.bind(null,e,n,f,a,r,u,x,w,B,J,ut,xt,null,K,ot)),As(e,f,x,!J);return}L_(e,n,f,a,r,u,x,w,B,J,ut,xt)}function Ay(e){for(var n=e;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var r=0;r<a.length;r++){var u=a[r],f=u.getSnapshot;u=u.value;try{if(!yi(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function As(e,n,a,r){n=za(e,n),n&=~Xu,n&=~cr,e.suspendedLanes|=n,e.pingedLanes&=~n,r&&(e.warmLanes|=n),r=e.expirationTimes;for(var u=n;0<u;){var f=31-Jt(u),x=1<<f;r[f]=-1,u&=~x}a!==0&&Qe(e,a,n)}function Ku(){return(qe&6)===0?(dl(0),!1):!0}function Zh(){if(Le!==null){if(Je===0)var e=Le.return;else e=Le,Xa=js=null,nh(e),Pr=null,Qo=0,e=Le;for(;e!==null;)Yg(e.alternate,e),e=e.return;Le=null}}function Kr(e,n){var a=e.timeoutHandle;return a!==-1&&(e.timeoutHandle=-1,Qy(a)),a=e.cancelPendingCommit,a!==null&&(e.cancelPendingCommit=null,a()),Ea=0,Zh(),ln=e,Le=a=Va(e.current,null),Oe=n,Je=0,bi=null,Es=!1,kr=ji(e,n),Xh=!1,Xr=Ai=Xu=cr=Ts=yn=0,gi=fl=null,Wh=!1,Qa=za(e,n),iu(),a}function b_(e,n){Te=null,Et.H=wu,n===Or||n===pu?(n=L0(),Je=3):n===kf?(n=L0(),Je=4):Je=n===_h?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,bi=n,Le===null&&(yn=1,Cu(e,Hi(n,e.current)))}function A_(){var e=Wn.current;return e===null?!0:(Oe&4194048)===Oe?Jn===null:(Oe&62914560)===Oe||(Oe&536870912)!==0?e===Jn:!1}function R_(){var e=Et.H;return Et.H=wu,e===null?wu:e}function w_(){var e=Et.A;return Et.A=Ty,e}function Qu(){yn=4,Es||(Oe&4194048)!==Oe&&Wn.current!==null||(kr=!0),(Ts&134217727)===0&&(cr&134217727)===0||ln===null||As(ln,Oe,Ai,!1)}function Kh(e,n,a){var r=qe;qe|=2;var u=R_(),f=w_();(ln!==e||Oe!==n)&&(Yu=null,Kr(e,n)),n=!1;var x=yn;t:do try{if(Je!==0&&Le!==null){var w=Le,B=bi;switch(Je){case 8:Zh(),x=6;break t;case 3:case 2:case 9:case 6:Wn.current===null&&(n=!0);var J=Je;if(Je=0,bi=null,Qr(e,w,B,J),a&&kr){x=0;break t}break;default:J=Je,Je=0,bi=null,Qr(e,w,B,J)}}Ry(),x=yn;break}catch(ut){b_(e,ut)}while(!0);return n&&e.shellSuspendCounter++,Xa=js=null,qe=r,Et.H=u,Et.A=f,Le===null&&(ln=null,Oe=0,iu()),x}function Ry(){for(;Le!==null;)C_(Le)}function wy(e,n){var a=qe;qe|=2;var r=R_(),u=w_();ln!==e||Oe!==n?(Yu=null,qu=dt()+500,Kr(e,n)):kr=ji(e,n);t:do try{if(Je!==0&&Le!==null){n=Le;var f=bi;e:switch(Je){case 1:Je=0,bi=null,Qr(e,n,f,1);break;case 2:case 9:if(D0(f)){Je=0,bi=null,D_(n);break}n=function(){Je!==2&&Je!==9||ln!==e||(Je=7),Ta(e)},f.then(n,n);break t;case 3:Je=7;break t;case 4:Je=5;break t;case 7:D0(f)?(Je=0,bi=null,D_(n)):(Je=0,bi=null,Qr(e,n,f,7));break;case 5:var x=null;switch(Le.tag){case 26:x=Le.memoizedState;case 5:case 27:var w=Le;if(x?Mv(x):w.stateNode.complete){Je=0,bi=null;var B=w.sibling;if(B!==null)Le=B;else{var J=w.return;J!==null?(Le=J,Ju(J)):Le=null}break e}}Je=0,bi=null,Qr(e,n,f,5);break;case 6:Je=0,bi=null,Qr(e,n,f,6);break;case 8:Zh(),yn=6;break t;default:throw Error(s(462))}}Cy();break}catch(ut){b_(e,ut)}while(!0);return Xa=js=null,Et.H=r,Et.A=u,qe=a,Le!==null?0:(ln=null,Oe=0,iu(),yn)}function Cy(){for(;Le!==null&&!zt();)C_(Le)}function C_(e){var n=Wg(e.alternate,e,Qa);e.memoizedProps=e.pendingProps,n===null?Ju(e):Le=n}function D_(e){var n=e,a=n.alternate;switch(n.tag){case 15:case 0:n=Bg(a,n,n.pendingProps,n.type,void 0,Oe);break;case 11:n=Bg(a,n,n.pendingProps,n.type.render,n.ref,Oe);break;case 5:nh(n);var r=n;r===Hn&&(De?(uu(r),r.tag===5&&r.stateNode!=null&&(hn=r.stateNode)):(uu(r),De=!0));default:Yg(a,n),n=Le=x0(n,Qa),n=Wg(a,n,Qa)}e.memoizedProps=e.pendingProps,n===null?Ju(e):Le=n}function Qr(e,n,a,r){Xa=js=null,nh(n),Pr=null,Qo=0;var u=n.return;try{if(gy(e,u,n,a,Oe)){yn=1,Cu(e,Hi(a,e.current)),Le=null;return}}catch(f){if(u!==null)throw Le=u,f;yn=1,Cu(e,Hi(a,e.current)),Le=null;return}n.flags&32768?(De||r===1?e=!0:kr||(Oe&536870912)!==0?e=!1:(Es=e=!0,(r===2||r===9||r===3||r===6)&&(r=Wn.current,r!==null&&r.tag===13&&(r.flags|=16384))),N_(n,e)):Ju(n)}function Ju(e){var n=e;do{if((n.flags&32768)!==0){N_(n,Es);return}e=n.return;var a=Sy(n.alternate,n,Qa);if(a!==null){Le=a;return}if(n=n.sibling,n!==null){Le=n;return}Le=n=e}while(n!==null);yn===0&&(yn=5)}function N_(e,n){do{var a=My(e.alternate,e);if(a!==null){a.flags&=32767,Le=a;return}if(a=e.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(e=e.sibling,e!==null)){Le=e;return}Le=e=a}while(e!==null);yn=6,Le=null}function L_(e,n,a,r,u,f,x,w,B,J,ut,xt){e.cancelPendingCommit=null;do ju();while(vn!==0);if((qe&6)!==0)throw Error(s(327));if(n!==null){if(n===e.current)throw Error(s(177));e===ln&&(Le=ln=null,Oe=0),fr=n,ra=e,Ea=a,Yh=u,M_=r,Dy(e,n,a,x,w,B,xt)}}function Dy(e,n,a,r,u,f,x){var w=n.lanes|n.childLanes;if(qh=w,w|=Df,Se(e,a,w,r,u,f),qr=null,(a&335544064)===a?(Yr=ay(e),r=10262):(Yr=null,r=10256),(n.subtreeFlags&r)!==0||(n.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,Iy(pt,function(){return $h(),null})):(e.callbackNode=null,e.callbackPriority=0),zu=!1,r=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||r){r=Et.T,Et.T=null,u=kt.p,kt.p=2,f=qe,qe|=4;try{yy(e,n,a)}finally{qe=f,kt.p=u,Et.T=r}}vn=1,zu?Wr=nE(x,e.containerInfo,Yr,Qh,Jh,Ly,jh,$h,Ny):(Qh(),Jh(),jh())}function Ny(e){if(vn!==0){var n=ra.onRecoverableError;n(e,{componentStack:null})}}function Ly(){vn===3&&(vn=0,p_(fr,ra),vn=4)}function Qh(){if(vn===1){vn=0;var e=ra,n=fr,a=Ea,r=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||r){r=Et.T,Et.T=null;var u=kt.p;kt.p=2;var f=qe;qe|=4;try{ll=Hu=!1,h_(n,e,a),a=fd;var x=u0(e.containerInfo),w=a.focusedElem,B=a.selectionRange;if(x!==w&&w&&w.ownerDocument&&l0(w.ownerDocument.documentElement,w)){if(B!==null&&bf(w)){var J=B.start,ut=B.end;if(ut===void 0&&(ut=J),"selectionStart"in w)w.selectionStart=J,w.selectionEnd=Math.min(ut,w.value.length);else{var xt=w.ownerDocument||document,K=xt&&xt.defaultView||window;if(K.getSelection){var ot=K.getSelection(),Wt=w.textContent.length,ie=Math.min(B.start,Wt),be=B.end===void 0?ie:Math.min(B.end,Wt);!ot.extend&&ie>be&&(x=be,be=ie,ie=x);var Q=o0(w,ie),X=o0(w,be);if(Q&&X&&(ot.rangeCount!==1||ot.anchorNode!==Q.node||ot.anchorOffset!==Q.offset||ot.focusNode!==X.node||ot.focusOffset!==X.offset)){var nt=xt.createRange();nt.setStart(Q.node,Q.offset),ot.removeAllRanges(),ie>be?(ot.addRange(nt),ot.extend(X.node,X.offset)):(nt.setEnd(X.node,X.offset),ot.addRange(nt))}}}}for(xt=[],ot=w;ot=ot.parentNode;)ot.nodeType===1&&xt.push({element:ot,left:ot.scrollLeft,top:ot.scrollTop});for(typeof w.focus=="function"&&w.focus(),w=0;w<xt.length;w++){var _t=xt[w];_t.element.scrollLeft=_t.left,_t.element.scrollTop=_t.top}}ao=!!cd,fd=cd=null}finally{qe=f,kt.p=u,Et.T=r}}e.current=n,vn=2}}function Jh(){if(vn===2){vn=0;var e=ra,n=fr,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=Et.T,Et.T=null;var r=kt.p;kt.p=2;var u=qe;qe|=4;try{r_(e,n.alternate,n)}finally{qe=u,kt.p=r,Et.T=a}}vn=3}}function jh(){if(vn===4||vn===3){vn=0;var e=Wr;Wr=null,Ht();var n=ra,a=fr,r=Ea,u=M_,f=(r&335544064)===r?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?vn=5:(vn=0,fr=ra=null,U_(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(bs=null),_n(r),a=a.stateNode,ae&&typeof ae.onCommitFiberRoot=="function")try{ae.onCommitFiberRoot(ee,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=Et.T,f=kt.p,kt.p=2,Et.T=null;try{for(var x=n.onRecoverableError,w=0;w<u.length;w++){var B=u[w];x(B.value,{componentStack:B.stack})}}finally{Et.T=a,kt.p=f}}if(u=qr,x=Yr,Yr=null,u!==null&&(qr=null,x===null&&(x=[]),e!==null))for(B=0;B<u.length;B++)a=(0,u[B])(x),a!==void 0&&e.finished.finally(a);(Ea&3)!==0&&ju(),Ta(n),f=n.pendingLanes,(r&261930)!==0&&(f&42)!==0?n===Zu?hl++:(hl=0,Zu=n):(hl=0,Zu=null),dl(0)}}function U_(e,n){(e.pooledCacheLanes&=n)===0&&(n=e.pooledCache,n!=null&&(e.pooledCache=null,Yo(n)))}function ju(){return Wr!==null&&(Wr.skipTransition(),Wr=null),Qh(),Jh(),jh(),$h()}function $h(){if(vn!==5)return!1;var e=ra,n=qh;qh=0;var a=_n(Ea),r=Et.T,u=kt.p;try{kt.p=32>a?32:a,Et.T=null,a=Yh,Yh=null;var f=ra,x=Ea;if(vn=0,fr=ra=null,Ea=0,(qe&6)!==0)throw Error(s(331));var w=qe;if(qe|=4,v_(f.current),m_(f,f.current,x,a),qe=w,dl(0,!1),ae&&typeof ae.onPostCommitFiberRoot=="function")try{ae.onPostCommitFiberRoot(ee,f)}catch{}return!0}finally{kt.p=u,Et.T=r,U_(e,n)}}function O_(e,n,a){n=Hi(a,n),n=gh(e.stateNode,n,2),e=_s(e,n,2),e!==null&&(ta(e,2),Ta(e))}function je(e,n,a){if(e.tag===3)O_(e,e,a);else for(;n!==null;){if(n.tag===3){O_(n,e,a);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(bs===null||!bs.has(r))){e=Hi(a,e),a=Dg(2),r=_s(n,a,2),r!==null&&(Ng(a,r,n,e),ta(r,2),Ta(r));break}}n=n.return}}function td(e,n,a){var r=e.pingCache;if(r===null){r=e.pingCache=new by;var u=new Set;r.set(n,u)}else u=r.get(n),u===void 0&&(u=new Set,r.set(n,u));u.has(a)||(Xh=!0,u.add(a),e=Uy.bind(null,e,n,a),n.then(e,e))}function Uy(e,n,a){var r=e.pingCache;r!==null&&r.delete(n),e.pingedLanes|=e.suspendedLanes&a,e.warmLanes&=~a,ln===e&&(Oe&a)===a&&((yn===4||yn===3&&(Oe&62914560)===Oe&&300>dt()-Wu)&&(qe&2)===0?Kr(e,0):Xu|=a,Xr===Oe&&(Xr=0)),Ta(e)}function P_(e,n){n===0&&(n=ci()),e=Ks(e,n),e!==null&&(ta(e,n),Ta(e))}function Oy(e){var n=e.memoizedState,a=0;n!==null&&(a=n.retryLane),P_(e,a)}function Py(e,n){var a=0;switch(e.tag){case 31:case 13:var r=e.stateNode,u=e.memoizedState;u!==null&&(a=u.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(n),P_(e,a)}function Iy(e,n){return At(e,n)}var Jr=null,jr=null,ed=!1,$u=!1,nd=!1,Rs=0;function Ta(e){e!==jr&&e.next===null&&(jr===null?Jr=jr=e:jr=jr.next=e),$u=!0,ed||(ed=!0,By())}function dl(e,n){if(!nd&&$u){nd=!0;do for(var a=!1,r=Jr;r!==null;){if(e!==0){var u=r.pendingLanes;if(u===0)var f=0;else{var x=r.suspendedLanes,w=r.pingedLanes;f=(1<<31-Jt(42|e)+1)-1,f&=u&~(x&~w),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,F_(r,f))}else f=Oe,f=Ia(r,r===ln?f:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),(f&3)===0||ji(r,f)||(a=!0,F_(r,f));r=r.next}while(a);nd=!1}}function zy(){I_()}function I_(){$u=ed=!1;var e=0;Rs!==0&&Ky()&&(e=Rs);for(var n=dt(),a=null,r=Jr;r!==null;){var u=r.next,f=z_(r,n);f===0?(r.next=null,a===null?Jr=u:a.next=u,u===null&&(jr=a)):(a=r,(e!==0||(f&3)!==0)&&($u=!0)),r=u}vn!==0&&vn!==5||dl(e),Rs!==0&&(Rs=0)}function z_(e,n){for(var a=e.suspendedLanes,r=e.pingedLanes,u=e.expirationTimes,f=e.pendingLanes&-62914561;0<f;){var x=31-Jt(f),w=1<<x,B=u[x];B===-1?((w&a)===0||(w&r)!==0)&&(u[x]=Si(w,n)):B<=n&&(e.expiredLanes|=w),f&=~w}if(n=ln,a=Oe,a=Ia(e,e===n?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,a===0||e===n&&(Je===2||Je===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&gt(r),e.callbackNode=null,e.callbackPriority=0;if((a&3)===0||ji(e,a)){if(n=a&-a,n===e.callbackPriority)return n;switch(r!==null&&gt(r),_n(a)){case 2:case 8:a=F;break;case 32:a=pt;break;case 268435456:a=Ut;break;default:a=pt}return r=B_.bind(null,e),a=At(a,r),e.callbackPriority=n,e.callbackNode=a,n}return r!==null&&r!==null&&gt(r),e.callbackPriority=2,e.callbackNode=null,2}function B_(e,n){if(vn!==0&&vn!==5)return e.callbackNode=null,e.callbackPriority=0,null;var a=e.callbackNode;if(ju()&&e.callbackNode!==a)return null;var r=Oe;return r=Ia(e,e===ln?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r===0?null:(E_(e,r,n),z_(e,dt()),e.callbackNode!=null&&e.callbackNode===a?B_.bind(null,e):null)}function F_(e,n){if(ju())return null;E_(e,n,!0)}function By(){Jy(function(){(qe&6)!==0?At(Bt,zy):I_()})}function id(){if(Rs===0){var e=er;e===0&&(e=fn,fn<<=1,(fn&261888)===0&&(fn=256)),Rs=e}return Rs}function H_(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:Kl(e)}function Fy(e,n,a,r,u){if(n==="submit"&&a&&a.stateNode===u){var f=H_((u[mn]||null).action),x=r.submitter;x&&(n=(n=x[mn]||null)?H_(n.formAction):x.getAttribute("formAction"),n!==null&&(f=n,x=null));var w=new $l("action","action",null,r,u);e.push({event:w,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(Rs!==0){var B=new FormData(u,x);fh(a,{pending:!0,data:B,method:u.method,action:f},null,B)}}else typeof f=="function"&&(w.preventDefault(),B=new FormData(u,x),fh(a,{pending:!0,data:B,method:u.method,action:f},f,B))},currentTarget:u}]})}}for(var ad=0;ad<Cf.length;ad++){var sd=Cf[ad],Hy=sd.toLowerCase(),Gy=sd[0].toUpperCase()+sd.slice(1);na(Hy,"on"+Gy)}na(h0,"onAnimationEnd"),na(d0,"onAnimationIteration"),na(p0,"onAnimationStart"),na("dblclick","onDoubleClick"),na("focusin","onFocus"),na("focusout","onBlur"),na(QM,"onTransitionRun"),na(JM,"onTransitionStart"),na(jM,"onTransitionCancel"),na(m0,"onTransitionEnd"),on("onMouseEnter",["mouseout","mouseover"]),on("onMouseLeave",["mouseout","mouseover"]),on("onPointerEnter",["pointerout","pointerover"]),on("onPointerLeave",["pointerout","pointerover"]),me("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),me("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),me("onBeforeInput",["compositionend","keypress","textInput","paste"]),me("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),me("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),me("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var pl="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Vy=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(pl));function G_(e,n){n=(n&4)!==0;for(var a=0;a<e.length;a++){var r=e[a],u=r.event;r=r.listeners;t:{var f=void 0;if(n)for(var x=r.length-1;0<=x;x--){var w=r[x],B=w.instance,J=w.currentTarget;if(w=w.listener,B!==f&&u.isPropagationStopped())break t;f=w,u.currentTarget=J;try{f(u)}catch(ut){nu(ut)}u.currentTarget=null,f=B}else for(x=0;x<r.length;x++){if(w=r[x],B=w.instance,J=w.currentTarget,w=w.listener,B!==f&&u.isPropagationStopped())break t;f=w,u.currentTarget=J;try{f(u)}catch(ut){nu(ut)}u.currentTarget=null,f=B}}}}function Ue(e,n){var a=n[V];a===void 0&&(a=n[V]=new Set);var r=e+"__bubble";a.has(r)||(V_(n,e,2,!1),a.add(r))}function rd(e,n,a){var r=0;n&&(r|=4),V_(a,e,r,n)}var tc="_reactListening"+Math.random().toString(36).slice(2);function od(e){if(!e[tc]){e[tc]=!0,Ze.forEach(function(a){a!=="selectionchange"&&(Vy.has(a)||rd(a,!1,e),rd(a,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[tc]||(n[tc]=!0,rd("selectionchange",!1,n))}}function V_(e,n,a,r){switch(Nv(n)){case 2:var u=OE;break;case 8:u=PE;break;default:u=Rd}a=u.bind(null,n,a,e),u=void 0,!mf||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),r?u!==void 0?e.addEventListener(n,a,{capture:!0,passive:u}):e.addEventListener(n,a,!0):u!==void 0?e.addEventListener(n,a,{passive:u}):e.addEventListener(n,a,!1)}function ld(e,n,a,r,u){var f=r;if((n&1)===0&&(n&2)===0&&r!==null)t:for(;;){if(r===null)return;var x=r.tag;if(x===3||x===4){var w=r.stateNode.containerInfo;if(w===u)break;if(x===4)for(x=r.return;x!==null;){var B=x.tag;if((B===3||B===4)&&x.stateNode.containerInfo===u)return;x=x.return}for(;w!==null;){if(x=Ct(w),x===null)return;if(B=x.tag,B===5||B===6||B===26||B===27){r=f=x;continue t}w=w.parentNode}}r=r.return}Vm(function(){var J=f,ut=df(a),xt=[];t:{var K=g0.get(e);if(K!==void 0){var ot=$l,Wt=e;switch(e){case"keypress":if(Jl(a)===0)break t;case"keydown":case"keyup":ot=AM;break;case"focusin":Wt="focus",ot=xf;break;case"focusout":Wt="blur",ot=xf;break;case"beforeblur":case"afterblur":ot=xf;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":ot=Wm;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":ot=pM;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":ot=NM;break;case h0:case d0:case p0:ot=_M;break;case m0:ot=UM;break;case"scroll":case"scrollend":ot=hM;break;case"wheel":ot=PM;break;case"copy":case"cut":case"paste":ot=xM;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":ot=Ym;break;case"submit":ot=CM;break;case"toggle":case"beforetoggle":ot=zM}var ie=(n&4)!==0,be=!ie&&(e==="scroll"||e==="scrollend"),Q=ie?K!==null?K+"Capture":null:K;ie=[];for(var X=J,nt;X!==null;){var _t=X;if(nt=_t.stateNode,_t=_t.tag,_t!==5&&_t!==26&&_t!==27||nt===null||Q===null||(_t=Io(X,Q),_t!=null&&ie.push(ml(X,_t,nt))),be)break;X=X.return}0<ie.length&&(K=new ot(K,Wt,null,a,ut),xt.push({event:K,listeners:ie}))}}if((n&7)===0){t:{if(ot=e==="mouseover"||e==="pointerover",K=e==="mouseout"||e==="pointerout",ot&&a!==hf&&(Wt=a.relatedTarget||a.fromElement)&&(Ct(Wt)||Wt[R]))break t;(K||ot)&&(Wt=ut.window===ut?ut:(ot=ut.ownerDocument)?ot.defaultView||ot.parentWindow:window,K?(ot=a.relatedTarget||a.toElement,K=J,ot=ot?Ct(ot):null,ot!==null&&(be=c(ot),ie=ot.tag,ot!==be||ie!==5&&ie!==27&&ie!==6)&&(ot=null)):(K=null,ot=J),K!==ot&&(ie=Wm,_t="onMouseLeave",Q="onMouseEnter",X="mouse",(e==="pointerout"||e==="pointerover")&&(ie=Ym,_t="onPointerLeave",Q="onPointerEnter",X="pointer"),be=K==null?Wt:ne(K),nt=ot==null?Wt:ne(ot),Wt=new ie(_t,X+"leave",K,a,ut),Wt.target=be,Wt.relatedTarget=nt,_t=null,Ct(ut)===J&&(ie=new ie(Q,X+"enter",ot,a,ut),ie.target=nt,ie.relatedTarget=be,_t=ie),be=_t,ie=K&&ot?I(K,ot,ky):null,K!==null&&k_(xt,Wt,K,ie,!1),ot!==null&&be!==null&&k_(xt,be,ot,ie,!0)))}t:{if(K=J?ne(J):window,ot=K.nodeName&&K.nodeName.toLowerCase(),ot==="select"||ot==="input"&&K.type==="file")var $t=e0;else if($m(K))if(n0)$t=YM;else{$t=WM;var Pe=XM}else ot=K.nodeName,!ot||ot.toLowerCase()!=="input"||K.type!=="checkbox"&&K.type!=="radio"?J&&ff(J.elementType)&&($t=e0):$t=qM;if($t&&($t=$t(e,J))){t0(xt,$t,a,ut);break t}Pe&&Pe(e,K,J)}switch(Pe=J?ne(J):window,e){case"focusin":($m(Pe)||Pe.contentEditable==="true")&&(Ar=Pe,Af=J,Xo=null);break;case"focusout":Xo=Af=Ar=null;break;case"mousedown":Rf=!0;break;case"contextmenu":case"mouseup":case"dragend":Rf=!1,c0(xt,a,ut);break;case"selectionchange":if(KM)break;case"keydown":case"keyup":c0(xt,a,ut)}var oe;if(Mf)t:{switch(e){case"compositionstart":var fe="onCompositionStart";break t;case"compositionend":fe="onCompositionEnd";break t;case"compositionupdate":fe="onCompositionUpdate";break t}fe=void 0}else br?Jm(e,a)&&(fe="onCompositionEnd"):e==="keydown"&&a.keyCode===229&&(fe="onCompositionStart");fe&&(Zm&&a.locale!=="ko"&&(br||fe!=="onCompositionStart"?fe==="onCompositionEnd"&&br&&(oe=km()):(ls=ut,gf="value"in ls?ls.value:ls.textContent,br=!0)),Pe=ec(J,fe),0<Pe.length&&(fe=new qm(fe,e,null,a,ut),xt.push({event:fe,listeners:Pe}),oe?fe.data=oe:(oe=jm(a),oe!==null&&(fe.data=oe)))),(oe=FM?HM(e,a):GM(e,a))&&(fe=ec(J,"onBeforeInput"),0<fe.length&&(Pe=new qm("onBeforeInput","beforeinput",null,a,ut),xt.push({event:Pe,listeners:fe}),Pe.data=oe)),Fy(xt,e,J,a,ut)}G_(xt,n)})}function ml(e,n,a){return{instance:e,listener:n,currentTarget:a}}function ec(e,n){for(var a=n+"Capture",r=[];e!==null;){var u=e,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=Io(e,a),u!=null&&r.unshift(ml(e,u,f)),u=Io(e,n),u!=null&&r.push(ml(e,u,f))),e.tag===3)return r;e=e.return}return[]}function ky(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function k_(e,n,a,r,u){for(var f=n._reactName,x=[];a!==null&&a!==r;){var w=a,B=w.alternate,J=w.stateNode;if(w=w.tag,B!==null&&B===r)break;w!==5&&w!==26&&w!==27||J===null||(B=J,u?(J=Io(a,f),J!=null&&x.unshift(ml(a,J,B))):u||(J=Io(a,f),J!=null&&x.push(ml(a,J,B)))),a=a.return}x.length!==0&&e.push({event:n,listeners:x})}var Xy=/\r\n?/g,Wy=/\u0000|\uFFFD/g;function X_(e){return(typeof e=="string"?e:""+e).replace(Xy,`
`).replace(Wy,"")}function W_(e,n){return n=X_(n),X_(e)===n}function $e(e,n,a,r,u,f){switch(a){case"children":if(typeof r=="string")n==="body"||n==="textarea"&&r===""||yr(e,r);else if(typeof r=="number"||typeof r=="bigint")n!=="body"&&yr(e,""+r);else return;break;case"className":Ii(e,"class",r);break;case"tabIndex":Ii(e,"tabindex",r);break;case"dir":case"role":case"viewBox":case"width":case"height":Ii(e,a,r);break;case"style":Hm(e,r,f);return;case"data":if(n!=="object"){Ii(e,"data",r);break}case"src":case"href":if(r===""&&(n!=="a"||a!=="href")){e.removeAttribute(a);break}if(r==null||typeof r=="function"||typeof r=="symbol"||typeof r=="boolean"){e.removeAttribute(a);break}r=Kl(r),e.setAttribute(a,r);break;case"action":case"formAction":if(typeof r=="function"){e.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&$e(e,n,"name",u.name,u,null),$e(e,n,"formEncType",u.formEncType,u,null),$e(e,n,"formMethod",u.formMethod,u,null),$e(e,n,"formTarget",u.formTarget,u,null)):($e(e,n,"encType",u.encType,u,null),$e(e,n,"method",u.method,u,null),$e(e,n,"target",u.target,u,null)));if(r==null||typeof r=="symbol"||typeof r=="boolean"){e.removeAttribute(a);break}r=Kl(r),e.setAttribute(a,r);break;case"onClick":r!=null&&(e.onclick=pa);return;case"onScroll":r!=null&&Ue("scroll",e);return;case"onScrollEnd":r!=null&&Ue("scrollend",e);return;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(u.children!=null)throw Error(s(60));(f!=null?f.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"multiple":e.multiple=r&&typeof r!="function"&&typeof r!="symbol";break;case"muted":e.muted=r&&typeof r!="function"&&typeof r!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(r==null||typeof r=="function"||typeof r=="boolean"||typeof r=="symbol"){e.removeAttribute("xlink:href");break}a=Kl(r),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":r!=null&&typeof r!="function"&&typeof r!="symbol"?e.setAttribute(a,r):e.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":r&&typeof r!="function"&&typeof r!="symbol"?e.setAttribute(a,""):e.removeAttribute(a);break;case"capture":case"download":r===!0?e.setAttribute(a,""):r!==!1&&r!=null&&typeof r!="function"&&typeof r!="symbol"?e.setAttribute(a,r):e.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":r!=null&&typeof r!="function"&&typeof r!="symbol"&&!isNaN(r)&&1<=r?e.setAttribute(a,r):e.removeAttribute(a);break;case"rowSpan":case"start":r==null||typeof r=="function"||typeof r=="symbol"||isNaN(r)?e.removeAttribute(a):e.setAttribute(a,r);break;case"popover":Ue("beforetoggle",e),Ue("toggle",e),Mi(e,"popover",r);break;case"xlinkActuate":Ee(e,"http://www.w3.org/1999/xlink","xlink:actuate",r);break;case"xlinkArcrole":Ee(e,"http://www.w3.org/1999/xlink","xlink:arcrole",r);break;case"xlinkRole":Ee(e,"http://www.w3.org/1999/xlink","xlink:role",r);break;case"xlinkShow":Ee(e,"http://www.w3.org/1999/xlink","xlink:show",r);break;case"xlinkTitle":Ee(e,"http://www.w3.org/1999/xlink","xlink:title",r);break;case"xlinkType":Ee(e,"http://www.w3.org/1999/xlink","xlink:type",r);break;case"xmlBase":Ee(e,"http://www.w3.org/XML/1998/namespace","xml:base",r);break;case"xmlLang":Ee(e,"http://www.w3.org/XML/1998/namespace","xml:lang",r);break;case"xmlSpace":Ee(e,"http://www.w3.org/XML/1998/namespace","xml:space",r);break;case"is":Mi(e,"is",r);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=cM.get(a)||a,Mi(e,a,r);else return}he=!0}function ud(e,n,a,r,u,f){switch(a){case"style":Hm(e,r,f);return;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(u.children!=null)throw Error(s(60));(f!=null?f.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"children":if(typeof r=="string")yr(e,r);else if(typeof r=="number"||typeof r=="bigint")yr(e,""+r);else return;break;case"onScroll":r!=null&&Ue("scroll",e);return;case"onScrollEnd":r!=null&&Ue("scrollend",e);return;case"onClick":r!=null&&(e.onclick=pa);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Me.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=e[mn]||null,n=n!=null?n[a]:null,typeof n=="function"&&e.removeEventListener(f,n,u),typeof r=="function")){typeof n!="function"&&n!==null&&(a in e?e[a]=null:e.hasAttribute(a)&&e.removeAttribute(a)),e.addEventListener(f,r,u);break t}he=!0,a in e?e[a]=r:r===!0?e.setAttribute(a,""):Mi(e,a,r)}return}he=!0}function Zn(e,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Ue("error",e),Ue("load",e);var r=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var x=a[f];if(x!=null)switch(f){case"src":r=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:$e(e,n,f,x,a,null)}}u&&$e(e,n,"srcSet",a.srcSet,a,null),r&&$e(e,n,"src",a.src,a,null);return;case"input":Ue("invalid",e);var w=f=x=u=null,B=null,J=null;for(r in a)if(a.hasOwnProperty(r)){var ut=a[r];if(ut!=null)switch(r){case"name":u=ut;break;case"type":x=ut;break;case"checked":B=ut;break;case"defaultChecked":J=ut;break;case"value":f=ut;break;case"defaultValue":w=ut;break;case"children":case"dangerouslySetInnerHTML":if(ut!=null)throw Error(s(137,n));break;default:$e(e,n,r,ut,a,null)}}Im(e,f,w,B,J,x,u,!1);return;case"select":Ue("invalid",e),r=x=f=null;for(u in a)if(a.hasOwnProperty(u)&&(w=a[u],w!=null))switch(u){case"value":f=w;break;case"defaultValue":x=w;break;case"multiple":r=w;default:$e(e,n,u,w,a,null)}n=f,a=x,e.multiple=!!r,n!=null?Mr(e,!!r,n,!1):a!=null&&Mr(e,!!r,a,!0);return;case"textarea":Ue("invalid",e),f=u=r=null;for(x in a)if(a.hasOwnProperty(x)&&(w=a[x],w!=null))switch(x){case"value":r=w;break;case"defaultValue":u=w;break;case"children":f=w;break;case"dangerouslySetInnerHTML":if(w!=null)throw Error(s(91));break;default:$e(e,n,x,w,a,null)}Bm(e,r,u,f);return;case"option":for(B in a)if(a.hasOwnProperty(B)&&(r=a[B],r!=null))switch(B){case"selected":e.selected=r&&typeof r!="function"&&typeof r!="symbol";break;default:$e(e,n,B,r,a,null)}return;case"dialog":Ue("beforetoggle",e),Ue("toggle",e),Ue("cancel",e),Ue("close",e);break;case"iframe":case"object":Ue("load",e);break;case"video":case"audio":for(r=0;r<pl.length;r++)Ue(pl[r],e);break;case"image":Ue("error",e),Ue("load",e);break;case"details":Ue("toggle",e);break;case"embed":case"source":case"link":Ue("error",e),Ue("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(J in a)if(a.hasOwnProperty(J)&&(r=a[J],r!=null))switch(J){case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:$e(e,n,J,r,a,null)}return;default:if(ff(n)){for(ut in a)a.hasOwnProperty(ut)&&(r=a[ut],r!==void 0&&ud(e,n,ut,r,a,void 0));return}}for(w in a)a.hasOwnProperty(w)&&(r=a[w],r!=null&&$e(e,n,w,r,a,null))}var qy={};function Yy(e,n,a,r){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,x=null,w=null,B=null,J=null,ut=null;for(ot in a){var xt=a[ot];if(a.hasOwnProperty(ot)&&xt!=null)switch(ot){case"checked":break;case"value":break;case"defaultValue":B=xt;default:r.hasOwnProperty(ot)||$e(e,n,ot,null,r,xt)}}for(var K in r){var ot=r[K];if(xt=a[K],r.hasOwnProperty(K)&&(ot!=null||xt!=null))switch(K){case"type":ot!==xt&&(he=!0),f=ot;break;case"name":ot!==xt&&(he=!0),u=ot;break;case"checked":ot!==xt&&(he=!0),J=ot;break;case"defaultChecked":ot!==xt&&(he=!0),ut=ot;break;case"value":ot!==xt&&(he=!0),x=ot;break;case"defaultValue":ot!==xt&&(he=!0),w=ot;break;case"children":case"dangerouslySetInnerHTML":if(ot!=null)throw Error(s(137,n));break;default:ot!==xt&&$e(e,n,K,ot,r,xt)}}uf(e,x,w,B,J,ut,f,u);return;case"select":ot=x=w=K=null;for(f in a)if(B=a[f],a.hasOwnProperty(f)&&B!=null)switch(f){case"value":break;case"multiple":ot=B;default:r.hasOwnProperty(f)||$e(e,n,f,null,r,B)}for(u in r)if(f=r[u],B=a[u],r.hasOwnProperty(u)&&(f!=null||B!=null))switch(u){case"value":f!==B&&(he=!0),K=f;break;case"defaultValue":f!==B&&(he=!0),w=f;break;case"multiple":f!==B&&(he=!0),x=f;default:f!==B&&$e(e,n,u,f,r,B)}n=w,a=x,r=ot,K!=null?Mr(e,!!a,K,!1):!!r!=!!a&&(n!=null?Mr(e,!!a,n,!0):Mr(e,!!a,a?[]:"",!1));return;case"textarea":ot=K=null;for(w in a)if(u=a[w],a.hasOwnProperty(w)&&u!=null&&!r.hasOwnProperty(w))switch(w){case"value":break;case"children":break;default:$e(e,n,w,null,r,u)}for(x in r)if(u=r[x],f=a[x],r.hasOwnProperty(x)&&(u!=null||f!=null))switch(x){case"value":u!==f&&(he=!0),K=u;break;case"defaultValue":u!==f&&(he=!0),ot=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(s(91));break;default:u!==f&&$e(e,n,x,u,r,f)}zm(e,K,ot);return;case"option":for(var Wt in a)if(K=a[Wt],a.hasOwnProperty(Wt)&&K!=null&&!r.hasOwnProperty(Wt))switch(Wt){case"selected":e.selected=!1;break;default:$e(e,n,Wt,null,r,K)}for(B in r)if(K=r[B],ot=a[B],r.hasOwnProperty(B)&&K!==ot&&(K!=null||ot!=null))switch(B){case"selected":K!==ot&&(he=!0),e.selected=K&&typeof K!="function"&&typeof K!="symbol";break;default:$e(e,n,B,K,r,ot)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var ie in a)K=a[ie],a.hasOwnProperty(ie)&&K!=null&&!r.hasOwnProperty(ie)&&$e(e,n,ie,null,r,K);for(J in r)if(K=r[J],ot=a[J],r.hasOwnProperty(J)&&K!==ot&&(K!=null||ot!=null))switch(J){case"children":case"dangerouslySetInnerHTML":if(K!=null)throw Error(s(137,n));break;default:$e(e,n,J,K,r,ot)}return;default:if(ff(n)){for(var be in a)K=a[be],a.hasOwnProperty(be)&&K!==void 0&&!r.hasOwnProperty(be)&&ud(e,n,be,void 0,r,K);for(ut in r)K=r[ut],ot=a[ut],!r.hasOwnProperty(ut)||K===ot||K===void 0&&ot===void 0||ud(e,n,ut,K,r,ot);return}}for(var Q in a)K=a[Q],a.hasOwnProperty(Q)&&K!=null&&!r.hasOwnProperty(Q)&&$e(e,n,Q,null,r,K);for(xt in r)K=r[xt],ot=a[xt],!r.hasOwnProperty(xt)||K===ot||K==null&&ot==null||$e(e,n,xt,K,r,ot)}function q_(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Zy(){if(typeof performance.getEntriesByType=="function"){for(var e=0,n=0,a=performance.getEntriesByType("resource"),r=0;r<a.length;r++){var u=a[r],f=u.transferSize,x=u.initiatorType,w=u.duration;if(f&&w&&q_(x)){for(x=0,w=u.responseEnd,r+=1;r<a.length;r++){var B=a[r],J=B.startTime;if(J>w)break;var ut=B.transferSize,xt=B.initiatorType;ut&&q_(xt)&&(B=B.responseEnd,x+=ut*(B<w?1:(w-J)/(B-J)))}if(--r,n+=8*(f+x)/(u.duration/1e3),e++,10<e)break}}if(0<e)return n/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var cd=null,fd=null;function gl(e){return e.nodeType===9?e:e.ownerDocument}function Y_(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Z_(e,n){if(e===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&n==="foreignObject"?0:e}function K_(e,n,a,r){return a=gl(a).createElement(e),a[rn]=r,a[mn]=n,Zn(a,e,n),It(a),a}function hd(e,n){return e==="textarea"||e==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var dd=null;function Ky(){var e=window.event;return e&&e.type==="popstate"?e===dd?!1:(dd=e,!0):(dd=null,!1)}var pd=typeof setTimeout=="function"?setTimeout:void 0,Qy=typeof clearTimeout=="function"?clearTimeout:void 0,Q_=typeof Promise=="function"?Promise:void 0,J_=typeof requestAnimationFrame=="function"?requestAnimationFrame:pd,Jy=typeof queueMicrotask=="function"?queueMicrotask:typeof Q_<"u"?function(e){return Q_.resolve(null).then(e).catch(jy)}:pd;function jy(e){setTimeout(function(){throw e})}function ws(e){return e==="head"}function j_(e,n){var a=n,r=0;do{var u=a.nextSibling;if(e.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(r===0){e.removeChild(u),so(n);return}r--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")r++;else if(a==="html")yd(e.ownerDocument.documentElement);else if(a==="head"){a=e.ownerDocument.head,yd(a);for(var f=a.firstChild;f;){var x=f.nextSibling,w=f.nodeName;f[Ot]||w==="SCRIPT"||w==="STYLE"||w==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=x}}else a==="body"&&yd(e.ownerDocument.body);a=u}while(a);so(n)}function $_(e,n){var a=e;e=0;do{var r=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),r&&r.nodeType===8)if(a=r.data,a==="/$"){if(e===0)break;e--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||e++;a=r}while(a)}function tv(e,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,e.style.viewTransitionName=n,a!=null&&(e.style.viewTransitionClass=a),a=getComputedStyle(e),a.display==="inline"){if(n=e.getClientRects(),n.length===1)var r=1;else for(var u=r=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&r++}r===1&&(e=e.style,e.display=n.length===1?"inline-block":"block",e.marginTop="-"+a.paddingTop,e.marginBottom="-"+a.paddingBottom)}}function ev(e,n){e=e.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;e.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,e.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),e.display==="inline-block"&&(n==null?e.display=e.margin="":(a=n.display,e.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?e.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],e.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],e.marginBottom=n==null||typeof n=="boolean"?"":n)))}function $y(e,n,a){return a=a.ownerDocument.defaultView,{rect:e,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=e.bottom&&0<=e.right&&e.top<=a.innerHeight&&e.left<=a.innerWidth}}function md(e){var n=e.getBoundingClientRect(),a=getComputedStyle(e);return $y(n,a,e)}function tE(e){return e.documentElement.clientHeight}function eE(e){this.addEventListener("load",e),this.addEventListener("error",e)}function nE(e,n,a,r,u,f,x,w,B){var J=n.nodeType===9?n:n.ownerDocument;try{var ut=J.startViewTransition({update:function(){var K=J.defaultView,ot=K.navigation&&K.navigation.transition,Wt=J.fonts.status;r();var ie=[];if(Wt==="loaded"&&(tE(J),J.fonts.status==="loading"&&ie.push(J.fonts.ready)),Wt=ie.length,e!==null)for(var be=e.suspenseyImages,Q=0,X=0;X<be.length;X++){var nt=be[X];if(!nt.complete){var _t=nt.getBoundingClientRect();if(0<_t.bottom&&0<_t.right&&_t.top<K.innerHeight&&_t.left<K.innerWidth){if(Q+=yv(nt),Q>ac){ie.length=Wt;break}nt=new Promise(eE.bind(nt)),ie.push(nt)}}}if(0<ie.length)return K=Promise.race([Promise.all(ie),new Promise(function($t){return setTimeout($t,500)})]).then(u,u),(ot?Promise.allSettled([ot.finished,K]):K).then(f,f);if(u(),ot)return ot.finished.then(f,f);f()},types:a});J.__reactViewTransition=ut;var xt=[];return ut.ready.then(function(){for(var K=J.documentElement.getAnimations({subtree:!0}),ot=0;ot<K.length;ot++){var Wt=K[ot],ie=Wt.effect,be=ie.pseudoElement;if(be!=null&&be.startsWith("::view-transition")){xt.push(Wt),Wt=ie.getKeyframes();for(var Q=be=void 0,X=!0,nt=0;nt<Wt.length;nt++){var _t=Wt[nt],$t=_t.width;if(be===void 0)be=$t;else if(be!==$t){X=!1;break}if($t=_t.height,Q===void 0)Q=$t;else if(Q!==$t){X=!1;break}delete _t.width,delete _t.height,_t.transform==="none"&&delete _t.transform}X&&be!==void 0&&Q!==void 0&&(ie.setKeyframes(Wt),X=getComputedStyle(ie.target,ie.pseudoElement),X.width!==be||X.height!==Q)&&(X=Wt[0],X.width=be,X.height=Q,X=Wt[Wt.length-1],X.width=be,X.height=Q,ie.setKeyframes(Wt))}}x()},function(K){J.__reactViewTransition===ut&&(J.__reactViewTransition=null);try{if(typeof K=="object"&&K!==null)switch(K.name){case"InvalidStateError":(K.message==="View transition was skipped because document visibility state is hidden."||K.message==="Skipping view transition because document visibility state has become hidden."||K.message==="Skipping view transition because viewport size changed."||K.message==="Transition was aborted because of invalid state")&&(K=null)}K!==null&&B(K)}finally{r(),u(),x()}}),ut.finished.finally(function(){for(var K=0;K<xt.length;K++)xt[K].cancel();J.__reactViewTransition===ut&&(J.__reactViewTransition=null),w()}),ut}catch{return r(),u(),x(),null}}function hr(e,n){this._scope=document.documentElement,this._selector="::view-transition-"+e+"("+n+")"}hr.prototype.animate=function(e,n){return n=typeof n=="number"?{duration:n}:E({},n),n.pseudoElement=this._selector,this._scope.animate(e,n)},hr.prototype.getAnimations=function(){for(var e=this._scope,n=this._selector,a=e.getAnimations({subtree:!0}),r=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===e&&f.pseudoElement===n&&r.push(a[u])}return r},hr.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function nv(e){return{name:e,group:new hr("group",e),imagePair:new hr("image-pair",e),old:new hr("old",e),new:new hr("new",e)}}function wi(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}wi.prototype.addEventListener=function(e,n,a){var r=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(r=a.signal||null,r!==null&&r.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if(av(f,e,n,a)===-1){var x=this,w=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(w=function(B){x.removeEventListener(e,n,a),typeof n=="function"?n.call(this,B):n.handleEvent(B)}),r!==null&&(u=x.removeEventListener.bind(x,e,n,a),r.addEventListener("abort",u,{once:!0}),u=r.removeEventListener.bind(r,"abort",u)),r=$r(a),f.push({type:e,listener:n,optionsOrUseCapture:a,attachedListener:w,cleanup:u}),g(this._fragmentFiber.child,!1,iE,e,w,r)}this._eventListeners=f}};function iE(e,n,a,r){return S(e).addEventListener(n,a,r),!1}wi.prototype.removeEventListener=function(e,n,a){var r=this._eventListeners;if(r!==null&&(n=av(r,e,n,a),n!==-1)){var u=r[n];a=u.attachedListener;var f=u.cleanup;u=$r(u.optionsOrUseCapture),g(this._fragmentFiber.child,!1,aE,e,a,u),r.splice(n,1),f!==null&&f()}};function aE(e,n,a,r){return S(e).removeEventListener(n,a,r),!1}function $r(e){return e!=null&&typeof e!="boolean"&&(e.once===!0||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function iv(e){return e==null?"c=0":typeof e=="boolean"?"c="+(e?"1":"0"):"c="+(e.capture?"1":"0")}function av(e,n,a,r){if(e.length===0)return-1;r=iv(r);for(var u=0;u<e.length;u++){var f=e[u];if(f.type===n&&f.listener===a&&iv(f.optionsOrUseCapture)===r)return u}return-1}wi.prototype.dispatchEvent=function(e){var n=v(this._fragmentFiber);if(n===null)return!0;n=S(n);var a=this._eventListeners;if(a!==null&&0<a.length||!e.bubbles){var r=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];r.addEventListener(f.type,f.attachedListener,$r(f.optionsOrUseCapture))}if(n.appendChild(r),e=r.dispatchEvent(e),a)for(u=0;u<a.length;u++)f=a[u],r.removeEventListener(f.type,f.attachedListener,$r(f.optionsOrUseCapture));return n.removeChild(r),e}return n.dispatchEvent(e)},wi.prototype.focus=function(e){g(this._fragmentFiber.child,!0,sv,e,void 0,void 0)};function sv(e,n){return e.tag===6?!1:(e=S(e),gE(e,n))}wi.prototype.focusLast=function(e){var n=[];g(this._fragmentFiber.child,!0,gd,n,void 0,void 0);for(var a=n.length-1;0<=a&&!sv(n[a],e);a--);};function gd(e,n){return n.push(e),!1}wi.prototype.blur=function(){var e=v(this._fragmentFiber);e!==null&&(e=S(e),e=gl(e).activeElement,e!==null&&g(this._fragmentFiber.child,!1,sE,e,void 0,void 0))};function sE(e,n){return e.tag===6?!1:(e=S(e),e===n||e.contains(n)?(n.blur(),!0):!1)}wi.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),g(this._fragmentFiber.child,!1,rE,e,void 0,void 0)};function rE(e,n){return e.tag===6||(e=S(e),n.observe(e)),!1}wi.prototype.unobserveUsing=function(e){var n=this._observers;if(n!==null&&n.has(e)){n.delete(e),g(this._fragmentFiber.child,!1,oE,e,void 0,void 0);for(var a=n=0;a<oa.length;a++){var r=oa[a];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):oa[n++]=r}oa.length=n}};function oE(e,n){return e.tag===6||(e=S(e),n.unobserve(e)),!1}var oa=[],_d=!1;function lE(e,n,a){oa.push({fragmentInstance:e,observer:n,instance:a}),_d||(_d=!0,_E(function(){_d=!1;var r=oa;oa=[];for(var u=0;u<r.length;u++){var f=r[u];f.observer.unobserve(f.instance)}}))}wi.prototype.getClientRects=function(){var e=[];return g(this._fragmentFiber.child,!1,uE,e,void 0,void 0),e};function uE(e,n){if(e.tag===6){e=e.stateNode;var a=e.ownerDocument.createRange();a.selectNodeContents(e),n.push.apply(n,a.getClientRects())}else e=S(e),n.push.apply(n,e.getClientRects());return!1}wi.prototype.getRootNode=function(e){var n=v(this._fragmentFiber);return n===null?this:S(n).getRootNode(e)},wi.prototype.compareDocumentPosition=function(e){var n=v(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];g(this._fragmentFiber.child,!1,gd,a,void 0,void 0);var r=S(n);if(a.length===0){if(a=r,y(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=r=a.compareDocumentPosition(e);return a===e?u=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=T(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(e=S(a).compareDocumentPosition(e),u=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=S(a[0]),u=S(a[a.length-1]);var f=y(this._fragmentFiber)?n.parentElement:r;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var x=n.compareDocumentPosition(e),w=u.compareDocumentPosition(e),B=x&Node.DOCUMENT_POSITION_CONTAINED_BY||w&Node.DOCUMENT_POSITION_CONTAINED_BY;return w=r&&f&&x&Node.DOCUMENT_POSITION_FOLLOWING&&w&Node.DOCUMENT_POSITION_PRECEDING,n=r&&n===e||f&&u===e||B||w?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&n===e||!f&&u===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:x,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||cE(n,this._fragmentFiber,a[0],a[a.length-1],e)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function cE(e,n,a,r,u){var f=Ct(u);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)t:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break t}f=f.return}a=!1}return a}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;t:{for(f=n,n=v(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break t}f=f.return}f=!1}return f}return e&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=I(a,f,z),n===null?n=!1:(g(n,!0,C,f,a),f=M,M=null,n=f!==null)),n):e&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===r)&&(n=I(r,f,z),n===null?n=!1:(g(n,!0,U,f,r),f=M,N=M=null,n=f!==null)),n):!1}function rv(e,n){var a=e.ownerDocument.createRange();a.selectNodeContents(e),e=a.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,n?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}wi.prototype.scrollIntoView=function(e){if(typeof e=="object")throw Error(s(566));var n=[];g(this._fragmentFiber.child,!1,gd,n,void 0,void 0);var a=e!==!1;if(n.length===0){var r=T(this._fragmentFiber);if(r=a?r[1]||r[0]||v(this._fragmentFiber):r[0]||r[1],r===null)return;if(r.tag===6){e=S(r),rv(e,a);return}if(r=S(r),r.nodeType!==9){if(r.nodeType===11){a="host"in r?r.host:null,a!==null&&a.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=a?n.length-1:0;r!==(a?-1:n.length);){var u=n[r];u.tag===6?(u=S(u),rv(u,a)):S(u).scrollIntoView(e),r+=a?-1:1}};function fE(e,n){return e=S(e),ov(e,n),!1}function ov(e,n){e.reactFragments==null&&(e.reactFragments=new Set),e.reactFragments.add(n)}function lv(e,n){var a=n._eventListeners;if(a!==null)for(var r=0;r<a.length;r++){var u=a[r];e.addEventListener(u.type,u.attachedListener,$r(u.optionsOrUseCapture))}e.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var x=0,w=0;w<oa.length;w++){var B=oa[w];(B.fragmentInstance!==n||B.observer!==f||B.instance!==e)&&(oa[x++]=B)}oa.length=x,f.observe(e)}),ov(e,n))}function hE(e,n){var a=n._eventListeners;if(a!==null)for(var r=0;r<a.length;r++){var u=a[r];e.removeEventListener(u.type,u.attachedListener,$r(u.optionsOrUseCapture))}e.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?lE(n,f,e):f.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(n))}function vd(e){var n=e.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":vd(a),Pt(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}e.removeChild(a)}}function dE(e,n,a,r){for(;e.nodeType===1;){var u=a;if(e.nodeName.toLowerCase()!==n.toLowerCase()){if(!r&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(r){if(!e[Ot])switch(n){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(f=e.getAttribute("rel"),f==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(f!==u.rel||e.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||e.getAttribute("title")!==(u.title==null?null:u.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(f=e.getAttribute("src"),(f!==(u.src==null?null:u.src)||e.getAttribute("type")!==(u.type==null?null:u.type)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(n==="input"&&e.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&e.getAttribute("name")===f)return e}else return e;if(e=Wi(e.nextSibling),e===null)break}return null}function pE(e,n,a){if(n==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!a||(e=Wi(e.nextSibling),e===null))return null;return e}function uv(e,n){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!n||(e=Wi(e.nextSibling),e===null))return null;return e}function xd(e){return e.data==="$?"||e.data==="$~"}function Sd(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function mE(e,n){var a=e.ownerDocument;if(e.data==="$~")e._reactRetry=n;else if(e.data!=="$?"||a.readyState!=="loading")n();else{var r=function(){n(),a.removeEventListener("DOMContentLoaded",r)};a.addEventListener("DOMContentLoaded",r),e._reactRetry=r}}function Wi(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return e}var Md=null;function cv(e){e=e.nextSibling;for(var n=0;e;){if(e.nodeType===8){var a=e.data;if(a==="/$"||a==="/&"){if(n===0)return Wi(e.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}e=e.nextSibling}return null}function fv(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var a=e.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return e;n--}else a!=="/$"&&a!=="/&"||n++}e=e.previousSibling}return null}function gE(e,n){function a(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener("focus",a,!0),(e.focus||HTMLElement.prototype.focus).call(e,n)}finally{e.ownerDocument.removeEventListener("focus",a,!0)}return r}function _E(e){J_(function(){J_(function(n){return e(n)})})}function hv(e,n,a){switch(n=gl(a),e){case"html":if(e=n.documentElement,!e)throw Error(s(452));return e;case"head":if(e=n.head,!e)throw Error(s(453));return e;case"body":if(e=n.body,!e)throw Error(s(454));return e;default:throw Error(s(451))}}function dv(e,n,a){for(var r in a){var u=a[r];a.hasOwnProperty(r)&&u!=null&&$e(e,n,r,null,qy,u)}a.dangerouslySetInnerHTML!=null&&(e.textContent=""),e.onclick===pa&&(e.onclick=null),Pt(e)}function yd(e){for(var n=e.attributes;n.length;)e.removeAttributeNode(n[0]);Pt(e)}var qi=new Map,pv=new Set;function _l(e){if(typeof e.getRootNode=="function"){var n=e.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return e.nodeType===9?e:e.ownerDocument}var Ja=kt.d;kt.d={f:vE,r:xE,D:SE,C:ME,L:yE,m:EE,X:bE,S:TE,M:AE};function vE(){var e=Ja.f(),n=Ku();return e||n}function xE(e){var n=Vt(e);n!==null&&n.tag===5&&n.type==="form"?gg(n):Ja.r(e)}var to=typeof document>"u"?null:document;function mv(e,n,a){var r=to;if(r&&typeof n=="string"&&n){var u=Bi(n);u='link[rel="'+e+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),pv.has(u)||(pv.add(u),e={rel:e,crossOrigin:a,href:n},r.querySelector(u)===null&&(n=r.createElement("link"),Zn(n,"link",e),It(n),r.head.appendChild(n)))}}function SE(e){Ja.D(e),mv("dns-prefetch",e,null)}function ME(e,n){Ja.C(e,n),mv("preconnect",e,n)}function yE(e,n,a){Ja.L(e,n,a);var r=to;if(r&&e&&n){var u='link[rel="preload"][as="'+Bi(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+Bi(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+Bi(a.imageSizes)+'"]')):u+='[href="'+Bi(e)+'"]';var f=u;switch(n){case"style":f=eo(e);break;case"script":f=no(e)}if(!(qi.has(f)||(e=E({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:e,as:n},a),qi.set(f,e),r.querySelector(u)!==null||n==="style"&&r.querySelector(vl(f))||n==="script"&&r.querySelector(xl(f))))){var x=r.createElement("link");Zn(x,"link",e),n==="style"&&(x[Qt]=!0,x.onload=x.onerror=function(){ye(x)}),It(x),r.head.appendChild(x)}}}function EE(e,n){Ja.m(e,n);var a=to;if(a&&e){var r=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+Bi(r)+'"][href="'+Bi(e)+'"]',f=u;switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=no(e)}if(!qi.has(f)&&(e=E({rel:"modulepreload",href:e},n),qi.set(f,e),a.querySelector(u)===null)){switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(xl(f)))return}r=a.createElement("link"),Zn(r,"link",e),It(r),a.head.appendChild(r)}}}function TE(e,n,a){Ja.S(e,n,a);var r=to;if(r&&e){var u=ce(r).hoistableStyles,f=eo(e);n=n||"default";var x=u.get(f);if(!x){var w={loading:0,preload:null};if(x=r.querySelector(vl(f)))w.loading=5;else{e=E({rel:"stylesheet",href:e,"data-precedence":n},a),(a=qi.get(f))&&Ed(e,a);var B=x=r.createElement("link");It(B),Zn(B,"link",e),B._p=new Promise(function(J,ut){B.onload=J,B.onerror=ut}),B.addEventListener("load",function(){w.loading|=1}),B.addEventListener("error",function(){w.loading|=2}),w.loading|=4,nc(x,n,r)}x={type:"stylesheet",instance:x,count:1,state:w},u.set(f,x)}}}function bE(e,n){Ja.X(e,n);var a=to;if(a&&e){var r=ce(a).hoistableScripts,u=no(e),f=r.get(u);f||(f=a.querySelector(xl(u)),f||(e=E({src:e,async:!0},n),(n=qi.get(u))&&Td(e,n),f=a.createElement("script"),It(f),Zn(f,"link",e),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(u,f))}}function AE(e,n){Ja.M(e,n);var a=to;if(a&&e){var r=ce(a).hoistableScripts,u=no(e),f=r.get(u);f||(f=a.querySelector(xl(u)),f||(e=E({src:e,async:!0,type:"module"},n),(n=qi.get(u))&&Td(e,n),f=a.createElement("script"),It(f),Zn(f,"link",e),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(u,f))}}function gv(e,n,a,r){var u=(u=Ve.current)?_l(u):null;if(!u)throw Error(s(446));switch(e){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=eo(a.href),n=ce(u).hoistableStyles,r=n.get(a),r||(r={type:"style",instance:null,count:0,state:null},n.set(a,r)),r):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){e=eo(a.href);var f=ce(u).hoistableStyles,x=f.get(e);if(x||(u=u.ownerDocument||u,x={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(e,x),(f=u.querySelector(vl(e)))?f._p||(x.instance=f,x.state.loading=5):(f=qi.get(e),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},qi.set(e,f)),RE(u,e,f,x.state))),n&&r===null)throw Error(s(528,""));return x}if(n&&r!==null)throw Error(s(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=no(a),n=ce(u).hoistableScripts,r=n.get(a),r||(r={type:"script",instance:null,count:0,state:null},n.set(a,r)),r):{type:"void",instance:null,count:0,state:null};default:throw Error(s(444,e))}}function eo(e){return'href="'+Bi(e)+'"'}function vl(e){return'link[rel="stylesheet"]['+e+"]"}function _v(e){return E({},e,{"data-precedence":e.precedence,precedence:null})}function RE(e,n,a,r){if(n=e.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[Qt]!==!0){r.loading=1;return}}else n=e.createElement("link"),n[Qt]=!0,n.onload=n.onerror=ye.bind(null,n),Zn(n,"link",a),It(n),e.head.appendChild(n);r.preload=n,n.addEventListener("load",function(){return r.loading|=1}),n.addEventListener("error",function(){return r.loading|=2})}function no(e){return'[src="'+Bi(e)+'"]'}function xl(e){return"script[async]"+e}function vv(e,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var r=e.querySelector('style[data-href~="'+Bi(a.href)+'"]');if(r)return n.instance=r,It(r),r;var u=E({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement("style"),It(r),Zn(r,"style",u),nc(r,a.precedence,e),n.instance=r;case"stylesheet":u=eo(a.href);var f=e.querySelector(vl(u));if(f)return n.state.loading|=4,n.instance=f,It(f),f;r=_v(a),(u=qi.get(u))&&Ed(r,u),f=(e.ownerDocument||e).createElement("link"),It(f);var x=f;return x._p=new Promise(function(w,B){x.onload=w,x.onerror=B}),Zn(f,"link",r),n.state.loading|=4,nc(f,a.precedence,e),n.instance=f;case"script":return f=no(a.src),(u=e.querySelector(xl(f)))?(n.instance=u,It(u),u):(r=a,(u=qi.get(f))&&(r=E({},a),Td(r,u)),e=e.ownerDocument||e,u=e.createElement("script"),It(u),Zn(u,"link",r),e.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(s(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(r=n.instance,n.state.loading|=4,nc(r,a.precedence,e));return n.instance}function nc(e,n,a){for(var r=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=r.length?r[r.length-1]:null,f=u,x=0;x<r.length;x++){var w=r[x];if(w.dataset.precedence===n)f=w;else if(f!==u)break}f?f.parentNode.insertBefore(e,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(e,n.firstChild))}function Ed(e,n){e.crossOrigin==null&&(e.crossOrigin=n.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=n.referrerPolicy),e.title==null&&(e.title=n.title)}function Td(e,n){e.crossOrigin==null&&(e.crossOrigin=n.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=n.referrerPolicy),e.integrity==null&&(e.integrity=n.integrity)}var ic=null;function xv(e,n,a){if(ic===null){var r=new Map,u=ic=new Map;u.set(a,r)}else u=ic,r=u.get(a),r||(r=new Map,u.set(a,r));if(r.has(e))return r;for(r.set(e,null),a=a.getElementsByTagName(e),u=0;u<a.length;u++){var f=a[u];if(!(f[Ot]||f[rn]||e==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var x=f.getAttribute(n)||"";x=e+x;var w=r.get(x);w?w.push(f):r.set(x,[f])}}return r}function bd(e,n,a){e=e.ownerDocument||e,e.head.insertBefore(a,n==="title"?e.querySelector("head > title"):null)}function wE(e,n,a){if(a===1||n.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;switch(n.rel){case"stylesheet":return e=n.disabled,typeof n.precedence=="string"&&e==null;default:return!0}case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function Sv(e,n){return e==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function Mv(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function yv(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function Ev(e,n){typeof n.decode=="function"&&(e.imgCount++,n.complete||(e.imgBytes+=yv(n),e.suspenseyImages.push(n)),e=NE.bind(e),n.decode().then(e,e))}function CE(e,n,a,r){if(a.type==="stylesheet"&&(typeof r.media!="string"||matchMedia(r.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=eo(r.href),f=n.querySelector(vl(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(e.count++,e=Sl.bind(e),n.then(e,e)),a.state.loading|=4,a.instance=f,It(f);return}f=n.ownerDocument||n,r=_v(r),(u=qi.get(u))&&Ed(r,u),f=f.createElement("link"),It(f);var x=f;x._p=new Promise(function(w,B){x.onload=w,x.onerror=B}),Zn(f,"link",r),a.instance=f}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(e.count++,a=Sl.bind(e),n.addEventListener("load",a),n.addEventListener("error",a))}}var ac=0;function DE(e,n){return e.stylesheets&&e.count===0&&rc(e,e.stylesheets),0<e.count||0<e.imgCount?function(a){var r=setTimeout(function(){if(e.stylesheets&&rc(e,e.stylesheets),e.unsuspend){var f=e.unsuspend;e.unsuspend=null,f()}},6e4+n);0<e.imgBytes&&ac===0&&(ac=62500*Zy());var u=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&rc(e,e.stylesheets),e.unsuspend)){var f=e.unsuspend;e.unsuspend=null,f()}},(e.imgBytes>ac?50:800)+n);return e.unsuspend=a,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(u)}}:null}function Tv(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)rc(e,e.stylesheets);else if(e.unsuspend){var n=e.unsuspend;e.unsuspend=null,n()}}}function Sl(){this.count--,Tv(this)}function NE(){this.imgCount--,Tv(this)}var sc=null;function rc(e,n){e.stylesheets=null,e.unsuspend!==null&&(e.count++,sc=new Map,n.forEach(LE,e),sc=null,Sl.call(e))}function LE(e,n){if(!(n.state.loading&4)){var a=sc.get(e);if(a)var r=a.get(null);else{a=new Map,sc.set(e,a);for(var u=e.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var x=u[f];(x.nodeName==="LINK"||x.getAttribute("media")!=="not all")&&(a.set(x.dataset.precedence,x),r=x)}r&&a.set(null,r)}u=n.instance,x=u.getAttribute("data-precedence"),f=a.get(x)||r,f===r&&a.set(null,u),a.set(x,u),this.count++,r=Sl.bind(this),u.addEventListener("load",r),u.addEventListener("error",r),f?f.parentNode.insertBefore(u,f.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(u,e.firstChild)),n.state.loading|=4}}var io={$$typeof:et,Provider:null,Consumer:null,_currentValue:Ce,_currentValue2:Ce,_threadCount:0};function UE(e,n,a,r,u,f,x,w,B){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=$i(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=$i(0),this.hiddenUpdates=$i(null),this.identifierPrefix=r,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=x,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=B,this.transitionTypes=null,this.incompleteTransitions=new Map}function bv(e,n,a,r,u,f,x,w,B,J,ut,xt){return e=new UE(e,n,a,x,B,J,ut,xt,w),n=1,f===!0&&(n|=24),f=di(3,null,null,n),e.current=f,f.stateNode=e,n=Hf(),n.refCount++,e.pooledCache=n,n.refCount++,f.memoizedState={element:r,isDehydrated:a,cache:n},Xf(f),e}function Av(e){return e?(e=Cr,e):Cr}function Rv(e,n,a,r,u,f){u=Av(u),r.context===null?r.context=u:r.pendingContext=u,r=gs(n),r.payload={element:a},f=f===void 0?null:f,f!==null&&(r.callback=f),a=_s(e,r,n),a!==null&&(_i(a,e,n),Jo(a,e,n))}function wv(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var a=e.retryLane;e.retryLane=a!==0&&a<n?a:n}}function Ad(e,n){wv(e,n),(e=e.alternate)&&wv(e,n)}function Cv(e){if(e.tag===13||e.tag===31){var n=Ks(e,67108864);n!==null&&_i(n,e,67108864),Ad(e,67108864)}}function Dv(e){if(e.tag===13||e.tag===31){var n=Ri();n=ea(n);var a=Ks(e,n);a!==null&&_i(a,e,n),Ad(e,n)}}var ao=!0;function OE(e,n,a,r){var u=Et.T;Et.T=null;var f=kt.p;try{kt.p=2,Rd(e,n,a,r)}finally{kt.p=f,Et.T=u}}function PE(e,n,a,r){var u=Et.T;Et.T=null;var f=kt.p;try{kt.p=8,Rd(e,n,a,r)}finally{kt.p=f,Et.T=u}}function Rd(e,n,a,r){if(ao){var u=wd(r);if(u===null)ld(e,n,r,oc,a),Lv(e,r);else if(zE(u,e,n,a,r))r.stopPropagation();else if(Lv(e,r),n&4&&-1<IE.indexOf(e)){for(;u!==null;){var f=Vt(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var x=ui(f.pendingLanes);if(x!==0){var w=f;for(w.pendingLanes|=2,w.entangledLanes|=2;x;){var B=1<<31-Jt(x);w.entanglements[1]|=B,x&=~B}Ta(f),(qe&6)===0&&(qu=dt()+500,dl(0))}}break;case 31:case 13:w=Ks(f,2),w!==null&&_i(w,f,2),Ku(),Ad(f,2)}if(f=wd(r),f===null&&ld(e,n,r,oc,a),f===u)break;u=f}u!==null&&r.stopPropagation()}else ld(e,n,r,null,a)}}function wd(e){return e=df(e),Cd(e)}var oc=null;function Cd(e){if(oc=null,e=Ct(e),e!==null){var n=c(e);if(n===null)e=null;else{var a=n.tag;if(a===13){if(e=h(n),e!==null)return e;e=null}else if(a===31){if(e=d(n),e!==null)return e;e=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null)}}return oc=e,null}function Nv(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(mt()){case Bt:return 2;case F:return 8;case pt:case ct:return 32;case Ut:return 268435456;default:return 32}default:return 32}}var Dd=!1,Cs=null,Ds=null,Ns=null,Ml=new Map,yl=new Map,Ls=[],IE="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Lv(e,n){switch(e){case"focusin":case"focusout":Cs=null;break;case"dragenter":case"dragleave":Ds=null;break;case"mouseover":case"mouseout":Ns=null;break;case"pointerover":case"pointerout":Ml.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":yl.delete(n.pointerId)}}function El(e,n,a,r,u,f){return e===null||e.nativeEvent!==f?(e={blockedOn:n,domEventName:a,eventSystemFlags:r,nativeEvent:f,targetContainers:[u]},n!==null&&(n=Vt(n),n!==null&&Cv(n)),e):(e.eventSystemFlags|=r,n=e.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),e)}function zE(e,n,a,r,u){switch(n){case"focusin":return Cs=El(Cs,e,n,a,r,u),!0;case"dragenter":return Ds=El(Ds,e,n,a,r,u),!0;case"mouseover":return Ns=El(Ns,e,n,a,r,u),!0;case"pointerover":var f=u.pointerId;return Ml.set(f,El(Ml.get(f)||null,e,n,a,r,u)),!0;case"gotpointercapture":return f=u.pointerId,yl.set(f,El(yl.get(f)||null,e,n,a,r,u)),!0}return!1}function Uv(e){var n=Ct(e.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){e.blockedOn=n,fi(e.priority,function(){Dv(a)});return}}else if(n===31){if(n=d(a),n!==null){e.blockedOn=n,fi(e.priority,function(){Dv(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){e.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}e.blockedOn=null}function lc(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var a=wd(e.nativeEvent);if(a===null){a=e.nativeEvent;var r=new a.constructor(a.type,a);hf=r,a.target.dispatchEvent(r),hf=null}else return n=Vt(a),n!==null&&Cv(n),e.blockedOn=a,!1;n.shift()}return!0}function Ov(e,n,a){lc(e)&&a.delete(n)}function BE(){Dd=!1,Cs!==null&&lc(Cs)&&(Cs=null),Ds!==null&&lc(Ds)&&(Ds=null),Ns!==null&&lc(Ns)&&(Ns=null),Ml.forEach(Ov),yl.forEach(Ov)}function uc(e,n){e.blockedOn===n&&(e.blockedOn=null,Dd||(Dd=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,BE)))}var cc=null;function Pv(e){cc!==e&&(cc=e,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){cc===e&&(cc=null);for(var n=0;n<e.length;n+=3){var a=e[n],r=e[n+1],u=e[n+2];if(typeof r!="function"){if(Cd(r||a)===null)continue;break}var f=Vt(a);f!==null&&(e.splice(n,3),n-=3,fh(f,{pending:!0,data:u,method:a.method,action:r},r,u))}}))}function so(e){function n(B){return uc(B,e)}Cs!==null&&uc(Cs,e),Ds!==null&&uc(Ds,e),Ns!==null&&uc(Ns,e),Ml.forEach(n),yl.forEach(n);for(var a=0;a<Ls.length;a++){var r=Ls[a];r.blockedOn===e&&(r.blockedOn=null)}for(;0<Ls.length&&(a=Ls[0],a.blockedOn===null);)Uv(a),a.blockedOn===null&&Ls.shift();if(a=(e.ownerDocument||e).$$reactFormReplay,a!=null)for(r=0;r<a.length;r+=3){var u=a[r],f=a[r+1],x=u[mn]||null;if(typeof f=="function")x||Pv(a);else if(x){var w=null;if(f&&f.hasAttribute("formAction")){if(u=f,x=f[mn]||null)w=x.formAction;else if(Cd(u)!==null)continue}else w=x.action;typeof w=="function"?a[r+1]=w:(a.splice(r,3),r-=3),Pv(a)}}}function Iv(){function e(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(x){return u=x})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),r||setTimeout(a,20)}function a(){if(!r&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var r=!1,u=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){r=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function Nd(e){this._internalRoot=e}fc.prototype.render=Nd.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(s(409));var a=n.current,r=Ri();Rv(a,r,e,n,null,null)},fc.prototype.unmount=Nd.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Rv(e.current,2,null,e,null,null),Ku(),n[R]=null}};function fc(e){this._internalRoot=e}fc.prototype.unstable_scheduleHydration=function(e){if(e){var n=Pi();e={blockedOn:null,target:e,priority:n};for(var a=0;a<Ls.length&&n!==0&&n<Ls[a].priority;a++);Ls.splice(a,0,e),a===0&&Uv(e)}};var zv=t.version;if(zv!=="19.3.1")throw Error(s(527,zv,"19.3.1"));kt.findDOMNode=function(e){var n=e._reactInternals;if(n===void 0)throw typeof e.render=="function"?Error(s(188)):(e=Object.keys(e).join(","),Error(s(268,e)));return e=p(n),e=e!==null?_(e):null,e=e===null?null:e.stateNode,e};var FE={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:Et,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var hc=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!hc.isDisabled&&hc.supportsFiber)try{ee=hc.inject(FE),ae=hc}catch{}}return bl.createRoot=function(e,n){if(!l(e))throw Error(s(299));var a=!1,r="",u=Ag,f=Rg,x=wg;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(x=n.onRecoverableError)),n=bv(e,1,!1,null,null,a,r,null,u,f,x,Iv),e[R]=n.current,od(e),new Nd(n)},bl.hydrateRoot=function(e,n,a){if(!l(e))throw Error(s(299));var r=!1,u="",f=Ag,x=Rg,w=wg,B=null;return a!=null&&(a.unstable_strictMode===!0&&(r=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(x=a.onCaughtError),a.onRecoverableError!==void 0&&(w=a.onRecoverableError),a.formState!==void 0&&(B=a.formState)),n=bv(e,1,!0,n,a??null,r,u,B,f,x,w,Iv),n.context=Av(null),a=n.current,r=Ri(),r=ea(r),u=gs(r),u.callback=null,_s(a,u,r),a=r,n.current.lanes=a,ta(n,a),Ta(n),e[R]=n.current,od(e),new fc(n)},bl.version="19.3.1",bl}var Yv;function JE(){if(Yv)return Od.exports;Yv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(t){console.error(t)}}return o(),Od.exports=QE(),Od.exports}var jE=JE();function $E(){return typeof window>"u"?"ws://127.0.0.1:8787/ws":`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}/ws`}function tT(o){try{return new URL(o).origin.replace(/^ws:/,"http:").replace(/^wss:/,"https:")}catch{return""}}function eT(o={}){const t=o.wsUrl??$E(),i=o.httpBase??(o.wsUrl?tT(o.wsUrl):""),s=new AbortController;let l=o.token,c=null;async function h(){if(s.signal.aborted)throw new Error("WebSocket client disposed");return l||(c||(c=fetch(`${i}/session-token`,{cache:"no-store",signal:s.signal}).then(async C=>{if(!C.ok)throw new Error(`API token request failed (HTTP ${C.status})`);const U=await C.json();if(typeof U.token!="string"||U.token.length===0)throw new Error("API returned an invalid session token");return l=U.token,l}).finally(()=>{c=null})),c)}let d=null,m=1,p=!1,_=null;const g=new Set,v=new Map;function y(C){for(const U of v.values())clearTimeout(U.timer),U.reject(new Error(C));v.clear()}function T(){p||_!==null||(_=setTimeout(()=>{_=null,D()},1e3))}async function D(){if(!(p||typeof WebSocket>"u")&&!(d&&(d.readyState===WebSocket.OPEN||d.readyState===WebSocket.CONNECTING)))try{const C=await h();if(p)return;const U=Array.from(new TextEncoder().encode(C),E=>E.toString(16).padStart(2,"0")).join(""),z=new WebSocket(t,[`mcbe-rs-auth.${U}`]);d=z;let I=!1;z.onopen=()=>{I=!0},z.onmessage=E=>{if(!(p||d!==z))try{const A=JSON.parse(String(E.data));if("event"in A&&A.event){const H=A.event;for(const W of g)W(H);return}const Y=typeof A.id=="number"?A.id:null;if(Y!==null&&v.has(Y)){const H=v.get(Y);v.delete(Y),clearTimeout(H.timer),typeof A.error=="string"?H.reject(new Error(A.error)):H.resolve(A.result)}}catch{}},z.onclose=()=>{d===z&&(d=null,!I&&!o.token&&l===C&&(l=void 0),y("WebSocket disconnected"),T())}}catch{T()}}D();async function S(C,U){const z=await h(),I=new Headers(U==null?void 0:U.headers);I.set("Authorization",`Bearer ${z}`);const E=await fetch(`${i}${C}`,{...U,headers:I,signal:s.signal});E.status===401&&!o.token&&l===z&&(l=void 0);const A=await E.json().catch(()=>{});if(!E.ok)throw new Error(typeof(A==null?void 0:A.error)=="string"?A.error:`HTTP ${E.status}`);if(A===void 0)throw new Error(`Invalid JSON from ${C}`);return A}async function M(C,U){const z=await S(C,U);if(typeof(z==null?void 0:z.error)=="string")throw new Error(z.error);if(!z||typeof z!="object"||!("result"in z))throw new Error(`Invalid API response from ${C}`);return z.result}async function N(C){if(p)throw new Error("WebSocket client disposed");const U=d;if(U&&U.readyState===WebSocket.OPEN){const z=m++;return new Promise((I,E)=>{const A=setTimeout(()=>{v.delete(z),E(new Error(`Command ${C.op} timed out`))},1e4);v.set(z,{resolve:I,reject:E,timer:A});try{U.send(JSON.stringify({id:z,...C}))}catch(Y){clearTimeout(A),v.delete(z),E(Y)}})}return C.op==="status"?M("/status"):C.op==="terrain"?M("/terrain"):M("/command",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(C)})}return{mode:"websocket",async getStatus(){return await N({op:"status"})},sendCommand:N,async getTerrain(){return await N({op:"terrain"})},async getBlockState(C){try{return await S(`/block-states/${C}`)}catch{return null}},subscribeEvents(C){return g.add(C),()=>{g.delete(C)}},dispose(){if(p)return;p=!0,s.abort(),_!==null&&clearTimeout(_),_=null,y("WebSocket client disposed"),g.clear();const C=d;d=null,C==null||C.close()}}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const fm="187",nT=0,Zv=1,iT=2,kc=1,aT=2,Pl=3,ks=0,xi=1,Ki=2,yo=0,zl=1,Kv=2,Qv=3,Jv=4,sT=5,Mo=100,rT=101,oT=102,lT=103,uT=104,cT=200,fT=201,hT=202,dT=203,cS=204,fS=205,pT=206,mT=207,gT=208,_T=209,vT=210,xT=211,ST=212,MT=213,yT=214,Sp=0,Mp=1,yp=2,Fl=3,Ep=4,Tp=5,bp=6,Ap=7,hm=0,ET=1,TT=2,ss=0,hS=1,dS=2,pS=3,mS=4,gS=5,_S=6,vS=7,xS=300,Ao=301,Hl=302,Bd=303,Fd=304,Rp=1e3,as=1001,wp=1002,nn=1003,bT=1004,dc=1005,vi=1006,Hd=1007,Gs=1008,Li=1009,SS=1010,MS=1011,Gl=1012,dm=1013,Ua=1014,ha=1015,Oa=1016,pm=1017,mm=1018,Ro=1020,yS=35902,ES=35899,TS=1021,bS=1022,Da=1023,Xs=1026,Vs=1027,gm=1028,_m=1029,vr=1030,vm=1031,xm=1033,Xc=33776,Wc=33777,qc=33778,Yc=33779,Cp=35840,Dp=35841,Np=35842,Lp=35843,Up=36196,Op=37492,Pp=37496,Ip=37488,zp=37489,Jc=37490,Bp=37491,Fp=37808,Hp=37809,Gp=37810,Vp=37811,kp=37812,Xp=37813,Wp=37814,qp=37815,Yp=37816,Zp=37817,Kp=37818,Qp=37819,Jp=37820,jp=37821,$p=36492,tm=36494,em=36495,nm=36283,im=36284,jc=36285,am=36286,AT=3200,sm=0,RT=1,Hs="",ti="srgb",$c="srgb-linear",tf="linear",tn="srgb",Gd=7680,wT=519,CT=512,DT=513,NT=514,AS=515,LT=516,UT=517,RS=518,wS=519,OT=35044,PT=35048,jv="300 es",da=2e3,Vl=2001;function IT(o){for(let t=o.length-1;t>=0;--t)if(o[t]>=65535)return!0;return!1}function kl(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function zT(){const o=kl("canvas");return o.style.display="block",o}const $v={};function tx(...o){const t="THREE."+o.shift();console.log(t,...o)}function CS(o){const t=o[0];if(typeof t=="string"&&t.startsWith("TSL:")){const i=o[1];i&&i.isStackTrace?o[0]+=" "+i.getLocation():o[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return o}function de(...o){o=CS(o);const t="THREE."+o.shift();{const i=o[0];i&&i.isStackTrace?console.warn(i.getError(t)):console.warn(t,...o)}}function Ye(...o){o=CS(o);const t="THREE."+o.shift();{const i=o[0];i&&i.isStackTrace?console.error(i.getError(t)):console.error(t,...o)}}function Zc(...o){const t=o.join(" ");t in $v||($v[t]=!0,de(...o))}function BT(o,t,i){return new Promise(function(s,l){function c(){switch(o.clientWaitSync(t,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:l();break;case o.TIMEOUT_EXPIRED:setTimeout(c,i);break;default:s()}}setTimeout(c,i)})}const FT={[Sp]:Sp,[yp]:bp,[Ep]:Ep,[Fl]:Tp,[Mp]:Mp,[bp]:yp,[Ap]:Ap,[Tp]:Fl};class Sr{addEventListener(t,i){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[t]===void 0&&(s[t]=[]),s[t].indexOf(i)===-1&&s[t].push(i)}hasEventListener(t,i){const s=this._listeners;return s===void 0?!1:s[t]!==void 0&&s[t].indexOf(i)!==-1}removeEventListener(t,i){const s=this._listeners;if(s===void 0)return;const l=s[t];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(t){const i=this._listeners;if(i===void 0)return;const s=i[t.type];if(s!==void 0){t.target=this;const l=s.slice(0);for(let c=0,h=l.length;c<h;c++)l[c].call(this,t);t.target=null}}}const jn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ex=1234567;const Eo=Math.PI/180,Xl=180/Math.PI;function No(){const o=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(jn[o&255]+jn[o>>8&255]+jn[o>>16&255]+jn[o>>24&255]+"-"+jn[t&255]+jn[t>>8&255]+"-"+jn[t>>16&15|64]+jn[t>>24&255]+"-"+jn[i&63|128]+jn[i>>8&255]+"-"+jn[i>>16&255]+jn[i>>24&255]+jn[s&255]+jn[s>>8&255]+jn[s>>16&255]+jn[s>>24&255]).toLowerCase()}function Ie(o,t,i){return Math.max(t,Math.min(i,o))}function Sm(o,t){return(o%t+t)%t}function HT(o,t,i,s,l){return s+(o-t)*(l-s)/(i-t)}function GT(o,t,i){return o!==t?(i-o)/(t-o):0}function Bl(o,t,i){return(1-i)*o+i*t}function VT(o,t,i,s){return Bl(o,t,1-Math.exp(-i*s))}function kT(o,t=1){return t-Math.abs(Sm(o,t*2)-t)}function XT(o,t,i){return o<=t?0:o>=i?1:(o=(o-t)/(i-t),o*o*(3-2*o))}function WT(o,t,i){return o<=t?0:o>=i?1:(o=(o-t)/(i-t),o*o*o*(o*(o*6-15)+10))}function qT(o,t){return o+Math.floor(Math.random()*(t-o+1))}function YT(o,t){return o+Math.random()*(t-o)}function ZT(o){return o*(.5-Math.random())}function KT(o){o!==void 0&&(ex=o);let t=ex+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function QT(o){return o*Eo}function JT(o){return o*Xl}function jT(o){return o>0&&Number.isInteger(o)&&2**Math.round(Math.log2(o))===o}function $T(o){return Math.pow(2,Math.ceil(Math.log(o)/Math.LN2))}function DS(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function tb(o,t,i,s,l){const c=Math.cos,h=Math.sin,d=c(i/2),m=h(i/2),p=c((t+s)/2),_=h((t+s)/2),g=c((t-s)/2),v=h((t-s)/2),y=c((s-t)/2),T=h((s-t)/2);switch(l){case"XYX":o.set(d*_,m*g,m*v,d*p);break;case"YZY":o.set(m*v,d*_,m*g,d*p);break;case"ZXZ":o.set(m*g,m*v,d*_,d*p);break;case"XZX":o.set(d*_,m*T,m*y,d*p);break;case"YXY":o.set(m*y,d*_,m*T,d*p);break;case"ZYZ":o.set(m*T,m*y,d*_,d*p);break;default:de("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+l)}}function Mm(o){switch(o.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function NS(o,t){if(t.constructor===Float32Array)return o;const i=Mm(t);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(o/i,-1)}function LS(o,t){if(t.constructor===Float32Array)return o;const i=Mm(t);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(o*i)}const eb={DEG2RAD:Eo,RAD2DEG:Xl,generateUUID:No,clamp:Ie,euclideanModulo:Sm,mapLinear:HT,inverseLerp:GT,lerp:Bl,damp:VT,pingpong:kT,smoothstep:XT,smootherstep:WT,randInt:qT,randFloat:YT,randFloatSpread:ZT,seededRandom:KT,degToRad:QT,radToDeg:JT,isPowerOfTwo:jT,ceilPowerOfTwo:$T,floorPowerOfTwo:DS,setQuaternionFromProperEuler:tb,normalize:LS,denormalize:NS},Lm=class Lm{constructor(t=0,i=0){this.x=t,this.y=i}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,i){return this.x=t,this.y=i,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,i){switch(t){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,i){return this.x=t.x+i.x,this.y=t.y+i.y,this}addScaledVector(t,i){return this.x+=t.x*i,this.y+=t.y*i,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,i){return this.x=t.x-i.x,this.y=t.y-i.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const i=this.x,s=this.y,l=t.elements;return this.x=l[0]*i+l[3]*s+l[6],this.y=l[1]*i+l[4]*s+l[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,i){return this.x=Ie(this.x,t.x,i.x),this.y=Ie(this.y,t.y,i.y),this}clampScalar(t,i){return this.x=Ie(this.x,t,i),this.y=Ie(this.y,t,i),this}clampLength(t,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Ie(s,t,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const i=Math.sqrt(this.lengthSq()*t.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(t)/i;return Math.acos(Ie(s,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const i=this.x-t.x,s=this.y-t.y;return i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,i){return this.x+=(t.x-this.x)*i,this.y+=(t.y-this.y)*i,this}lerpVectors(t,i,s){return this.x=t.x+(i.x-t.x)*s,this.y=t.y+(i.y-t.y)*s,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,i=0){return this.x=t[i],this.y=t[i+1],this}toArray(t=[],i=0){return t[i]=this.x,t[i+1]=this.y,t}fromBufferAttribute(t,i){return this.x=t.getX(i),this.y=t.getY(i),this}rotateAround(t,i){const s=Math.cos(i),l=Math.sin(i),c=this.x-t.x,h=this.y-t.y;return this.x=c*s-h*l+t.x,this.y=c*l+h*s+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Lm.prototype.isVector2=!0;let Ge=Lm;class Lo{constructor(t=0,i=0,s=0,l=1){this.isQuaternion=!0,this._x=t,this._y=i,this._z=s,this._w=l}static slerpFlat(t,i,s,l,c,h,d){let m=s[l+0],p=s[l+1],_=s[l+2],g=s[l+3],v=c[h+0],y=c[h+1],T=c[h+2],D=c[h+3];if(g!==D||m!==v||p!==y||_!==T){let S=m*v+p*y+_*T+g*D;S<0&&(v=-v,y=-y,T=-T,D=-D,S=-S);let M=1-d;if(S<.9995){const N=Math.acos(S),C=Math.sin(N);M=Math.sin(M*N)/C,d=Math.sin(d*N)/C,m=m*M+v*d,p=p*M+y*d,_=_*M+T*d,g=g*M+D*d}else{m=m*M+v*d,p=p*M+y*d,_=_*M+T*d,g=g*M+D*d;const N=1/Math.sqrt(m*m+p*p+_*_+g*g);m*=N,p*=N,_*=N,g*=N}}t[i]=m,t[i+1]=p,t[i+2]=_,t[i+3]=g}static multiplyQuaternionsFlat(t,i,s,l,c,h){const d=s[l],m=s[l+1],p=s[l+2],_=s[l+3],g=c[h],v=c[h+1],y=c[h+2],T=c[h+3];return t[i]=d*T+_*g+m*y-p*v,t[i+1]=m*T+_*v+p*g-d*y,t[i+2]=p*T+_*y+d*v-m*g,t[i+3]=_*T-d*g-m*v-p*y,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,i,s,l){return this._x=t,this._y=i,this._z=s,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,i=!0){const s=t._x,l=t._y,c=t._z,h=t._order,d=Math.cos,m=Math.sin,p=d(s/2),_=d(l/2),g=d(c/2),v=m(s/2),y=m(l/2),T=m(c/2);switch(h){case"XYZ":this._x=v*_*g+p*y*T,this._y=p*y*g-v*_*T,this._z=p*_*T+v*y*g,this._w=p*_*g-v*y*T;break;case"YXZ":this._x=v*_*g+p*y*T,this._y=p*y*g-v*_*T,this._z=p*_*T-v*y*g,this._w=p*_*g+v*y*T;break;case"ZXY":this._x=v*_*g-p*y*T,this._y=p*y*g+v*_*T,this._z=p*_*T+v*y*g,this._w=p*_*g-v*y*T;break;case"ZYX":this._x=v*_*g-p*y*T,this._y=p*y*g+v*_*T,this._z=p*_*T-v*y*g,this._w=p*_*g+v*y*T;break;case"YZX":this._x=v*_*g+p*y*T,this._y=p*y*g+v*_*T,this._z=p*_*T-v*y*g,this._w=p*_*g-v*y*T;break;case"XZY":this._x=v*_*g-p*y*T,this._y=p*y*g-v*_*T,this._z=p*_*T+v*y*g,this._w=p*_*g+v*y*T;break;default:de("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,i){const s=i/2,l=Math.sin(s);return this._x=t.x*l,this._y=t.y*l,this._z=t.z*l,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(t){const i=t.elements,s=i[0],l=i[4],c=i[8],h=i[1],d=i[5],m=i[9],p=i[2],_=i[6],g=i[10],v=s+d+g;if(v>0){const y=.5/Math.sqrt(v+1);this._w=.25/y,this._x=(_-m)*y,this._y=(c-p)*y,this._z=(h-l)*y}else if(s>d&&s>g){const y=2*Math.sqrt(1+s-d-g);this._w=(_-m)/y,this._x=.25*y,this._y=(l+h)/y,this._z=(c+p)/y}else if(d>g){const y=2*Math.sqrt(1+d-s-g);this._w=(c-p)/y,this._x=(l+h)/y,this._y=.25*y,this._z=(m+_)/y}else{const y=2*Math.sqrt(1+g-s-d);this._w=(h-l)/y,this._x=(c+p)/y,this._y=(m+_)/y,this._z=.25*y}return this._onChangeCallback(),this}setFromUnitVectors(t,i){let s=t.dot(i)+1;return s<1e-8?(s=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=s):(this._x=0,this._y=-t.z,this._z=t.y,this._w=s)):(this._x=t.y*i.z-t.z*i.y,this._y=t.z*i.x-t.x*i.z,this._z=t.x*i.y-t.y*i.x,this._w=s),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ie(this.dot(t),-1,1)))}rotateTowards(t,i){const s=this.angleTo(t);if(s===0)return this;const l=Math.min(1,i/s);return this.slerp(t,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,i){const s=t._x,l=t._y,c=t._z,h=t._w,d=i._x,m=i._y,p=i._z,_=i._w;return this._x=s*_+h*d+l*p-c*m,this._y=l*_+h*m+c*d-s*p,this._z=c*_+h*p+s*m-l*d,this._w=h*_-s*d-l*m-c*p,this._onChangeCallback(),this}slerp(t,i){let s=t._x,l=t._y,c=t._z,h=t._w,d=this.dot(t);d<0&&(s=-s,l=-l,c=-c,h=-h,d=-d);let m=1-i;if(d<.9995){const p=Math.acos(d),_=Math.sin(p);m=Math.sin(m*p)/_,i=Math.sin(i*p)/_,this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this._onChangeCallback()}else this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this.normalize();return this}slerpQuaternions(t,i,s){return this.copy(t).slerp(i,s)}random(){const t=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),l=Math.sqrt(1-s),c=Math.sqrt(s);return this.set(l*Math.sin(t),l*Math.cos(t),c*Math.sin(i),c*Math.cos(i))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,i=0){return this._x=t[i],this._y=t[i+1],this._z=t[i+2],this._w=t[i+3],this._onChangeCallback(),this}toArray(t=[],i=0){return t[i]=this._x,t[i+1]=this._y,t[i+2]=this._z,t[i+3]=this._w,t}fromBufferAttribute(t,i){return this._x=t.getX(i),this._y=t.getY(i),this._z=t.getZ(i),this._w=t.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Um=class Um{constructor(t=0,i=0,s=0){this.x=t,this.y=i,this.z=s}set(t,i,s){return s===void 0&&(s=this.z),this.x=t,this.y=i,this.z=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,i){switch(t){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,i){return this.x=t.x+i.x,this.y=t.y+i.y,this.z=t.z+i.z,this}addScaledVector(t,i){return this.x+=t.x*i,this.y+=t.y*i,this.z+=t.z*i,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,i){return this.x=t.x-i.x,this.y=t.y-i.y,this.z=t.z-i.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,i){return this.x=t.x*i.x,this.y=t.y*i.y,this.z=t.z*i.z,this}applyEuler(t){return this.applyQuaternion(nx.setFromEuler(t))}applyAxisAngle(t,i){return this.applyQuaternion(nx.setFromAxisAngle(t,i))}applyMatrix3(t){const i=this.x,s=this.y,l=this.z,c=t.elements;return this.x=c[0]*i+c[3]*s+c[6]*l,this.y=c[1]*i+c[4]*s+c[7]*l,this.z=c[2]*i+c[5]*s+c[8]*l,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const i=this.x,s=this.y,l=this.z,c=t.elements,h=1/(c[3]*i+c[7]*s+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*s+c[8]*l+c[12])*h,this.y=(c[1]*i+c[5]*s+c[9]*l+c[13])*h,this.z=(c[2]*i+c[6]*s+c[10]*l+c[14])*h,this}applyQuaternion(t){const i=this.x,s=this.y,l=this.z,c=t.x,h=t.y,d=t.z,m=t.w,p=2*(h*l-d*s),_=2*(d*i-c*l),g=2*(c*s-h*i);return this.x=i+m*p+h*g-d*_,this.y=s+m*_+d*p-c*g,this.z=l+m*g+c*_-h*p,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const i=this.x,s=this.y,l=this.z,c=t.elements;return this.x=c[0]*i+c[4]*s+c[8]*l,this.y=c[1]*i+c[5]*s+c[9]*l,this.z=c[2]*i+c[6]*s+c[10]*l,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,i){return this.x=Ie(this.x,t.x,i.x),this.y=Ie(this.y,t.y,i.y),this.z=Ie(this.z,t.z,i.z),this}clampScalar(t,i){return this.x=Ie(this.x,t,i),this.y=Ie(this.y,t,i),this.z=Ie(this.z,t,i),this}clampLength(t,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Ie(s,t,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,i){return this.x+=(t.x-this.x)*i,this.y+=(t.y-this.y)*i,this.z+=(t.z-this.z)*i,this}lerpVectors(t,i,s){return this.x=t.x+(i.x-t.x)*s,this.y=t.y+(i.y-t.y)*s,this.z=t.z+(i.z-t.z)*s,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,i){const s=t.x,l=t.y,c=t.z,h=i.x,d=i.y,m=i.z;return this.x=l*m-c*d,this.y=c*h-s*m,this.z=s*d-l*h,this}projectOnVector(t){const i=t.lengthSq();if(i===0)return this.set(0,0,0);const s=t.dot(this)/i;return this.copy(t).multiplyScalar(s)}projectOnPlane(t){return Vd.copy(this).projectOnVector(t),this.sub(Vd)}reflect(t){return this.sub(Vd.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const i=Math.sqrt(this.lengthSq()*t.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(t)/i;return Math.acos(Ie(s,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const i=this.x-t.x,s=this.y-t.y,l=this.z-t.z;return i*i+s*s+l*l}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,i,s){const l=Math.sin(i)*t;return this.x=l*Math.sin(s),this.y=Math.cos(i)*t,this.z=l*Math.cos(s),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,i,s){return this.x=t*Math.sin(i),this.y=s,this.z=t*Math.cos(i),this}setFromMatrixPosition(t){const i=t.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(t){const i=this.setFromMatrixColumn(t,0).length(),s=this.setFromMatrixColumn(t,1).length(),l=this.setFromMatrixColumn(t,2).length();return this.x=i,this.y=s,this.z=l,this}setFromMatrixColumn(t,i){return this.fromArray(t.elements,i*4)}setFromMatrix3Column(t,i){return this.fromArray(t.elements,i*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,i=0){return this.x=t[i],this.y=t[i+1],this.z=t[i+2],this}toArray(t=[],i=0){return t[i]=this.x,t[i+1]=this.y,t[i+2]=this.z,t}fromBufferAttribute(t,i){return this.x=t.getX(i),this.y=t.getY(i),this.z=t.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(t),this.y=i,this.z=s*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Um.prototype.isVector3=!0;let it=Um;const Vd=new it,nx=new Lo,Om=class Om{constructor(t,i,s,l,c,h,d,m,p){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,i,s,l,c,h,d,m,p)}set(t,i,s,l,c,h,d,m,p){const _=this.elements;return _[0]=t,_[1]=l,_[2]=d,_[3]=i,_[4]=c,_[5]=m,_[6]=s,_[7]=h,_[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const i=this.elements,s=t.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(t,i,s){return t.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const i=t.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,i){const s=t.elements,l=i.elements,c=this.elements,h=s[0],d=s[3],m=s[6],p=s[1],_=s[4],g=s[7],v=s[2],y=s[5],T=s[8],D=l[0],S=l[3],M=l[6],N=l[1],C=l[4],U=l[7],z=l[2],I=l[5],E=l[8];return c[0]=h*D+d*N+m*z,c[3]=h*S+d*C+m*I,c[6]=h*M+d*U+m*E,c[1]=p*D+_*N+g*z,c[4]=p*S+_*C+g*I,c[7]=p*M+_*U+g*E,c[2]=v*D+y*N+T*z,c[5]=v*S+y*C+T*I,c[8]=v*M+y*U+T*E,this}multiplyScalar(t){const i=this.elements;return i[0]*=t,i[3]*=t,i[6]*=t,i[1]*=t,i[4]*=t,i[7]*=t,i[2]*=t,i[5]*=t,i[8]*=t,this}determinant(){const t=this.elements,i=t[0],s=t[1],l=t[2],c=t[3],h=t[4],d=t[5],m=t[6],p=t[7],_=t[8];return i*h*_-i*d*p-s*c*_+s*d*m+l*c*p-l*h*m}invert(){const t=this.elements,i=t[0],s=t[1],l=t[2],c=t[3],h=t[4],d=t[5],m=t[6],p=t[7],_=t[8],g=_*h-d*p,v=d*m-_*c,y=p*c-h*m,T=i*g+s*v+l*y;if(T===0)return this.set(0,0,0,0,0,0,0,0,0);const D=1/T;return t[0]=g*D,t[1]=(l*p-_*s)*D,t[2]=(d*s-l*h)*D,t[3]=v*D,t[4]=(_*i-l*m)*D,t[5]=(l*c-d*i)*D,t[6]=y*D,t[7]=(s*m-p*i)*D,t[8]=(h*i-s*c)*D,this}transpose(){let t;const i=this.elements;return t=i[1],i[1]=i[3],i[3]=t,t=i[2],i[2]=i[6],i[6]=t,t=i[5],i[5]=i[7],i[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const i=this.elements;return t[0]=i[0],t[1]=i[3],t[2]=i[6],t[3]=i[1],t[4]=i[4],t[5]=i[7],t[6]=i[2],t[7]=i[5],t[8]=i[8],this}setUvTransform(t,i,s,l,c,h,d){const m=Math.cos(c),p=Math.sin(c);return this.set(s*m,s*p,-s*(m*h+p*d)+h+t,-l*p,l*m,-l*(-p*h+m*d)+d+i,0,0,1),this}scale(t,i){return Zc("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(kd.makeScale(t,i)),this}rotate(t){return Zc("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(kd.makeRotation(-t)),this}translate(t,i){return Zc("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(kd.makeTranslation(t,i)),this}makeTranslation(t,i){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,i,0,0,1),this}makeRotation(t){const i=Math.cos(t),s=Math.sin(t);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(t,i){return this.set(t,0,0,0,i,0,0,0,1),this}equals(t){const i=this.elements,s=t.elements;for(let l=0;l<9;l++)if(i[l]!==s[l])return!1;return!0}fromArray(t,i=0){for(let s=0;s<9;s++)this.elements[s]=t[s+i];return this}toArray(t=[],i=0){const s=this.elements;return t[i]=s[0],t[i+1]=s[1],t[i+2]=s[2],t[i+3]=s[3],t[i+4]=s[4],t[i+5]=s[5],t[i+6]=s[6],t[i+7]=s[7],t[i+8]=s[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Om.prototype.isMatrix3=!0;let xe=Om;const kd=new xe,ix=new xe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ax=new xe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function nb(){const o={enabled:!0,workingColorSpace:$c,spaces:{},convert:function(l,c,h){return this.enabled===!1||c===h||!c||!h||(this.spaces[c].transfer===tn&&(l.r=rs(l.r),l.g=rs(l.g),l.b=rs(l.b)),this.spaces[c].primaries!==this.spaces[h].primaries&&(l.applyMatrix3(this.spaces[c].toXYZ),l.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===tn&&(l.r=To(l.r),l.g=To(l.g),l.b=To(l.b))),l},workingToColorSpace:function(l,c){return this.convert(l,this.workingColorSpace,c)},colorSpaceToWorking:function(l,c){return this.convert(l,c,this.workingColorSpace)},getPrimaries:function(l){return this.spaces[l].primaries},getTransfer:function(l){return l===Hs?tf:this.spaces[l].transfer},getToneMappingMode:function(l){return this.spaces[l].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(l,c=this.workingColorSpace){return l.fromArray(this.spaces[c].luminanceCoefficients)},define:function(l){Object.assign(this.spaces,l)},_getMatrix:function(l,c,h){return l.copy(this.spaces[h].fromXYZ).multiply(this.spaces[c].toXYZ)},_getDrawingBufferColorSpace:function(l){return this.spaces[l].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(l=this.workingColorSpace){return this.spaces[l].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return o.define({[$c]:{primaries:t,whitePoint:s,transfer:tf,toXYZ:ix,fromXYZ:ax,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:ti},outputColorSpaceConfig:{drawingBufferColorSpace:ti}},[ti]:{primaries:t,whitePoint:s,transfer:tn,toXYZ:ix,fromXYZ:ax,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:ti}}}),o}const Be=nb();function rs(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function To(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}let ro;class ib{static getDataURL(t,i="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let s;if(t instanceof HTMLCanvasElement)s=t;else{ro===void 0&&(ro=kl("canvas")),ro.width=t.width,ro.height=t.height;const l=ro.getContext("2d");t instanceof ImageData?l.putImageData(t,0,0):l.drawImage(t,0,0,t.width,t.height),s=ro}return s.toDataURL(i)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const i=kl("canvas");i.width=t.width,i.height=t.height;const s=i.getContext("2d");s.drawImage(t,0,0,t.width,t.height);const l=s.getImageData(0,0,t.width,t.height),c=l.data;for(let h=0;h<c.length;h++)c[h]=rs(c[h]/255)*255;return s.putImageData(l,0,0),i}else if(t.data){const i=t.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(rs(i[s]/255)*255):i[s]=rs(i[s]);return{data:i,width:t.width,height:t.height}}else return de("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ab=0;class ym{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ab++}),this.uuid=No(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?t.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?t.set(i.displayWidth,i.displayHeight,0):i!==null?t.set(i.width||0,i.height||0,i.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const i=t===void 0||typeof t=="string";if(!i&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const s={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let h=0,d=l.length;h<d;h++)l[h].isDataTexture?c.push(Xd(l[h].image)):c.push(Xd(l[h]))}else c=Xd(l);s.url=c}return i||(t.images[this.uuid]=s),s}}function Xd(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?ib.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(de("Texture: Unable to serialize Texture."),{})}let sb=0;const Wd=new it;class ei extends Sr{constructor(t=ei.DEFAULT_IMAGE,i=ei.DEFAULT_MAPPING,s=as,l=as,c=vi,h=Gs,d=Da,m=Li,p=ei.DEFAULT_ANISOTROPY,_=Hs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sb++}),this.uuid=No(),this.name="",this.source=new ym(t),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=c,this.minFilter=h,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=m,this.offset=new Ge(0,0),this.repeat=new Ge(1,1),this.center=new Ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=_,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Wd).x}get height(){return this.source.getSize(Wd).y}get depth(){return this.source.getSize(Wd).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,i){this.updateRanges.push({start:t,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const i in t){const s=t[i];if(s===void 0){de(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){de(`Texture.setValues(): property '${i}' does not exist.`);continue}l&&s&&l.isVector2&&s.isVector2||l&&s&&l.isVector3&&s.isVector3||l&&s&&l.isMatrix3&&s.isMatrix3?l.copy(s):this[i]=s}}toJSON(t){const i=t===void 0||typeof t=="string";if(!i&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(t.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==xS)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Rp:t.x=t.x-Math.floor(t.x);break;case as:t.x=t.x<0?0:1;break;case wp:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Rp:t.y=t.y-Math.floor(t.y);break;case as:t.y=t.y<0?0:1;break;case wp:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ei.DEFAULT_IMAGE=null;ei.DEFAULT_MAPPING=xS;ei.DEFAULT_ANISOTROPY=1;const Pm=class Pm{constructor(t=0,i=0,s=0,l=1){this.x=t,this.y=i,this.z=s,this.w=l}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,i,s,l){return this.x=t,this.y=i,this.z=s,this.w=l,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,i){switch(t){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,i){return this.x=t.x+i.x,this.y=t.y+i.y,this.z=t.z+i.z,this.w=t.w+i.w,this}addScaledVector(t,i){return this.x+=t.x*i,this.y+=t.y*i,this.z+=t.z*i,this.w+=t.w*i,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,i){return this.x=t.x-i.x,this.y=t.y-i.y,this.z=t.z-i.z,this.w=t.w-i.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const i=this.x,s=this.y,l=this.z,c=this.w,h=t.elements;return this.x=h[0]*i+h[4]*s+h[8]*l+h[12]*c,this.y=h[1]*i+h[5]*s+h[9]*l+h[13]*c,this.z=h[2]*i+h[6]*s+h[10]*l+h[14]*c,this.w=h[3]*i+h[7]*s+h[11]*l+h[15]*c,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const i=Math.sqrt(1-t.w*t.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let i,s,l,c;const m=t.elements,p=m[0],_=m[4],g=m[8],v=m[1],y=m[5],T=m[9],D=m[2],S=m[6],M=m[10];if(Math.abs(_-v)<.01&&Math.abs(g-D)<.01&&Math.abs(T-S)<.01){if(Math.abs(_+v)<.1&&Math.abs(g+D)<.1&&Math.abs(T+S)<.1&&Math.abs(p+y+M-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const C=(p+1)/2,U=(y+1)/2,z=(M+1)/2,I=(_+v)/4,E=(g+D)/4,A=(T+S)/4;return C>U&&C>z?C<.01?(s=0,l=.707106781,c=.707106781):(s=Math.sqrt(C),l=I/s,c=E/s):U>z?U<.01?(s=.707106781,l=0,c=.707106781):(l=Math.sqrt(U),s=I/l,c=A/l):z<.01?(s=.707106781,l=.707106781,c=0):(c=Math.sqrt(z),s=E/c,l=A/c),this.set(s,l,c,i),this}let N=Math.sqrt((S-T)*(S-T)+(g-D)*(g-D)+(v-_)*(v-_));return Math.abs(N)<.001&&(N=1),this.x=(S-T)/N,this.y=(g-D)/N,this.z=(v-_)/N,this.w=Math.acos((p+y+M-1)/2),this}setFromMatrixPosition(t){const i=t.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,i){return this.x=Ie(this.x,t.x,i.x),this.y=Ie(this.y,t.y,i.y),this.z=Ie(this.z,t.z,i.z),this.w=Ie(this.w,t.w,i.w),this}clampScalar(t,i){return this.x=Ie(this.x,t,i),this.y=Ie(this.y,t,i),this.z=Ie(this.z,t,i),this.w=Ie(this.w,t,i),this}clampLength(t,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Ie(s,t,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,i){return this.x+=(t.x-this.x)*i,this.y+=(t.y-this.y)*i,this.z+=(t.z-this.z)*i,this.w+=(t.w-this.w)*i,this}lerpVectors(t,i,s){return this.x=t.x+(i.x-t.x)*s,this.y=t.y+(i.y-t.y)*s,this.z=t.z+(i.z-t.z)*s,this.w=t.w+(i.w-t.w)*s,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,i=0){return this.x=t[i],this.y=t[i+1],this.z=t[i+2],this.w=t[i+3],this}toArray(t=[],i=0){return t[i]=this.x,t[i+1]=this.y,t[i+2]=this.z,t[i+3]=this.w,t}fromBufferAttribute(t,i){return this.x=t.getX(i),this.y=t.getY(i),this.z=t.getZ(i),this.w=t.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Pm.prototype.isVector4=!0;let xn=Pm;class rb extends Sr{constructor(t=1,i=1,s={}){super(),s=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:vi,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},s),this.isRenderTarget=!0,this.width=t,this.height=i,this.depth=s.depth,this.scissor=new xn(0,0,t,i),this.scissorTest=!1,this.viewport=new xn(0,0,t,i),this.textures=[];const l=s.count;for(let c=0;c<l;c++)this.textures[c]=new ei({width:t,height:i,depth:s.depth}),this.textures[c].isRenderTargetTexture=!0,this.textures[c].renderTarget=this;this._setTextureOptions(s),this.depthBuffer=s.depthBuffer,this.stencilBuffer=s.stencilBuffer,this.resolveColorBuffer=s.resolveColorBuffer,this.resolveDepthBuffer=s.resolveDepthBuffer,this.resolveStencilBuffer=s.resolveStencilBuffer,this.storeMultisampledColorBuffer=s.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=s.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=s.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=s.depthTexture,this.samples=s.samples,this.multiview=s.multiview,this.useArrayDepthTexture=s.useArrayDepthTexture}_setTextureOptions(t={}){const i={minFilter:vi,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(i.mapping=t.mapping),t.wrapS!==void 0&&(i.wrapS=t.wrapS),t.wrapT!==void 0&&(i.wrapT=t.wrapT),t.wrapR!==void 0&&(i.wrapR=t.wrapR),t.magFilter!==void 0&&(i.magFilter=t.magFilter),t.minFilter!==void 0&&(i.minFilter=t.minFilter),t.format!==void 0&&(i.format=t.format),t.type!==void 0&&(i.type=t.type),t.anisotropy!==void 0&&(i.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(i.colorSpace=t.colorSpace),t.flipY!==void 0&&(i.flipY=t.flipY),t.generateMipmaps!==void 0&&(i.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(i.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(i.internalFormat=t.internalFormat);for(let s=0;s<this.textures.length;s++)this.textures[s].setValues(i)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,i,s=1){if(this.width!==t||this.height!==i||this.depth!==s){this.width=t,this.height=i,this.depth=s;for(let l=0,c=this.textures.length;l<c;l++)this.textures[l].image.width=t,this.textures[l].image.height=i,this.textures[l].image.depth=s,this.textures[l].isData3DTexture!==!0&&(this.textures[l].isArrayTexture=this.textures[l].image.depth>1);this.dispose()}this.viewport.set(0,0,t,i),this.scissor.set(0,0,t,i)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++){this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const l=Object.assign({},t.textures[i].image);this.textures[i].source=new ym(l)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const i=t.depthTexture.clone();i.renderTarget=null,this.depthTexture=i}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Na extends rb{constructor(t=1,i=1,s={}){super(t,i,s),this.isWebGLRenderTarget=!0}}class US extends ei{constructor(t=null,i=1,s=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:i,height:s,depth:l},this.magFilter=nn,this.minFilter=nn,this.wrapR=as,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class ob extends ei{constructor(t=null,i=1,s=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:i,height:s,depth:l},this.magFilter=nn,this.minFilter=nn,this.wrapR=as,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const sf=class sf{constructor(t,i,s,l,c,h,d,m,p,_,g,v,y,T,D,S){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,i,s,l,c,h,d,m,p,_,g,v,y,T,D,S)}set(t,i,s,l,c,h,d,m,p,_,g,v,y,T,D,S){const M=this.elements;return M[0]=t,M[4]=i,M[8]=s,M[12]=l,M[1]=c,M[5]=h,M[9]=d,M[13]=m,M[2]=p,M[6]=_,M[10]=g,M[14]=v,M[3]=y,M[7]=T,M[11]=D,M[15]=S,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new sf().fromArray(this.elements)}copy(t){const i=this.elements,s=t.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(t){const i=this.elements,s=t.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(t){const i=t.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(t,i,s){return this.determinantAffine()===0?(t.set(1,0,0),i.set(0,1,0),s.set(0,0,1),this):(t.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(t,i,s){return this.set(t.x,i.x,s.x,0,t.y,i.y,s.y,0,t.z,i.z,s.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const i=this.elements,s=t.elements,l=1/oo.setFromMatrixColumn(t,0).length(),c=1/oo.setFromMatrixColumn(t,1).length(),h=1/oo.setFromMatrixColumn(t,2).length();return i[0]=s[0]*l,i[1]=s[1]*l,i[2]=s[2]*l,i[3]=0,i[4]=s[4]*c,i[5]=s[5]*c,i[6]=s[6]*c,i[7]=0,i[8]=s[8]*h,i[9]=s[9]*h,i[10]=s[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(t){const i=this.elements,s=t.x,l=t.y,c=t.z,h=Math.cos(s),d=Math.sin(s),m=Math.cos(l),p=Math.sin(l),_=Math.cos(c),g=Math.sin(c);if(t.order==="XYZ"){const v=h*_,y=h*g,T=d*_,D=d*g;i[0]=m*_,i[4]=-m*g,i[8]=p,i[1]=y+T*p,i[5]=v-D*p,i[9]=-d*m,i[2]=D-v*p,i[6]=T+y*p,i[10]=h*m}else if(t.order==="YXZ"){const v=m*_,y=m*g,T=p*_,D=p*g;i[0]=v+D*d,i[4]=T*d-y,i[8]=h*p,i[1]=h*g,i[5]=h*_,i[9]=-d,i[2]=y*d-T,i[6]=D+v*d,i[10]=h*m}else if(t.order==="ZXY"){const v=m*_,y=m*g,T=p*_,D=p*g;i[0]=v-D*d,i[4]=-h*g,i[8]=T+y*d,i[1]=y+T*d,i[5]=h*_,i[9]=D-v*d,i[2]=-h*p,i[6]=d,i[10]=h*m}else if(t.order==="ZYX"){const v=h*_,y=h*g,T=d*_,D=d*g;i[0]=m*_,i[4]=T*p-y,i[8]=v*p+D,i[1]=m*g,i[5]=D*p+v,i[9]=y*p-T,i[2]=-p,i[6]=d*m,i[10]=h*m}else if(t.order==="YZX"){const v=h*m,y=h*p,T=d*m,D=d*p;i[0]=m*_,i[4]=D-v*g,i[8]=T*g+y,i[1]=g,i[5]=h*_,i[9]=-d*_,i[2]=-p*_,i[6]=y*g+T,i[10]=v-D*g}else if(t.order==="XZY"){const v=h*m,y=h*p,T=d*m,D=d*p;i[0]=m*_,i[4]=-g,i[8]=p*_,i[1]=v*g+D,i[5]=h*_,i[9]=y*g-T,i[2]=T*g-y,i[6]=d*_,i[10]=D*g+v}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(t){return this.compose(lb,t,ub)}lookAt(t,i,s){const l=this.elements;return Ci.subVectors(t,i),Ci.lengthSq()===0&&(Ci.z=1),Ci.normalize(),Os.crossVectors(s,Ci),Os.lengthSq()===0&&(Math.abs(s.z)===1?Ci.x+=1e-4:Ci.z+=1e-4,Ci.normalize(),Os.crossVectors(s,Ci)),Os.normalize(),pc.crossVectors(Ci,Os),l[0]=Os.x,l[4]=pc.x,l[8]=Ci.x,l[1]=Os.y,l[5]=pc.y,l[9]=Ci.y,l[2]=Os.z,l[6]=pc.z,l[10]=Ci.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,i){const s=t.elements,l=i.elements,c=this.elements,h=s[0],d=s[4],m=s[8],p=s[12],_=s[1],g=s[5],v=s[9],y=s[13],T=s[2],D=s[6],S=s[10],M=s[14],N=s[3],C=s[7],U=s[11],z=s[15],I=l[0],E=l[4],A=l[8],Y=l[12],H=l[1],W=l[5],$=l[9],lt=l[13],G=l[2],et=l[6],q=l[10],k=l[14],ft=l[3],at=l[7],ht=l[11],St=l[15];return c[0]=h*I+d*H+m*G+p*ft,c[4]=h*E+d*W+m*et+p*at,c[8]=h*A+d*$+m*q+p*ht,c[12]=h*Y+d*lt+m*k+p*St,c[1]=_*I+g*H+v*G+y*ft,c[5]=_*E+g*W+v*et+y*at,c[9]=_*A+g*$+v*q+y*ht,c[13]=_*Y+g*lt+v*k+y*St,c[2]=T*I+D*H+S*G+M*ft,c[6]=T*E+D*W+S*et+M*at,c[10]=T*A+D*$+S*q+M*ht,c[14]=T*Y+D*lt+S*k+M*St,c[3]=N*I+C*H+U*G+z*ft,c[7]=N*E+C*W+U*et+z*at,c[11]=N*A+C*$+U*q+z*ht,c[15]=N*Y+C*lt+U*k+z*St,this}multiplyScalar(t){const i=this.elements;return i[0]*=t,i[4]*=t,i[8]*=t,i[12]*=t,i[1]*=t,i[5]*=t,i[9]*=t,i[13]*=t,i[2]*=t,i[6]*=t,i[10]*=t,i[14]*=t,i[3]*=t,i[7]*=t,i[11]*=t,i[15]*=t,this}determinant(){const t=this.elements,i=t[0],s=t[4],l=t[8],c=t[12],h=t[1],d=t[5],m=t[9],p=t[13],_=t[2],g=t[6],v=t[10],y=t[14],T=t[3],D=t[7],S=t[11],M=t[15],N=m*y-p*v,C=d*y-p*g,U=d*v-m*g,z=h*y-p*_,I=h*v-m*_,E=h*g-d*_;return i*(D*N-S*C+M*U)-s*(T*N-S*z+M*I)+l*(T*C-D*z+M*E)-c*(T*U-D*I+S*E)}determinantAffine(){const t=this.elements,i=t[0],s=t[4],l=t[8],c=t[1],h=t[5],d=t[9],m=t[2],p=t[6],_=t[10];return i*(h*_-d*p)-s*(c*_-d*m)+l*(c*p-h*m)}transpose(){const t=this.elements;let i;return i=t[1],t[1]=t[4],t[4]=i,i=t[2],t[2]=t[8],t[8]=i,i=t[6],t[6]=t[9],t[9]=i,i=t[3],t[3]=t[12],t[12]=i,i=t[7],t[7]=t[13],t[13]=i,i=t[11],t[11]=t[14],t[14]=i,this}setPosition(t,i,s){const l=this.elements;return t.isVector3?(l[12]=t.x,l[13]=t.y,l[14]=t.z):(l[12]=t,l[13]=i,l[14]=s),this}invert(){const t=this.elements,i=t[0],s=t[1],l=t[2],c=t[3],h=t[4],d=t[5],m=t[6],p=t[7],_=t[8],g=t[9],v=t[10],y=t[11],T=t[12],D=t[13],S=t[14],M=t[15],N=i*d-s*h,C=i*m-l*h,U=i*p-c*h,z=s*m-l*d,I=s*p-c*d,E=l*p-c*m,A=_*D-g*T,Y=_*S-v*T,H=_*M-y*T,W=g*S-v*D,$=g*M-y*D,lt=v*M-y*S,G=N*lt-C*$+U*W+z*H-I*Y+E*A;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const et=1/G;return t[0]=(d*lt-m*$+p*W)*et,t[1]=(l*$-s*lt-c*W)*et,t[2]=(D*E-S*I+M*z)*et,t[3]=(v*I-g*E-y*z)*et,t[4]=(m*H-h*lt-p*Y)*et,t[5]=(i*lt-l*H+c*Y)*et,t[6]=(S*U-T*E-M*C)*et,t[7]=(_*E-v*U+y*C)*et,t[8]=(h*$-d*H+p*A)*et,t[9]=(s*H-i*$-c*A)*et,t[10]=(T*I-D*U+M*N)*et,t[11]=(g*U-_*I-y*N)*et,t[12]=(d*Y-h*W-m*A)*et,t[13]=(i*W-s*Y+l*A)*et,t[14]=(D*C-T*z-S*N)*et,t[15]=(_*z-g*C+v*N)*et,this}scale(t){const i=this.elements,s=t.x,l=t.y,c=t.z;return i[0]*=s,i[4]*=l,i[8]*=c,i[1]*=s,i[5]*=l,i[9]*=c,i[2]*=s,i[6]*=l,i[10]*=c,i[3]*=s,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const t=this.elements,i=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],s=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],l=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(i,s,l))}makeTranslation(t,i,s){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(t){const i=Math.cos(t),s=Math.sin(t);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(t){const i=Math.cos(t),s=Math.sin(t);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(t){const i=Math.cos(t),s=Math.sin(t);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,i){const s=Math.cos(i),l=Math.sin(i),c=1-s,h=t.x,d=t.y,m=t.z,p=c*h,_=c*d;return this.set(p*h+s,p*d-l*m,p*m+l*d,0,p*d+l*m,_*d+s,_*m-l*h,0,p*m-l*d,_*m+l*h,c*m*m+s,0,0,0,0,1),this}makeScale(t,i,s){return this.set(t,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(t,i,s,l,c,h){return this.set(1,s,c,0,t,1,h,0,i,l,1,0,0,0,0,1),this}compose(t,i,s){const l=this.elements,c=i._x,h=i._y,d=i._z,m=i._w,p=c+c,_=h+h,g=d+d,v=c*p,y=c*_,T=c*g,D=h*_,S=h*g,M=d*g,N=m*p,C=m*_,U=m*g,z=s.x,I=s.y,E=s.z;return l[0]=(1-(D+M))*z,l[1]=(y+U)*z,l[2]=(T-C)*z,l[3]=0,l[4]=(y-U)*I,l[5]=(1-(v+M))*I,l[6]=(S+N)*I,l[7]=0,l[8]=(T+C)*E,l[9]=(S-N)*E,l[10]=(1-(v+D))*E,l[11]=0,l[12]=t.x,l[13]=t.y,l[14]=t.z,l[15]=1,this}decompose(t,i,s){const l=this.elements;t.x=l[12],t.y=l[13],t.z=l[14];const c=this.determinantAffine();if(c===0)return s.set(1,1,1),i.identity(),this;let h=oo.set(l[0],l[1],l[2]).length();const d=oo.set(l[4],l[5],l[6]).length(),m=oo.set(l[8],l[9],l[10]).length();c<0&&(h=-h),la.copy(this);const p=1/h,_=1/d,g=1/m;return la.elements[0]*=p,la.elements[1]*=p,la.elements[2]*=p,la.elements[4]*=_,la.elements[5]*=_,la.elements[6]*=_,la.elements[8]*=g,la.elements[9]*=g,la.elements[10]*=g,i.setFromRotationMatrix(la),s.x=h,s.y=d,s.z=m,this}makePerspective(t,i,s,l,c,h,d=da,m=!1){const p=this.elements,_=2*c/(i-t),g=2*c/(s-l),v=(i+t)/(i-t),y=(s+l)/(s-l);let T,D;if(m)T=c/(h-c),D=h*c/(h-c);else if(d===da)T=-(h+c)/(h-c),D=-2*h*c/(h-c);else if(d===Vl)T=-h/(h-c),D=-h*c/(h-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=_,p[4]=0,p[8]=v,p[12]=0,p[1]=0,p[5]=g,p[9]=y,p[13]=0,p[2]=0,p[6]=0,p[10]=T,p[14]=D,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(t,i,s,l,c,h,d=da,m=!1){const p=this.elements,_=2/(i-t),g=2/(s-l),v=-(i+t)/(i-t),y=-(s+l)/(s-l);let T,D;if(m)T=1/(h-c),D=h/(h-c);else if(d===da)T=-2/(h-c),D=-(h+c)/(h-c);else if(d===Vl)T=-1/(h-c),D=-c/(h-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=_,p[4]=0,p[8]=0,p[12]=v,p[1]=0,p[5]=g,p[9]=0,p[13]=y,p[2]=0,p[6]=0,p[10]=T,p[14]=D,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(t){const i=this.elements,s=t.elements;for(let l=0;l<16;l++)if(i[l]!==s[l])return!1;return!0}fromArray(t,i=0){for(let s=0;s<16;s++)this.elements[s]=t[s+i];return this}toArray(t=[],i=0){const s=this.elements;return t[i]=s[0],t[i+1]=s[1],t[i+2]=s[2],t[i+3]=s[3],t[i+4]=s[4],t[i+5]=s[5],t[i+6]=s[6],t[i+7]=s[7],t[i+8]=s[8],t[i+9]=s[9],t[i+10]=s[10],t[i+11]=s[11],t[i+12]=s[12],t[i+13]=s[13],t[i+14]=s[14],t[i+15]=s[15],t}};sf.prototype.isMatrix4=!0;let un=sf;const oo=new it,la=new un,lb=new it(0,0,0),ub=new it(1,1,1),Os=new it,pc=new it,Ci=new it,sx=new un,rx=new Lo;class Ws{constructor(t=0,i=0,s=0,l=Ws.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=i,this._z=s,this._order=l}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,i,s,l=this._order){return this._x=t,this._y=i,this._z=s,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,i=this._order,s=!0){const l=t.elements,c=l[0],h=l[4],d=l[8],m=l[1],p=l[5],_=l[9],g=l[2],v=l[6],y=l[10];switch(i){case"XYZ":this._y=Math.asin(Ie(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-_,y),this._z=Math.atan2(-h,c)):(this._x=Math.atan2(v,p),this._z=0);break;case"YXZ":this._x=Math.asin(-Ie(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(d,y),this._z=Math.atan2(m,p)):(this._y=Math.atan2(-g,c),this._z=0);break;case"ZXY":this._x=Math.asin(Ie(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(-g,y),this._z=Math.atan2(-h,p)):(this._y=0,this._z=Math.atan2(m,c));break;case"ZYX":this._y=Math.asin(-Ie(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(v,y),this._z=Math.atan2(m,c)):(this._x=0,this._z=Math.atan2(-h,p));break;case"YZX":this._z=Math.asin(Ie(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(-_,p),this._y=Math.atan2(-g,c)):(this._x=0,this._y=Math.atan2(d,y));break;case"XZY":this._z=Math.asin(-Ie(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(v,p),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-_,y),this._y=0);break;default:de("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(t,i,s){return sx.makeRotationFromQuaternion(t),this.setFromRotationMatrix(sx,i,s)}setFromVector3(t,i=this._order){return this.set(t.x,t.y,t.z,i)}reorder(t){return rx.setFromEuler(this),this.setFromQuaternion(rx,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],i=0){return t[i]=this._x,t[i+1]=this._y,t[i+2]=this._z,t[i+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ws.DEFAULT_ORDER="XYZ";class OS{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let cb=0;const ox=new it,lo=new Lo,ja=new un,mc=new it,Al=new it,fb=new it,hb=new Lo,lx=new it(1,0,0),ux=new it(0,1,0),cx=new it(0,0,1),fx={type:"added"},db={type:"removed"},uo={type:"childadded",child:null},qd={type:"childremoved",child:null};class In extends Sr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cb++}),this.uuid=No(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=In.DEFAULT_UP.clone();const t=new it,i=new Ws,s=new Lo,l=new it(1,1,1);function c(){s.setFromEuler(i,!1)}function h(){i.setFromQuaternion(s,void 0,!1)}i._onChange(c),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new un},normalMatrix:{value:new xe}}),this.matrix=new un,this.matrixWorld=new un,this.matrixAutoUpdate=In.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=In.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new OS,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,i){this.quaternion.setFromAxisAngle(t,i)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,i){return lo.setFromAxisAngle(t,i),this.quaternion.multiply(lo),this}rotateOnWorldAxis(t,i){return lo.setFromAxisAngle(t,i),this.quaternion.premultiply(lo),this}rotateX(t){return this.rotateOnAxis(lx,t)}rotateY(t){return this.rotateOnAxis(ux,t)}rotateZ(t){return this.rotateOnAxis(cx,t)}translateOnAxis(t,i){return ox.copy(t).applyQuaternion(this.quaternion),this.position.add(ox.multiplyScalar(i)),this}translateX(t){return this.translateOnAxis(lx,t)}translateY(t){return this.translateOnAxis(ux,t)}translateZ(t){return this.translateOnAxis(cx,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ja.copy(this.matrixWorld).invert())}lookAt(t,i,s){t.isVector3?mc.copy(t):mc.set(t,i,s);const l=this.parent;this.updateWorldMatrix(!0,!1),Al.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ja.lookAt(Al,mc,this.up):ja.lookAt(mc,Al,this.up),this.quaternion.setFromRotationMatrix(ja),l&&(ja.extractRotation(l.matrixWorld),lo.setFromRotationMatrix(ja),this.quaternion.premultiply(lo.invert()))}add(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return t===this?(Ye("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(fx),uo.child=t,this.dispatchEvent(uo),uo.child=null):Ye("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const i=this.children.indexOf(t);return i!==-1&&(t.parent=null,this.children.splice(i,1),t.dispatchEvent(db),qd.child=t,this.dispatchEvent(qd),qd.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ja.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ja.multiply(t.parent.matrixWorld)),t.applyMatrix4(ja),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(fx),uo.child=t,this.dispatchEvent(uo),uo.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,i){if(this[t]===i)return this;for(let s=0,l=this.children.length;s<l;s++){const h=this.children[s].getObjectByProperty(t,i);if(h!==void 0)return h}}getObjectsByProperty(t,i,s=[]){this[t]===i&&s.push(this);const l=this.children;for(let c=0,h=l.length;c<h;c++)l[c].getObjectsByProperty(t,i,s);return s}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Al,t,fb),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Al,hb,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return t.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverseVisible(t)}traverseAncestors(t){const i=this.parent;i!==null&&(t(i),i.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const i=t.x,s=t.y,l=t.z,c=this.matrix.elements;c[12]+=i-c[0]*i-c[4]*s-c[8]*l,c[13]+=s-c[1]*i-c[5]*s-c[9]*l,c[14]+=l-c[2]*i-c[6]*s-c[10]*l}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].updateMatrixWorld(t)}updateWorldMatrix(t,i,s=!1){const l=this.parent;if(t===!0&&l!==null&&l.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||s)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,s=!0),i===!0){const c=this.children;for(let h=0,d=c.length;h<d;h++)c[h].updateWorldMatrix(!1,!0,s)}}toJSON(t){const i=t===void 0||typeof t=="string",s={};i&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,l.name=this.name,l.castShadow=this.castShadow,l.receiveShadow=this.receiveShadow,l.visible=this.visible,l.frustumCulled=this.frustumCulled,l.renderOrder=this.renderOrder,l.static=this.static,l.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.pivot!==null&&(l.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(l.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(l.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),l.instanceInfo=this._instanceInfo.map(d=>({...d})),l.availableInstanceIds=this._availableInstanceIds.slice(),l.availableGeometryIds=this._availableGeometryIds.slice(),l.nextIndexStart=this._nextIndexStart,l.nextVertexStart=this._nextVertexStart,l.geometryCount=this._geometryCount,l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.matricesTexture=this._matricesTexture.toJSON(t),l.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(l.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(l.boundingBox=this.boundingBox.toJSON()));function c(d,m){return d[m.uuid]===void 0&&(d[m.uuid]=m.toJSON(t)),m.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(t.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const m=d.shapes;if(Array.isArray(m))for(let p=0,_=m.length;p<_;p++){const g=m[p];c(t.shapes,g)}else c(t.shapes,m)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(t.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let m=0,p=this.material.length;m<p;m++)d.push(c(t.materials,this.material[m]));l.material=d}else l.material=c(t.materials,this.material);if(this.children.length>0){l.children=[];for(let d=0;d<this.children.length;d++)l.children.push(this.children[d].toJSON(t).object)}if(this.animations.length>0){l.animations=[];for(let d=0;d<this.animations.length;d++){const m=this.animations[d];l.animations.push(c(t.animations,m))}}if(i){const d=h(t.geometries),m=h(t.materials),p=h(t.textures),_=h(t.images),g=h(t.shapes),v=h(t.skeletons),y=h(t.animations),T=h(t.nodes);d.length>0&&(s.geometries=d),m.length>0&&(s.materials=m),p.length>0&&(s.textures=p),_.length>0&&(s.images=_),g.length>0&&(s.shapes=g),v.length>0&&(s.skeletons=v),y.length>0&&(s.animations=y),T.length>0&&(s.nodes=T)}return s.object=l,s;function h(d){const m=[];for(const p in d){const _=d[p];delete _.metadata,m.push(_)}return m}}clone(t){return new this.constructor().copy(this,t)}copy(t,i=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),i===!0)for(let s=0;s<t.children.length;s++){const l=t.children[s];this.add(l.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}In.DEFAULT_UP=new it(0,1,0);In.DEFAULT_MATRIX_AUTO_UPDATE=!0;In.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class bn extends In{constructor(){super(),this.isGroup=!0,this.type="Group"}}const pb={type:"move"};class Yd{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new bn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new bn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new it,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new it),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new bn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new it,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new it,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const i=this._hand;if(i)for(const s of t.hand.values())this._getHandJoint(i,s)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,i,s){let l=null,c=null,h=null;const d=this._targetRay,m=this._grip,p=this._hand;if(t&&i.session.visibilityState!=="visible-blurred"){if(p&&t.hand){h=!0;for(const D of t.hand.values()){const S=i.getJointPose(D,s),M=this._getHandJoint(p,D);S!==null&&(M.matrix.fromArray(S.transform.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale),M.matrixWorldNeedsUpdate=!0,M.jointRadius=S.radius),M.visible=S!==null}const _=p.joints["index-finger-tip"],g=p.joints["thumb-tip"],v=_.position.distanceTo(g.position),y=.02,T=.005;p.inputState.pinching&&v>y+T?(p.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!p.inputState.pinching&&v<=y-T&&(p.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else m!==null&&t.gripSpace&&(c=i.getPose(t.gripSpace,s),c!==null&&(m.matrix.fromArray(c.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,c.linearVelocity?(m.hasLinearVelocity=!0,m.linearVelocity.copy(c.linearVelocity)):m.hasLinearVelocity=!1,c.angularVelocity?(m.hasAngularVelocity=!0,m.angularVelocity.copy(c.angularVelocity)):m.hasAngularVelocity=!1,m.eventsEnabled&&m.dispatchEvent({type:"gripUpdated",data:t,target:this})));d!==null&&(l=i.getPose(t.targetRaySpace,s),l===null&&c!==null&&(l=c),l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,l.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(l.linearVelocity)):d.hasLinearVelocity=!1,l.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(l.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(pb)))}return d!==null&&(d.visible=l!==null),m!==null&&(m.visible=c!==null),p!==null&&(p.visible=h!==null),this}_getHandJoint(t,i){if(t.joints[i.jointName]===void 0){const s=new bn;s.matrixAutoUpdate=!1,s.visible=!1,t.joints[i.jointName]=s,t.add(s)}return t.joints[i.jointName]}}const PS={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ps={h:0,s:0,l:0},gc={h:0,s:0,l:0};function Zd(o,t,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(t-o)*6*i:i<1/2?t:i<2/3?o+(t-o)*6*(2/3-i):o}class Ae{constructor(t,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,i,s)}set(t,i,s){if(i===void 0&&s===void 0){const l=t;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(t,i,s);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,i=ti){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Be.colorSpaceToWorking(this,i),this}setRGB(t,i,s,l=Be.workingColorSpace){return this.r=t,this.g=i,this.b=s,Be.colorSpaceToWorking(this,l),this}setHSL(t,i,s,l=Be.workingColorSpace){if(t=Sm(t,1),i=Ie(i,0,1),s=Ie(s,0,1),i===0)this.r=this.g=this.b=s;else{const c=s<=.5?s*(1+i):s+i-s*i,h=2*s-c;this.r=Zd(h,c,t+1/3),this.g=Zd(h,c,t),this.b=Zd(h,c,t-1/3)}return Be.colorSpaceToWorking(this,l),this}setStyle(t,i=ti){function s(c){c!==void 0&&parseFloat(c)<1&&de("Color: Alpha component of "+t+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(t)){let c;const h=l[1],d=l[2];switch(h){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(100,parseFloat(c[1]))/100,Math.min(100,parseFloat(c[2]))/100,Math.min(100,parseFloat(c[3]))/100,i);break;case"hsl":case"hsla":if(c=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:de("Color: Unknown color model "+t)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(t)){const c=l[1],h=c.length;if(h===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(c,16),i);de("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,i);return this}setColorName(t,i=ti){const s=PS[t.toLowerCase()];return s!==void 0?this.setHex(s,i):de("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=rs(t.r),this.g=rs(t.g),this.b=rs(t.b),this}copyLinearToSRGB(t){return this.r=To(t.r),this.g=To(t.g),this.b=To(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ti){return Be.workingToColorSpace($n.copy(this),t),Math.round(Ie($n.r*255,0,255))*65536+Math.round(Ie($n.g*255,0,255))*256+Math.round(Ie($n.b*255,0,255))}getHexString(t=ti){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,i=Be.workingColorSpace){Be.workingToColorSpace($n.copy(this),i);const s=$n.r,l=$n.g,c=$n.b,h=Math.max(s,l,c),d=Math.min(s,l,c);let m,p;const _=(d+h)/2;if(d===h)m=0,p=0;else{const g=h-d;switch(p=_<=.5?g/(h+d):g/(2-h-d),h){case s:m=(l-c)/g+(l<c?6:0);break;case l:m=(c-s)/g+2;break;case c:m=(s-l)/g+4;break}m/=6}return t.h=m,t.s=p,t.l=_,t}getRGB(t,i=Be.workingColorSpace){return Be.workingToColorSpace($n.copy(this),i),t.r=$n.r,t.g=$n.g,t.b=$n.b,t}getStyle(t=ti){Be.workingToColorSpace($n.copy(this),t);const i=$n.r,s=$n.g,l=$n.b;return t!==ti?`color(${t} ${i.toFixed(3)} ${s.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(l*255)})`}offsetHSL(t,i,s){return this.getHSL(Ps),this.setHSL(Ps.h+t,Ps.s+i,Ps.l+s)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,i){return this.r=t.r+i.r,this.g=t.g+i.g,this.b=t.b+i.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,i){return this.r+=(t.r-this.r)*i,this.g+=(t.g-this.g)*i,this.b+=(t.b-this.b)*i,this}lerpColors(t,i,s){return this.r=t.r+(i.r-t.r)*s,this.g=t.g+(i.g-t.g)*s,this.b=t.b+(i.b-t.b)*s,this}lerpHSL(t,i){this.getHSL(Ps),t.getHSL(gc);const s=Bl(Ps.h,gc.h,i),l=Bl(Ps.s,gc.s,i),c=Bl(Ps.l,gc.l,i);return this.setHSL(s,l,c),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const i=this.r,s=this.g,l=this.b,c=t.elements;return this.r=c[0]*i+c[3]*s+c[6]*l,this.g=c[1]*i+c[4]*s+c[7]*l,this.b=c[2]*i+c[5]*s+c[8]*l,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,i=0){return this.r=t[i],this.g=t[i+1],this.b=t[i+2],this}toArray(t=[],i=0){return t[i]=this.r,t[i+1]=this.g,t[i+2]=this.b,t}fromBufferAttribute(t,i){return this.r=t.getX(i),this.g=t.getY(i),this.b=t.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const $n=new Ae;Ae.NAMES=PS;class Em{constructor(t,i=1,s=1e3){this.isFog=!0,this.name="",this.color=new Ae(t),this.near=i,this.far=s}clone(){return new Em(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Tm extends In{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ws,this.environmentIntensity=1,this.environmentRotation=new Ws,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,i){return super.copy(t,i),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const i=super.toJSON(t);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),i.object.backgroundBlurriness=this.backgroundBlurriness,i.object.backgroundIntensity=this.backgroundIntensity,i.object.backgroundRotation=this.backgroundRotation.toArray(),i.object.environmentIntensity=this.environmentIntensity,i.object.environmentRotation=this.environmentRotation.toArray(),i}}const ua=new it,$a=new it,Kd=new it,ts=new it,co=new it,fo=new it,hx=new it,Qd=new it,Jd=new it,jd=new it,$d=new xn,tp=new xn,ep=new xn;class Qi{constructor(t=new it,i=new it,s=new it){this.a=t,this.b=i,this.c=s}static getNormal(t,i,s,l){l.subVectors(s,i),ua.subVectors(t,i),l.cross(ua);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(t,i,s,l,c){ua.subVectors(l,i),$a.subVectors(s,i),Kd.subVectors(t,i);const h=ua.dot(ua),d=ua.dot($a),m=ua.dot(Kd),p=$a.dot($a),_=$a.dot(Kd),g=h*p-d*d;if(g===0)return c.set(0,0,0),null;const v=1/g,y=(p*m-d*_)*v,T=(h*_-d*m)*v;return c.set(1-y-T,T,y)}static containsPoint(t,i,s,l){return this.getBarycoord(t,i,s,l,ts)===null?!1:ts.x>=0&&ts.y>=0&&ts.x+ts.y<=1}static getInterpolation(t,i,s,l,c,h,d,m){return this.getBarycoord(t,i,s,l,ts)===null?(m.x=0,m.y=0,"z"in m&&(m.z=0),"w"in m&&(m.w=0),null):(m.setScalar(0),m.addScaledVector(c,ts.x),m.addScaledVector(h,ts.y),m.addScaledVector(d,ts.z),m)}static getInterpolatedAttribute(t,i,s,l,c,h){return $d.setScalar(0),tp.setScalar(0),ep.setScalar(0),$d.fromBufferAttribute(t,i),tp.fromBufferAttribute(t,s),ep.fromBufferAttribute(t,l),h.setScalar(0),h.addScaledVector($d,c.x),h.addScaledVector(tp,c.y),h.addScaledVector(ep,c.z),h}static isFrontFacing(t,i,s,l){return ua.subVectors(s,i),$a.subVectors(t,i),ua.cross($a).dot(l)<0}set(t,i,s){return this.a.copy(t),this.b.copy(i),this.c.copy(s),this}setFromPointsAndIndices(t,i,s,l){return this.a.copy(t[i]),this.b.copy(t[s]),this.c.copy(t[l]),this}setFromAttributeAndIndices(t,i,s,l){return this.a.fromBufferAttribute(t,i),this.b.fromBufferAttribute(t,s),this.c.fromBufferAttribute(t,l),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ua.subVectors(this.c,this.b),$a.subVectors(this.a,this.b),ua.cross($a).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Qi.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,i){return Qi.getBarycoord(t,this.a,this.b,this.c,i)}getInterpolation(t,i,s,l,c){return Qi.getInterpolation(t,this.a,this.b,this.c,i,s,l,c)}containsPoint(t){return Qi.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Qi.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,i){const s=this.a,l=this.b,c=this.c;let h,d;co.subVectors(l,s),fo.subVectors(c,s),Qd.subVectors(t,s);const m=co.dot(Qd),p=fo.dot(Qd);if(m<=0&&p<=0)return i.copy(s);Jd.subVectors(t,l);const _=co.dot(Jd),g=fo.dot(Jd);if(_>=0&&g<=_)return i.copy(l);const v=m*g-_*p;if(v<=0&&m>=0&&_<=0&&m-_>0)return h=m/(m-_),i.copy(s).addScaledVector(co,h);jd.subVectors(t,c);const y=co.dot(jd),T=fo.dot(jd);if(T>=0&&y<=T)return i.copy(c);const D=y*p-m*T;if(D<=0&&p>=0&&T<=0)return d=p/(p-T),i.copy(s).addScaledVector(fo,d);const S=_*T-y*g;if(S<=0&&g-_>=0&&y-T>=0)return hx.subVectors(c,l),d=(g-_)/(g-_+(y-T)),i.copy(l).addScaledVector(hx,d);const M=1/(S+D+v);return h=D*M,d=v*M,i.copy(s).addScaledVector(co,h).addScaledVector(fo,d)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class os{constructor(t=new it(1/0,1/0,1/0),i=new it(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=i}set(t,i){return this.min.copy(t),this.max.copy(i),this}setFromArray(t){this.makeEmpty();for(let i=0,s=t.length;i<s;i+=3)this.expandByPoint(ca.fromArray(t,i));return this}setFromBufferAttribute(t){this.makeEmpty();for(let i=0,s=t.count;i<s;i++)this.expandByPoint(ca.fromBufferAttribute(t,i));return this}setFromPoints(t){this.makeEmpty();for(let i=0,s=t.length;i<s;i++)this.expandByPoint(t[i]);return this}setFromCenterAndSize(t,i){const s=ca.copy(i).multiplyScalar(.5);return this.min.copy(t).sub(s),this.max.copy(t).add(s),this}setFromObject(t,i=!1){return this.makeEmpty(),this.expandByObject(t,i)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,i=!1){t.updateWorldMatrix(!1,!1);const s=t.geometry;if(s!==void 0){const c=s.getAttribute("position");if(i===!0&&c!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let h=0,d=c.count;h<d;h++)t.isMesh===!0?t.getVertexPosition(h,ca):ca.fromBufferAttribute(c,h),ca.applyMatrix4(t.matrixWorld),this.expandByPoint(ca);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),_c.copy(t.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),_c.copy(s.boundingBox)),_c.applyMatrix4(t.matrixWorld),this.union(_c)}const l=t.children;for(let c=0,h=l.length;c<h;c++)this.expandByObject(l[c],i);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,i){return i.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ca),ca.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let i,s;return t.normal.x>0?(i=t.normal.x*this.min.x,s=t.normal.x*this.max.x):(i=t.normal.x*this.max.x,s=t.normal.x*this.min.x),t.normal.y>0?(i+=t.normal.y*this.min.y,s+=t.normal.y*this.max.y):(i+=t.normal.y*this.max.y,s+=t.normal.y*this.min.y),t.normal.z>0?(i+=t.normal.z*this.min.z,s+=t.normal.z*this.max.z):(i+=t.normal.z*this.max.z,s+=t.normal.z*this.min.z),i<=-t.constant&&s>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Rl),vc.subVectors(this.max,Rl),ho.subVectors(t.a,Rl),po.subVectors(t.b,Rl),mo.subVectors(t.c,Rl),Is.subVectors(po,ho),zs.subVectors(mo,po),dr.subVectors(ho,mo);let i=[0,-Is.z,Is.y,0,-zs.z,zs.y,0,-dr.z,dr.y,Is.z,0,-Is.x,zs.z,0,-zs.x,dr.z,0,-dr.x,-Is.y,Is.x,0,-zs.y,zs.x,0,-dr.y,dr.x,0];return!np(i,ho,po,mo,vc)||(i=[1,0,0,0,1,0,0,0,1],!np(i,ho,po,mo,vc))?!1:(xc.crossVectors(Is,zs),i=[xc.x,xc.y,xc.z],np(i,ho,po,mo,vc))}clampPoint(t,i){return i.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ca).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ca).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(es[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),es[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),es[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),es[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),es[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),es[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),es[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),es[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(es),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const es=[new it,new it,new it,new it,new it,new it,new it,new it],ca=new it,_c=new os,ho=new it,po=new it,mo=new it,Is=new it,zs=new it,dr=new it,Rl=new it,vc=new it,xc=new it,pr=new it;function np(o,t,i,s,l){for(let c=0,h=o.length-3;c<=h;c+=3){pr.fromArray(o,c);const d=l.x*Math.abs(pr.x)+l.y*Math.abs(pr.y)+l.z*Math.abs(pr.z),m=t.dot(pr),p=i.dot(pr),_=s.dot(pr);if(Math.max(-Math.max(m,p,_),Math.min(m,p,_))>d)return!1}return!0}const Un=new it,Sc=new Ge;let mb=0;class Ji extends Sr{constructor(t,i,s=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mb++}),this.name="",this.array=t,this.itemSize=i,this.count=t!==void 0?t.length/i:0,this.normalized=s,this.usage=OT,this.updateRanges=[],this.gpuType=ha,this.version=0,this._normalizationScale=t!==void 0?Mm(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,i){this.updateRanges.push({start:t,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,i,s){t*=this.itemSize,s*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[t+l]=i.array[s+l];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let i=0,s=this.count;i<s;i++)Sc.fromBufferAttribute(this,i),Sc.applyMatrix3(t),this.setXY(i,Sc.x,Sc.y);else if(this.itemSize===3)for(let i=0,s=this.count;i<s;i++)Un.fromBufferAttribute(this,i),Un.applyMatrix3(t),this.setXYZ(i,Un.x,Un.y,Un.z);return this}applyMatrix4(t){for(let i=0,s=this.count;i<s;i++)Un.fromBufferAttribute(this,i),Un.applyMatrix4(t),this.setXYZ(i,Un.x,Un.y,Un.z);return this}applyNormalMatrix(t){for(let i=0,s=this.count;i<s;i++)Un.fromBufferAttribute(this,i),Un.applyNormalMatrix(t),this.setXYZ(i,Un.x,Un.y,Un.z);return this}transformDirection(t){for(let i=0,s=this.count;i<s;i++)Un.fromBufferAttribute(this,i),Un.transformDirection(t),this.setXYZ(i,Un.x,Un.y,Un.z);return this}set(t,i=0){return this.array.set(t,i),this}getComponent(t,i){let s=this.array[t*this.itemSize+i];return this.normalized&&(s=this._denormalize(s)),s}setComponent(t,i,s){return this.normalized&&(s=this._normalize(s)),this.array[t*this.itemSize+i]=s,this}getX(t){let i=this.array[t*this.itemSize];return this.normalized&&(i=this._denormalize(i)),i}setX(t,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize]=i,this}getY(t){let i=this.array[t*this.itemSize+1];return this.normalized&&(i=this._denormalize(i)),i}setY(t,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+1]=i,this}getZ(t){let i=this.array[t*this.itemSize+2];return this.normalized&&(i=this._denormalize(i)),i}setZ(t,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+2]=i,this}getW(t){let i=this.array[t*this.itemSize+3];return this.normalized&&(i=this._denormalize(i)),i}setW(t,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+3]=i,this}setXY(t,i,s){return t*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=i,this.array[t+1]=s,this}setXYZ(t,i,s,l){return t*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s),l=this._normalize(l)),this.array[t+0]=i,this.array[t+1]=s,this.array[t+2]=l,this}setXYZW(t,i,s,l,c){return t*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s),l=this._normalize(l),c=this._normalize(c)),this.array[t+0]=i,this.array[t+1]=s,this.array[t+2]=l,this.array[t+3]=c,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const i=this._normalizationScale;return i!==void 0?Math.max(t/i,-1):NS(t,this.array)}_normalize(t){const i=this._normalizationScale;return i!==void 0?Math.round(t*i):LS(t,this.array)}}class IS extends Ji{constructor(t,i,s){super(new Uint16Array(t),i,s)}}class zS extends Ji{constructor(t,i,s){super(new Uint32Array(t),i,s)}}class Ui extends Ji{constructor(t,i,s){super(new Float32Array(t),i,s)}}const gb=new os,wl=new it,ip=new it;class Uo{constructor(t=new it,i=-1){this.isSphere=!0,this.center=t,this.radius=i}set(t,i){return this.center.copy(t),this.radius=i,this}setFromPoints(t,i){const s=this.center;i!==void 0?s.copy(i):gb.setFromPoints(t).getCenter(s);let l=0;for(let c=0,h=t.length;c<h;c++)l=Math.max(l,s.distanceToSquared(t[c]));return this.radius=Math.sqrt(l),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const i=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=i*i}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,i){const s=this.center.distanceToSquared(t);return i.copy(t),s>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;wl.subVectors(t,this.center);const i=wl.lengthSq();if(i>this.radius*this.radius){const s=Math.sqrt(i),l=(s-this.radius)*.5;this.center.addScaledVector(wl,l/s),this.radius+=l}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ip.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(wl.copy(t.center).add(ip)),this.expandByPoint(wl.copy(t.center).sub(ip))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let _b=0;const Yi=new un,ap=new In,go=new it,Di=new os,Cl=new os,kn=new it;class Pa extends Sr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_b++}),this.uuid=No(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(IT(t)?zS:IS)(t,1):this.index=t,this}setIndirect(t,i=0){return this.indirect=t,this.indirectOffset=i,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,i){return this.attributes[t]=i,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,i,s=0){this.groups.push({start:t,count:i,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(t,i){this.drawRange.start=t,this.drawRange.count=i}applyMatrix4(t){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(t),i.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const c=new xe().getNormalMatrix(t);s.applyNormalMatrix(c),s.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(t),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Yi.makeRotationFromQuaternion(t),this.applyMatrix4(Yi),this}rotateX(t){return Yi.makeRotationX(t),this.applyMatrix4(Yi),this}rotateY(t){return Yi.makeRotationY(t),this.applyMatrix4(Yi),this}rotateZ(t){return Yi.makeRotationZ(t),this.applyMatrix4(Yi),this}translate(t,i,s){return Yi.makeTranslation(t,i,s),this.applyMatrix4(Yi),this}scale(t,i,s){return Yi.makeScale(t,i,s),this.applyMatrix4(Yi),this}lookAt(t){return ap.lookAt(t),ap.updateMatrix(),this.applyMatrix4(ap.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(go).negate(),this.translate(go.x,go.y,go.z),this}setFromPoints(t){const i=this.getAttribute("position");if(i===void 0){const s=[];for(let l=0,c=t.length;l<c;l++){const h=t[l];s.push(h.x,h.y,h.z||0)}this.setAttribute("position",new Ui(s,3))}else{const s=Math.min(t.length,i.count);for(let l=0;l<s;l++){const c=t[l];i.setXYZ(l,c.x,c.y,c.z||0)}t.length>i.count&&de("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new os);const t=this.attributes.position,i=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new it(-1/0,-1/0,-1/0),new it(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),i)for(let s=0,l=i.length;s<l;s++){const c=i[s];Di.setFromBufferAttribute(c),this.morphTargetsRelative?(kn.addVectors(this.boundingBox.min,Di.min),this.boundingBox.expandByPoint(kn),kn.addVectors(this.boundingBox.max,Di.max),this.boundingBox.expandByPoint(kn)):(this.boundingBox.expandByPoint(Di.min),this.boundingBox.expandByPoint(Di.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Uo);const t=this.attributes.position,i=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new it,1/0);return}if(t){const s=this.boundingSphere.center;if(Di.setFromBufferAttribute(t),i)for(let c=0,h=i.length;c<h;c++){const d=i[c];Cl.setFromBufferAttribute(d),this.morphTargetsRelative?(kn.addVectors(Di.min,Cl.min),Di.expandByPoint(kn),kn.addVectors(Di.max,Cl.max),Di.expandByPoint(kn)):(Di.expandByPoint(Cl.min),Di.expandByPoint(Cl.max))}Di.getCenter(s);let l=0;for(let c=0,h=t.count;c<h;c++)kn.fromBufferAttribute(t,c),l=Math.max(l,s.distanceToSquared(kn));if(i)for(let c=0,h=i.length;c<h;c++){const d=i[c],m=this.morphTargetsRelative;for(let p=0,_=d.count;p<_;p++)kn.fromBufferAttribute(d,p),m&&(go.fromBufferAttribute(t,p),kn.add(go)),l=Math.max(l,s.distanceToSquared(kn))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&Ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,i=this.attributes;if(t===null||i.position===void 0||i.normal===void 0||i.uv===void 0){Ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=i.position,l=i.normal,c=i.uv;let h=this.getAttribute("tangent");(h===void 0||h.count!==s.count)&&(h=new Ji(new Float32Array(4*s.count),4),this.setAttribute("tangent",h));const d=[],m=[],p=new Uint8Array(s.count);for(let Y=0;Y<s.count;Y++)d[Y]=new it,m[Y]=new it;const _=new it,g=new it,v=new it,y=new Ge,T=new Ge,D=new Ge,S=new it,M=new it;function N(Y,H,W){p[Y]=p[H]=p[W]=1,_.fromBufferAttribute(s,Y),g.fromBufferAttribute(s,H),v.fromBufferAttribute(s,W),y.fromBufferAttribute(c,Y),T.fromBufferAttribute(c,H),D.fromBufferAttribute(c,W),g.sub(_),v.sub(_),T.sub(y),D.sub(y);const $=1/(T.x*D.y-D.x*T.y);isFinite($)&&(S.copy(g).multiplyScalar(D.y).addScaledVector(v,-T.y).multiplyScalar($),M.copy(v).multiplyScalar(T.x).addScaledVector(g,-D.x).multiplyScalar($),d[Y].add(S),d[H].add(S),d[W].add(S),m[Y].add(M),m[H].add(M),m[W].add(M))}let C=this.groups;C.length===0&&(C=[{start:0,count:t.count}]);for(let Y=0,H=C.length;Y<H;++Y){const W=C[Y],$=W.start,lt=W.count;for(let G=$,et=$+lt;G<et;G+=3)N(t.getX(G+0),t.getX(G+1),t.getX(G+2))}const U=new it,z=new it,I=new it,E=new it;function A(Y){I.fromBufferAttribute(l,Y),E.copy(I);const H=d[Y];U.copy(H),U.sub(I.multiplyScalar(I.dot(H))).normalize(),z.crossVectors(E,H);const $=z.dot(m[Y])<0?-1:1;h.setXYZW(Y,U.x,U.y,U.z,$)}for(let Y=0,H=s.count;Y<H;++Y)p[Y]&&A(Y);this._transformed=!0}computeVertexNormals(){const t=this.index,i=this.getAttribute("position");if(i!==void 0){let s=this.getAttribute("normal");if(s===void 0||s.count!==i.count)s=new Ji(new Float32Array(i.count*3),3),this.setAttribute("normal",s);else for(let v=0,y=s.count;v<y;v++)s.setXYZ(v,0,0,0);const l=new it,c=new it,h=new it,d=new it,m=new it,p=new it,_=new it,g=new it;if(t)for(let v=0,y=t.count;v<y;v+=3){const T=t.getX(v+0),D=t.getX(v+1),S=t.getX(v+2);l.fromBufferAttribute(i,T),c.fromBufferAttribute(i,D),h.fromBufferAttribute(i,S),_.subVectors(h,c),g.subVectors(l,c),_.cross(g),d.fromBufferAttribute(s,T),m.fromBufferAttribute(s,D),p.fromBufferAttribute(s,S),d.add(_),m.add(_),p.add(_),s.setXYZ(T,d.x,d.y,d.z),s.setXYZ(D,m.x,m.y,m.z),s.setXYZ(S,p.x,p.y,p.z)}else for(let v=0,y=i.count;v<y;v+=3)l.fromBufferAttribute(i,v+0),c.fromBufferAttribute(i,v+1),h.fromBufferAttribute(i,v+2),_.subVectors(h,c),g.subVectors(l,c),_.cross(g),s.setXYZ(v+0,_.x,_.y,_.z),s.setXYZ(v+1,_.x,_.y,_.z),s.setXYZ(v+2,_.x,_.y,_.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let i=0,s=t.count;i<s;i++)kn.fromBufferAttribute(t,i),kn.normalize(),t.setXYZ(i,kn.x,kn.y,kn.z)}toNonIndexed(){function t(d,m){const p=d.array,_=d.itemSize,g=d.normalized,v=new p.constructor(m.length*_);let y=0,T=0;for(let D=0,S=m.length;D<S;D++){d.isInterleavedBufferAttribute?y=m[D]*d.data.stride+d.offset:y=m[D]*_;for(let M=0;M<_;M++)v[T++]=p[y++]}return new Ji(v,_,g)}if(this.index===null)return de("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new Pa,s=this.index.array,l=this.attributes;for(const d in l){const m=l[d],p=t(m,s);i.setAttribute(d,p)}const c=this.morphAttributes;for(const d in c){const m=[],p=c[d];for(let _=0,g=p.length;_<g;_++){const v=p[_],y=t(v,s);m.push(y)}i.morphAttributes[d]=m}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,m=h.length;d<m;d++){const p=h[d];i.addGroup(p.start,p.count,p.materialIndex)}return i}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const m=this.parameters;for(const p in m)m[p]!==void 0&&(t[p]=m[p]);return t}t.data={attributes:{}};const i=this.index;i!==null&&(t.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const s=this.attributes;for(const m in s){const p=s[m];t.data.attributes[m]=p.toJSON(t.data)}const l={};let c=!1;for(const m in this.morphAttributes){const p=this.morphAttributes[m],_=[];for(let g=0,v=p.length;g<v;g++){const y=p[g];_.push(y.toJSON(t.data))}_.length>0&&(l[m]=_,c=!0)}c&&(t.data.morphAttributes=l,t.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(t.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(t.data.boundingSphere=d.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=t.name;const s=t.index;s!==null&&this.setIndex(s.clone());const l=t.attributes;for(const p in l){const _=l[p];this.setAttribute(p,_.clone(i))}const c=t.morphAttributes;for(const p in c){const _=[],g=c[p];for(let v=0,y=g.length;v<y;v++)_.push(g[v].clone(i));this.morphAttributes[p]=_}this.morphTargetsRelative=t.morphTargetsRelative;const h=t.groups;for(let p=0,_=h.length;p<_;p++){const g=h[p];this.addGroup(g.start,g.count,g.materialIndex)}const d=t.boundingBox;d!==null&&(this.boundingBox=d.clone());const m=t.boundingSphere;return m!==null&&(this.boundingSphere=m.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const sp=new it,vb=new it,xb=new xe;class Fs{constructor(t=new it(1,0,0),i=0){this.isPlane=!0,this.normal=t,this.constant=i}set(t,i){return this.normal.copy(t),this.constant=i,this}setComponents(t,i,s,l){return this.normal.set(t,i,s),this.constant=l,this}setFromNormalAndCoplanarPoint(t,i){return this.normal.copy(t),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(t,i,s){const l=sp.subVectors(s,i).cross(vb.subVectors(t,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,i){return i.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,i,s=!0){const l=t.delta(sp),c=this.normal.dot(l);if(c===0)return this.distanceToPoint(t.start)===0?i.copy(t.start):null;const h=-(t.start.dot(this.normal)+this.constant)/c;return s===!0&&(h<0||h>1)?null:i.copy(t.start).addScaledVector(l,h)}intersectsLine(t){const i=this.distanceToPoint(t.start),s=this.distanceToPoint(t.end);return i<0&&s>0||s<0&&i>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,i){const s=i||xb.getNormalMatrix(t),l=this.coplanarPoint(sp).applyMatrix4(t),c=this.normal.applyMatrix3(s).normalize();return this.constant=-l.dot(c),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let Sb=0;class Oo extends Sr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sb++}),this.uuid=No(),this.name="",this.type="Material",this.blending=zl,this.side=ks,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cS,this.blendDst=fS,this.blendEquation=Mo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=Fl,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wT,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Gd,this.stencilZFail=Gd,this.stencilZPass=Gd,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const i in t){const s=t[i];if(s===void 0){de(`Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){de(`Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(s):l&&l.isVector2&&s&&s.isVector2||l&&l.isEuler&&s&&s.isEuler||l&&l.isVector3&&s&&s.isVector3?l.copy(s):this[i]=s}}toJSON(t){const i=t===void 0||typeof t=="string";i&&(t={textures:{},images:{}});const s={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,s.blending=this.blending,s.side=this.side,s.shadowSide=this.shadowSide,s.vertexColors=this.vertexColors,s.opacity=this.opacity,s.transparent=this.transparent,s.blendSrc=this.blendSrc,s.blendDst=this.blendDst,s.blendEquation=this.blendEquation,s.blendSrcAlpha=this.blendSrcAlpha,s.blendDstAlpha=this.blendDstAlpha,s.blendEquationAlpha=this.blendEquationAlpha,s.blendColor=this.blendColor.getHex(),s.blendAlpha=this.blendAlpha,s.depthFunc=this.depthFunc,s.depthTest=this.depthTest,s.depthWrite=this.depthWrite,s.colorWrite=this.colorWrite,s.clipIntersection=this.clipIntersection,s.clipShadows=this.clipShadows,s.stencilWriteMask=this.stencilWriteMask,s.stencilFunc=this.stencilFunc,s.stencilRef=this.stencilRef,s.stencilFuncMask=this.stencilFuncMask,s.stencilFail=this.stencilFail,s.stencilZFail=this.stencilZFail,s.stencilZPass=this.stencilZPass,s.stencilWrite=this.stencilWrite,s.polygonOffset=this.polygonOffset,s.polygonOffsetFactor=this.polygonOffsetFactor,s.polygonOffsetUnits=this.polygonOffsetUnits,s.dithering=this.dithering,s.alphaTest=this.alphaTest,s.alphaHash=this.alphaHash,s.alphaToCoverage=this.alphaToCoverage,s.premultipliedAlpha=this.premultipliedAlpha,s.forceSinglePass=this.forceSinglePass,s.allowOverride=this.allowOverride,s.visible=this.visible,s.toneMapped=this.toneMapped,s.name=this.name,this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(s.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(s.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(s.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(s.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(s.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(s.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(s.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(t).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(t).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(t).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(t).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(t).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(s.clippingPlanes=this.clippingPlanes.map(c=>c.toJSON())),this.rotation!==void 0&&(s.rotation=this.rotation),this.depthPacking!==void 0&&(s.depthPacking=this.depthPacking),this.linewidth!==void 0&&(s.linewidth=this.linewidth),this.linecap!==void 0&&(s.linecap=this.linecap),this.linejoin!==void 0&&(s.linejoin=this.linejoin),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.wireframe!==void 0&&(s.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(s.flatShading=this.flatShading),this.fog!==void 0&&(s.fog=this.fog),Object.keys(this.userData).length>0&&(s.userData=this.userData);function l(c){const h=[];for(const d in c){const m=c[d];delete m.metadata,h.push(m)}return h}if(i){const c=l(t.textures),h=l(t.images);c.length>0&&(s.textures=c),h.length>0&&(s.images=h)}return s}fromJSON(t,i){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ae().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(s=>new Fs().fromJSON(s))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=i[t.map]||null),t.matcap!==void 0&&(this.matcap=i[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=i[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=i[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=i[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let s=t.normalScale;Array.isArray(s)===!1&&(s=[s,s]),this.normalScale=new Ge().fromArray(s)}return t.displacementMap!==void 0&&(this.displacementMap=i[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=i[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=i[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=i[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=i[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=i[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=i[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=i[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=i[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=i[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=i[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=i[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=i[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=i[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ge().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=i[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=i[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=i[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=i[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=i[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=i[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=i[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=i[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const i=t.clippingPlanes;let s=null;if(i!==null){const l=i.length;s=new Array(l);for(let c=0;c!==l;++c)s[c]=i[c].clone()}return this.clippingPlanes=s,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const ns=new it,rp=new it,Mc=new it,yc=new it;class rf{constructor(t=new it,i=new it(0,0,-1)){this.origin=t,this.direction=i}set(t,i){return this.origin.copy(t),this.direction.copy(i),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,i){return i.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ns)),this}closestPointToPoint(t,i){i.subVectors(t,this.origin);const s=i.dot(this.direction);return s<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const i=ns.subVectors(t,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(t):(ns.copy(this.origin).addScaledVector(this.direction,i),ns.distanceToSquared(t))}distanceSqToSegment(t,i,s,l){rp.copy(t).add(i).multiplyScalar(.5),Mc.copy(i).sub(t).normalize(),yc.copy(this.origin).sub(rp);const c=t.distanceTo(i)*.5,h=-this.direction.dot(Mc),d=yc.dot(this.direction),m=-yc.dot(Mc),p=yc.lengthSq(),_=Math.abs(1-h*h);let g,v,y,T;if(_>0)if(g=h*m-d,v=h*d-m,T=c*_,g>=0)if(v>=-T)if(v<=T){const D=1/_;g*=D,v*=D,y=g*(g+h*v+2*d)+v*(h*g+v+2*m)+p}else v=c,g=Math.max(0,-(h*v+d)),y=-g*g+v*(v+2*m)+p;else v=-c,g=Math.max(0,-(h*v+d)),y=-g*g+v*(v+2*m)+p;else v<=-T?(g=Math.max(0,-(-h*c+d)),v=g>0?-c:Math.min(Math.max(-c,-m),c),y=-g*g+v*(v+2*m)+p):v<=T?(g=0,v=Math.min(Math.max(-c,-m),c),y=v*(v+2*m)+p):(g=Math.max(0,-(h*c+d)),v=g>0?c:Math.min(Math.max(-c,-m),c),y=-g*g+v*(v+2*m)+p);else v=h>0?-c:c,g=Math.max(0,-(h*v+d)),y=-g*g+v*(v+2*m)+p;return s&&s.copy(this.origin).addScaledVector(this.direction,g),l&&l.copy(rp).addScaledVector(Mc,v),y}intersectSphere(t,i){if(t.radius<0)return null;ns.subVectors(t.center,this.origin);const s=ns.dot(this.direction),l=ns.dot(ns)-s*s,c=t.radius*t.radius;if(l>c)return null;const h=Math.sqrt(c-l),d=s-h,m=s+h;return m<0?null:d<0?this.at(m,i):this.at(d,i)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const i=t.normal.dot(this.direction);if(i===0)return t.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(t.normal)+t.constant)/i;return s>=0?s:null}intersectPlane(t,i){const s=this.distanceToPlane(t);return s===null?null:this.at(s,i)}intersectsPlane(t){const i=t.distanceToPoint(this.origin);return i===0||t.normal.dot(this.direction)*i<0}intersectBox(t,i){let s,l,c,h,d,m;const p=1/this.direction.x,_=1/this.direction.y,g=1/this.direction.z,v=this.origin;return p>=0?(s=(t.min.x-v.x)*p,l=(t.max.x-v.x)*p):(s=(t.max.x-v.x)*p,l=(t.min.x-v.x)*p),_>=0?(c=(t.min.y-v.y)*_,h=(t.max.y-v.y)*_):(c=(t.max.y-v.y)*_,h=(t.min.y-v.y)*_),s>h||c>l||((c>s||isNaN(s))&&(s=c),(h<l||isNaN(l))&&(l=h),g>=0?(d=(t.min.z-v.z)*g,m=(t.max.z-v.z)*g):(d=(t.max.z-v.z)*g,m=(t.min.z-v.z)*g),s>m||d>l)||((d>s||s!==s)&&(s=d),(m<l||l!==l)&&(l=m),l<0)?null:this.at(s>=0?s:l,i)}intersectsBox(t){return this.intersectBox(t,ns)!==null}intersectTriangle(t,i,s,l,c){const h=this.origin,d=this.direction,m=d.x,p=d.y,_=d.z,g=t.x-h.x,v=t.y-h.y,y=t.z-h.z,T=i.x-h.x,D=i.y-h.y,S=i.z-h.z,M=s.x-h.x,N=s.y-h.y,C=s.z-h.z,U=Math.abs(m),z=Math.abs(p),I=Math.abs(_);let E,A,Y,H,W,$,lt,G,et,q,k,ft;if(U>=z&&U>=I?(Y=m,$=g,et=T,ft=M,m>=0?(E=p,A=_,H=v,W=y,lt=D,G=S,q=N,k=C):(E=_,A=p,H=y,W=v,lt=S,G=D,q=C,k=N)):z>=I?(Y=p,$=v,et=D,ft=N,p>=0?(E=_,A=m,H=y,W=g,lt=S,G=T,q=C,k=M):(E=m,A=_,H=g,W=y,lt=T,G=S,q=M,k=C)):(Y=_,$=y,et=S,ft=C,_>=0?(E=m,A=p,H=g,W=v,lt=T,G=D,q=M,k=N):(E=p,A=m,H=v,W=g,lt=D,G=T,q=N,k=M)),Y===0)return null;const at=E/Y,ht=A/Y,St=1/Y,Kt=H-at*$,le=W-ht*$,L=lt-at*et,tt=G-ht*et,vt=q-at*ft,Tt=k-ht*ft,yt=vt*tt-Tt*L,qt=Kt*Tt-le*vt,ue=L*le-tt*Kt;if(l){if(yt<0||qt<0||ue<0)return null}else if((yt<0||qt<0||ue<0)&&(yt>0||qt>0||ue>0))return null;const Et=yt+qt+ue;if(Et===0)return null;const kt=St*(yt*$+qt*et+ue*ft);return(Et>0?kt<0:kt>0)?null:this.at(kt/Et,c)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class bo extends Oo{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ws,this.combine=hm,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const dx=new un,mr=new rf,Ec=new Uo,px=new it,Tc=new it,bc=new it,Ac=new it,op=new it,Rc=new it,mx=new it,wc=new it;class en extends In{constructor(t=new Pa,i=new bo){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,i){return super.copy(t,i),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}getVertexPosition(t,i){const s=this.geometry,l=s.attributes.position,c=s.morphAttributes.position,h=s.morphTargetsRelative;i.fromBufferAttribute(l,t);const d=this.morphTargetInfluences;if(c&&d){Rc.set(0,0,0);for(let m=0,p=c.length;m<p;m++){const _=d[m],g=c[m];_!==0&&(op.fromBufferAttribute(g,t),h?Rc.addScaledVector(op,_):Rc.addScaledVector(op.sub(i),_))}i.add(Rc)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,i){const s=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),Ec.copy(s.boundingSphere),Ec.applyMatrix4(c),mr.copy(t.ray).recast(t.near),!(Ec.containsPoint(mr.origin)===!1&&(mr.intersectSphere(Ec,px)===null||mr.origin.distanceToSquared(px)>(t.far-t.near)**2))&&(dx.copy(c).invert(),mr.copy(t.ray).applyMatrix4(dx),!(s.boundingBox!==null&&mr.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(t,i,mr)))}_computeIntersections(t,i,s){let l;const c=this.geometry,h=this.material,d=c.index,m=c.attributes.position,p=c.attributes.uv,_=c.attributes.uv1,g=c.attributes.normal,v=c.groups,y=c.drawRange;if(d!==null)if(Array.isArray(h))for(let T=0,D=v.length;T<D;T++){const S=v[T],M=h[S.materialIndex],N=Math.max(S.start,y.start),C=Math.min(d.count,Math.min(S.start+S.count,y.start+y.count));for(let U=N,z=C;U<z;U+=3){const I=d.getX(U),E=d.getX(U+1),A=d.getX(U+2);l=Cc(this,M,t,s,p,_,g,I,E,A),l&&(l.faceIndex=Math.floor(U/3),l.face.materialIndex=S.materialIndex,i.push(l))}}else{const T=Math.max(0,y.start),D=Math.min(d.count,y.start+y.count);for(let S=T,M=D;S<M;S+=3){const N=d.getX(S),C=d.getX(S+1),U=d.getX(S+2);l=Cc(this,h,t,s,p,_,g,N,C,U),l&&(l.faceIndex=Math.floor(S/3),i.push(l))}}else if(m!==void 0)if(Array.isArray(h))for(let T=0,D=v.length;T<D;T++){const S=v[T],M=h[S.materialIndex],N=Math.max(S.start,y.start),C=Math.min(m.count,Math.min(S.start+S.count,y.start+y.count));for(let U=N,z=C;U<z;U+=3){const I=U,E=U+1,A=U+2;l=Cc(this,M,t,s,p,_,g,I,E,A),l&&(l.faceIndex=Math.floor(U/3),l.face.materialIndex=S.materialIndex,i.push(l))}}else{const T=Math.max(0,y.start),D=Math.min(m.count,y.start+y.count);for(let S=T,M=D;S<M;S+=3){const N=S,C=S+1,U=S+2;l=Cc(this,h,t,s,p,_,g,N,C,U),l&&(l.faceIndex=Math.floor(S/3),i.push(l))}}}}function Mb(o,t,i,s,l,c,h,d){let m;if(t.side===xi?m=s.intersectTriangle(h,c,l,!0,d):m=s.intersectTriangle(l,c,h,t.side===ks,d),m===null)return null;wc.copy(d),wc.applyMatrix4(o.matrixWorld);const p=i.ray.origin.distanceTo(wc);return p<i.near||p>i.far?null:{distance:p,point:wc.clone(),object:o}}function Cc(o,t,i,s,l,c,h,d,m,p){o.getVertexPosition(d,Tc),o.getVertexPosition(m,bc),o.getVertexPosition(p,Ac);const _=Mb(o,t,i,s,Tc,bc,Ac,mx);if(_){const g=new it;Qi.getBarycoord(mx,Tc,bc,Ac,g),l&&(_.uv=Qi.getInterpolatedAttribute(l,d,m,p,g,new Ge)),c&&(_.uv1=Qi.getInterpolatedAttribute(c,d,m,p,g,new Ge)),h&&(_.normal=Qi.getInterpolatedAttribute(h,d,m,p,g,new it),_.normal.dot(s.direction)>0&&_.normal.multiplyScalar(-1));const v={a:d,b:m,c:p,normal:new it,materialIndex:0};Qi.getNormal(Tc,bc,Ac,v.normal),_.face=v,_.barycoord=g}return _}class BS extends ei{constructor(t=null,i=1,s=1,l,c,h,d,m,p=nn,_=nn,g,v){super(null,h,d,m,p,_,l,c,g,v),this.isDataTexture=!0,this.image={data:t,width:i,height:s},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class gx extends Ji{constructor(t,i,s,l=1){super(t,i,s),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=l}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const _o=new un,_x=new un,Dc=[],vx=new os,yb=new un,Dl=new en,Nl=new Uo;class Eb extends en{constructor(t,i,s){super(t,i),this.isInstancedMesh=!0,this.instanceMatrix=new gx(new Float32Array(s*16),16),this.instanceColor=null,this.morphTexture=null,this.count=s,this.boundingBox=null,this.boundingSphere=null;for(let l=0;l<s;l++)this.setMatrixAt(l,yb)}computeBoundingBox(){const t=this.geometry,i=this.count;this.boundingBox===null&&(this.boundingBox=new os),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let s=0;s<i;s++)this.getMatrixAt(s,_o),vx.copy(t.boundingBox).applyMatrix4(_o),this.boundingBox.union(vx)}computeBoundingSphere(){const t=this.geometry,i=this.count;this.boundingSphere===null&&(this.boundingSphere=new Uo),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let s=0;s<i;s++)this.getMatrixAt(s,_o),Nl.copy(t.boundingSphere).applyMatrix4(_o),this.boundingSphere.union(Nl)}copy(t,i){return super.copy(t,i),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,i){return this.instanceColor===null?i.setRGB(1,1,1):i.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,i){return i.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,i){const s=i.morphTargetInfluences,l=this.morphTexture.source.data.data,c=s.length+1,h=t*c+1;for(let d=0;d<s.length;d++)s[d]=l[h+d]}raycast(t,i){const s=this.matrixWorld,l=this.count;if(Dl.geometry=this.geometry,Dl.material=this.material,Dl.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Nl.copy(this.boundingSphere),Nl.applyMatrix4(s),t.ray.intersectsSphere(Nl)!==!1))for(let c=0;c<l;c++){this.getMatrixAt(c,_o),_x.multiplyMatrices(s,_o),Dl.matrixWorld=_x,Dl.raycast(t,Dc);for(let h=0,d=Dc.length;h<d;h++){const m=Dc[h];m.instanceId=c,m.object=this,i.push(m)}Dc.length=0}}setColorAt(t,i){return this.instanceColor===null&&(this.instanceColor=new gx(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),i.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,i){return i.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,i){const s=i.morphTargetInfluences,l=s.length+1;this.morphTexture===null&&(this.morphTexture=new BS(new Float32Array(l*this.count),l,this.count,gm,ha));const c=this.morphTexture.source.data.data;let h=0;for(let p=0;p<s.length;p++)h+=s[p];const d=this.geometry.morphTargetsRelative?1:1-h,m=l*t;return c[m]=d,c.set(s,m+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const gr=new Uo,Tb=new Ge(.5,.5),Nc=new it;class Wl{constructor(t=new Fs,i=new Fs,s=new Fs,l=new Fs,c=new Fs,h=new Fs){this.planes=[t,i,s,l,c,h]}set(t,i,s,l,c,h){const d=this.planes;return d[0].copy(t),d[1].copy(i),d[2].copy(s),d[3].copy(l),d[4].copy(c),d[5].copy(h),this}copy(t){const i=this.planes;for(let s=0;s<6;s++)i[s].copy(t.planes[s]);return this}setFromProjectionMatrix(t,i=da,s=!1){const l=this.planes,c=t.elements,h=c[0],d=c[1],m=c[2],p=c[3],_=c[4],g=c[5],v=c[6],y=c[7],T=c[8],D=c[9],S=c[10],M=c[11],N=c[12],C=c[13],U=c[14],z=c[15];if(l[0].setComponents(p-h,y-_,M-T,z-N).normalize(),l[1].setComponents(p+h,y+_,M+T,z+N).normalize(),l[2].setComponents(p+d,y+g,M+D,z+C).normalize(),l[3].setComponents(p-d,y-g,M-D,z-C).normalize(),s)l[4].setComponents(m,v,S,U).normalize(),l[5].setComponents(p-m,y-v,M-S,z-U).normalize();else if(l[4].setComponents(p-m,y-v,M-S,z-U).normalize(),i===da)l[5].setComponents(p+m,y+v,M+S,z+U).normalize();else if(i===Vl)l[5].setComponents(m,v,S,U).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const i=t.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),gr.copy(i.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gr)}intersectsSprite(t){gr.center.set(0,0,0);const i=Tb.distanceTo(t.center);return gr.radius=.7071067811865476+i,gr.applyMatrix4(t.matrixWorld),this.intersectsSphere(gr)}intersectsSphere(t){const i=this.planes,s=t.center,l=-t.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(s)<l)return!1;return!0}intersectsBox(t){const i=this.planes;for(let s=0;s<6;s++){const l=i[s];if(Nc.x=l.normal.x>0?t.max.x:t.min.x,Nc.y=l.normal.y>0?t.max.y:t.min.y,Nc.z=l.normal.z>0?t.max.z:t.min.z,l.distanceToPoint(Nc)<0)return!1}return!0}containsPoint(t){const i=this.planes;for(let s=0;s<6;s++)if(i[s].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const xx=new un;class bm{constructor(){this.coordinateSystem=da,this._frustums=[],this._count=0}setFromArrayCamera(t){const i=t.cameras,s=this._frustums;for(let l=0;l<i.length;l++){const c=i[l];xx.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),s[l]===void 0&&(s[l]=new Wl),s[l].setFromProjectionMatrix(xx,c.coordinateSystem,c.reversedDepth)}return this._count=i.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsObject(t))return!0;return!1}intersectsSprite(t){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsSphere(t))return!0;return!1}intersectsBox(t){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsBox(t))return!0;return!1}containsPoint(t){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const i=this._frustums,s=t._frustums;for(let l=0;l<t._count;l++)i[l]===void 0&&(i[l]=new Wl),i[l].copy(s[l]);return this._count=t._count,this}clone(){return new bm().copy(this)}}class FS extends Oo{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const ef=new it,nf=new it,Sx=new un,Ll=new rf,Lc=new Uo,lp=new it,Mx=new it;class bb extends In{constructor(t=new Pa,i=new FS){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,i){return super.copy(t,i),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const i=t.attributes.position,s=[0];for(let l=1,c=i.count;l<c;l++)ef.fromBufferAttribute(i,l-1),nf.fromBufferAttribute(i,l),s[l]=s[l-1],s[l]+=ef.distanceTo(nf);t.setAttribute("lineDistance",new Ui(s,1))}else de("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,i){const s=this.geometry,l=this.matrixWorld,c=t.params.Line.threshold,h=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),Lc.copy(s.boundingSphere),Lc.applyMatrix4(l),Lc.radius+=c,t.ray.intersectsSphere(Lc)===!1)return;Sx.copy(l).invert(),Ll.copy(t.ray).applyMatrix4(Sx);const d=c/((this.scale.x+this.scale.y+this.scale.z)/3),m=d*d,p=this.isLineSegments?2:1,_=s.index,v=s.attributes.position;if(_!==null){const y=Math.max(0,h.start),T=Math.min(_.count,h.start+h.count);for(let D=y,S=T-1;D<S;D+=p){const M=_.getX(D),N=_.getX(D+1),C=Uc(this,t,Ll,m,M,N,D);C&&i.push(C)}if(this.isLineLoop){const D=_.getX(T-1),S=_.getX(y),M=Uc(this,t,Ll,m,D,S,T-1);M&&i.push(M)}}else{const y=Math.max(0,h.start),T=Math.min(v.count,h.start+h.count);for(let D=y,S=T-1;D<S;D+=p){const M=Uc(this,t,Ll,m,D,D+1,D);M&&i.push(M)}if(this.isLineLoop){const D=Uc(this,t,Ll,m,T-1,y,T-1);D&&i.push(D)}}}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}}function Uc(o,t,i,s,l,c,h){const d=o.geometry.attributes.position;if(ef.fromBufferAttribute(d,l),nf.fromBufferAttribute(d,c),i.distanceSqToSegment(ef,nf,lp,Mx)>s)return;lp.applyMatrix4(o.matrixWorld);const p=t.ray.origin.distanceTo(lp);if(!(p<t.near||p>t.far))return{distance:p,point:Mx.clone().applyMatrix4(o.matrixWorld),index:h,face:null,faceIndex:null,barycoord:null,object:o}}const yx=new it,Ex=new it;class Ab extends bb{constructor(t,i){super(t,i),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const i=t.attributes.position,s=[];for(let l=0,c=i.count;l<c;l+=2)yx.fromBufferAttribute(i,l),Ex.fromBufferAttribute(i,l+1),s[l]=l===0?0:s[l-1],s[l+1]=s[l]+yx.distanceTo(Ex);t.setAttribute("lineDistance",new Ui(s,1))}else de("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class HS extends ei{constructor(t=[],i=Ao,s,l,c,h,d,m,p,_){super(t,i,s,l,c,h,d,m,p,_),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class wo extends ei{constructor(t,i,s=Ua,l,c,h,d=nn,m=nn,p,_=Xs,g=1){if(_!==Xs&&_!==Vs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const v={width:t,height:i,depth:g};super(v,l,c,h,d,m,_,s,p),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ym(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const i=super.toJSON(t);return i.compareFunction=this.compareFunction,i}}class GS extends wo{constructor(t,i=Ua,s=Ao,l,c,h=nn,d=nn,m,p=Xs){const _={width:t,height:t,depth:1},g=[_,_,_,_,_,_];super(t,t,i,s,l,c,h,d,m,p),this.image=g,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class VS extends ei{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class En extends Pa{constructor(t=1,i=1,s=1,l=1,c=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:i,depth:s,widthSegments:l,heightSegments:c,depthSegments:h};const d=this;l=Math.floor(l),c=Math.floor(c),h=Math.floor(h);const m=[],p=[],_=[],g=[];let v=0,y=0;T("z","y","x",-1,-1,s,i,t,h,c,0),T("z","y","x",1,-1,s,i,-t,h,c,1),T("x","z","y",1,1,t,s,i,l,h,2),T("x","z","y",1,-1,t,s,-i,l,h,3),T("x","y","z",1,-1,t,i,s,l,c,4),T("x","y","z",-1,-1,t,i,-s,l,c,5),this.setIndex(m),this.setAttribute("position",new Ui(p,3)),this.setAttribute("normal",new Ui(_,3)),this.setAttribute("uv",new Ui(g,2));function T(D,S,M,N,C,U,z,I,E,A,Y){const H=U/E,W=z/A,$=U/2,lt=z/2,G=I/2,et=E+1,q=A+1;let k=0,ft=0;const at=new it;for(let ht=0;ht<q;ht++){const St=ht*W-lt;for(let Kt=0;Kt<et;Kt++){const le=Kt*H-$;at[D]=le*N,at[S]=St*C,at[M]=G,p.push(at.x,at.y,at.z),at[D]=0,at[S]=0,at[M]=I>0?1:-1,_.push(at.x,at.y,at.z),g.push(Kt/E),g.push(1-ht/A),k+=1}}for(let ht=0;ht<A;ht++)for(let St=0;St<E;St++){const Kt=v+St+et*ht,le=v+St+et*(ht+1),L=v+(St+1)+et*(ht+1),tt=v+(St+1)+et*ht;m.push(Kt,le,tt),m.push(le,L,tt),ft+=6}d.addGroup(y,ft,Y),y+=ft,v+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new En(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}const Oc=new it,Pc=new it,up=new it,Ic=new Qi;class Rb extends Pa{constructor(t=null,i=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:i},t!==null){const l=Math.pow(10,4),c=Math.cos(Eo*i),h=t.getIndex(),d=t.getAttribute("position"),m=h?h.count:d.count,p=[0,0,0],_=["a","b","c"],g=new Array(3),v=new Map,y=[];for(let T=0;T<m;T+=3){h?(p[0]=h.getX(T),p[1]=h.getX(T+1),p[2]=h.getX(T+2)):(p[0]=T,p[1]=T+1,p[2]=T+2);const{a:D,b:S,c:M}=Ic;if(D.fromBufferAttribute(d,p[0]),S.fromBufferAttribute(d,p[1]),M.fromBufferAttribute(d,p[2]),Ic.getNormal(up),g[0]=`${Math.round(D.x*l)},${Math.round(D.y*l)},${Math.round(D.z*l)}`,g[1]=`${Math.round(S.x*l)},${Math.round(S.y*l)},${Math.round(S.z*l)}`,g[2]=`${Math.round(M.x*l)},${Math.round(M.y*l)},${Math.round(M.z*l)}`,!(g[0]===g[1]||g[1]===g[2]||g[2]===g[0]))for(let N=0;N<3;N++){const C=(N+1)%3,U=g[N],z=g[C],I=Ic[_[N]],E=Ic[_[C]],A=`${U}_${z}`,Y=`${z}_${U}`,H=v.get(Y);H?(up.dot(H.normal)<=c&&(y.push(I.x,I.y,I.z),y.push(E.x,E.y,E.z)),v.set(Y,null)):v.has(A)||v.set(A,{index0:p[N],index1:p[C],normal:up.clone()})}}for(const T of v.values())if(T){const{index0:D,index1:S}=T;Oc.fromBufferAttribute(d,D),Pc.fromBufferAttribute(d,S),y.push(Oc.x,Oc.y,Oc.z),y.push(Pc.x,Pc.y,Pc.z)}this.setAttribute("position",new Ui(y,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Co extends Pa{constructor(t=1,i=1,s=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:i,widthSegments:s,heightSegments:l};const c=t/2,h=i/2,d=Math.floor(s),m=Math.floor(l),p=d+1,_=m+1,g=t/d,v=i/m,y=[],T=[],D=[],S=[];for(let M=0;M<_;M++){const N=M*v-h;for(let C=0;C<p;C++){const U=C*g-c;T.push(U,-N,0),D.push(0,0,1),S.push(C/d),S.push(1-M/m)}}for(let M=0;M<m;M++)for(let N=0;N<d;N++){const C=N+p*M,U=N+p*(M+1),z=N+1+p*(M+1),I=N+1+p*M;y.push(C,U,I),y.push(U,z,I)}this.setIndex(y),this.setAttribute("position",new Ui(T,3)),this.setAttribute("normal",new Ui(D,3)),this.setAttribute("uv",new Ui(S,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Co(t.width,t.height,t.widthSegments,t.heightSegments)}}function Do(o){const t={};for(const i in o){t[i]={};for(const s in o[i]){const l=o[i][s];if(Tx(l))l.isRenderTargetTexture?(de("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[i][s]=null):t[i][s]=l.clone();else if(Array.isArray(l))if(Tx(l[0])){const c=[];for(let h=0,d=l.length;h<d;h++)c[h]=l[h].clone();t[i][s]=c}else t[i][s]=l.slice();else t[i][s]=l}}return t}function oi(o){const t={};for(let i=0;i<o.length;i++){const s=Do(o[i]);for(const l in s)t[l]=s[l]}return t}function Tx(o){return o&&(o.isColor||o.isMatrix3||o.isMatrix4||o.isVector2||o.isVector3||o.isVector4||o.isTexture||o.isQuaternion)}function wb(o){const t=[];for(let i=0;i<o.length;i++)t.push(o[i].clone());return t}function kS(o){const t=o.getRenderTarget();return t===null?o.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Be.workingColorSpace}const Cb={clone:Do,merge:oi};var Db=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Nb=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class xr extends Oo{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Db,this.fragmentShader=Nb,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Do(t.uniforms),this.uniformsGroups=wb(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const i=super.toJSON(t);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const h=this.uniforms[l].value;h&&h.isTexture?i.uniforms[l]={type:"t",value:h.toJSON(t).uuid}:h&&h.isColor?i.uniforms[l]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[l]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[l]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[l]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[l]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[l]={type:"m4",value:h.toArray()}:i.uniforms[l]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const s={};for(const l in this.extensions)this.extensions[l]===!0&&(s[l]=!0);return Object.keys(s).length>0&&(i.extensions=s),i}fromJSON(t,i){if(super.fromJSON(t,i),t.uniforms!==void 0)for(const s in t.uniforms){const l=t.uniforms[s];switch(this.uniforms[s]={},l.type){case"t":this.uniforms[s].value=i[l.value]||null;break;case"c":this.uniforms[s].value=new Ae().setHex(l.value);break;case"v2":this.uniforms[s].value=new Ge().fromArray(l.value);break;case"v3":this.uniforms[s].value=new it().fromArray(l.value);break;case"v4":this.uniforms[s].value=new xn().fromArray(l.value);break;case"m3":this.uniforms[s].value=new xe().fromArray(l.value);break;case"m4":this.uniforms[s].value=new un().fromArray(l.value);break;default:this.uniforms[s].value=l.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const s in t.extensions)this.extensions[s]=t.extensions[s];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Lb extends xr{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class fa extends Oo{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sm,this.normalScale=new Ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ws,this.combine=hm,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Ub extends Oo{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=AT,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Ob extends Oo{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const cp={enabled:!1,files:{},add:function(o,t){this.enabled!==!1&&(bx(o)||(this.files[o]=t))},get:function(o){if(this.enabled!==!1&&!bx(o))return this.files[o]},remove:function(o){delete this.files[o]},clear:function(){this.files={}}};function bx(o){try{const t=o.slice(o.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}class Pb{constructor(t,i,s){const l=this;let c=!1,h=0,d=0,m;const p=[];this.onStart=void 0,this.onLoad=t,this.onProgress=i,this.onError=s,this._abortController=null,this.itemStart=function(_){d++,c===!1&&l.onStart!==void 0&&l.onStart(_,h,d),c=!0},this.itemEnd=function(_){h++,l.onProgress!==void 0&&l.onProgress(_,h,d),h===d&&(c=!1,l.onLoad!==void 0&&l.onLoad())},this.itemError=function(_){l.onError!==void 0&&l.onError(_)},this.resolveURL=function(_){return _=_.normalize("NFC"),m?m(_):_},this.setURLModifier=function(_){return m=_,this},this.addHandler=function(_,g){return p.push(_,g),this},this.removeHandler=function(_){const g=p.indexOf(_);return g!==-1&&p.splice(g,2),this},this.getHandler=function(_){for(let g=0,v=p.length;g<v;g+=2){const y=p[g],T=p[g+1];if(y.global&&(y.lastIndex=0),y.test(_))return T}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const Ib=new Pb;class Am{constructor(t){this.manager=t!==void 0?t:Ib,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,i){const s=this;return new Promise(function(l,c){s.load(t,l,i,c)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}}Am.DEFAULT_MATERIAL_NAME="__DEFAULT";const vo=new WeakMap;class zb extends Am{constructor(t){super(t)}load(t,i,s,l){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const c=this,h=cp.get(`image:${t}`);if(h!==void 0){if(h.complete===!0)c.manager.itemStart(t),setTimeout(function(){i&&i(h),c.manager.itemEnd(t)},0);else{let g=vo.get(h);g===void 0&&(g=[],vo.set(h,g)),g.push({onLoad:i,onError:l})}return h}const d=kl("img");function m(){_(),i&&i(this);const g=vo.get(this)||[];for(let v=0;v<g.length;v++){const y=g[v];y.onLoad&&y.onLoad(this)}vo.delete(this),c.manager.itemEnd(t)}function p(g){_(),l&&l(g),cp.remove(`image:${t}`);const v=vo.get(this)||[];for(let y=0;y<v.length;y++){const T=v[y];T.onError&&T.onError(g)}vo.delete(this),c.manager.itemError(t),c.manager.itemEnd(t)}function _(){d.removeEventListener("load",m,!1),d.removeEventListener("error",p,!1)}return d.addEventListener("load",m,!1),d.addEventListener("error",p,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(d.crossOrigin=this.crossOrigin),cp.add(`image:${t}`,d),c.manager.itemStart(t),d.fetchPriority=this.priority,d.src=t,d}}class ql extends Am{constructor(t){super(t)}load(t,i,s,l){const c=new ei,h=new zb(this.manager);return h.setPriority(this.priority),h.setCache(this.cache),h.setCrossOrigin(this.crossOrigin),h.setPath(this.path),h.load(t,function(d){c.image=d,c.needsUpdate=!0,i!==void 0&&i(c)},s,l),c}}class Rm extends In{static registerNode(t){this.prototype._lightNode=t}constructor(t,i=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(t),this.intensity=i}copy(t,i){return super.copy(t,i),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const i=super.toJSON(t);return i.object.color=this.color.getHex(),i.object.intensity=this.intensity,i}}class Bb extends Rm{constructor(t,i,s){super(t,s),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(In.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(i)}copy(t,i){return super.copy(t,i),this.groundColor.copy(t.groundColor),this}toJSON(t){const i=super.toJSON(t);return i.object.groundColor=this.groundColor.getHex(),i}}const fp=new un,Ax=new it,Rx=new it;class Fb{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ge(512,512),this.mapType=Li,this.map=null,this.mapPass=null,this.matrix=new un,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Wl,this._frameExtents=new Ge(1,1),this._viewportCount=1,this._viewports=[new xn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const i=this.camera;Ax.setFromMatrixPosition(t.matrixWorld),i.position.copy(Ax),Rx.setFromMatrixPosition(t.target.matrixWorld),i.lookAt(Rx),i.updateMatrixWorld(),this._updateMatrix(i,this.matrix,this._frustum)}_updateMatrix(t,i,s,l){fp.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),s.setFromProjectionMatrix(fp,t.coordinateSystem,t.reversedDepth);const c=this._frameExtents,h=l?l.z/c.x:1,d=l?l.w/c.y:1,m=l?l.x/c.x:0,p=l?l.y/c.y:0;t.coordinateSystem===Vl||t.reversedDepth?i.set(.5*h,0,0,.5*h+m,0,.5*d,0,.5*d+p,0,0,1,0,0,0,0,1):i.set(.5*h,0,0,.5*h+m,0,.5*d,0,.5*d+p,0,0,.5,.5,0,0,0,1),i.multiply(fp)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const zc=new it,Bc=new Lo,ba=new it;class XS extends In{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new un,this.projectionMatrix=new un,this.projectionMatrixInverse=new un,this.coordinateSystem=da,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,i){return super.copy(t,i),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(zc,Bc,ba),ba.x===1&&ba.y===1&&ba.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zc,Bc,ba.set(1,1,1)).invert()}updateWorldMatrix(t,i,s=!1){super.updateWorldMatrix(t,i,s),this.matrixWorld.decompose(zc,Bc,ba),ba.x===1&&ba.y===1&&ba.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zc,Bc,ba.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Bs=new it,wx=new Ge,Cx=new Ge;class Ni extends XS{constructor(t=50,i=1,s=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=s,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,i){return super.copy(t,i),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const i=.5*this.getFilmHeight()/t;this.fov=Xl*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Eo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Xl*2*Math.atan(Math.tan(Eo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,i,s){Bs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Bs.x,Bs.y).multiplyScalar(-t/Bs.z),Bs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),s.set(Bs.x,Bs.y).multiplyScalar(-t/Bs.z)}getViewSize(t,i){return this.getViewBounds(t,wx,Cx),i.subVectors(Cx,wx)}setViewOffset(t,i,s,l,c,h){this.aspect=t/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let i=t*Math.tan(Eo*.5*this.fov)/this.zoom,s=2*i,l=this.aspect*s,c=-.5*l;const h=this.view;if(this.view!==null&&this.view.enabled){const m=h.fullWidth,p=h.fullHeight;c+=h.offsetX*l/m,i-=h.offsetY*s/p,l*=h.width/m,s*=h.height/p}const d=this.filmOffset;d!==0&&(c+=t*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-s,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const i=super.toJSON(t);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}class WS extends XS{constructor(t=-1,i=1,s=1,l=-1,c=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=i,this.top=s,this.bottom=l,this.near=c,this.far=h,this.updateProjectionMatrix()}copy(t,i){return super.copy(t,i),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,i,s,l,c,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),s=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=s-t,h=s+t,d=l+i,m=l-i;if(this.view!==null&&this.view.enabled){const p=(this.right-this.left)/this.view.fullWidth/this.zoom,_=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=p*this.view.offsetX,h=c+p*this.view.width,d-=_*this.view.offsetY,m=d-_*this.view.height}this.projectionMatrix.makeOrthographic(c,h,d,m,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const i=super.toJSON(t);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}class Hb extends Fb{constructor(){super(new WS(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wm extends Rm{constructor(t,i){super(t,i),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(In.DEFAULT_UP),this.updateMatrix(),this.target=new In,this.shadow=new Hb}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const i=super.toJSON(t);return i.object.shadow=this.shadow.toJSON(),i.object.target=this.target.uuid,i}}class qS extends Rm{constructor(t,i){super(t,i),this.isAmbientLight=!0,this.type="AmbientLight"}}const xo=-90,So=1;class rm extends In{constructor(t,i,s){super(),this.type="CubeCamera",this.renderTarget=s,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new Ni(xo,So,t,i);l.layers=this.layers,this.add(l);const c=new Ni(xo,So,t,i);c.layers=this.layers,this.add(c);const h=new Ni(xo,So,t,i);h.layers=this.layers,this.add(h);const d=new Ni(xo,So,t,i);d.layers=this.layers,this.add(d);const m=new Ni(xo,So,t,i);m.layers=this.layers,this.add(m);const p=new Ni(xo,So,t,i);p.layers=this.layers,this.add(p)}updateCoordinateSystem(){const t=this.coordinateSystem,i=this.children.concat(),[s,l,c,h,d,m]=i;for(const p of i)this.remove(p);if(t===da)s.up.set(0,1,0),s.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),m.up.set(0,1,0),m.lookAt(0,0,-1);else if(t===Vl)s.up.set(0,-1,0),s.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),m.up.set(0,-1,0),m.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const p of i)this.add(p),p.updateMatrixWorld()}update(t,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:s,activeMipmapLevel:l}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[c,h,d,m,p,_]=this.children,g=t.getRenderTarget(),v=t.getActiveCubeFace(),y=t.getActiveMipmapLevel(),T=t.xr.enabled;t.xr.enabled=!1;const D=s.texture.mipmapsAutoUpdate;s.texture.mipmapsAutoUpdate=!1;let S=!1;t.isWebGLRenderer===!0?S=t.state.buffers.depth.getReversed():S=t.reversedDepthBuffer,t.setRenderTarget(s,0,l),S&&t.autoClear===!1&&t.clearDepth(),t.render(i,c),t.setRenderTarget(s,1,l),S&&t.autoClear===!1&&t.clearDepth(),t.render(i,h),t.setRenderTarget(s,2,l),S&&t.autoClear===!1&&t.clearDepth(),t.render(i,d),t.setRenderTarget(s,3,l),S&&t.autoClear===!1&&t.clearDepth(),t.render(i,m),t.setRenderTarget(s,4,l),S&&t.autoClear===!1&&t.clearDepth(),t.render(i,p),s.texture.mipmapsAutoUpdate=D,t.setRenderTarget(s,5,l),S&&t.autoClear===!1&&t.clearDepth(),t.render(i,_),t.setRenderTarget(g,v,y),t.xr.enabled=T,s.texture.needsPMREMUpdate=!0}}class Gb extends Ni{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}function Dx(o,t,i,s){const l=Vb(s);switch(i){case TS:return o*t;case gm:return o*t/l.components*l.byteLength;case _m:return o*t/l.components*l.byteLength;case vr:return o*t*2/l.components*l.byteLength;case vm:return o*t*2/l.components*l.byteLength;case bS:return o*t*3/l.components*l.byteLength;case Da:return o*t*4/l.components*l.byteLength;case xm:return o*t*4/l.components*l.byteLength;case Xc:case Wc:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case qc:case Yc:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case Dp:case Lp:return Math.max(o,16)*Math.max(t,8)/4;case Cp:case Np:return Math.max(o,8)*Math.max(t,8)/2;case Up:case Op:case Ip:case zp:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case Pp:case Jc:case Bp:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case Fp:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case Hp:return Math.floor((o+4)/5)*Math.floor((t+3)/4)*16;case Gp:return Math.floor((o+4)/5)*Math.floor((t+4)/5)*16;case Vp:return Math.floor((o+5)/6)*Math.floor((t+4)/5)*16;case kp:return Math.floor((o+5)/6)*Math.floor((t+5)/6)*16;case Xp:return Math.floor((o+7)/8)*Math.floor((t+4)/5)*16;case Wp:return Math.floor((o+7)/8)*Math.floor((t+5)/6)*16;case qp:return Math.floor((o+7)/8)*Math.floor((t+7)/8)*16;case Yp:return Math.floor((o+9)/10)*Math.floor((t+4)/5)*16;case Zp:return Math.floor((o+9)/10)*Math.floor((t+5)/6)*16;case Kp:return Math.floor((o+9)/10)*Math.floor((t+7)/8)*16;case Qp:return Math.floor((o+9)/10)*Math.floor((t+9)/10)*16;case Jp:return Math.floor((o+11)/12)*Math.floor((t+9)/10)*16;case jp:return Math.floor((o+11)/12)*Math.floor((t+11)/12)*16;case $p:case tm:case em:return Math.ceil(o/4)*Math.ceil(t/4)*16;case nm:case im:return Math.ceil(o/4)*Math.ceil(t/4)*8;case jc:case am:return Math.ceil(o/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function Vb(o){switch(o){case Li:case SS:return{byteLength:1,components:1};case Gl:case MS:case Oa:return{byteLength:2,components:1};case pm:case mm:return{byteLength:2,components:4};case Ua:case dm:case ha:return{byteLength:4,components:1};case yS:case ES:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${o}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:fm}}));typeof window<"u"&&(window.__THREE__?de("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=fm);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function YS(){let o=null,t=!1,i=null,s=null;function l(c,h){s=o.requestAnimationFrame(l),i(c,h)}return{start:function(){t!==!0&&i!==null&&o!==null&&(s=o.requestAnimationFrame(l),t=!0)},stop:function(){o!==null&&o.cancelAnimationFrame(s),t=!1},setAnimationLoop:function(c){i=c},setContext:function(c){o=c}}}function kb(o){const t=new WeakMap;function i(d,m){const p=d.array,_=d.usage,g=p.byteLength,v=o.createBuffer();o.bindBuffer(m,v),o.bufferData(m,p,_),d.onUploadCallback();let y;if(p instanceof Float32Array)y=o.FLOAT;else if(typeof Float16Array<"u"&&p instanceof Float16Array)y=o.HALF_FLOAT;else if(p instanceof Uint16Array)d.isFloat16BufferAttribute?y=o.HALF_FLOAT:y=o.UNSIGNED_SHORT;else if(p instanceof Int16Array)y=o.SHORT;else if(p instanceof Uint32Array)y=o.UNSIGNED_INT;else if(p instanceof Int32Array)y=o.INT;else if(p instanceof Int8Array)y=o.BYTE;else if(p instanceof Uint8Array)y=o.UNSIGNED_BYTE;else if(p instanceof Uint8ClampedArray)y=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+p);return{buffer:v,type:y,bytesPerElement:p.BYTES_PER_ELEMENT,version:d.version,size:g}}function s(d,m,p){const _=m.array,g=m.updateRanges;if(o.bindBuffer(p,d),g.length===0)o.bufferSubData(p,0,_);else{g.sort((y,T)=>y.start-T.start);let v=0;for(let y=1;y<g.length;y++){const T=g[v],D=g[y];D.start<=T.start+T.count+1?T.count=Math.max(T.count,D.start+D.count-T.start):(++v,g[v]=D)}g.length=v+1;for(let y=0,T=g.length;y<T;y++){const D=g[y];o.bufferSubData(p,D.start*_.BYTES_PER_ELEMENT,_,D.start,D.count)}m.clearUpdateRanges()}m.onUploadCallback()}function l(d){return d.isInterleavedBufferAttribute&&(d=d.data),t.get(d)}function c(d){d.isInterleavedBufferAttribute&&(d=d.data);const m=t.get(d);m&&(o.deleteBuffer(m.buffer),t.delete(d))}function h(d,m){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const _=t.get(d);(!_||_.version<d.version)&&t.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const p=t.get(d);if(p===void 0)t.set(d,i(d,m));else if(p.version<d.version){if(p.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(p.buffer,d,m),p.version=d.version}}return{get:l,remove:c,update:h}}var Xb=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Wb=`#ifdef USE_ALPHAHASH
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
#endif`,qb=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Yb=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zb=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kb=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qb=`#ifdef USE_AOMAP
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
#endif`,Jb=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,jb=`#ifdef USE_BATCHING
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
#endif`,$b=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,t1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,e1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,n1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,i1=`#ifdef USE_IRIDESCENCE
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
#endif`,a1=`#ifdef USE_BUMPMAP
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
#endif`,s1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,r1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,o1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,l1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,u1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,c1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,f1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,h1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,d1=`#define PI 3.141592653589793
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
} // validated`,p1=`vec3 transformedNormal = objectNormal;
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
#endif`,m1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,g1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,v1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,x1="gl_FragColor = linearToOutputTexel( gl_FragColor );",S1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,M1=`#ifdef USE_ENVMAP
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
#endif`,y1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,E1=`#ifdef USE_ENVMAP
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
#endif`,T1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,b1=`#ifdef USE_ENVMAP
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
#endif`,A1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,R1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,w1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,C1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,D1=`#ifdef USE_GRADIENTMAP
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
}`,N1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,L1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,U1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,O1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,P1=`#ifdef USE_ENVMAP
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
#endif`,I1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,z1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,B1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,F1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,H1=`PhysicalMaterial material;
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
#endif`,G1=`uniform sampler2D dfgLUT;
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
}`,V1=`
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
#endif`,k1=`#if defined( RE_IndirectDiffuse )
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
#endif`,X1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,W1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,q1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Y1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Z1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,K1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Q1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,J1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,j1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,$1=`#if defined( USE_POINTS_UV )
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
#endif`,tA=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,eA=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,nA=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,iA=`#if defined( USE_MORPHCOLORS )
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
#endif`,aA=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sA=`#ifdef USE_MORPHTARGETS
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
#endif`,rA=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,oA=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,lA=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,uA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fA=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,hA=`#ifdef USE_NORMALMAP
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
#endif`,dA=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,pA=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,mA=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,gA=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,_A=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vA=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,xA=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,SA=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,MA=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,yA=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,EA=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,TA=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bA=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,AA=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,RA=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,wA=`float getShadowMask() {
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
}`,CA=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,DA=`#ifdef USE_SKINNING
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
#endif`,NA=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,LA=`#ifdef USE_SKINNING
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
#endif`,UA=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,OA=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,PA=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,IA=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,zA=`#ifdef USE_TRANSMISSION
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
#endif`,BA=`#ifdef USE_TRANSMISSION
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
#endif`,FA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,HA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,GA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,VA=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const kA=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,XA=`uniform sampler2D t2D;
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
}`,WA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qA=`uniform float backgroundBlurriness;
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
}`,YA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ZA=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,KA=`#include <common>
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
}`,QA=`#if DEPTH_PACKING == 3200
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
}`,JA=`#define DISTANCE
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
}`,jA=`#define DISTANCE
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
}`,$A=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,tR=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,eR=`uniform float scale;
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
}`,nR=`uniform vec3 diffuse;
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
}`,iR=`#include <common>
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
}`,aR=`uniform vec3 diffuse;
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
}`,sR=`#define LAMBERT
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
}`,rR=`#define LAMBERT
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
}`,oR=`#define MATCAP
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
}`,lR=`#define MATCAP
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
}`,uR=`#define NORMAL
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
}`,cR=`#define NORMAL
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
}`,fR=`#define PHONG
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
}`,hR=`#define PHONG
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
}`,dR=`#define STANDARD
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
}`,pR=`#define STANDARD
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
}`,mR=`#define TOON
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
}`,gR=`#define TOON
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
}`,_R=`uniform float size;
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
}`,vR=`uniform vec3 diffuse;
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
}`,xR=`#include <common>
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
}`,SR=`uniform vec3 color;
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
}`,MR=`uniform float rotation;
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
}`,yR=`uniform vec3 diffuse;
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
}`,we={alphahash_fragment:Xb,alphahash_pars_fragment:Wb,alphamap_fragment:qb,alphamap_pars_fragment:Yb,alphatest_fragment:Zb,alphatest_pars_fragment:Kb,aomap_fragment:Qb,aomap_pars_fragment:Jb,batching_pars_vertex:jb,batching_vertex:$b,begin_vertex:t1,beginnormal_vertex:e1,bsdfs:n1,iridescence_fragment:i1,bumpmap_pars_fragment:a1,clipping_planes_fragment:s1,clipping_planes_pars_fragment:r1,clipping_planes_pars_vertex:o1,clipping_planes_vertex:l1,color_fragment:u1,color_pars_fragment:c1,color_pars_vertex:f1,color_vertex:h1,common:d1,defaultnormal_vertex:p1,displacementmap_pars_vertex:m1,displacementmap_vertex:g1,emissivemap_fragment:_1,emissivemap_pars_fragment:v1,colorspace_fragment:x1,colorspace_pars_fragment:S1,envmap_fragment:M1,envmap_common_pars_fragment:y1,envmap_pars_fragment:E1,envmap_pars_vertex:T1,envmap_physical_pars_fragment:P1,envmap_vertex:b1,fog_vertex:A1,fog_pars_vertex:R1,fog_fragment:w1,fog_pars_fragment:C1,gradientmap_pars_fragment:D1,lightmap_pars_fragment:N1,lights_lambert_fragment:L1,lights_lambert_pars_fragment:U1,lights_pars_begin:O1,lights_toon_fragment:I1,lights_toon_pars_fragment:z1,lights_phong_fragment:B1,lights_phong_pars_fragment:F1,lights_physical_fragment:H1,lights_physical_pars_fragment:G1,lights_fragment_begin:V1,lights_fragment_maps:k1,lights_fragment_end:X1,lightprobes_pars_fragment:W1,logdepthbuf_fragment:q1,logdepthbuf_pars_fragment:Y1,logdepthbuf_pars_vertex:Z1,logdepthbuf_vertex:K1,map_fragment:Q1,map_pars_fragment:J1,map_particle_fragment:j1,map_particle_pars_fragment:$1,metalnessmap_fragment:tA,metalnessmap_pars_fragment:eA,morphinstance_vertex:nA,morphcolor_vertex:iA,morphnormal_vertex:aA,morphtarget_pars_vertex:sA,morphtarget_vertex:rA,normal_fragment_begin:oA,normal_fragment_maps:lA,normal_pars_fragment:uA,normal_pars_vertex:cA,normal_vertex:fA,normalmap_pars_fragment:hA,clearcoat_normal_fragment_begin:dA,clearcoat_normal_fragment_maps:pA,clearcoat_pars_fragment:mA,iridescence_pars_fragment:gA,opaque_fragment:_A,packing:vA,premultiplied_alpha_fragment:xA,project_vertex:SA,dithering_fragment:MA,dithering_pars_fragment:yA,roughnessmap_fragment:EA,roughnessmap_pars_fragment:TA,shadowmap_pars_fragment:bA,shadowmap_pars_vertex:AA,shadowmap_vertex:RA,shadowmask_pars_fragment:wA,skinbase_vertex:CA,skinning_pars_vertex:DA,skinning_vertex:NA,skinnormal_vertex:LA,specularmap_fragment:UA,specularmap_pars_fragment:OA,tonemapping_fragment:PA,tonemapping_pars_fragment:IA,transmission_fragment:zA,transmission_pars_fragment:BA,uv_pars_fragment:FA,uv_pars_vertex:HA,uv_vertex:GA,worldpos_vertex:VA,background_vert:kA,background_frag:XA,backgroundCube_vert:WA,backgroundCube_frag:qA,cube_vert:YA,cube_frag:ZA,depth_vert:KA,depth_frag:QA,distance_vert:JA,distance_frag:jA,equirect_vert:$A,equirect_frag:tR,linedashed_vert:eR,linedashed_frag:nR,meshbasic_vert:iR,meshbasic_frag:aR,meshlambert_vert:sR,meshlambert_frag:rR,meshmatcap_vert:oR,meshmatcap_frag:lR,meshnormal_vert:uR,meshnormal_frag:cR,meshphong_vert:fR,meshphong_frag:hR,meshphysical_vert:dR,meshphysical_frag:pR,meshtoon_vert:mR,meshtoon_frag:gR,points_vert:_R,points_frag:vR,shadow_vert:xR,shadow_frag:SR,sprite_vert:MR,sprite_frag:yR},Zt={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new xe},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xe}},envmap:{envMap:{value:null},envMapRotation:{value:new xe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xe},normalScale:{value:new Ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0},uvTransform:{value:new xe}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new Ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xe},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0}}},Ca={basic:{uniforms:oi([Zt.common,Zt.specularmap,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.fog]),vertexShader:we.meshbasic_vert,fragmentShader:we.meshbasic_frag},lambert:{uniforms:oi([Zt.common,Zt.specularmap,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.fog,Zt.lights,{emissive:{value:new Ae(0)},envMapIntensity:{value:1}}]),vertexShader:we.meshlambert_vert,fragmentShader:we.meshlambert_frag},phong:{uniforms:oi([Zt.common,Zt.specularmap,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.fog,Zt.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:we.meshphong_vert,fragmentShader:we.meshphong_frag},standard:{uniforms:oi([Zt.common,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.roughnessmap,Zt.metalnessmap,Zt.fog,Zt.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:we.meshphysical_vert,fragmentShader:we.meshphysical_frag},toon:{uniforms:oi([Zt.common,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.gradientmap,Zt.fog,Zt.lights,{emissive:{value:new Ae(0)}}]),vertexShader:we.meshtoon_vert,fragmentShader:we.meshtoon_frag},matcap:{uniforms:oi([Zt.common,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.fog,{matcap:{value:null}}]),vertexShader:we.meshmatcap_vert,fragmentShader:we.meshmatcap_frag},points:{uniforms:oi([Zt.points,Zt.fog]),vertexShader:we.points_vert,fragmentShader:we.points_frag},dashed:{uniforms:oi([Zt.common,Zt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:we.linedashed_vert,fragmentShader:we.linedashed_frag},depth:{uniforms:oi([Zt.common,Zt.displacementmap]),vertexShader:we.depth_vert,fragmentShader:we.depth_frag},normal:{uniforms:oi([Zt.common,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,{opacity:{value:1}}]),vertexShader:we.meshnormal_vert,fragmentShader:we.meshnormal_frag},sprite:{uniforms:oi([Zt.sprite,Zt.fog]),vertexShader:we.sprite_vert,fragmentShader:we.sprite_frag},background:{uniforms:{uvTransform:{value:new xe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:we.background_vert,fragmentShader:we.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xe}},vertexShader:we.backgroundCube_vert,fragmentShader:we.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:we.cube_vert,fragmentShader:we.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:we.equirect_vert,fragmentShader:we.equirect_frag},distance:{uniforms:oi([Zt.common,Zt.displacementmap,{referencePosition:{value:new it},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:we.distance_vert,fragmentShader:we.distance_frag},shadow:{uniforms:oi([Zt.lights,Zt.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:we.shadow_vert,fragmentShader:we.shadow_frag}};Ca.physical={uniforms:oi([Ca.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xe},clearcoatNormalScale:{value:new Ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new xe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xe},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xe},transmissionSamplerSize:{value:new Ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xe},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xe},anisotropyVector:{value:new Ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xe}}]),vertexShader:we.meshphysical_vert,fragmentShader:we.meshphysical_frag};const Fc={r:0,b:0,g:0},ER=new un,ZS=new xe;ZS.set(-1,0,0,0,1,0,0,0,1);function TR(o,t,i,s,l,c){const h=new Ae(0);let d=l===!0?0:1,m,p,_=null,g=0,v=null;function y(N){let C=N.isScene===!0?N.background:null;if(C&&C.isTexture){const U=N.backgroundBlurriness>0;C=t.get(C,U)}return C}function T(N){let C=!1;const U=y(N);U===null?S(h,d):U&&U.isColor&&(S(U,1),C=!0);const z=o.xr.getEnvironmentBlendMode();z==="additive"?i.buffers.color.setClear(0,0,0,1,c):z==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,c),(o.autoClear||C)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function D(N,C){const U=y(C);U&&U.isCubeTexture?(p===void 0&&(p=new en(new En(1,1,1),new xr({name:"BackgroundCubeMaterial",uniforms:Do(Ca.backgroundCube.uniforms),vertexShader:Ca.backgroundCube.vertexShader,fragmentShader:Ca.backgroundCube.fragmentShader,side:xi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(z,I,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(p)),p.material.uniforms.envMap.value=U,p.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,p.material.uniforms.backgroundRotation.value.setFromMatrix4(ER.makeRotationFromEuler(C.backgroundRotation)).transpose(),U.isRenderTargetTexture===!1&&p.material.uniforms.backgroundRotation.value.premultiply(ZS),p.material.toneMapped=Be.getTransfer(U.colorSpace)!==tn,(_!==U||g!==U.version||v!==o.toneMapping)&&(p.material.needsUpdate=!0,_=U,g=U.version,v=o.toneMapping),p.layers.enableAll(),N.unshift(p,p.geometry,p.material,0,0,null)):U&&U.isTexture&&(m===void 0&&(m=new en(new Co(2,2),new xr({name:"BackgroundMaterial",uniforms:Do(Ca.background.uniforms),vertexShader:Ca.background.vertexShader,fragmentShader:Ca.background.fragmentShader,side:ks,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(m)),m.material.uniforms.t2D.value=U,m.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,m.material.toneMapped=Be.getTransfer(U.colorSpace)!==tn,U.matrixAutoUpdate===!0&&U.updateMatrix(),m.material.uniforms.uvTransform.value.copy(U.matrix),(_!==U||g!==U.version||v!==o.toneMapping)&&(m.material.needsUpdate=!0,_=U,g=U.version,v=o.toneMapping),m.layers.enableAll(),N.unshift(m,m.geometry,m.material,0,0,null))}function S(N,C){N.getRGB(Fc,kS(o)),i.buffers.color.setClear(Fc.r,Fc.g,Fc.b,C,c)}function M(){p!==void 0&&(p.geometry.dispose(),p.material.dispose(),p=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return h},setClearColor:function(N,C=1){h.set(N),d=C,S(h,d)},getClearAlpha:function(){return d},setClearAlpha:function(N){d=N,S(h,d)},render:T,addToRenderList:D,dispose:M}}function bR(o,t){const i=o.getParameter(o.MAX_VERTEX_ATTRIBS),s={},l=v(null);let c=l,h=!1;function d(W,$,lt,G,et){let q=!1;const k=g(W,G,lt,$);c!==k&&(c=k,p(c.object)),q=y(W,G,lt,et),q&&T(W,G,lt,et),et!==null&&t.update(et,o.ELEMENT_ARRAY_BUFFER),(q||h)&&(h=!1,U(W,$,lt,G),et!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,t.get(et).buffer))}function m(){return o.createVertexArray()}function p(W){return o.bindVertexArray(W)}function _(W){return o.deleteVertexArray(W)}function g(W,$,lt,G){const et=G.wireframe===!0;let q=s[$.id];q===void 0&&(q={},s[$.id]=q);const k=W.isInstancedMesh===!0?W.id:0;let ft=q[k];ft===void 0&&(ft={},q[k]=ft);let at=ft[lt.id];at===void 0&&(at={},ft[lt.id]=at);let ht=at[et];return ht===void 0&&(ht=v(m()),at[et]=ht),ht}function v(W){const $=[],lt=[],G=[];for(let et=0;et<i;et++)$[et]=0,lt[et]=0,G[et]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:$,enabledAttributes:lt,attributeDivisors:G,object:W,attributes:{},index:null}}function y(W,$,lt,G){const et=c.attributes,q=$.attributes;let k=0;const ft=lt.getAttributes();for(const at in ft)if(ft[at].location>=0){const St=et[at];let Kt=q[at];if(Kt===void 0&&(at==="instanceMatrix"&&W.instanceMatrix&&(Kt=W.instanceMatrix),at==="instanceColor"&&W.instanceColor&&(Kt=W.instanceColor)),St===void 0||St.attribute!==Kt||Kt&&St.data!==Kt.data)return!0;k++}return c.attributesNum!==k||c.index!==G}function T(W,$,lt,G){const et={},q=$.attributes;let k=0;const ft=lt.getAttributes();for(const at in ft)if(ft[at].location>=0){let St=q[at];St===void 0&&(at==="instanceMatrix"&&W.instanceMatrix&&(St=W.instanceMatrix),at==="instanceColor"&&W.instanceColor&&(St=W.instanceColor));const Kt={};Kt.attribute=St,St&&St.data&&(Kt.data=St.data),et[at]=Kt,k++}c.attributes=et,c.attributesNum=k,c.index=G}function D(){const W=c.newAttributes;for(let $=0,lt=W.length;$<lt;$++)W[$]=0}function S(W){M(W,0)}function M(W,$){const lt=c.newAttributes,G=c.enabledAttributes,et=c.attributeDivisors;lt[W]=1,G[W]===0&&(o.enableVertexAttribArray(W),G[W]=1),et[W]!==$&&(o.vertexAttribDivisor(W,$),et[W]=$)}function N(){const W=c.newAttributes,$=c.enabledAttributes;for(let lt=0,G=$.length;lt<G;lt++)$[lt]!==W[lt]&&(o.disableVertexAttribArray(lt),$[lt]=0)}function C(W,$,lt,G,et,q,k){k===!0?o.vertexAttribIPointer(W,$,lt,et,q):o.vertexAttribPointer(W,$,lt,G,et,q)}function U(W,$,lt,G){D();const et=G.attributes,q=lt.getAttributes(),k=$.defaultAttributeValues;for(const ft in q){const at=q[ft];if(at.location>=0){let ht=et[ft];if(ht===void 0&&(ft==="instanceMatrix"&&W.instanceMatrix&&(ht=W.instanceMatrix),ft==="instanceColor"&&W.instanceColor&&(ht=W.instanceColor)),ht!==void 0){const St=ht.normalized,Kt=ht.itemSize,le=t.get(ht);if(le===void 0)continue;const L=le.buffer,tt=le.type,vt=le.bytesPerElement,Tt=tt===o.INT||tt===o.UNSIGNED_INT||ht.gpuType===dm;if(ht.isInterleavedBufferAttribute){const yt=ht.data,qt=yt.isInterleavedBuffer===!0?yt.stride:yt.itemSize,ue=ht.offset;if(yt.isInstancedInterleavedBuffer||yt.isInstancedBufferAttribute){for(let Et=0;Et<at.locationSize;Et++)M(at.location+Et,yt.meshPerAttribute);W.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=yt.meshPerAttribute*yt.count)}else for(let Et=0;Et<at.locationSize;Et++)S(at.location+Et);o.bindBuffer(o.ARRAY_BUFFER,L);for(let Et=0;Et<at.locationSize;Et++)C(at.location+Et,Kt/at.locationSize,tt,St,qt*vt,(ue+Kt/at.locationSize*Et)*vt,Tt)}else{if(ht.isInstancedBufferAttribute){for(let yt=0;yt<at.locationSize;yt++)M(at.location+yt,ht.meshPerAttribute);W.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let yt=0;yt<at.locationSize;yt++)S(at.location+yt);o.bindBuffer(o.ARRAY_BUFFER,L);for(let yt=0;yt<at.locationSize;yt++)C(at.location+yt,Kt/at.locationSize,tt,St,Kt*vt,Kt/at.locationSize*yt*vt,Tt)}}else if(k!==void 0){const St=k[ft];if(St!==void 0)switch(St.length){case 2:o.vertexAttrib2fv(at.location,St);break;case 3:o.vertexAttrib3fv(at.location,St);break;case 4:o.vertexAttrib4fv(at.location,St);break;default:o.vertexAttrib1fv(at.location,St)}}}}N()}function z(){Y();for(const W in s){const $=s[W];for(const lt in $){const G=$[lt];for(const et in G){const q=G[et];for(const k in q)_(q[k].object),delete q[k];delete G[et]}}delete s[W]}}function I(W){if(s[W.id]===void 0)return;const $=s[W.id];for(const lt in $){const G=$[lt];for(const et in G){const q=G[et];for(const k in q)_(q[k].object),delete q[k];delete G[et]}}delete s[W.id]}function E(W){for(const $ in s){const lt=s[$];for(const G in lt){const et=lt[G];if(et[W.id]===void 0)continue;const q=et[W.id];for(const k in q)_(q[k].object),delete q[k];delete et[W.id]}}}function A(W){for(const $ in s){const lt=s[$],G=W.isInstancedMesh===!0?W.id:0,et=lt[G];if(et!==void 0){for(const q in et){const k=et[q];for(const ft in k)_(k[ft].object),delete k[ft];delete et[q]}delete lt[G],Object.keys(lt).length===0&&delete s[$]}}}function Y(){H(),h=!0,c!==l&&(c=l,p(c.object))}function H(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:Y,resetDefaultState:H,dispose:z,releaseStatesOfGeometry:I,releaseStatesOfObject:A,releaseStatesOfProgram:E,initAttributes:D,enableAttribute:S,disableUnusedAttributes:N}}function AR(o,t,i){let s;function l(m){s=m}function c(m,p){o.drawArrays(s,m,p),i.update(p,s,1)}function h(m,p,_){_!==0&&(o.drawArraysInstanced(s,m,p,_),i.update(p,s,_))}function d(m,p,_){if(_===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(s,m,0,p,0,_);let v=0;for(let y=0;y<_;y++)v+=p[y];i.update(v,s,1)}this.setMode=l,this.render=c,this.renderInstances=h,this.renderMultiDraw=d}function RR(o,t,i,s){let l;function c(){if(l!==void 0)return l;if(t.has("EXT_texture_filter_anisotropic")===!0){const E=t.get("EXT_texture_filter_anisotropic");l=o.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function h(E){return!(E!==Da&&s.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(E){const A=E===Oa&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==Li&&E!==ha&&!A&&s.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE))}function m(E){if(E==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let p=i.precision!==void 0?i.precision:"highp";const _=m(p);_!==p&&(de("WebGLRenderer:",p,"not supported, using",_,"instead."),p=_);const g=i.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),v=i.logarithmicDepthBuffer===!0&&g===!1;i.reversedDepthBuffer===!0&&g===!1&&de("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),i.logarithmicDepthBuffer===!0&&g===!0&&de("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const y=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),T=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),D=o.getParameter(o.MAX_TEXTURE_SIZE),S=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),M=o.getParameter(o.MAX_VERTEX_ATTRIBS),N=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),C=o.getParameter(o.MAX_VARYING_VECTORS),U=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),z=o.getParameter(o.MAX_SAMPLES),I=o.getParameter(o.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:c,getMaxPrecision:m,textureFormatReadable:h,textureTypeReadable:d,precision:p,logarithmicDepthBuffer:v,reversedDepthBuffer:g,maxTextures:y,maxVertexTextures:T,maxTextureSize:D,maxCubemapSize:S,maxAttributes:M,maxVertexUniforms:N,maxVaryings:C,maxFragmentUniforms:U,maxSamples:z,samples:I}}function wR(o){const t=this;let i=null,s=0,l=!1,c=!1;const h=new Fs,d=new xe,m={value:null,needsUpdate:!1};this.uniform=m,this.numPlanes=0,this.numIntersection=0,this.init=function(g,v){const y=g.length!==0||v||s!==0||l;return l=v,s=g.length,y},this.beginShadows=function(){c=!0,_(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(g,v){i=_(g,v,0)},this.setState=function(g,v,y){const T=g.clippingPlanes,D=g.clipIntersection,S=g.clipShadows,M=o.get(g);if(!l||T===null||T.length===0||c&&!S)c?_(null):p();else{const N=c?0:s,C=N*4;let U=M.clippingState||null;m.value=U,U=_(T,v,C,y);for(let z=0;z!==C;++z)U[z]=i[z];M.clippingState=U,this.numIntersection=D?this.numPlanes:0,this.numPlanes+=N}};function p(){m.value!==i&&(m.value=i,m.needsUpdate=s>0),t.numPlanes=s,t.numIntersection=0}function _(g,v,y,T){const D=g!==null?g.length:0;let S=null;if(D!==0){if(S=m.value,T!==!0||S===null){const M=y+D*4,N=v.matrixWorldInverse;d.getNormalMatrix(N),(S===null||S.length<M)&&(S=new Float32Array(M));for(let C=0,U=y;C!==D;++C,U+=4)h.copy(g[C]).applyMatrix4(N,d),h.normal.toArray(S,U),S[U+3]=h.constant}m.value=S,m.needsUpdate=!0}return t.numPlanes=D,t.numIntersection=0,S}}class Cm extends Na{constructor(t=1,i={}){super(t,t,i),this.isWebGLCubeRenderTarget=!0;const s={width:t,height:t,depth:1},l=[s,s,s,s,s,s];this.texture=new HS(l),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const s={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new En(5,5,5),c=new xr({name:"CubemapFromEquirect",uniforms:Do(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,side:xi,blending:yo});c.uniforms.tEquirect.value=i;const h=new en(l,c),d=i.minFilter;return i.minFilter===Gs&&(i.minFilter=vi),new rm(1,10,this).update(t,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(t,i=!0,s=!0,l=!0){const c=t.getRenderTarget();for(let h=0;h<6;h++)t.setRenderTarget(this,h),t.clear(i,s,l);t.setRenderTarget(c)}}const Nx=256,CR=3,DR=20,KS=256,QS=16,NR=3,LR=new it,UR=new Ae;class af{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new rm(1,10,null),this._boxMesh=new en(new En(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,i=0,s=.1,l=100,c={}){const{size:h=256,position:d=LR}=c,m=this._renderer;this._setSize(h);const p=this._allocateTarget(),_=this._getSourceTarget(!0);i>0&&(_.texture.mipmapsAutoUpdate=!1);const g=m.autoClear,v=m.autoClearColor,y=m.autoClearDepth,T=m.autoClearStencil,D=t.background;m.autoClear=!0,m.autoClearColor=!0,m.autoClearDepth=!0,m.autoClearStencil=!0,D===null&&(t.background=m.getClearColor(UR));const S=new rm(s,l,_);return S.position.copy(d),S.update(m,t),m.autoClear=g,m.autoClearColor=v,m.autoClearDepth=y,m.autoClearStencil=T,t.background=D,i>0&&(_.texture.mipmapsAutoUpdate=!0,this._blur(p,i)),this._applyPMREM(p),p}fromEquirectangular(t,i=null){return this._fromTexture(t,i)}fromCubemap(t,i=null){return this._fromTexture(t,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ox(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ux(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,i){return i>0?1-Math.sqrt(1-t/i):0}_setSize(t){this._cubeSize=Math.max(Nx,DS(t))}_fromTexture(t,i){t.mapping===Ao||t.mapping===Hl?this._setSize(t.image.length===0?Nx:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const s=i||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(s),s}_allocateTarget(){const t=this._cubeSize,i=Lx(t,!1,!1),s=Math.log2(t)-CR;for(let l=0;l<=s;l++)i.texture.mipmaps.push({width:t>>l,height:t>>l});return i.texture.name="PMREM",i.texture.isPMREMTexture=!0,i}_getSourceTarget(t=!1){const i=this._cubeSize,s=this._sourceTarget;return(s===null||s.width!==i||t&&s.depthBuffer===!1)&&(s!==null&&s.dispose(),this._sourceTarget=Lx(i,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,i,s){const l=this._boxMesh,c=this._cubeCamera;l.material=s,c.renderTarget=t,c.activeMipmapLevel=i;const h=t.width>>i;t.viewport.set(0,0,h,h),c.update(this._renderer,l),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let i;t.mapping===Ao||t.mapping===Hl?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ox()),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ux()),i=this._equirectMaterial),i.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,i)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=OR(),this._integrationMaterial=PR());const i=this._cubeSize,s=t.texture.mipmaps.length-1,l=this._ggxMaterial.uniforms;l.envMap.value=this._sourceTarget.texture;const c=this._integrationMaterial.uniforms;c.envMap.value=this._sourceTarget.texture,c.sourceLod.value=Math.log2(i/QS);for(let h=0;h<=s;h++){const d=af.lodToRoughness(h,s);if(h>s-NR)c.roughness.value=d,this._renderCube(t,h,this._integrationMaterial);else{const m=d>0?Math.log2(i)+.5*Math.log2(6/(KS*Math.pow(d,4)))+.5:0;l.roughness.value=d,l.lodBias.value=m,this._renderCube(t,h,this._ggxMaterial)}}}_blur(t,i){this._blurMaterial===null&&(this._blurMaterial=IR());const s=this._blurMaterial,l=s.uniforms,c=this._sourceTarget;l.sigma.value=Math.min(i,Math.PI)/Math.SQRT2,l.envMap.value=c.texture,this._renderCube(t,0,s),l.envMap.value=t.texture,this._renderCube(c,0,s)}}function Lx(o,t,i){return new Cm(o,{minFilter:Gs,generateMipmaps:t,type:Oa,colorSpace:$c,depthBuffer:i})}function Yl(o,t,i){return new xr({name:o,uniforms:t,vertexShader:we.cube_vert,fragmentShader:i,side:xi,blending:yo,depthTest:!1,depthWrite:!1})}function OR(){return Yl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${KS}u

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
	`)}function PR(){return Yl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:QS}},`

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
	`)}function IR(){return Yl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${DR}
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
	`)}function Ux(){return Yl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ox(){return Yl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function zR(o){let t=new WeakMap,i=new WeakMap,s=null;function l(v,y=!1){return v==null?null:y?h(v):c(v)}function c(v){if(v&&v.isTexture){const y=v.mapping;if(y===Bd||y===Fd)if(t.has(v)){const T=t.get(v).texture;return d(T,v.mapping)}else{const T=v.image;if(T&&T.height>0){const D=new Cm(T.height);return D.fromEquirectangularTexture(o,v),t.set(v,D),v.addEventListener("dispose",p),d(D.texture,v.mapping)}else return null}}return v}function h(v){if(v&&v.isTexture&&v.isPMREMTexture!==!0){const y=v.mapping,T=y===Bd||y===Fd,D=y===Ao||y===Hl;if(T||D){let S=i.get(v);const M=S!==void 0?S.texture.pmremVersion:0;if(v.isRenderTargetTexture&&v.pmremVersion!==M)return s===null&&(s=new af(o)),S=T?s.fromEquirectangular(v,S):s.fromCubemap(v,S),S.texture.pmremVersion=v.pmremVersion,i.set(v,S),S.texture;if(S!==void 0)return S.texture;{const N=v.image;return T&&N&&N.height>0||D&&N&&m(N)?(s===null&&(s=new af(o)),S=T?s.fromEquirectangular(v):s.fromCubemap(v),S.texture.pmremVersion=v.pmremVersion,i.set(v,S),v.addEventListener("dispose",_),S.texture):null}}}return v}function d(v,y){return y===Bd?v.mapping=Ao:y===Fd&&(v.mapping=Hl),v}function m(v){let y=0;const T=6;for(let D=0;D<T;D++)v[D]!==void 0&&y++;return y===T}function p(v){const y=v.target;y.removeEventListener("dispose",p);const T=t.get(y);T!==void 0&&(t.delete(y),T.dispose())}function _(v){const y=v.target;y.removeEventListener("dispose",_);const T=i.get(y);T!==void 0&&(i.delete(y),T.dispose())}function g(){t=new WeakMap,i=new WeakMap,s!==null&&(s.dispose(),s=null)}return{get:l,dispose:g}}function BR(o){const t={};function i(s){if(t[s]!==void 0)return t[s];const l=o.getExtension(s);return t[s]=l,l}return{has:function(s){return i(s)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(s){const l=i(s);return l===null&&Zc("WebGLRenderer: "+s+" extension not supported."),l}}}function FR(o,t,i,s){const l={},c=new WeakMap,h=new FinalizationRegistry(T=>delete l[T]);function d(T){m(T.target)}function m(T){T.index!==null&&t.remove(T.index);for(const S in T.attributes)t.remove(T.attributes[S]);T.removeEventListener("dispose",d),delete l[T.id],h.unregister(T);const D=c.get(T);D&&(t.remove(D),c.delete(T)),s.releaseStatesOfGeometry(T),T.isInstancedBufferGeometry===!0&&delete T._maxInstanceCount,i.memory.geometries--}function p(T,D){return l[D.id]!==void 0||(D.addEventListener("dispose",d),l[D.id]=new WeakRef(D),h.register(D,D.id,D),i.memory.geometries++),D}function _(T){const D=T.attributes;for(const S in D)t.update(D[S],o.ARRAY_BUFFER)}function g(T){const D=T.index,S=T.attributes.position;let M=0;if(S===void 0)return;const N=D!==null?D.array.length:S.array.length/3-1,C=S.count>=65535?zS:IS,U=new C(Math.ceil(N/3)*6,1),z=U.array;if(D!==null){const E=D.array;M=D.version;for(let A=0,Y=0;A<N;A+=3){const H=E[A+0],W=E[A+1],$=E[A+2];z[Y++]=H,z[Y++]=W,z[Y++]=W,z[Y++]=$,z[Y++]=$,z[Y++]=H}}else{M=S.version;for(let E=0,A=0;E<N;E+=3){const Y=E+0,H=E+1,W=E+2;z[A++]=Y,z[A++]=H,z[A++]=H,z[A++]=W,z[A++]=W,z[A++]=Y}}U.version=M;const I=c.get(T);I&&t.remove(I),c.set(T,U)}function v(T){const D=c.get(T);if(D){const S=T.index;S!==null&&D.version<S.version&&g(T)}else g(T);return c.get(T)}function y(){for(const T in l){const D=l[T].deref();D!==void 0&&m(D)}}return{get:p,update:_,getWireframeAttribute:v,dispose:y}}function HR(o,t,i){let s;function l(g){s=g}let c,h;function d(g){c=g.type,h=g.bytesPerElement}function m(g,v){o.drawElements(s,v,c,g*h),i.update(v,s,1)}function p(g,v,y){y!==0&&(o.drawElementsInstanced(s,v,c,g*h,y),i.update(v,s,y))}function _(g,v,y){if(y===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(s,v,0,c,g,0,y);let D=0;for(let S=0;S<y;S++)D+=v[S];i.update(D,s,1)}this.setMode=l,this.setIndex=d,this.render=m,this.renderInstances=p,this.renderMultiDraw=_}function GR(o){const t={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function s(c,h,d){switch(i.calls++,h){case o.TRIANGLES:i.triangles+=d*(c/3);break;case o.LINES:i.lines+=d*(c/2);break;case o.LINE_STRIP:i.lines+=d*(c-1);break;case o.LINE_LOOP:i.lines+=d*c;break;case o.POINTS:i.points+=d*c;break;default:Ye("WebGLInfo: Unknown draw mode:",h);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:t,render:i,programs:null,autoReset:!0,reset:l,update:s}}function VR(o,t,i){const s=new WeakMap,l=new xn;function c(h,d,m){const p=h.morphTargetInfluences,_=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=_!==void 0?_.length:0;let v=s.get(d);if(v===void 0||v.count!==g){let H=function(){A.dispose(),s.delete(d),d.removeEventListener("dispose",H)};var y=H;v!==void 0&&v.texture.dispose();const T=d.morphAttributes.position!==void 0,D=d.morphAttributes.normal!==void 0,S=d.morphAttributes.color!==void 0,M=d.morphAttributes.position||[],N=d.morphAttributes.normal||[],C=d.morphAttributes.color||[];let U=0;T===!0&&(U=1),D===!0&&(U=2),S===!0&&(U=3);let z=d.attributes.position.count*U,I=1;z>t.maxTextureSize&&(I=Math.ceil(z/t.maxTextureSize),z=t.maxTextureSize);const E=new Float32Array(z*I*4*g),A=new US(E,z,I,g);A.type=ha,A.needsUpdate=!0;const Y=U*4;for(let W=0;W<g;W++){const $=M[W],lt=N[W],G=C[W],et=z*I*4*W;for(let q=0;q<$.count;q++){const k=q*Y;T===!0&&(l.fromBufferAttribute($,q),E[et+k+0]=l.x,E[et+k+1]=l.y,E[et+k+2]=l.z,E[et+k+3]=0),D===!0&&(l.fromBufferAttribute(lt,q),E[et+k+4]=l.x,E[et+k+5]=l.y,E[et+k+6]=l.z,E[et+k+7]=0),S===!0&&(l.fromBufferAttribute(G,q),E[et+k+8]=l.x,E[et+k+9]=l.y,E[et+k+10]=l.z,E[et+k+11]=G.itemSize===4?l.w:1)}}v={count:g,texture:A,size:new Ge(z,I)},s.set(d,v),d.addEventListener("dispose",H)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)m.getUniforms().setValue(o,"morphTexture",h.morphTexture,i);else{let T=0;for(let S=0;S<p.length;S++)T+=p[S];const D=d.morphTargetsRelative?1:1-T;m.getUniforms().setValue(o,"morphTargetBaseInfluence",D),m.getUniforms().setValue(o,"morphTargetInfluences",p)}m.getUniforms().setValue(o,"morphTargetsTexture",v.texture,i),m.getUniforms().setValue(o,"morphTargetsTextureSize",v.size)}return{update:c}}function kR(o,t,i,s,l){let c=new WeakMap;function h(p){const _=l.render.frame,g=p.geometry,v=t.get(p,g);if(c.get(v)!==_&&(t.update(v),c.set(v,_)),p.isInstancedMesh&&(p.hasEventListener("dispose",m)===!1&&p.addEventListener("dispose",m),c.get(p)!==_&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),c.set(p,_))),p.isSkinnedMesh){const y=p.skeleton;c.get(y)!==_&&(y.update(),c.set(y,_))}return v}function d(){c=new WeakMap}function m(p){const _=p.target;_.removeEventListener("dispose",m),s.releaseStatesOfObject(_),i.remove(_.instanceMatrix),_.instanceColor!==null&&i.remove(_.instanceColor)}return{update:h,dispose:d}}const XR={[hS]:"LINEAR_TONE_MAPPING",[dS]:"REINHARD_TONE_MAPPING",[pS]:"CINEON_TONE_MAPPING",[mS]:"ACES_FILMIC_TONE_MAPPING",[_S]:"AGX_TONE_MAPPING",[vS]:"NEUTRAL_TONE_MAPPING",[gS]:"CUSTOM_TONE_MAPPING"};function WR(o,t,i,s,l,c){const h=new Na(t,i,{type:o,depthBuffer:l,stencilBuffer:c,samples:s?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let d=null,m=null,p=null;const _=new Pa;_.setAttribute("position",new Ui([-1,3,0,-1,-1,0,3,-1,0],3)),_.setAttribute("uv",new Ui([0,2,0,0,2,0],2));const g=new Lb({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),v=new en(_,g),y=new WS(-1,1,1,-1,0,1);let T=null,D=null,S=!1,M,N=null,C=[],U=!1;this.setSize=function(z,I){h.setSize(z,I),d!==null&&d.setSize(z,I),m!==null&&m.setSize(z,I);for(let E=0;E<C.length;E++){const A=C[E];A.setSize&&A.setSize(z,I)}},this.setEffects=function(z){C=z,U=C.length>0&&C[0].isRenderPass===!0;const I=h.width,E=h.height;C.length>0&&d===null&&(d=new Na(I,E,{type:Oa,depthBuffer:!1,stencilBuffer:!1}),m=new Na(I,E,{type:Oa,depthBuffer:!1,stencilBuffer:!1}));const A=l===!0&&C.some(Y=>Y.needsDepthTexture===!0);A!==(h.depthTexture!==null)&&(A===!0&&p===null&&(p=new wo(I,E),c===!0&&(p.format=Vs,p.type=Ro)),h.dispose(),h.depthTexture=A?p:null,h.resolveDepthBuffer=A,h.storeMultisampledDepthBuffer=A);for(let Y=0;Y<C.length;Y++){const H=C[Y];H.setSize&&H.setSize(I,E),A&&H.needsDepthTexture===!0&&H.setDepthTexture&&H.setDepthTexture(p)}},this.begin=function(z,I){if(S||z.toneMapping===ss&&C.length===0)return!1;if(N=I,I!==null){const E=I.width,A=I.height;(h.width!==E||h.height!==A)&&this.setSize(E,A)}return U===!1&&z.setRenderTarget(h),M=z.toneMapping,z.toneMapping=ss,!0},this.hasRenderPass=function(){return U},this.end=function(z,I){z.toneMapping=M,S=!0;let E=h,A=d;for(let Y=0;Y<C.length;Y++){const H=C[Y];H.enabled!==!1&&(H.render(z,A,E,I),H.needsSwap!==!1&&(E=A,A=A===d?m:d))}if(T!==z.outputColorSpace||D!==z.toneMapping){T=z.outputColorSpace,D=z.toneMapping,g.defines={},Be.getTransfer(T)===tn&&(g.defines.SRGB_TRANSFER="");const Y=XR[D];Y&&(g.defines[Y]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=E.texture,z.setRenderTarget(N),z.render(v,y),N=null,S=!1},this.isCompositing=function(){return S},this.dispose=function(){h.dispose(),d!==null&&d.dispose(),m!==null&&m.dispose(),_.dispose(),g.dispose()}}const JS=new ei,jS=new wo(1,1),$S=new GS(1),tM=new US,eM=new ob,nM=new HS,Px=[],Ix=[],zx=new Float32Array(16),Bx=new Float32Array(9),Fx=new Float32Array(4);function Po(o,t,i){const s=o[0];if(s<=0||s>0)return o;const l=t*i;let c=Px[l];if(c===void 0&&(c=new Float32Array(l),Px[l]=c),t!==0){s.toArray(c,0);for(let h=1,d=0;h!==t;++h)d+=i,o[h].toArray(c,d)}return c}function zn(o,t){if(o.length!==t.length)return!1;for(let i=0,s=o.length;i<s;i++)if(o[i]!==t[i])return!1;return!0}function Bn(o,t){for(let i=0,s=t.length;i<s;i++)o[i]=t[i]}function of(o,t){let i=Ix[t];i===void 0&&(i=new Int32Array(t),Ix[t]=i);for(let s=0;s!==t;++s)i[s]=o.allocateTextureUnit();return i}function qR(o,t){const i=this.cache;i[0]!==t&&(o.uniform1f(this.addr,t),i[0]=t)}function YR(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y)&&(o.uniform2f(this.addr,t.x,t.y),i[0]=t.x,i[1]=t.y);else{if(zn(i,t))return;o.uniform2fv(this.addr,t),Bn(i,t)}}function ZR(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z)&&(o.uniform3f(this.addr,t.x,t.y,t.z),i[0]=t.x,i[1]=t.y,i[2]=t.z);else if(t.r!==void 0)(i[0]!==t.r||i[1]!==t.g||i[2]!==t.b)&&(o.uniform3f(this.addr,t.r,t.g,t.b),i[0]=t.r,i[1]=t.g,i[2]=t.b);else{if(zn(i,t))return;o.uniform3fv(this.addr,t),Bn(i,t)}}function KR(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z||i[3]!==t.w)&&(o.uniform4f(this.addr,t.x,t.y,t.z,t.w),i[0]=t.x,i[1]=t.y,i[2]=t.z,i[3]=t.w);else{if(zn(i,t))return;o.uniform4fv(this.addr,t),Bn(i,t)}}function QR(o,t){const i=this.cache,s=t.elements;if(s===void 0){if(zn(i,t))return;o.uniformMatrix2fv(this.addr,!1,t),Bn(i,t)}else{if(zn(i,s))return;Fx.set(s),o.uniformMatrix2fv(this.addr,!1,Fx),Bn(i,s)}}function JR(o,t){const i=this.cache,s=t.elements;if(s===void 0){if(zn(i,t))return;o.uniformMatrix3fv(this.addr,!1,t),Bn(i,t)}else{if(zn(i,s))return;Bx.set(s),o.uniformMatrix3fv(this.addr,!1,Bx),Bn(i,s)}}function jR(o,t){const i=this.cache,s=t.elements;if(s===void 0){if(zn(i,t))return;o.uniformMatrix4fv(this.addr,!1,t),Bn(i,t)}else{if(zn(i,s))return;zx.set(s),o.uniformMatrix4fv(this.addr,!1,zx),Bn(i,s)}}function $R(o,t){const i=this.cache;i[0]!==t&&(o.uniform1i(this.addr,t),i[0]=t)}function tw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y)&&(o.uniform2i(this.addr,t.x,t.y),i[0]=t.x,i[1]=t.y);else{if(zn(i,t))return;o.uniform2iv(this.addr,t),Bn(i,t)}}function ew(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z)&&(o.uniform3i(this.addr,t.x,t.y,t.z),i[0]=t.x,i[1]=t.y,i[2]=t.z);else{if(zn(i,t))return;o.uniform3iv(this.addr,t),Bn(i,t)}}function nw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z||i[3]!==t.w)&&(o.uniform4i(this.addr,t.x,t.y,t.z,t.w),i[0]=t.x,i[1]=t.y,i[2]=t.z,i[3]=t.w);else{if(zn(i,t))return;o.uniform4iv(this.addr,t),Bn(i,t)}}function iw(o,t){const i=this.cache;i[0]!==t&&(o.uniform1ui(this.addr,t),i[0]=t)}function aw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y)&&(o.uniform2ui(this.addr,t.x,t.y),i[0]=t.x,i[1]=t.y);else{if(zn(i,t))return;o.uniform2uiv(this.addr,t),Bn(i,t)}}function sw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z)&&(o.uniform3ui(this.addr,t.x,t.y,t.z),i[0]=t.x,i[1]=t.y,i[2]=t.z);else{if(zn(i,t))return;o.uniform3uiv(this.addr,t),Bn(i,t)}}function rw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z||i[3]!==t.w)&&(o.uniform4ui(this.addr,t.x,t.y,t.z,t.w),i[0]=t.x,i[1]=t.y,i[2]=t.z,i[3]=t.w);else{if(zn(i,t))return;o.uniform4uiv(this.addr,t),Bn(i,t)}}function lf(o){return o.version===0&&(o.compareFunction=wS,o.needsUpdate=!0),o}function ow(o,t,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l);let c;this.type===o.SAMPLER_2D_SHADOW?c=lf(jS):c=JS,i.setTexture2D(t||c,l)}function lw(o,t,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture3D(t||eM,l)}function uw(o,t,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l);let c;this.type===o.SAMPLER_CUBE_SHADOW?c=lf($S):c=nM,i.setTextureCube(t||c,l)}function cw(o,t,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture2DArray(t||tM,l)}function fw(o){switch(o){case 5126:return qR;case 35664:return YR;case 35665:return ZR;case 35666:return KR;case 35674:return QR;case 35675:return JR;case 35676:return jR;case 5124:case 35670:return $R;case 35667:case 35671:return tw;case 35668:case 35672:return ew;case 35669:case 35673:return nw;case 5125:return iw;case 36294:return aw;case 36295:return sw;case 36296:return rw;case 35678:case 36198:case 36298:case 36306:case 35682:return ow;case 35679:case 36299:case 36307:return lw;case 35680:case 36300:case 36308:case 36293:return uw;case 36289:case 36303:case 36311:case 36292:return cw}}function hw(o,t){o.uniform1fv(this.addr,t)}function dw(o,t){const i=Po(t,this.size,2);o.uniform2fv(this.addr,i)}function pw(o,t){const i=Po(t,this.size,3);o.uniform3fv(this.addr,i)}function mw(o,t){const i=Po(t,this.size,4);o.uniform4fv(this.addr,i)}function gw(o,t){const i=Po(t,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function _w(o,t){const i=Po(t,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function vw(o,t){const i=Po(t,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function xw(o,t){o.uniform1iv(this.addr,t)}function Sw(o,t){o.uniform2iv(this.addr,t)}function Mw(o,t){o.uniform3iv(this.addr,t)}function yw(o,t){o.uniform4iv(this.addr,t)}function Ew(o,t){o.uniform1uiv(this.addr,t)}function Tw(o,t){o.uniform2uiv(this.addr,t)}function bw(o,t){o.uniform3uiv(this.addr,t)}function Aw(o,t){o.uniform4uiv(this.addr,t)}function Rw(o,t,i){const s=this.cache,l=t.length,c=of(i,l);zn(s,c)||(o.uniform1iv(this.addr,c),Bn(s,c));let h;this.type===o.SAMPLER_2D_SHADOW?h=lf(jS):h=JS;for(let d=0;d!==l;++d)i.setTexture2D(t[d]||h,c[d])}function ww(o,t,i){const s=this.cache,l=t.length,c=of(i,l);zn(s,c)||(o.uniform1iv(this.addr,c),Bn(s,c));for(let h=0;h!==l;++h)i.setTexture3D(t[h]||eM,c[h])}function Cw(o,t,i){const s=this.cache,l=t.length,c=of(i,l);zn(s,c)||(o.uniform1iv(this.addr,c),Bn(s,c));let h;this.type===o.SAMPLER_CUBE_SHADOW?h=lf($S):h=nM;for(let d=0;d!==l;++d)i.setTextureCube(t[d]||h,c[d])}function Dw(o,t,i){const s=this.cache,l=t.length,c=of(i,l);zn(s,c)||(o.uniform1iv(this.addr,c),Bn(s,c));for(let h=0;h!==l;++h)i.setTexture2DArray(t[h]||tM,c[h])}function Nw(o){switch(o){case 5126:return hw;case 35664:return dw;case 35665:return pw;case 35666:return mw;case 35674:return gw;case 35675:return _w;case 35676:return vw;case 5124:case 35670:return xw;case 35667:case 35671:return Sw;case 35668:case 35672:return Mw;case 35669:case 35673:return yw;case 5125:return Ew;case 36294:return Tw;case 36295:return bw;case 36296:return Aw;case 35678:case 36198:case 36298:case 36306:case 35682:return Rw;case 35679:case 36299:case 36307:return ww;case 35680:case 36300:case 36308:case 36293:return Cw;case 36289:case 36303:case 36311:case 36292:return Dw}}class Lw{constructor(t,i,s){this.id=t,this.addr=s,this.cache=[],this.type=i.type,this.setValue=fw(i.type)}}class Uw{constructor(t,i,s){this.id=t,this.addr=s,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=Nw(i.type)}}class Ow{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,i,s){const l=this.seq;for(let c=0,h=l.length;c!==h;++c){const d=l[c];d.setValue(t,i[d.id],s)}}}const hp=/(\w+)(\])?(\[|\.)?/g;function Hx(o,t){o.seq.push(t),o.map[t.id]=t}function Pw(o,t,i){const s=o.name,l=s.length;for(hp.lastIndex=0;;){const c=hp.exec(s),h=hp.lastIndex;let d=c[1];const m=c[2]==="]",p=c[3];if(m&&(d=d|0),p===void 0||p==="["&&h+2===l){Hx(i,p===void 0?new Lw(d,o,t):new Uw(d,o,t));break}else{let g=i.map[d];g===void 0&&(g=new Ow(d),Hx(i,g)),i=g}}}class Kc{constructor(t,i){this.seq=[],this.map={};const s=t.getProgramParameter(i,t.ACTIVE_UNIFORMS);for(let h=0;h<s;++h){const d=t.getActiveUniform(i,h),m=t.getUniformLocation(i,d.name);Pw(d,m,this)}const l=[],c=[];for(const h of this.seq)h.type===t.SAMPLER_2D_SHADOW||h.type===t.SAMPLER_CUBE_SHADOW||h.type===t.SAMPLER_2D_ARRAY_SHADOW?l.push(h):c.push(h);l.length>0&&(this.seq=l.concat(c))}setValue(t,i,s,l){const c=this.map[i];c!==void 0&&c.setValue(t,s,l)}setOptional(t,i,s){const l=i[s];l!==void 0&&this.setValue(t,s,l)}static upload(t,i,s,l){for(let c=0,h=i.length;c!==h;++c){const d=i[c],m=s[d.id];m.needsUpdate!==!1&&d.setValue(t,m.value,l)}}static seqWithValue(t,i){const s=[];for(let l=0,c=t.length;l!==c;++l){const h=t[l];h.id in i&&s.push(h)}return s}}function Gx(o,t,i){const s=o.createShader(t);return o.shaderSource(s,i),o.compileShader(s),s}const Iw=37297;let zw=0;function Bw(o,t){const i=o.split(`
`),s=[],l=Math.max(t-6,0),c=Math.min(t+6,i.length);for(let h=l;h<c;h++){const d=h+1;s.push(`${d===t?">":" "} ${d}: ${i[h]}`)}return s.join(`
`)}const Vx=new xe;function Fw(o){Be._getMatrix(Vx,Be.workingColorSpace,o);const t=`mat3( ${Vx.elements.map(i=>i.toFixed(4))} )`;switch(Be.getTransfer(o)){case tf:return[t,"LinearTransferOETF"];case tn:return[t,"sRGBTransferOETF"];default:return de("WebGLProgram: Unsupported color space: ",o),[t,"LinearTransferOETF"]}}function kx(o,t,i){const s=o.getShaderParameter(t,o.COMPILE_STATUS),c=(o.getShaderInfoLog(t)||"").trim();if(s&&c==="")return"";const h=/ERROR: 0:(\d+)/.exec(c);if(h){const d=parseInt(h[1]);return i.toUpperCase()+`

`+c+`

`+Bw(o.getShaderSource(t),d)}else return c}function Hw(o,t){const i=Fw(t);return[`vec4 ${o}( vec4 value ) {`,`	return ${i[1]}( vec4( ${i[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Gw={[hS]:"Linear",[dS]:"Reinhard",[pS]:"Cineon",[mS]:"ACESFilmic",[_S]:"AgX",[vS]:"Neutral",[gS]:"Custom"};function Vw(o,t){const i=Gw[t];return i===void 0?(de("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+o+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const Hc=new it;function kw(){Be.getLuminanceCoefficients(Hc);const o=Hc.x.toFixed(4),t=Hc.y.toFixed(4),i=Hc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${t}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xw(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Il).join(`
`)}function Ww(o){const t=[];for(const i in o){const s=o[i];s!==!1&&t.push("#define "+i+" "+s)}return t.join(`
`)}function qw(o,t){const i={},s=o.getProgramParameter(t,o.ACTIVE_ATTRIBUTES);for(let l=0;l<s;l++){const c=o.getActiveAttrib(t,l),h=c.name;let d=1;c.type===o.FLOAT_MAT2&&(d=2),c.type===o.FLOAT_MAT3&&(d=3),c.type===o.FLOAT_MAT4&&(d=4),i[h]={type:c.type,location:o.getAttribLocation(t,h),locationSize:d}}return i}function Il(o){return o!==""}function Xx(o,t){const i=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return o.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Wx(o,t){return o.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Yw=/^[ \t]*#include +<([\w\d./]+)>/gm;function om(o){return o.replace(Yw,Zw)}function Zw(o,t){const i=we[t];if(i===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return om(i)}const Kw=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function qx(o){return o.replace(Kw,Qw)}function Qw(o,t,i,s){let l="";for(let c=parseInt(t);c<parseInt(i);c++)l+=s.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function Yx(o){let t=`precision ${o.precision} float;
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
	`;return o.precision==="highp"?t+=`
#define HIGH_PRECISION`:o.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Jw={[kc]:"SHADOWMAP_TYPE_PCF",[Pl]:"SHADOWMAP_TYPE_VSM"};function jw(o){return Jw[o.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const $w={[Hl]:"ENVMAP_MODE_REFRACTION"};function t3(o){return o.envMap===!1?"ENVMAP_MODE_REFLECTION":$w[o.envMapMode]||"ENVMAP_MODE_REFLECTION"}const e3={[hm]:"ENVMAP_BLENDING_MULTIPLY",[ET]:"ENVMAP_BLENDING_MIX",[TT]:"ENVMAP_BLENDING_ADD"};function n3(o){return o.envMap===!1?"ENVMAP_BLENDING_NONE":e3[o.combine]||"ENVMAP_BLENDING_NONE"}function i3(o,t,i,s){const l=o.getContext(),c=i.defines;let h=i.vertexShader,d=i.fragmentShader;const m=jw(i),p=i.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",_=t3(i),g=n3(i),v=Xw(i),y=Ww(c),T=l.createProgram();let D,S,M=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(D=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y].filter(Il).join(`
`),D.length>0&&(D+=`
`),S=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y].filter(Il).join(`
`),S.length>0&&(S+=`
`)):(D=[Yx(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+_:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+i.diffuseRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexNormals?"#define HAS_NORMAL":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Il).join(`
`),S=[Yx(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,y,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+p:"",i.envMap?"#define "+_:"",i.envMap?"#define "+g:"",i.envMapPMREM?"#define ENVMAP_MAX_LOD "+i.envMapMaxLod+".0":"",i.envMapPMREM?"#define ENVMAP_SIZE "+i.envMapSize+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.retroreflection?"#define USE_RETROREFLECTION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas||i.batchingColor?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==ss?"#define TONE_MAPPING":"",i.toneMapping!==ss?we.tonemapping_pars_fragment:"",i.toneMapping!==ss?Vw("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",we.colorspace_pars_fragment,Hw("linearToOutputTexel",i.outputColorSpace),kw(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Il).join(`
`)),h=om(h),h=Xx(h,i),h=Wx(h,i),d=om(d),d=Xx(d,i),d=Wx(d,i),h=qx(h),d=qx(d),i.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,D=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+D,S=["#define varying in",i.glslVersion===jv?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===jv?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+S);const N=M+D+h,C=M+S+d,U=Gx(l,l.VERTEX_SHADER,N),z=Gx(l,l.FRAGMENT_SHADER,C);l.attachShader(T,U),l.attachShader(T,z),i.index0AttributeName!==void 0?l.bindAttribLocation(T,0,i.index0AttributeName):i.hasPositionAttribute===!0&&l.bindAttribLocation(T,0,"position"),l.linkProgram(T);function I(H){if(o.debug.checkShaderErrors){const W=l.getProgramInfoLog(T)||"",$=l.getShaderInfoLog(U)||"",lt=l.getShaderInfoLog(z)||"",G=W.trim(),et=$.trim(),q=lt.trim();let k=!0,ft=!0;if(l.getProgramParameter(T,l.LINK_STATUS)===!1)if(k=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(l,T,U,z);else{const at=kx(l,U,"vertex"),ht=kx(l,z,"fragment");Ye("WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(T,l.VALIDATE_STATUS)+`

Material Name: `+H.name+`
Material Type: `+H.type+`

Program Info Log: `+G+`
`+at+`
`+ht)}else G!==""?de("WebGLProgram: Program Info Log:",G):(et===""||q==="")&&(ft=!1);ft&&(H.diagnostics={runnable:k,programLog:G,vertexShader:{log:et,prefix:D},fragmentShader:{log:q,prefix:S}})}l.deleteShader(U),l.deleteShader(z),E=new Kc(l,T),A=qw(l,T)}let E;this.getUniforms=function(){return E===void 0&&I(this),E};let A;this.getAttributes=function(){return A===void 0&&I(this),A};let Y=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return Y===!1&&(Y=l.getProgramParameter(T,Iw)),Y},this.destroy=function(){s.releaseStatesOfProgram(this),l.deleteProgram(T),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=zw++,this.cacheKey=t,this.usedTimes=1,this.program=T,this.vertexShader=U,this.fragmentShader=z,this}let a3=0;class s3{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,i,s){const l=this._getShaderCacheForMaterial(t);return l.has(i)===!1&&(l.add(i),i.usedTimes++),l.has(s)===!1&&(l.add(s),s.usedTimes++),this}remove(t){const i=this.materialCache.get(t);for(const s of i)s.usedTimes--,s.usedTimes===0&&this.shaderCache.delete(s.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const i=this.materialCache;let s=i.get(t);return s===void 0&&(s=new Set,i.set(t,s)),s}_getShaderStage(t){const i=this.shaderCache;let s=i.get(t);return s===void 0&&(s=new r3(t),i.set(t,s)),s}}class r3{constructor(t){this.id=a3++,this.code=t,this.usedTimes=0}}function o3(o){return o===vr||o===Jc||o===jc}function l3(o,t,i,s,l,c){const h=new OS,d=new s3,m=new Set,p=[],_=new Map,g=s.logarithmicDepthBuffer,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(E){return m.add(E),E===0?"uv":`uv${E}`}function T(E,A,Y,H,W,$){const lt=H.fog,G=W.geometry,et=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?H.environment:null,q=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap,k=t.get(E.envMap||et,q),ft=v[E.type];let at=s.precision;E.precision!==null&&(at=s.getMaxPrecision(E.precision),at!==E.precision&&de("WebGLProgram.getParameters:",E.precision,"not supported, using",at,"instead."));const ht=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,St=ht!==void 0?ht.length:0;let Kt=0;G.morphAttributes.position!==void 0&&(Kt=1),G.morphAttributes.normal!==void 0&&(Kt=2),G.morphAttributes.color!==void 0&&(Kt=3);let le,L,tt,vt;if(ft){const Xt=Ca[ft];le=Xt.vertexShader,L=Xt.fragmentShader}else{le=E.vertexShader,L=E.fragmentShader;const Xt=d.getVertexShaderStage(E),ze=d.getFragmentShaderStage(E);d.update(E,Xt,ze),tt=Xt.id,vt=ze.id}const Tt=o.getRenderTarget(),yt=o.state.buffers.depth.getReversed(),qt=W.isInstancedMesh===!0,ue=W.isBatchedMesh===!0,Et=!!E.map,kt=!!E.matcap,Ce=!!k,ge=Ce&&k.isPMREMTexture===!0,cn=!!E.aoMap,Re=!!E.lightMap,Ne=!!E.bumpMap&&E.wireframe===!1,se=!!E.normalMap,an=!!E.displacementMap,ke=!!E.emissiveMap,Ve=!!E.metalnessMap,An=!!E.roughnessMap,Rn=E.anisotropy>0,P=E.clearcoat>0,te=E.diffuseRoughness>0,wt=E.dispersion>0,bt=E.retroreflectivity>0,Mt=E.iridescence>0,Yt=E.sheen>0,Gt=E.transmission>0,re=Rn&&!!E.anisotropyMap,O=P&&!!E.clearcoatMap,b=P&&!!E.clearcoatNormalMap,j=P&&!!E.clearcoatRoughnessMap,At=te&&!!E.diffuseRoughnessMap,gt=Mt&&!!E.iridescenceMap,zt=Mt&&!!E.iridescenceThicknessMap,Ht=Yt&&!!E.sheenColorMap,dt=Yt&&!!E.sheenRoughnessMap,mt=!!E.specularMap,Bt=!!E.specularColorMap,F=!!E.specularIntensityMap,pt=Gt&&!!E.transmissionMap,ct=Gt&&!!E.thicknessMap,Ut=!!E.gradientMap,Dt=!!E.alphaMap,Nt=E.alphaTest>0,ee=!!E.alphaHash,ae=!!E.extensions;let Rt=ss;E.toneMapped&&(Tt===null||Tt.isXRRenderTarget===!0)&&(Rt=o.toneMapping);const Jt=ge?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,_e={shaderID:ft,shaderType:E.type,shaderName:E.name,vertexShader:le,fragmentShader:L,defines:E.defines,customVertexShaderID:tt,customFragmentShaderID:vt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:at,batching:ue,batchingColor:ue&&W._colorsTexture!==null,instancing:qt,instancingColor:qt&&W.instanceColor!==null,instancingMorph:qt&&W.morphTexture!==null,outputColorSpace:Tt===null?o.outputColorSpace:Tt.isXRRenderTarget===!0?Tt.texture.colorSpace:Be.workingColorSpace,alphaToCoverage:!!E.alphaToCoverage,map:Et,matcap:kt,envMap:Ce,envMapMode:Ce&&k.mapping,envMapPMREM:ge,envMapMaxLod:ge?Jt.length-1:null,envMapSize:ge?Jt[0].width:null,aoMap:cn,lightMap:Re,bumpMap:Ne,normalMap:se,displacementMap:an,emissiveMap:ke,normalMapObjectSpace:se&&E.normalMapType===RT,normalMapTangentSpace:se&&E.normalMapType===sm,packedNormalMap:se&&E.normalMapType===sm&&o3(E.normalMap.format),metalnessMap:Ve,roughnessMap:An,anisotropy:Rn,anisotropyMap:re,clearcoat:P,clearcoatMap:O,clearcoatNormalMap:b,clearcoatRoughnessMap:j,diffuseRoughness:te,diffuseRoughnessMap:At,dispersion:wt,retroreflection:bt,iridescence:Mt,iridescenceMap:gt,iridescenceThicknessMap:zt,sheen:Yt,sheenColorMap:Ht,sheenRoughnessMap:dt,specularMap:mt,specularColorMap:Bt,specularIntensityMap:F,transmission:Gt,transmissionMap:pt,thicknessMap:ct,gradientMap:Ut,opaque:E.transparent===!1&&E.blending===zl&&E.alphaToCoverage===!1,alphaMap:Dt,alphaTest:Nt,alphaHash:ee,combine:E.combine,mapUv:Et&&y(E.map.channel),aoMapUv:cn&&y(E.aoMap.channel),lightMapUv:Re&&y(E.lightMap.channel),bumpMapUv:Ne&&y(E.bumpMap.channel),normalMapUv:se&&y(E.normalMap.channel),displacementMapUv:an&&y(E.displacementMap.channel),emissiveMapUv:ke&&y(E.emissiveMap.channel),metalnessMapUv:Ve&&y(E.metalnessMap.channel),roughnessMapUv:An&&y(E.roughnessMap.channel),anisotropyMapUv:re&&y(E.anisotropyMap.channel),clearcoatMapUv:O&&y(E.clearcoatMap.channel),clearcoatNormalMapUv:b&&y(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&y(E.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:At&&y(E.diffuseRoughnessMap.channel),iridescenceMapUv:gt&&y(E.iridescenceMap.channel),iridescenceThicknessMapUv:zt&&y(E.iridescenceThicknessMap.channel),sheenColorMapUv:Ht&&y(E.sheenColorMap.channel),sheenRoughnessMapUv:dt&&y(E.sheenRoughnessMap.channel),specularMapUv:mt&&y(E.specularMap.channel),specularColorMapUv:Bt&&y(E.specularColorMap.channel),specularIntensityMapUv:F&&y(E.specularIntensityMap.channel),transmissionMapUv:pt&&y(E.transmissionMap.channel),thicknessMapUv:ct&&y(E.thicknessMap.channel),alphaMapUv:Dt&&y(E.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(se||Rn),vertexNormals:!!G.attributes.normal,vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:W.isPoints===!0&&!!G.attributes.uv&&(Et||Dt),fog:!!lt,useFog:E.fog===!0,fogExp2:!!lt&&lt.isFogExp2,flatShading:E.wireframe===!1&&(E.flatShading===!0||G.attributes.normal===void 0&&se===!1&&(E.isMeshLambertMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isMeshPhysicalMaterial)),sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:yt,skinning:W.isSkinnedMesh===!0,hasPositionAttribute:G.attributes.position!==void 0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:Kt,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:$.filter(Xt=>Xt.texture!==null).length,numClippingPlanes:c.numPlanes,numClipIntersection:c.numIntersection,dithering:E.dithering,shadowMapEnabled:o.shadowMap.enabled&&Y.length>0,shadowMapType:o.shadowMap.type,toneMapping:Rt,decodeVideoTexture:Et&&E.map.isVideoTexture===!0&&Be.getTransfer(E.map.colorSpace)===tn,decodeVideoTextureEmissive:ke&&E.emissiveMap.isVideoTexture===!0&&Be.getTransfer(E.emissiveMap.colorSpace)===tn,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Ki,flipSided:E.side===xi,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:ae&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&E.extensions.multiDraw===!0||ue)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return _e.vertexUv1s=m.has(1),_e.vertexUv2s=m.has(2),_e.vertexUv3s=m.has(3),m.clear(),_e}function D(E){const A=[];if(E.shaderID?A.push(E.shaderID):(A.push(E.customVertexShaderID),A.push(E.customFragmentShaderID)),E.defines!==void 0)for(const Y in E.defines)A.push(Y),A.push(E.defines[Y]);return E.isRawShaderMaterial===!1&&(S(A,E),M(A,E),A.push(o.outputColorSpace)),A.push(E.customProgramCacheKey),A.join()}function S(E,A){E.push(A.precision),E.push(A.outputColorSpace),E.push(A.envMapMode),E.push(A.envMapPMREM),E.push(A.envMapMaxLod),E.push(A.envMapSize),E.push(A.mapUv),E.push(A.alphaMapUv),E.push(A.lightMapUv),E.push(A.aoMapUv),E.push(A.bumpMapUv),E.push(A.normalMapUv),E.push(A.displacementMapUv),E.push(A.emissiveMapUv),E.push(A.metalnessMapUv),E.push(A.roughnessMapUv),E.push(A.anisotropyMapUv),E.push(A.clearcoatMapUv),E.push(A.clearcoatNormalMapUv),E.push(A.clearcoatRoughnessMapUv),E.push(A.diffuseRoughnessMapUv),E.push(A.iridescenceMapUv),E.push(A.iridescenceThicknessMapUv),E.push(A.sheenColorMapUv),E.push(A.sheenRoughnessMapUv),E.push(A.specularMapUv),E.push(A.specularColorMapUv),E.push(A.specularIntensityMapUv),E.push(A.transmissionMapUv),E.push(A.thicknessMapUv),E.push(A.combine),E.push(A.fogExp2),E.push(A.sizeAttenuation),E.push(A.morphTargetsCount),E.push(A.numSunLights),E.push(A.numDirLights),E.push(A.numPointLights),E.push(A.numSpotLights),E.push(A.numSpotLightMaps),E.push(A.numHemiLights),E.push(A.numRectAreaLights),E.push(A.numSunLightShadows),E.push(A.numDirLightShadows),E.push(A.numPointLightShadows),E.push(A.numSpotLightShadows),E.push(A.numSpotLightShadowsWithMaps),E.push(A.numLightProbes),E.push(A.numLightProbeGrids),E.push(A.shadowMapType),E.push(A.toneMapping),E.push(A.numClippingPlanes),E.push(A.numClipIntersection),E.push(A.depthPacking)}function M(E,A){h.disableAll(),A.instancing&&h.enable(0),A.instancingColor&&h.enable(1),A.instancingMorph&&h.enable(2),A.matcap&&h.enable(3),A.envMap&&h.enable(4),A.normalMapObjectSpace&&h.enable(5),A.normalMapTangentSpace&&h.enable(6),A.clearcoat&&h.enable(7),A.iridescence&&h.enable(8),A.alphaTest&&h.enable(9),A.vertexColors&&h.enable(10),A.vertexAlphas&&h.enable(11),A.vertexUv1s&&h.enable(12),A.vertexUv2s&&h.enable(13),A.vertexUv3s&&h.enable(14),A.vertexTangents&&h.enable(15),A.anisotropy&&h.enable(16),A.alphaHash&&h.enable(17),A.batching&&h.enable(18),A.dispersion&&h.enable(19),A.retroreflection&&h.enable(24),A.diffuseRoughness&&h.enable(25),A.batchingColor&&h.enable(20),A.gradientMap&&h.enable(21),A.packedNormalMap&&h.enable(22),A.vertexNormals&&h.enable(23),E.push(h.mask),h.disableAll(),A.fog&&h.enable(0),A.useFog&&h.enable(1),A.flatShading&&h.enable(2),A.logarithmicDepthBuffer&&h.enable(3),A.reversedDepthBuffer&&h.enable(4),A.skinning&&h.enable(5),A.morphTargets&&h.enable(6),A.morphNormals&&h.enable(7),A.morphColors&&h.enable(8),A.premultipliedAlpha&&h.enable(9),A.shadowMapEnabled&&h.enable(10),A.doubleSided&&h.enable(11),A.flipSided&&h.enable(12),A.useDepthPacking&&h.enable(13),A.dithering&&h.enable(14),A.transmission&&h.enable(15),A.sheen&&h.enable(16),A.opaque&&h.enable(17),A.pointsUvs&&h.enable(18),A.decodeVideoTexture&&h.enable(19),A.decodeVideoTextureEmissive&&h.enable(20),A.alphaToCoverage&&h.enable(21),A.numLightProbeGrids>0&&h.enable(22),A.hasPositionAttribute&&h.enable(23),E.push(h.mask)}function N(E){const A=v[E.type];let Y;if(A){const H=Ca[A];Y=Cb.clone(H.uniforms)}else Y=E.uniforms;return Y}function C(E,A){let Y=_.get(A);return Y!==void 0?++Y.usedTimes:(Y=new i3(o,A,E,l),p.push(Y),_.set(A,Y)),Y}function U(E){if(--E.usedTimes===0){const A=p.indexOf(E);p[A]=p[p.length-1],p.pop(),_.delete(E.cacheKey),E.destroy()}}function z(E){d.remove(E)}function I(){d.dispose()}return{getParameters:T,getProgramCacheKey:D,getUniforms:N,acquireProgram:C,releaseProgram:U,releaseShaderCache:z,programs:p,dispose:I}}function u3(){let o=new WeakMap;function t(h){return o.has(h)}function i(h){let d=o.get(h);return d===void 0&&(d={},o.set(h,d)),d}function s(h){o.delete(h)}function l(h,d,m){o.get(h)[d]=m}function c(){o=new WeakMap}return{has:t,get:i,remove:s,update:l,dispose:c}}function c3(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.material.id!==t.material.id?o.material.id-t.material.id:o.materialVariant!==t.materialVariant?o.materialVariant-t.materialVariant:o.z!==t.z?o.z-t.z:o.id-t.id}function Zx(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.z!==t.z?t.z-o.z:o.id-t.id}function Kx(){const o=[];let t=0;const i=[],s=[],l=[];function c(){t=0,i.length=0,s.length=0,l.length=0}function h(v){let y=0;return v.isInstancedMesh&&(y+=2),v.isSkinnedMesh&&(y+=1),y}function d(v,y,T,D,S,M){let N=o[t];return N===void 0?(N={id:v.id,object:v,geometry:y,material:T,materialVariant:h(v),groupOrder:D,renderOrder:v.renderOrder,z:S,group:M},o[t]=N):(N.id=v.id,N.object=v,N.geometry=y,N.material=T,N.materialVariant=h(v),N.groupOrder=D,N.renderOrder=v.renderOrder,N.z=S,N.group=M),t++,N}function m(v,y,T,D,S,M,N){N.reversedDepth===!0&&(S=-S);const C=d(v,y,T,D,S,M);T.transmission>0?s.push(C):T.transparent===!0?l.push(C):i.push(C)}function p(v,y,T,D,S,M){const N=d(v,y,T,D,S,M);T.transmission>0?s.unshift(N):T.transparent===!0?l.unshift(N):i.unshift(N)}function _(v,y){i.length>1&&i.sort(v||c3),s.length>1&&s.sort(y||Zx),l.length>1&&l.sort(y||Zx)}function g(){for(let v=t,y=o.length;v<y;v++){const T=o[v];if(T.id===null)break;T.id=null,T.object=null,T.geometry=null,T.material=null,T.group=null}}return{opaque:i,transmissive:s,transparent:l,init:c,push:m,unshift:p,finish:g,sort:_}}function f3(){let o=new WeakMap;function t(s,l){const c=o.get(s);let h;return c===void 0?(h=new Kx,o.set(s,[h])):l>=c.length?(h=new Kx,c.push(h)):h=c[l],h}function i(){o=new WeakMap}return{get:t,dispose:i}}function h3(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let i;switch(t.type){case"SunLight":case"DirectionalLight":i={direction:new it,color:new Ae};break;case"SpotLight":i={position:new it,direction:new it,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new it,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":i={direction:new it,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":i={color:new Ae,position:new it,halfWidth:new it,halfHeight:new it};break}return o[t.id]=i,i}}}function d3(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let i;switch(t.type){case"SunLight":case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[t.id]=i,i}}}let p3=0;function m3(o,t){return(t.castShadow?2:0)-(o.castShadow?2:0)+(t.map?1:0)-(o.map?1:0)}function g3(o){const t=new h3,i=d3(),s={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)s.probe.push(new it);const l=new it,c=new un,h=new un;function d(p){let _=0,g=0,v=0;for(let $=0;$<9;$++)s.probe[$].set(0,0,0);let y=0,T=0,D=0,S=0,M=0,N=0,C=0,U=0,z=0,I=0,E=0,A=0,Y=0,H=0;p.sort(m3);for(let $=0,lt=p.length;$<lt;$++){const G=p[$],et=G.color,q=G.intensity,k=G.distance;let ft=null;if(G.shadow&&G.shadow.map&&(G.shadow.map.texture.format===vr?ft=G.shadow.map.texture:ft=G.shadow.map.depthTexture||G.shadow.map.texture),G.isAmbientLight)_+=et.r*q,g+=et.g*q,v+=et.b*q;else if(G.isLightProbe){for(let at=0;at<9;at++)s.probe[at].addScaledVector(G.sh.coefficients[at],q);H++}else if(G.isSunLight){const at=t.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){const ht=G.shadow,St=i.get(G);St.shadowIntensity=ht.intensity,St.shadowBias=ht.bias,St.shadowNormalBias=ht.normalBias,St.shadowRadius=ht.radius,St.shadowMapSize.copy(ht.mapSize).multiply(ht.getFrameExtents()),s.sunShadow[T]=St,s.sunShadowMap[T]=ft;const Kt=ht.getViewportCount();for(let le=0;le<Kt;le++)s.sunShadowMatrix[D+le]=ht.getMatrix(le),s.sunShadowCascade[D+le]=ht._cascadeData[le];D+=Kt,T++}s.sun[y]=at,y++}else if(G.isDirectionalLight){const at=t.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){const ht=G.shadow,St=i.get(G);St.shadowIntensity=ht.intensity,St.shadowBias=ht.bias,St.shadowNormalBias=ht.normalBias,St.shadowRadius=ht.radius,St.shadowMapSize=ht.mapSize,s.directionalShadow[S]=St,s.directionalShadowMap[S]=ft,s.directionalShadowMatrix[S]=G.shadow.matrix,z++}s.directional[S]=at,S++}else if(G.isSpotLight){const at=t.get(G);at.position.setFromMatrixPosition(G.matrixWorld),at.color.copy(et).multiplyScalar(q),at.distance=k,at.coneCos=Math.cos(G.angle),at.penumbraCos=Math.cos(G.angle*(1-G.penumbra)),at.decay=G.decay,s.spot[N]=at;const ht=G.shadow;if(G.map&&(s.spotLightMap[A]=G.map,A++,ht.updateMatrices(G),G.castShadow&&Y++),s.spotLightMatrix[N]=ht.matrix,G.castShadow){const St=i.get(G);St.shadowIntensity=ht.intensity,St.shadowBias=ht.bias,St.shadowNormalBias=ht.normalBias,St.shadowRadius=ht.radius,St.shadowMapSize=ht.mapSize,s.spotShadow[N]=St,s.spotShadowMap[N]=ft,E++}N++}else if(G.isRectAreaLight){const at=t.get(G);at.color.copy(et).multiplyScalar(q),at.halfWidth.set(G.width*.5,0,0),at.halfHeight.set(0,G.height*.5,0),s.rectArea[C]=at,C++}else if(G.isPointLight){const at=t.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),at.distance=G.distance,at.decay=G.decay,G.castShadow){const ht=G.shadow,St=i.get(G);St.shadowIntensity=ht.intensity,St.shadowBias=ht.bias,St.shadowNormalBias=ht.normalBias,St.shadowRadius=ht.radius,St.shadowMapSize=ht.mapSize,St.shadowCameraNear=ht.camera.near,St.shadowCameraFar=ht.camera.far,s.pointShadow[M]=St,s.pointShadowMap[M]=ft,s.pointShadowMatrix[M]=G.shadow.matrix,I++}s.point[M]=at,M++}else if(G.isHemisphereLight){const at=t.get(G);at.skyColor.copy(G.color).multiplyScalar(q),at.groundColor.copy(G.groundColor).multiplyScalar(q),s.hemi[U]=at,U++}}C>0&&(o.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Zt.LTC_FLOAT_1,s.rectAreaLTC2=Zt.LTC_FLOAT_2):(s.rectAreaLTC1=Zt.LTC_HALF_1,s.rectAreaLTC2=Zt.LTC_HALF_2)),s.ambient[0]=_,s.ambient[1]=g,s.ambient[2]=v;const W=s.hash;(W.sunLength!==y||W.directionalLength!==S||W.pointLength!==M||W.spotLength!==N||W.rectAreaLength!==C||W.hemiLength!==U||W.numSunShadows!==T||W.numDirectionalShadows!==z||W.numPointShadows!==I||W.numSpotShadows!==E||W.numSpotMaps!==A||W.numLightProbes!==H)&&(s.sun.length=y,s.directional.length=S,s.spot.length=N,s.rectArea.length=C,s.point.length=M,s.hemi.length=U,s.sunShadow.length=T,s.sunShadowMap.length=T,s.sunShadowMatrix.length=D,s.sunShadowCascade.length=D,s.directionalShadow.length=z,s.directionalShadowMap.length=z,s.directionalShadowMatrix.length=z,s.pointShadow.length=I,s.pointShadowMap.length=I,s.pointShadowMatrix.length=I,s.spotShadow.length=E,s.spotShadowMap.length=E,s.spotLightMatrix.length=E+A-Y,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=Y,s.numLightProbes=H,W.sunLength=y,W.directionalLength=S,W.pointLength=M,W.spotLength=N,W.rectAreaLength=C,W.hemiLength=U,W.numSunShadows=T,W.numDirectionalShadows=z,W.numPointShadows=I,W.numSpotShadows=E,W.numSpotMaps=A,W.numLightProbes=H,s.version=p3++)}function m(p,_){let g=0,v=0,y=0,T=0,D=0,S=0;const M=_.matrixWorldInverse;for(let N=0,C=p.length;N<C;N++){const U=p[N];if(U.isSunLight){const z=s.sun[g];z.direction.setFromMatrixPosition(U.matrixWorld),z.direction.transformDirection(M),g++}else if(U.isDirectionalLight){const z=s.directional[v];z.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),z.direction.sub(l),z.direction.transformDirection(M),v++}else if(U.isSpotLight){const z=s.spot[T];z.position.setFromMatrixPosition(U.matrixWorld),z.position.applyMatrix4(M),z.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),z.direction.sub(l),z.direction.transformDirection(M),T++}else if(U.isRectAreaLight){const z=s.rectArea[D];z.position.setFromMatrixPosition(U.matrixWorld),z.position.applyMatrix4(M),h.identity(),c.copy(U.matrixWorld),c.premultiply(M),h.extractRotation(c),z.halfWidth.set(U.width*.5,0,0),z.halfHeight.set(0,U.height*.5,0),z.halfWidth.applyMatrix4(h),z.halfHeight.applyMatrix4(h),D++}else if(U.isPointLight){const z=s.point[y];z.position.setFromMatrixPosition(U.matrixWorld),z.position.applyMatrix4(M),y++}else if(U.isHemisphereLight){const z=s.hemi[S];z.direction.setFromMatrixPosition(U.matrixWorld),z.direction.transformDirection(M),S++}}}return{setup:d,setupView:m,state:s}}function Qx(o){const t=new g3(o),i=[],s=[],l=[];function c(g){_.camera=g,i.length=0,s.length=0,l.length=0}function h(g){g.isLightProbeGrid?l.push(g):i.push(g)}function d(g){s.push(g)}function m(){t.setup(i),l.sort((g,v)=>g.priority-v.priority||g.id-v.id)}function p(g){t.setupView(i,g)}const _={lightsArray:i,shadowsArray:s,lightProbeGridArray:l,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:c,state:_,setupLights:m,setupLightsView:p,pushLight:h,pushShadow:d}}function _3(o){let t=new WeakMap;function i(l,c=0){const h=t.get(l);let d;return h===void 0?(d=new Qx(o),t.set(l,[d])):c>=h.length?(d=new Qx(o),h.push(d)):d=h[c],d}function s(){t=new WeakMap}return{get:i,dispose:s}}const v3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,x3=`uniform sampler2D shadow_pass;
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
}`,S3=[new it(1,0,0),new it(-1,0,0),new it(0,1,0),new it(0,-1,0),new it(0,0,1),new it(0,0,-1)],M3=[new it(0,-1,0),new it(0,-1,0),new it(0,0,1),new it(0,0,-1),new it(0,-1,0),new it(0,-1,0)],Jx=new un,Ul=new it,dp=new it;function y3(o,t,i){let s=new Wl;const l=new Ge,c=new Ge,h=new xn,d=new Ub,m=new Ob,p={},_=i.maxTextureSize,g={[ks]:xi,[xi]:ks,[Ki]:Ki},v=new xr({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ge},radius:{value:4}},vertexShader:v3,fragmentShader:x3}),y=v.clone();y.defines.HORIZONTAL_PASS=1;const T=new Pa;T.setAttribute("position",new Ji(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const D=new en(T,v),S=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kc;let M=this.type;this.render=function(I,E,A){if(S.enabled===!1||S.autoUpdate===!1&&S.needsUpdate===!1||I.length===0)return;this.type===aT&&(de("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=kc);const Y=o.getRenderTarget(),H=o.getActiveCubeFace(),W=o.getActiveMipmapLevel(),$=o.state;$.setBlending(yo),$.buffers.depth.getReversed()===!0?$.buffers.color.setClear(0,0,0,0):$.buffers.color.setClear(1,1,1,1),$.buffers.depth.setTest(!0),$.setScissorTest(!1);const lt=M!==this.type;lt&&E.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(et=>et.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,et=I.length;G<et;G++){const q=I[G],k=q.shadow;if(k===void 0){de("WebGLShadowMap:",q,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;l.copy(k.mapSize);const ft=k.getFrameExtents();l.multiply(ft),c.copy(k.mapSize),(l.x>_||l.y>_)&&(l.x>_&&(c.x=Math.floor(_/ft.x),l.x=c.x*ft.x,k.mapSize.x=c.x),l.y>_&&(c.y=Math.floor(_/ft.y),l.y=c.y*ft.y,k.mapSize.y=c.y));const at=o.state.buffers.depth.getReversed();if(k.camera._reversedDepth=at,k.map===null||lt===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Pl){if(q.isPointLight){de("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new Na(l.x,l.y,{format:vr,type:Oa,minFilter:vi,magFilter:vi,generateMipmaps:!1}),k.map.texture.name=q.name+".shadowMap",k.map.depthTexture=new wo(l.x,l.y,ha),k.map.depthTexture.name=q.name+".shadowMapDepth",k.map.depthTexture.format=Xs,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=nn,k.map.depthTexture.magFilter=nn}else q.isPointLight?(k.map=new Cm(l.x),k.map.depthTexture=new GS(l.x,Ua)):(k.map=new Na(l.x,l.y),k.map.depthTexture=new wo(l.x,l.y,Ua)),k.map.depthTexture.name=q.name+".shadowMap",k.map.depthTexture.format=Xs,this.type===kc?(k.map.depthTexture.compareFunction=at?RS:AS,k.map.depthTexture.minFilter=vi,k.map.depthTexture.magFilter=vi):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=nn,k.map.depthTexture.magFilter=nn);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==l.x||k.map.height!==l.y)&&k.map.setSize(l.x,l.y);const ht=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();q.isPointLight!==!0&&k.updateMatrices(q,A);const St=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:A.layers;for(let Kt=0;Kt<ht;Kt++){const le=k.getCamera(Kt);if(q.isPointLight){const L=k.camera,tt=k.matrix,vt=q.distance||L.far;vt!==L.far&&(L.far=vt,L.updateProjectionMatrix()),Ul.setFromMatrixPosition(q.matrixWorld),L.position.copy(Ul),dp.copy(L.position),dp.add(S3[Kt]),L.up.copy(M3[Kt]),L.lookAt(dp),L.updateMatrixWorld(),tt.makeTranslation(-Ul.x,-Ul.y,-Ul.z),Jx.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),k._frustum.setFromProjectionMatrix(Jx,L.coordinateSystem,L.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)o.setRenderTarget(k.map,Kt),o.clear();else{Kt===0&&(o.setRenderTarget(k.map),o.clear());const L=k.getViewport(Kt);h.set(c.x*L.x,c.y*L.y,c.x*L.z,c.y*L.w),$.viewport(h)}s=k.getFrustum(Kt),U(E,A,le,q,St,this.type)}k.isPointLightShadow!==!0&&this.type===Pl&&N(k,A),k.needsUpdate=!1}M=this.type,S.needsUpdate=!1,o.setRenderTarget(Y,H,W)};function N(I,E){const A=t.update(D);v.defines.VSM_SAMPLES!==I.blurSamples&&(v.defines.VSM_SAMPLES=I.blurSamples,y.defines.VSM_SAMPLES=I.blurSamples,v.needsUpdate=!0,y.needsUpdate=!0),I.mapPass===null?I.mapPass=new Na(l.x,l.y,{format:vr,type:Oa}):(I.mapPass.width!==I.map.width||I.mapPass.height!==I.map.height)&&I.mapPass.setSize(I.map.width,I.map.height),v.uniforms.shadow_pass.value=I.map.depthTexture,v.uniforms.resolution.value.set(I.map.width,I.map.height),v.uniforms.radius.value=I.radius,o.setRenderTarget(I.mapPass),o.clear(),o.renderBufferDirect(E,null,A,v,D,null),y.uniforms.shadow_pass.value=I.mapPass.texture,y.uniforms.resolution.value.set(I.map.width,I.map.height),y.uniforms.radius.value=I.radius,o.setRenderTarget(I.map),o.clear(),o.renderBufferDirect(E,null,A,y,D,null)}function C(I,E,A,Y){let H=null;const W=A.isPointLight===!0?I.customDistanceMaterial:I.customDepthMaterial;if(W!==void 0)H=W;else if(H=A.isPointLight===!0?m:d,o.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const $=H.uuid,lt=E.uuid;let G=p[$];G===void 0&&(G={},p[$]=G);let et=G[lt];et===void 0&&(et=H.clone(),G[lt]=et,E.addEventListener("dispose",z)),H=et}if(H.visible=E.visible,H.wireframe=E.wireframe,Y===Pl?H.side=E.shadowSide!==null?E.shadowSide:E.side:H.side=E.shadowSide!==null?E.shadowSide:g[E.side],H.alphaMap=E.alphaMap,H.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,H.map=E.map,H.clipShadows=E.clipShadows,H.clippingPlanes=E.clippingPlanes,H.clipIntersection=E.clipIntersection,H.displacementMap=E.displacementMap,H.displacementScale=E.displacementScale,H.displacementBias=E.displacementBias,H.wireframeLinewidth=E.wireframeLinewidth,H.linewidth=E.linewidth,A.isPointLight===!0&&H.isMeshDistanceMaterial===!0){const $=o.properties.get(H);$.light=A}return H}function U(I,E,A,Y,H,W){if(I.visible===!1)return;if(I.layers.test(H)&&(I.isMesh||I.isLine||I.isPoints)&&(I.castShadow||I.receiveShadow&&W===Pl)&&(!I.frustumCulled||I.intersectsFrustum(s))){I.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,I.matrixWorld);const G=t.update(I),et=I.material;if(Array.isArray(et)){const q=G.groups;for(let k=0,ft=q.length;k<ft;k++){const at=q[k],ht=et[at.materialIndex];if(ht&&ht.visible){const St=C(I,ht,Y,W);I.onBeforeShadow(o,I,E,A,G,St,at),o.renderBufferDirect(A,null,G,St,I,at),I.onAfterShadow(o,I,E,A,G,St,at)}}}else if(et.visible){const q=C(I,et,Y,W);I.onBeforeShadow(o,I,E,A,G,q,null),o.renderBufferDirect(A,null,G,q,I,null),I.onAfterShadow(o,I,E,A,G,q,null)}}const lt=I.children;for(let G=0,et=lt.length;G<et;G++)U(lt[G],E,A,Y,H,W)}function z(I){I.target.removeEventListener("dispose",z);for(const A in p){const Y=p[A],H=I.target.uuid;H in Y&&(Y[H].dispose(),delete Y[H])}}}function E3(o,t){function i(){let F=!1;const pt=new xn;let ct=null;const Ut=new xn(0,0,0,0);return{setMask:function(Dt){ct!==Dt&&!F&&(o.colorMask(Dt,Dt,Dt,Dt),ct=Dt)},setLocked:function(Dt){F=Dt},setClear:function(Dt,Nt,ee,ae,Rt){Rt===!0&&(Dt*=ae,Nt*=ae,ee*=ae),pt.set(Dt,Nt,ee,ae),Ut.equals(pt)===!1&&(o.clearColor(Dt,Nt,ee,ae),Ut.copy(pt))},reset:function(){F=!1,ct=null,Ut.set(-1,0,0,0)}}}function s(){let F=!1,pt=!1,ct=null,Ut=null,Dt=null;return{setReversed:function(Nt){if(pt!==Nt){const ee=t.get("EXT_clip_control");Nt?ee.clipControlEXT(ee.LOWER_LEFT_EXT,ee.ZERO_TO_ONE_EXT):ee.clipControlEXT(ee.LOWER_LEFT_EXT,ee.NEGATIVE_ONE_TO_ONE_EXT),pt=Nt;const ae=Dt;Dt=null,this.setClear(ae)}},getReversed:function(){return pt},setTest:function(Nt){Nt?yt(o.DEPTH_TEST):qt(o.DEPTH_TEST)},setMask:function(Nt){ct!==Nt&&!F&&(o.depthMask(Nt),ct=Nt)},setFunc:function(Nt){if(pt&&(Nt=FT[Nt]),Ut!==Nt){switch(Nt){case Sp:o.depthFunc(o.NEVER);break;case Mp:o.depthFunc(o.ALWAYS);break;case yp:o.depthFunc(o.LESS);break;case Fl:o.depthFunc(o.LEQUAL);break;case Ep:o.depthFunc(o.EQUAL);break;case Tp:o.depthFunc(o.GEQUAL);break;case bp:o.depthFunc(o.GREATER);break;case Ap:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}Ut=Nt}},setLocked:function(Nt){F=Nt},setClear:function(Nt){Dt!==Nt&&(Dt=Nt,pt&&(Nt=1-Nt),o.clearDepth(Nt))},reset:function(){F=!1,ct=null,Ut=null,Dt=null,pt=!1}}}function l(){let F=!1,pt=null,ct=null,Ut=null,Dt=null,Nt=null,ee=null,ae=null,Rt=null;return{setTest:function(Jt){F||(Jt?yt(o.STENCIL_TEST):qt(o.STENCIL_TEST))},setMask:function(Jt){pt!==Jt&&!F&&(o.stencilMask(Jt),pt=Jt)},setFunc:function(Jt,_e,Xt){(ct!==Jt||Ut!==_e||Dt!==Xt)&&(o.stencilFunc(Jt,_e,Xt),ct=Jt,Ut=_e,Dt=Xt)},setOp:function(Jt,_e,Xt){(Nt!==Jt||ee!==_e||ae!==Xt)&&(o.stencilOp(Jt,_e,Xt),Nt=Jt,ee=_e,ae=Xt)},setLocked:function(Jt){F=Jt},setClear:function(Jt){Rt!==Jt&&(o.clearStencil(Jt),Rt=Jt)},reset:function(){F=!1,pt=null,ct=null,Ut=null,Dt=null,Nt=null,ee=null,ae=null,Rt=null}}}const c=new i,h=new s,d=new l;let m={};const p=new WeakMap;let _={},g={},v={},y=new WeakMap,T=[],D=null,S=!1,M=null,N=null,C=null,U=null,z=null,I=null,E=null,A=new Ae(0,0,0),Y=0,H=!1,W=null,$=null,lt=null,G=null,et=null;const q=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,ft=0;const at=o.getParameter(o.VERSION);at.indexOf("WebGL")!==-1?(ft=parseFloat(/^WebGL (\d)/.exec(at)[1]),k=ft>=1):at.indexOf("OpenGL ES")!==-1&&(ft=parseFloat(/^OpenGL ES (\d)/.exec(at)[1]),k=ft>=2);let ht=null,St={};const Kt=o.getParameter(o.SCISSOR_BOX),le=o.getParameter(o.VIEWPORT),L=new xn().fromArray(Kt),tt=new xn().fromArray(le);function vt(F,pt,ct,Ut){const Dt=new Uint8Array(4),Nt=o.createTexture();o.bindTexture(F,Nt),o.texParameteri(F,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(F,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let ee=0;ee<ct;ee++)F===o.TEXTURE_3D||F===o.TEXTURE_2D_ARRAY?o.texImage3D(pt,0,o.RGBA,1,1,Ut,0,o.RGBA,o.UNSIGNED_BYTE,Dt):o.texImage2D(pt+ee,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,Dt);return Nt}const Tt={};Tt[o.TEXTURE_2D]=vt(o.TEXTURE_2D,o.TEXTURE_2D,1),Tt[o.TEXTURE_CUBE_MAP]=vt(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),Tt[o.TEXTURE_2D_ARRAY]=vt(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),Tt[o.TEXTURE_3D]=vt(o.TEXTURE_3D,o.TEXTURE_3D,1,1),c.setClear(0,0,0,1),h.setClear(1),d.setClear(0),yt(o.DEPTH_TEST),h.setFunc(Fl),Ne(!1),se(Zv),yt(o.CULL_FACE),cn(yo);function yt(F){_[F]!==!0&&(o.enable(F),_[F]=!0)}function qt(F){_[F]!==!1&&(o.disable(F),_[F]=!1)}function ue(F,pt){return v[F]!==pt?(o.bindFramebuffer(F,pt),v[F]=pt,F===o.DRAW_FRAMEBUFFER&&(v[o.FRAMEBUFFER]=pt),F===o.FRAMEBUFFER&&(v[o.DRAW_FRAMEBUFFER]=pt),!0):!1}function Et(F,pt){let ct=T,Ut=!1;if(F){ct=y.get(pt),ct===void 0&&(ct=[],y.set(pt,ct));const Dt=F.textures;if(ct.length!==Dt.length||ct[0]!==o.COLOR_ATTACHMENT0){for(let Nt=0,ee=Dt.length;Nt<ee;Nt++)ct[Nt]=o.COLOR_ATTACHMENT0+Nt;ct.length=Dt.length,Ut=!0}}else ct[0]!==o.BACK&&(ct[0]=o.BACK,Ut=!0);Ut&&o.drawBuffers(ct)}function kt(F){return D!==F?(o.useProgram(F),D=F,!0):!1}const Ce={[Mo]:o.FUNC_ADD,[rT]:o.FUNC_SUBTRACT,[oT]:o.FUNC_REVERSE_SUBTRACT};Ce[lT]=o.MIN,Ce[uT]=o.MAX;const ge={[cT]:o.ZERO,[fT]:o.ONE,[hT]:o.SRC_COLOR,[cS]:o.SRC_ALPHA,[vT]:o.SRC_ALPHA_SATURATE,[gT]:o.DST_COLOR,[pT]:o.DST_ALPHA,[dT]:o.ONE_MINUS_SRC_COLOR,[fS]:o.ONE_MINUS_SRC_ALPHA,[_T]:o.ONE_MINUS_DST_COLOR,[mT]:o.ONE_MINUS_DST_ALPHA,[xT]:o.CONSTANT_COLOR,[ST]:o.ONE_MINUS_CONSTANT_COLOR,[MT]:o.CONSTANT_ALPHA,[yT]:o.ONE_MINUS_CONSTANT_ALPHA};function cn(F,pt,ct,Ut,Dt,Nt,ee,ae,Rt,Jt){if(F===yo){S===!0&&(qt(o.BLEND),S=!1);return}if(S===!1&&(yt(o.BLEND),S=!0),F!==sT){if(F!==M||Jt!==H){if((N!==Mo||z!==Mo)&&(o.blendEquation(o.FUNC_ADD),N=Mo,z=Mo),Jt)switch(F){case zl:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Kv:o.blendFunc(o.ONE,o.ONE);break;case Qv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Jv:o.blendFuncSeparate(o.DST_COLOR,o.ONE_MINUS_SRC_ALPHA,o.ZERO,o.ONE);break;default:Ye("WebGLState: Invalid blending: ",F);break}else switch(F){case zl:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Kv:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE,o.ONE,o.ONE);break;case Qv:Ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Jv:Ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ye("WebGLState: Invalid blending: ",F);break}C=null,U=null,I=null,E=null,A.set(0,0,0),Y=0,M=F,H=Jt}return}Dt=Dt||pt,Nt=Nt||ct,ee=ee||Ut,(pt!==N||Dt!==z)&&(o.blendEquationSeparate(Ce[pt],Ce[Dt]),N=pt,z=Dt),(ct!==C||Ut!==U||Nt!==I||ee!==E)&&(o.blendFuncSeparate(ge[ct],ge[Ut],ge[Nt],ge[ee]),C=ct,U=Ut,I=Nt,E=ee),(ae.equals(A)===!1||Rt!==Y)&&(o.blendColor(ae.r,ae.g,ae.b,Rt),A.copy(ae),Y=Rt),M=F,H=!1}function Re(F,pt){F.side===Ki?qt(o.CULL_FACE):yt(o.CULL_FACE);let ct=F.side===xi;pt&&(ct=!ct),Ne(ct),F.blending===zl&&F.transparent===!1?cn(yo):cn(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),h.setFunc(F.depthFunc),h.setTest(F.depthTest),h.setMask(F.depthWrite),c.setMask(F.colorWrite);const Ut=F.stencilWrite;d.setTest(Ut),Ut&&(d.setMask(F.stencilWriteMask),d.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),d.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ke(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?yt(o.SAMPLE_ALPHA_TO_COVERAGE):qt(o.SAMPLE_ALPHA_TO_COVERAGE)}function Ne(F){W!==F&&(F?o.frontFace(o.CW):o.frontFace(o.CCW),W=F)}function se(F){F!==nT?(yt(o.CULL_FACE),F!==$&&(F===Zv?o.cullFace(o.BACK):F===iT?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):qt(o.CULL_FACE),$=F}function an(F){F!==lt&&(k&&o.lineWidth(F),lt=F)}function ke(F,pt,ct){F?(yt(o.POLYGON_OFFSET_FILL),(G!==pt||et!==ct)&&(G=pt,et=ct,h.getReversed()&&(pt=-pt,ct=-ct),o.polygonOffset(pt,ct))):qt(o.POLYGON_OFFSET_FILL)}function Ve(F){F?yt(o.SCISSOR_TEST):qt(o.SCISSOR_TEST)}function An(F){F===void 0&&(F=o.TEXTURE0+q-1),ht!==F&&(o.activeTexture(F),ht=F)}function Rn(F,pt,ct){ct===void 0&&(ht===null?ct=o.TEXTURE0+q-1:ct=ht);let Ut=St[ct];Ut===void 0&&(Ut={type:void 0,texture:void 0},St[ct]=Ut),(Ut.type!==F||Ut.texture!==pt)&&(ht!==ct&&(o.activeTexture(ct),ht=ct),o.bindTexture(F,pt||Tt[F]),Ut.type=F,Ut.texture=pt)}function P(){const F=St[ht];F!==void 0&&F.type!==void 0&&(o.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function te(){try{o.compressedTexImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function wt(){try{o.compressedTexImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function bt(){try{o.texSubImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Mt(){try{o.texSubImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Yt(){try{o.compressedTexSubImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Gt(){try{o.compressedTexSubImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function re(){try{o.texStorage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function O(){try{o.texStorage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function b(){try{o.texImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function j(){try{o.texImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function At(F){return g[F]!==void 0?g[F]:o.getParameter(F)}function gt(F,pt){g[F]!==pt&&(o.pixelStorei(F,pt),g[F]=pt)}function zt(F){L.equals(F)===!1&&(o.scissor(F.x,F.y,F.z,F.w),L.copy(F))}function Ht(F){tt.equals(F)===!1&&(o.viewport(F.x,F.y,F.z,F.w),tt.copy(F))}function dt(F,pt){let ct=p.get(pt);ct===void 0&&(ct=new WeakMap,p.set(pt,ct));let Ut=ct.get(F);Ut===void 0&&(Ut=o.getUniformBlockIndex(pt,F.name),o.uniformBlockBinding(pt,Ut,Ut),ct.set(F,Ut))}function mt(F,pt,ct){const Dt=p.get(pt).get(F);m[Dt]!==ct&&(o.bindBufferBase(o.UNIFORM_BUFFER,Dt,ct),m[Dt]=ct)}function Bt(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),h.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),o.pixelStorei(o.PACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.BROWSER_DEFAULT_WEBGL),o.pixelStorei(o.PACK_ROW_LENGTH,0),o.pixelStorei(o.PACK_SKIP_PIXELS,0),o.pixelStorei(o.PACK_SKIP_ROWS,0),o.pixelStorei(o.UNPACK_ROW_LENGTH,0),o.pixelStorei(o.UNPACK_IMAGE_HEIGHT,0),o.pixelStorei(o.UNPACK_SKIP_PIXELS,0),o.pixelStorei(o.UNPACK_SKIP_ROWS,0),o.pixelStorei(o.UNPACK_SKIP_IMAGES,0),_={},g={},ht=null,St={},v={},m={},y=new WeakMap,T=[],D=null,S=!1,M=null,N=null,C=null,U=null,z=null,I=null,E=null,A=new Ae(0,0,0),Y=0,H=!1,W=null,$=null,lt=null,G=null,et=null,L.set(0,0,o.canvas.width,o.canvas.height),tt.set(0,0,o.canvas.width,o.canvas.height),c.reset(),h.reset(),d.reset()}return{buffers:{color:c,depth:h,stencil:d},enable:yt,disable:qt,bindFramebuffer:ue,drawBuffers:Et,useProgram:kt,setBlending:cn,setMaterial:Re,setFlipSided:Ne,setCullFace:se,setLineWidth:an,setPolygonOffset:ke,setScissorTest:Ve,activeTexture:An,bindTexture:Rn,unbindTexture:P,compressedTexImage2D:te,compressedTexImage3D:wt,texImage2D:b,texImage3D:j,pixelStorei:gt,getParameter:At,updateUBOMapping:dt,uniformBlockBinding:mt,texStorage2D:re,texStorage3D:O,texSubImage2D:bt,texSubImage3D:Mt,compressedTexSubImage2D:Yt,compressedTexSubImage3D:Gt,scissor:zt,viewport:Ht,reset:Bt}}function T3(o,t,i,s,l,c,h){const d=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,m=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new Ge,_=new WeakMap,g=new Set;let v;const y=new WeakMap,T=new Set,D=new FinalizationRegistry(O=>T.delete(O));let S=!1;try{S=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function M(O,b){return S?new OffscreenCanvas(O,b):kl("canvas")}function N(O,b,j){let At=1;const gt=re(O);if((gt.width>j||gt.height>j)&&(At=j/Math.max(gt.width,gt.height)),At<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const zt=Math.floor(At*gt.width),Ht=Math.floor(At*gt.height);v===void 0&&(v=M(zt,Ht));const dt=b?M(zt,Ht):v;return dt.width=zt,dt.height=Ht,dt.getContext("2d").drawImage(O,0,0,zt,Ht),de("WebGLRenderer: Texture has been resized from ("+gt.width+"x"+gt.height+") to ("+zt+"x"+Ht+")."),dt}else return"data"in O&&de("WebGLRenderer: Image in DataTexture is too big ("+gt.width+"x"+gt.height+")."),O;return O}function C(O){return O.generateMipmaps}function U(O){o.generateMipmap(O)}function z(O){return O.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?o.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function I(O,b,j,At,gt,zt=!1){if(O!==null){if(o[O]!==void 0)return o[O];de("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let Ht;At&&(Ht=t.get("EXT_texture_norm16"),Ht||de("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let dt=b;if(b===o.RED&&(j===o.FLOAT&&(dt=o.R32F),j===o.HALF_FLOAT&&(dt=o.R16F),j===o.UNSIGNED_BYTE&&(dt=o.R8),j===o.UNSIGNED_SHORT&&Ht&&(dt=Ht.R16_EXT),j===o.SHORT&&Ht&&(dt=Ht.R16_SNORM_EXT)),b===o.RED_INTEGER&&(j===o.UNSIGNED_BYTE&&(dt=o.R8UI),j===o.UNSIGNED_SHORT&&(dt=o.R16UI),j===o.UNSIGNED_INT&&(dt=o.R32UI),j===o.BYTE&&(dt=o.R8I),j===o.SHORT&&(dt=o.R16I),j===o.INT&&(dt=o.R32I)),b===o.RG&&(j===o.FLOAT&&(dt=o.RG32F),j===o.HALF_FLOAT&&(dt=o.RG16F),j===o.UNSIGNED_BYTE&&(dt=o.RG8),j===o.UNSIGNED_SHORT&&Ht&&(dt=Ht.RG16_EXT),j===o.SHORT&&Ht&&(dt=Ht.RG16_SNORM_EXT)),b===o.RG_INTEGER&&(j===o.UNSIGNED_BYTE&&(dt=o.RG8UI),j===o.UNSIGNED_SHORT&&(dt=o.RG16UI),j===o.UNSIGNED_INT&&(dt=o.RG32UI),j===o.BYTE&&(dt=o.RG8I),j===o.SHORT&&(dt=o.RG16I),j===o.INT&&(dt=o.RG32I)),b===o.RGB_INTEGER&&(j===o.UNSIGNED_BYTE&&(dt=o.RGB8UI),j===o.UNSIGNED_SHORT&&(dt=o.RGB16UI),j===o.UNSIGNED_INT&&(dt=o.RGB32UI),j===o.BYTE&&(dt=o.RGB8I),j===o.SHORT&&(dt=o.RGB16I),j===o.INT&&(dt=o.RGB32I)),b===o.RGBA_INTEGER&&(j===o.UNSIGNED_BYTE&&(dt=o.RGBA8UI),j===o.UNSIGNED_SHORT&&(dt=o.RGBA16UI),j===o.UNSIGNED_INT&&(dt=o.RGBA32UI),j===o.BYTE&&(dt=o.RGBA8I),j===o.SHORT&&(dt=o.RGBA16I),j===o.INT&&(dt=o.RGBA32I)),b===o.RGB&&(j===o.UNSIGNED_SHORT&&Ht&&(dt=Ht.RGB16_EXT),j===o.SHORT&&Ht&&(dt=Ht.RGB16_SNORM_EXT),j===o.UNSIGNED_INT_5_9_9_9_REV&&(dt=o.RGB9_E5),j===o.UNSIGNED_INT_10F_11F_11F_REV&&(dt=o.R11F_G11F_B10F)),b===o.RGBA){const mt=zt?tf:Be.getTransfer(gt);j===o.FLOAT&&(dt=o.RGBA32F),j===o.HALF_FLOAT&&(dt=o.RGBA16F),j===o.UNSIGNED_BYTE&&(dt=mt===tn?o.SRGB8_ALPHA8:o.RGBA8),j===o.UNSIGNED_SHORT&&Ht&&(dt=Ht.RGBA16_EXT),j===o.SHORT&&Ht&&(dt=Ht.RGBA16_SNORM_EXT),j===o.UNSIGNED_SHORT_4_4_4_4&&(dt=o.RGBA4),j===o.UNSIGNED_SHORT_5_5_5_1&&(dt=o.RGB5_A1)}return(dt===o.R16F||dt===o.R32F||dt===o.RG16F||dt===o.RG32F||dt===o.RGBA16F||dt===o.RGBA32F)&&t.get("EXT_color_buffer_float"),dt}function E(O,b){let j;return O?b===null||b===Ua||b===Ro?j=o.DEPTH24_STENCIL8:b===ha?j=o.DEPTH32F_STENCIL8:b===Gl&&(j=o.DEPTH24_STENCIL8,de("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Ua||b===Ro?j=o.DEPTH_COMPONENT24:b===ha?j=o.DEPTH_COMPONENT32F:b===Gl&&(j=o.DEPTH_COMPONENT16),j}function A(O,b){return C(O)===!0||O.isFramebufferTexture&&O.minFilter!==nn&&O.minFilter!==vi?Math.log2(Math.max(b.width,b.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?b.mipmaps.length:1}function Y(O){const b=new WeakRef(O);s.get(O).__ref=b,T.add(b),D.register(O,b,b)}function H(O){const b=s.get(O).__ref;b!==void 0&&(T.delete(b),D.unregister(b))}function W(O){lt(O.target)}function $(O){G(O.target)}function lt(O){O.removeEventListener("dispose",W),H(O),q(O),O.isVideoTexture&&_.delete(O),O.isHTMLTexture&&g.delete(O)}function G(O){O.removeEventListener("dispose",$),H(O),ft(O)}function et(){for(const O of T){const b=O.deref();b!==void 0&&(b.isRenderTarget===!0?G(b):lt(b))}T.clear(),g.clear()}function q(O){const b=s.get(O);if(b.__webglInit===void 0)return;const j=O.source,At=y.get(j);if(At){const gt=At[b.__cacheKey];gt.usedTimes--,gt.usedTimes===0&&k(O),Object.keys(At).length===0&&y.delete(j)}s.remove(O)}function k(O){const b=s.get(O);o.deleteTexture(b.__webglTexture);const j=O.source,At=y.get(j);delete At[b.__cacheKey],h.memory.textures--}function ft(O){const b=s.get(O);b.__depthDisposeCallback&&b.__depthDisposeCallback();const j=O.depthTexture;if(j&&j.renderTarget===O&&lt(j),O.isWebGLCubeRenderTarget)for(let gt=0;gt<6;gt++){if(Array.isArray(b.__webglFramebuffer[gt]))for(let zt=0;zt<b.__webglFramebuffer[gt].length;zt++)o.deleteFramebuffer(b.__webglFramebuffer[gt][zt]);else o.deleteFramebuffer(b.__webglFramebuffer[gt]);b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer[gt])}else{if(Array.isArray(b.__webglFramebuffer))for(let gt=0;gt<b.__webglFramebuffer.length;gt++)o.deleteFramebuffer(b.__webglFramebuffer[gt]);else o.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&o.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let gt=0;gt<b.__webglColorRenderbuffer.length;gt++)b.__webglColorRenderbuffer[gt]&&o.deleteRenderbuffer(b.__webglColorRenderbuffer[gt]);b.__webglDepthRenderbuffer&&o.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const At=O.textures;for(let gt=0,zt=At.length;gt<zt;gt++){const Ht=s.get(At[gt]);Ht.__webglTexture&&(o.deleteTexture(Ht.__webglTexture),h.memory.textures--),s.remove(At[gt])}s.remove(O)}let at=0;function ht(){at=0}function St(){return at}function Kt(O){at=O}function le(){const O=at;return O>=l.maxTextures&&de("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+l.maxTextures),at+=1,O}function L(O){const b=[];return b.push(O.wrapS),b.push(O.wrapT),b.push(O.wrapR||0),b.push(O.magFilter),b.push(O.minFilter),b.push(O.anisotropy),b.push(O.internalFormat),b.push(O.format),b.push(O.type),b.push(O.generateMipmaps),b.push(O.mipmapsAutoUpdate),b.push(O.premultiplyAlpha),b.push(O.flipY),b.push(O.unpackAlignment),b.push(O.colorSpace),b.join()}function tt(O,b){const j=s.get(O);if(O.isVideoTexture&&Yt(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&j.__version!==O.version){const At=O.image;if(At===null)de("WebGLRenderer: Texture marked for update but no image data found.");else if(At.complete===!1)de("WebGLRenderer: Texture marked for update but image is incomplete");else{Re(j,O,b);return}}else O.isExternalTexture&&(j.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(o.TEXTURE_2D,j.__webglTexture,o.TEXTURE0+b)}function vt(O,b){const j=s.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&j.__version!==O.version){Re(j,O,b);return}else O.isExternalTexture&&(j.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(o.TEXTURE_2D_ARRAY,j.__webglTexture,o.TEXTURE0+b)}function Tt(O,b){const j=s.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&j.__version!==O.version){Re(j,O,b);return}i.bindTexture(o.TEXTURE_3D,j.__webglTexture,o.TEXTURE0+b)}function yt(O,b){const j=s.get(O);if(O.version>0&&j.__version!==O.version){Ne(j,O,b);return}i.bindTexture(o.TEXTURE_CUBE_MAP,j.__webglTexture,o.TEXTURE0+b)}const qt={[Rp]:o.REPEAT,[as]:o.CLAMP_TO_EDGE,[wp]:o.MIRRORED_REPEAT},ue={[nn]:o.NEAREST,[bT]:o.NEAREST_MIPMAP_NEAREST,[dc]:o.NEAREST_MIPMAP_LINEAR,[vi]:o.LINEAR,[Hd]:o.LINEAR_MIPMAP_NEAREST,[Gs]:o.LINEAR_MIPMAP_LINEAR},Et={[CT]:o.NEVER,[wS]:o.ALWAYS,[DT]:o.LESS,[AS]:o.LEQUAL,[NT]:o.EQUAL,[RS]:o.GEQUAL,[LT]:o.GREATER,[UT]:o.NOTEQUAL};function kt(O,b){if(b.type===ha&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===vi||b.magFilter===Hd||b.magFilter===dc||b.magFilter===Gs||b.minFilter===vi||b.minFilter===Hd||b.minFilter===dc||b.minFilter===Gs)&&de("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(O,o.TEXTURE_WRAP_S,qt[b.wrapS]),o.texParameteri(O,o.TEXTURE_WRAP_T,qt[b.wrapT]),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,qt[b.wrapR]),o.texParameteri(O,o.TEXTURE_MAG_FILTER,ue[b.magFilter]),o.texParameteri(O,o.TEXTURE_MIN_FILTER,ue[b.minFilter]),b.compareFunction&&(o.texParameteri(O,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(O,o.TEXTURE_COMPARE_FUNC,Et[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===nn||b.minFilter!==dc&&b.minFilter!==Gs||b.type===ha&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||s.get(b).__currentAnisotropy){const j=t.get("EXT_texture_filter_anisotropic");o.texParameterf(O,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,l.getMaxAnisotropy())),s.get(b).__currentAnisotropy=b.anisotropy}}}function Ce(O,b){let j=!1;O.__webglInit===void 0&&(O.__webglInit=!0,b.addEventListener("dispose",W),Y(b));const At=b.source;let gt=y.get(At);gt===void 0&&(gt={},y.set(At,gt));const zt=L(b);if(zt!==O.__cacheKey){gt[zt]===void 0&&(gt[zt]={texture:o.createTexture(),usedTimes:0},h.memory.textures++,j=!0),gt[zt].usedTimes++;const Ht=gt[O.__cacheKey];Ht!==void 0&&(gt[O.__cacheKey].usedTimes--,Ht.usedTimes===0&&k(b)),O.__cacheKey=zt,O.__webglTexture=gt[zt].texture}return j}function ge(O,b,j){return Math.floor(Math.floor(O/j)/b)}function cn(O,b,j,At){const zt=O.updateRanges;if(zt.length===0)i.texSubImage2D(o.TEXTURE_2D,0,0,0,b.width,b.height,j,At,b.data);else{zt.sort((F,pt)=>F.start-pt.start);let Ht=0;for(let F=1;F<zt.length;F++){const pt=zt[Ht],ct=zt[F],Ut=pt.start+pt.count,Dt=ge(ct.start,b.width,4),Nt=ge(pt.start,b.width,4);ct.start<=Ut+1&&Dt===Nt&&ge(ct.start+ct.count-1,b.width,4)===Dt?pt.count=Math.max(pt.count,ct.start+ct.count-pt.start):(++Ht,zt[Ht]=ct)}zt.length=Ht+1;const dt=i.getParameter(o.UNPACK_ROW_LENGTH),mt=i.getParameter(o.UNPACK_SKIP_PIXELS),Bt=i.getParameter(o.UNPACK_SKIP_ROWS);i.pixelStorei(o.UNPACK_ROW_LENGTH,b.width);for(let F=0,pt=zt.length;F<pt;F++){const ct=zt[F],Ut=Math.floor(ct.start/4),Dt=Math.ceil(ct.count/4),Nt=Ut%b.width,ee=Math.floor(Ut/b.width),ae=Dt,Rt=1;i.pixelStorei(o.UNPACK_SKIP_PIXELS,Nt),i.pixelStorei(o.UNPACK_SKIP_ROWS,ee),i.texSubImage2D(o.TEXTURE_2D,0,Nt,ee,ae,Rt,j,At,b.data)}O.clearUpdateRanges(),i.pixelStorei(o.UNPACK_ROW_LENGTH,dt),i.pixelStorei(o.UNPACK_SKIP_PIXELS,mt),i.pixelStorei(o.UNPACK_SKIP_ROWS,Bt)}}function Re(O,b,j){let At=o.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(At=o.TEXTURE_2D_ARRAY),b.isData3DTexture&&(At=o.TEXTURE_3D);const gt=Ce(O,b),zt=b.source;i.bindTexture(At,O.__webglTexture,o.TEXTURE0+j);const Ht=s.get(zt);if(zt.version!==Ht.__version||gt===!0){if(i.activeTexture(o.TEXTURE0+j),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const Rt=Be.getPrimaries(Be.workingColorSpace),Jt=b.colorSpace===Hs?null:Be.getPrimaries(b.colorSpace),_e=b.colorSpace===Hs||Rt===Jt?o.NONE:o.BROWSER_DEFAULT_WEBGL;i.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,_e)}i.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment);let mt=N(b.image,!1,l.maxTextureSize);mt=Gt(b,mt);const Bt=c.convert(b.format,b.colorSpace),F=c.convert(b.type);let pt=I(b.internalFormat,Bt,F,b.normalized,b.colorSpace,b.isVideoTexture);kt(At,b);let ct;const Ut=b.mipmaps,Dt=b.isVideoTexture!==!0,Nt=Ht.__version===void 0||gt===!0,ee=zt.dataReady,ae=A(b,mt);if(b.isDepthTexture)pt=E(b.format===Vs,b.type),Nt&&(Dt?i.texStorage2D(o.TEXTURE_2D,1,pt,mt.width,mt.height):i.texImage2D(o.TEXTURE_2D,0,pt,mt.width,mt.height,0,Bt,F,null));else if(b.isDataTexture)if(Ut.length>0){Dt&&Nt&&i.texStorage2D(o.TEXTURE_2D,ae,pt,Ut[0].width,Ut[0].height);for(let Rt=0,Jt=Ut.length;Rt<Jt;Rt++)ct=Ut[Rt],Dt?ee&&i.texSubImage2D(o.TEXTURE_2D,Rt,0,0,ct.width,ct.height,Bt,F,ct.data):i.texImage2D(o.TEXTURE_2D,Rt,pt,ct.width,ct.height,0,Bt,F,ct.data);b.generateMipmaps=!1}else Dt?(Nt&&i.texStorage2D(o.TEXTURE_2D,ae,pt,mt.width,mt.height),ee&&cn(b,mt,Bt,F)):i.texImage2D(o.TEXTURE_2D,0,pt,mt.width,mt.height,0,Bt,F,mt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Dt&&Nt&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ae,pt,Ut[0].width,Ut[0].height,mt.depth);for(let Rt=0,Jt=Ut.length;Rt<Jt;Rt++)if(ct=Ut[Rt],b.format!==Da)if(Bt!==null)if(Dt){if(ee)if(b.layerUpdates.size>0){const _e=Dx(ct.width,ct.height,b.format,b.type);for(const Xt of b.layerUpdates){const ze=ct.data.subarray(Xt*_e/ct.data.BYTES_PER_ELEMENT,(Xt+1)*_e/ct.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,Rt,0,0,Xt,ct.width,ct.height,1,Bt,ze)}}else i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,Rt,0,0,0,ct.width,ct.height,mt.depth,Bt,ct.data)}else i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,Rt,pt,ct.width,ct.height,mt.depth,0,ct.data,0,0);else de("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Dt?ee&&i.texSubImage3D(o.TEXTURE_2D_ARRAY,Rt,0,0,0,ct.width,ct.height,mt.depth,Bt,F,ct.data):i.texImage3D(o.TEXTURE_2D_ARRAY,Rt,pt,ct.width,ct.height,mt.depth,0,Bt,F,ct.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{Dt&&Nt&&i.texStorage2D(o.TEXTURE_2D,ae,pt,Ut[0].width,Ut[0].height);for(let Rt=0,Jt=Ut.length;Rt<Jt;Rt++)ct=Ut[Rt],b.format!==Da?Bt!==null?Dt?ee&&i.compressedTexSubImage2D(o.TEXTURE_2D,Rt,0,0,ct.width,ct.height,Bt,ct.data):i.compressedTexImage2D(o.TEXTURE_2D,Rt,pt,ct.width,ct.height,0,ct.data):de("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Dt?ee&&i.texSubImage2D(o.TEXTURE_2D,Rt,0,0,ct.width,ct.height,Bt,F,ct.data):i.texImage2D(o.TEXTURE_2D,Rt,pt,ct.width,ct.height,0,Bt,F,ct.data)}else if(b.isDataArrayTexture)if(Dt){if(Nt&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ae,pt,mt.width,mt.height,mt.depth),ee)if(b.layerUpdates.size>0){const Rt=Dx(mt.width,mt.height,b.format,b.type);for(const Jt of b.layerUpdates){const _e=mt.data.subarray(Jt*Rt/mt.data.BYTES_PER_ELEMENT,(Jt+1)*Rt/mt.data.BYTES_PER_ELEMENT);i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,Jt,mt.width,mt.height,1,Bt,F,_e)}b.clearLayerUpdates()}else i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,mt.width,mt.height,mt.depth,Bt,F,mt.data)}else i.texImage3D(o.TEXTURE_2D_ARRAY,0,pt,mt.width,mt.height,mt.depth,0,Bt,F,mt.data);else if(b.isData3DTexture)Dt?(Nt&&i.texStorage3D(o.TEXTURE_3D,ae,pt,mt.width,mt.height,mt.depth),ee&&i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,mt.width,mt.height,mt.depth,Bt,F,mt.data)):i.texImage3D(o.TEXTURE_3D,0,pt,mt.width,mt.height,mt.depth,0,Bt,F,mt.data);else if(b.isFramebufferTexture){if(Nt)if(Dt)i.texStorage2D(o.TEXTURE_2D,ae,pt,mt.width,mt.height);else{let Rt=mt.width,Jt=mt.height;for(let _e=0;_e<ae;_e++)i.texImage2D(o.TEXTURE_2D,_e,pt,Rt,Jt,0,Bt,F,null),Rt>>=1,Jt>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in o){const Rt=o.canvas;if(Rt.hasAttribute("layoutsubtree")||Rt.setAttribute("layoutsubtree","true"),mt.parentNode!==Rt){Rt.appendChild(mt),g.add(b),Rt.onpaint=Jt=>{const _e=Jt.changedElements;for(const Xt of g)_e.includes(Xt.image)&&(Xt.needsUpdate=!0)},Rt.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,mt);else{const _e=o.RGBA,Xt=o.RGBA,ze=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,_e,Xt,ze,mt)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(Ut.length>0){if(Dt&&Nt){const Rt=re(Ut[0]);i.texStorage2D(o.TEXTURE_2D,ae,pt,Rt.width,Rt.height)}for(let Rt=0,Jt=Ut.length;Rt<Jt;Rt++)ct=Ut[Rt],Dt?ee&&i.texSubImage2D(o.TEXTURE_2D,Rt,0,0,Bt,F,ct):i.texImage2D(o.TEXTURE_2D,Rt,pt,Bt,F,ct);b.generateMipmaps=!1}else if(Dt){if(Nt){const Rt=re(mt);i.texStorage2D(o.TEXTURE_2D,ae,pt,Rt.width,Rt.height)}ee&&i.texSubImage2D(o.TEXTURE_2D,0,0,0,Bt,F,mt)}else i.texImage2D(o.TEXTURE_2D,0,pt,Bt,F,mt);C(b)&&b.mipmapsAutoUpdate===!0&&U(At),Ht.__version=zt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function Ne(O,b,j){if(b.image.length!==6)return;const At=Ce(O,b),gt=b.source;i.bindTexture(o.TEXTURE_CUBE_MAP,O.__webglTexture,o.TEXTURE0+j);const zt=s.get(gt);if(gt.version!==zt.__version||At===!0){i.activeTexture(o.TEXTURE0+j);const Ht=Be.getPrimaries(Be.workingColorSpace),dt=b.colorSpace===Hs?null:Be.getPrimaries(b.colorSpace),mt=b.colorSpace===Hs||Ht===dt?o.NONE:o.BROWSER_DEFAULT_WEBGL;i.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,mt);const Bt=b.isCompressedTexture||b.image[0].isCompressedTexture,F=b.image[0]&&b.image[0].isDataTexture,pt=[];for(let Xt=0;Xt<6;Xt++)!Bt&&!F?pt[Xt]=N(b.image[Xt],!0,l.maxCubemapSize):pt[Xt]=F?b.image[Xt].image:b.image[Xt],pt[Xt]=Gt(b,pt[Xt]);const ct=pt[0],Ut=c.convert(b.format,b.colorSpace),Dt=c.convert(b.type);let Nt=I(b.internalFormat,Ut,Dt,b.normalized,b.colorSpace);const ee=b.isVideoTexture!==!0,ae=zt.__version===void 0||At===!0,Rt=gt.dataReady;let Jt=A(b,ct);kt(o.TEXTURE_CUBE_MAP,b);let _e;if(b.isDepthTexture){if(Nt=E(b.format===Vs,b.type),ae)if(ee)i.texStorage2D(o.TEXTURE_CUBE_MAP,1,Nt,ct.width,ct.height);else for(let Xt=0;Xt<6;Xt++)i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,0,Nt,ct.width,ct.height,0,Ut,Dt,null)}else if(Bt){ee&&ae&&i.texStorage2D(o.TEXTURE_CUBE_MAP,Jt,Nt,ct.width,ct.height);for(let Xt=0;Xt<6;Xt++){_e=pt[Xt].mipmaps;for(let ze=0;ze<_e.length;ze++){const fn=_e[ze];b.format!==Da?Ut!==null?ee?Rt&&i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze,0,0,fn.width,fn.height,Ut,fn.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze,Nt,fn.width,fn.height,0,fn.data):de("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ee?Rt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze,0,0,fn.width,fn.height,Ut,Dt,fn.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze,Nt,fn.width,fn.height,0,Ut,Dt,fn.data)}}}else{if(_e=b.mipmaps,ee&&ae){_e.length>0&&Jt++;const Xt=re(pt[0]);i.texStorage2D(o.TEXTURE_CUBE_MAP,Jt,Nt,Xt.width,Xt.height)}for(let Xt=0;Xt<6;Xt++)if(F){ee?Rt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,0,0,0,pt[Xt].width,pt[Xt].height,Ut,Dt,pt[Xt].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,0,Nt,pt[Xt].width,pt[Xt].height,0,Ut,Dt,pt[Xt].data);for(let ze=0;ze<_e.length;ze++){const Qn=_e[ze].image[Xt].image;ee?Rt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze+1,0,0,Qn.width,Qn.height,Ut,Dt,Qn.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze+1,Nt,Qn.width,Qn.height,0,Ut,Dt,Qn.data)}}else{ee?Rt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,0,0,0,Ut,Dt,pt[Xt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,0,Nt,Ut,Dt,pt[Xt]);for(let ze=0;ze<_e.length;ze++){const fn=_e[ze];ee?Rt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze+1,0,0,Ut,Dt,fn.image[Xt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Xt,ze+1,Nt,Ut,Dt,fn.image[Xt])}}}C(b)&&b.mipmapsAutoUpdate===!0&&U(o.TEXTURE_CUBE_MAP),zt.__version=gt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function se(O,b,j,At,gt,zt){const Ht=c.convert(j.format,j.colorSpace),dt=c.convert(j.type),mt=I(j.internalFormat,Ht,dt,j.normalized,j.colorSpace),Bt=s.get(b),F=s.get(j);if(F.__renderTarget=b,!Bt.__hasExternalTextures){const pt=Math.max(1,b.width>>zt),ct=Math.max(1,b.height>>zt);gt===o.TEXTURE_3D||gt===o.TEXTURE_2D_ARRAY?i.texImage3D(gt,zt,mt,pt,ct,b.depth,0,Ht,dt,null):i.texImage2D(gt,zt,mt,pt,ct,0,Ht,dt,null)}i.bindFramebuffer(o.FRAMEBUFFER,O),Mt(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,At,gt,F.__webglTexture,0,bt(b)):(gt===o.TEXTURE_2D||gt>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&gt<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,At,gt,F.__webglTexture,zt),i.bindFramebuffer(o.FRAMEBUFFER,null)}function an(O,b,j){if(o.bindRenderbuffer(o.RENDERBUFFER,O),b.depthBuffer){const At=b.depthTexture,gt=At&&At.isDepthTexture?At.type:null,zt=E(b.stencilBuffer,gt),Ht=b.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;Mt(b)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,bt(b),zt,b.width,b.height):j?o.renderbufferStorageMultisample(o.RENDERBUFFER,bt(b),zt,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,zt,b.width,b.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Ht,o.RENDERBUFFER,O)}else{const At=b.textures;for(let gt=0;gt<At.length;gt++){const zt=At[gt],Ht=c.convert(zt.format,zt.colorSpace),dt=c.convert(zt.type),mt=I(zt.internalFormat,Ht,dt,zt.normalized,zt.colorSpace);Mt(b)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,bt(b),mt,b.width,b.height):j?o.renderbufferStorageMultisample(o.RENDERBUFFER,bt(b),mt,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,mt,b.width,b.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function ke(O,b,j){const At=b.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(o.FRAMEBUFFER,O),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const gt=s.get(b.depthTexture);gt.__renderTarget=b;const zt=At?b.depthTexture.image[0]:b.depthTexture.image;(!gt.__webglTexture||zt.width!==b.width||zt.height!==b.height)&&(zt.width=b.width,zt.height=b.height,b.depthTexture.needsUpdate=!0),At?yt(b.depthTexture,0):tt(b.depthTexture,0);const Ht=gt.__webglTexture,dt=bt(b),mt=At?o.TEXTURE_CUBE_MAP_POSITIVE_X+j:o.TEXTURE_2D,Bt=b.depthTexture.format===Vs?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(b.depthTexture.format===Xs)Mt(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Bt,mt,Ht,0,dt):o.framebufferTexture2D(o.FRAMEBUFFER,Bt,mt,Ht,0);else if(b.depthTexture.format===Vs)Mt(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Bt,mt,Ht,0,dt):o.framebufferTexture2D(o.FRAMEBUFFER,Bt,mt,Ht,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ve(O){const b=s.get(O),j=O.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==O.depthTexture){const At=O.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),At){const gt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,At.removeEventListener("dispose",gt)};At.addEventListener("dispose",gt),b.__depthDisposeCallback=gt}b.__boundDepthTexture=At}if(O.depthTexture&&!b.__autoAllocateDepthBuffer)if(j)for(let At=0;At<6;At++)ke(b.__webglFramebuffer[At],O,At);else O.texture.mipmaps.length>0?ke(b.__webglFramebuffer[0],O,0):ke(b.__webglFramebuffer,O,0);else if(j){b.__webglDepthbuffer=[];for(let At=0;At<6;At++)if(i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer[At]),b.__webglDepthbuffer[At]===void 0)b.__webglDepthbuffer[At]=o.createRenderbuffer(),an(b.__webglDepthbuffer[At],O,!1);else{const gt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,zt=b.__webglDepthbuffer[At];o.bindRenderbuffer(o.RENDERBUFFER,zt),o.framebufferRenderbuffer(o.FRAMEBUFFER,gt,o.RENDERBUFFER,zt)}}else if(O.texture.mipmaps.length>0?i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer[0]):i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=o.createRenderbuffer(),an(b.__webglDepthbuffer,O,!1);else{const gt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,zt=b.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,zt),o.framebufferRenderbuffer(o.FRAMEBUFFER,gt,o.RENDERBUFFER,zt)}i.bindFramebuffer(o.FRAMEBUFFER,null)}function An(O,b,j){const At=s.get(O);b!==void 0&&se(At.__webglFramebuffer,O,O.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),j!==void 0&&Ve(O)}function Rn(O){const b=O.texture,j=s.get(O),At=s.get(b);O.addEventListener("dispose",$),Y(O);const gt=O.textures,zt=O.isWebGLCubeRenderTarget===!0,Ht=gt.length>1;if(Ht||(At.__webglTexture===void 0&&(At.__webglTexture=o.createTexture()),At.__version=b.version,h.memory.textures++),zt){j.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(b.mipmaps.length>0){j.__webglFramebuffer[dt]=[];for(let mt=0;mt<b.mipmaps.length;mt++)j.__webglFramebuffer[dt][mt]=o.createFramebuffer()}else j.__webglFramebuffer[dt]=o.createFramebuffer()}else{if(b.mipmaps.length>0){j.__webglFramebuffer=[];for(let dt=0;dt<b.mipmaps.length;dt++)j.__webglFramebuffer[dt]=o.createFramebuffer()}else j.__webglFramebuffer=o.createFramebuffer();if(Ht)for(let dt=0,mt=gt.length;dt<mt;dt++){const Bt=s.get(gt[dt]);Bt.__webglTexture===void 0&&(Bt.__webglTexture=o.createTexture(),h.memory.textures++)}if(O.samples>0&&Mt(O)===!1){j.__webglMultisampledFramebuffer=o.createFramebuffer(),j.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let dt=0;dt<gt.length;dt++){const mt=gt[dt];j.__webglColorRenderbuffer[dt]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,j.__webglColorRenderbuffer[dt]);const Bt=c.convert(mt.format,mt.colorSpace),F=c.convert(mt.type),pt=I(mt.internalFormat,Bt,F,mt.normalized,mt.colorSpace,O.isXRRenderTarget===!0),ct=bt(O);o.renderbufferStorageMultisample(o.RENDERBUFFER,ct,pt,O.width,O.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+dt,o.RENDERBUFFER,j.__webglColorRenderbuffer[dt])}o.bindRenderbuffer(o.RENDERBUFFER,null),O.depthBuffer&&(j.__webglDepthRenderbuffer=o.createRenderbuffer(),an(j.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(zt){i.bindTexture(o.TEXTURE_CUBE_MAP,At.__webglTexture),kt(o.TEXTURE_CUBE_MAP,b);for(let dt=0;dt<6;dt++)if(b.mipmaps.length>0)for(let mt=0;mt<b.mipmaps.length;mt++)se(j.__webglFramebuffer[dt][mt],O,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,mt);else se(j.__webglFramebuffer[dt],O,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);C(b)?U(o.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),i.unbindTexture()}else if(Ht){for(let dt=0,mt=gt.length;dt<mt;dt++){const Bt=gt[dt],F=s.get(Bt);let pt=o.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(pt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(pt,F.__webglTexture),kt(pt,Bt),se(j.__webglFramebuffer,O,Bt,o.COLOR_ATTACHMENT0+dt,pt,0),C(Bt)&&U(pt)}i.unbindTexture()}else{let dt=o.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(dt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(dt,At.__webglTexture),kt(dt,b),b.mipmaps.length>0)for(let mt=0;mt<b.mipmaps.length;mt++)se(j.__webglFramebuffer[mt],O,b,o.COLOR_ATTACHMENT0,dt,mt);else se(j.__webglFramebuffer,O,b,o.COLOR_ATTACHMENT0,dt,0);C(b)?U(dt):b.mipmaps.length>0&&o.texParameteri(dt,o.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),i.unbindTexture()}O.depthBuffer&&Ve(O)}function P(O){const b=O.textures;for(let j=0,At=b.length;j<At;j++){const gt=b[j];if(C(gt)&&gt.mipmapsAutoUpdate===!0){const zt=z(O),Ht=s.get(gt).__webglTexture;i.bindTexture(zt,Ht),U(zt),i.unbindTexture()}}}const te=[];function wt(O){if(O.samples>0){if(Mt(O)===!1){const b=O.textures,j=O.width,At=O.height;let gt=o.COLOR_BUFFER_BIT;const zt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Ht=s.get(O),dt=b.length>1;if(dt)for(let Bt=0;Bt<b.length;Bt++)i.bindFramebuffer(o.FRAMEBUFFER,Ht.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Bt,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,Ht.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Bt,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,Ht.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ht.__webglFramebuffer[0]):i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ht.__webglFramebuffer);for(let Bt=0;Bt<b.length;Bt++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(gt|=o.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(gt|=o.STENCIL_BUFFER_BIT)),dt){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Ht.__webglColorRenderbuffer[Bt]);const F=s.get(b[Bt]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,F,0)}o.blitFramebuffer(0,0,j,At,0,0,j,At,gt,o.NEAREST),m===!0&&(te.length=0,te.push(o.COLOR_ATTACHMENT0+Bt),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&te.push(zt),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,te))}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),dt)for(let Bt=0;Bt<b.length;Bt++){i.bindFramebuffer(o.FRAMEBUFFER,Ht.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Bt,o.RENDERBUFFER,Ht.__webglColorRenderbuffer[Bt]);const F=s.get(b[Bt]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,Ht.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Bt,o.TEXTURE_2D,F,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ht.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&m){const b=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[b])}}}function bt(O){return Math.min(l.maxSamples,O.samples)}function Mt(O){const b=s.get(O);return O.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Yt(O){const b=h.render.frame;_.get(O)!==b&&(_.set(O,b),O.update())}function Gt(O,b){const j=O.colorSpace,At=O.format,gt=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||j!==$c&&j!==Hs&&(Be.getTransfer(j)===tn?(At!==Da||gt!==Li)&&de("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ye("WebGLTextures: Unsupported texture color space:",j)),b}function re(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(p.width=O.naturalWidth||O.width,p.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(p.width=O.displayWidth,p.height=O.displayHeight):(p.width=O.width,p.height=O.height),p}this.allocateTextureUnit=le,this.resetTextureUnits=ht,this.getTextureUnits=St,this.setTextureUnits=Kt,this.setTexture2D=tt,this.setTexture2DArray=vt,this.setTexture3D=Tt,this.setTextureCube=yt,this.rebindTextures=An,this.setupRenderTarget=Rn,this.updateRenderTargetMipmap=P,this.updateMultisampleRenderTarget=wt,this.setupDepthRenderbuffer=Ve,this.setupFrameBufferTexture=se,this.useMultisampledRTT=Mt,this.dispose=et}function b3(o,t){function i(s,l=Hs){let c;const h=Be.getTransfer(l);if(s===Li)return o.UNSIGNED_BYTE;if(s===pm)return o.UNSIGNED_SHORT_4_4_4_4;if(s===mm)return o.UNSIGNED_SHORT_5_5_5_1;if(s===yS)return o.UNSIGNED_INT_5_9_9_9_REV;if(s===ES)return o.UNSIGNED_INT_10F_11F_11F_REV;if(s===SS)return o.BYTE;if(s===MS)return o.SHORT;if(s===Gl)return o.UNSIGNED_SHORT;if(s===dm)return o.INT;if(s===Ua)return o.UNSIGNED_INT;if(s===ha)return o.FLOAT;if(s===Oa)return o.HALF_FLOAT;if(s===TS)return o.ALPHA;if(s===bS)return o.RGB;if(s===Da)return o.RGBA;if(s===Xs)return o.DEPTH_COMPONENT;if(s===Vs)return o.DEPTH_STENCIL;if(s===gm)return o.RED;if(s===_m)return o.RED_INTEGER;if(s===vr)return o.RG;if(s===vm)return o.RG_INTEGER;if(s===xm)return o.RGBA_INTEGER;if(s===Xc||s===Wc||s===qc||s===Yc)if(h===tn)if(c=t.get("WEBGL_compressed_texture_s3tc_srgb"),c!==null){if(s===Xc)return c.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===Wc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===qc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===Yc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(c=t.get("WEBGL_compressed_texture_s3tc"),c!==null){if(s===Xc)return c.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===Wc)return c.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===qc)return c.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===Yc)return c.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===Cp||s===Dp||s===Np||s===Lp)if(c=t.get("WEBGL_compressed_texture_pvrtc"),c!==null){if(s===Cp)return c.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===Dp)return c.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Np)return c.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Lp)return c.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===Up||s===Op||s===Pp||s===Ip||s===zp||s===Jc||s===Bp)if(c=t.get("WEBGL_compressed_texture_etc"),c!==null){if(s===Up||s===Op)return h===tn?c.COMPRESSED_SRGB8_ETC2:c.COMPRESSED_RGB8_ETC2;if(s===Pp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:c.COMPRESSED_RGBA8_ETC2_EAC;if(s===Ip)return c.COMPRESSED_R11_EAC;if(s===zp)return c.COMPRESSED_SIGNED_R11_EAC;if(s===Jc)return c.COMPRESSED_RG11_EAC;if(s===Bp)return c.COMPRESSED_SIGNED_RG11_EAC}else return null;if(s===Fp||s===Hp||s===Gp||s===Vp||s===kp||s===Xp||s===Wp||s===qp||s===Yp||s===Zp||s===Kp||s===Qp||s===Jp||s===jp)if(c=t.get("WEBGL_compressed_texture_astc"),c!==null){if(s===Fp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:c.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===Hp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:c.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===Gp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:c.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===Vp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:c.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===kp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:c.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Xp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:c.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===Wp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:c.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===qp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:c.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===Yp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:c.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Zp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:c.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===Kp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:c.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===Qp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:c.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===Jp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:c.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===jp)return h===tn?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:c.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===$p||s===tm||s===em)if(c=t.get("EXT_texture_compression_bptc"),c!==null){if(s===$p)return h===tn?c.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:c.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===tm)return c.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===em)return c.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===nm||s===im||s===jc||s===am)if(c=t.get("EXT_texture_compression_rgtc"),c!==null){if(s===nm)return c.COMPRESSED_RED_RGTC1_EXT;if(s===im)return c.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===jc)return c.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===am)return c.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===Ro?o.UNSIGNED_INT_24_8:o[s]!==void 0?o[s]:null}return{convert:i}}const A3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,R3=`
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

}`;class w3{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,i){if(this.texture===null){const s=new VS(t.texture);(t.depthNear!==i.depthNear||t.depthFar!==i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const i=t.cameras[0].viewport,s=new xr({vertexShader:A3,fragmentShader:R3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new en(new Co(20,20),s)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class C3 extends Sr{constructor(t,i){super();const s=this;let l=null,c=1,h=null,d="local-floor",m=1,p=null,_=null,g=null,v=null,y=null,T=null;const D=typeof XRWebGLBinding<"u",S=new w3,M={},N=i.getContextAttributes();let C=null,U=null;const z=[],I=[],E=new Ge;let A=null,Y=null;const H=new Ni;H.viewport=new xn;const W=new Ni;W.viewport=new xn;const $=[H,W],lt=new Gb;let G=null,et=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(L){let tt=z[L];return tt===void 0&&(tt=new Yd,z[L]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(L){let tt=z[L];return tt===void 0&&(tt=new Yd,z[L]=tt),tt.getGripSpace()},this.getHand=function(L){let tt=z[L];return tt===void 0&&(tt=new Yd,z[L]=tt),tt.getHandSpace()};function q(L){const tt=I.indexOf(L.inputSource);if(tt===-1)return;const vt=z[tt];vt!==void 0&&(vt.update(L.inputSource,L.frame,p||h),vt.dispatchEvent({type:L.type,data:L.inputSource}))}function k(){l.removeEventListener("select",q),l.removeEventListener("selectstart",q),l.removeEventListener("selectend",q),l.removeEventListener("squeeze",q),l.removeEventListener("squeezestart",q),l.removeEventListener("squeezeend",q),l.removeEventListener("end",k),l.removeEventListener("inputsourceschange",ft);for(let L=0;L<z.length;L++){const tt=I[L];tt!==null&&(I[L]=null,z[L].disconnect(tt))}G=null,et=null,S.reset();for(const L in M)delete M[L];if(t.setRenderTarget(C),y=null,v=null,g=null,l=null,U=null,le.stop(),s.isPresenting=!1,t.setPixelRatio(A),t.setSize(E.width,E.height,!1),Y!==null){const L=Y.camera;L.fov=Y.fov,L.zoom=Y.zoom,L.updateProjectionMatrix(),Y=null}s.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(L){c=L,s.isPresenting===!0&&de("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(L){d=L,s.isPresenting===!0&&de("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return p||h},this.setReferenceSpace=function(L){p=L},this.getBaseLayer=function(){return v!==null?v:y},this.getBinding=function(){return g===null&&D&&(g=new XRWebGLBinding(l,i)),g},this.getFrame=function(){return T},this.getSession=function(){return l},this.setSession=async function(L){if(l=L,l!==null){if(C=t.getRenderTarget(),l.addEventListener("select",q),l.addEventListener("selectstart",q),l.addEventListener("selectend",q),l.addEventListener("squeeze",q),l.addEventListener("squeezestart",q),l.addEventListener("squeezeend",q),l.addEventListener("end",k),l.addEventListener("inputsourceschange",ft),N.xrCompatible!==!0&&await i.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(E),D&&"createProjectionLayer"in XRWebGLBinding.prototype){let vt=null,Tt=null,yt=null;N.depth&&(yt=N.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,vt=N.stencil?Vs:Xs,Tt=N.stencil?Ro:Ua);const qt={colorFormat:i.RGBA8,depthFormat:yt,scaleFactor:c};g=this.getBinding(),v=g.createProjectionLayer(qt),l.updateRenderState({layers:[v]}),t.setPixelRatio(1),t.setSize(v.textureWidth,v.textureHeight,!1),U=new Na(v.textureWidth,v.textureHeight,{format:Da,type:Li,depthTexture:new wo(v.textureWidth,v.textureHeight,Tt,void 0,void 0,void 0,void 0,void 0,void 0,vt),stencilBuffer:N.stencil,colorSpace:t.outputColorSpace,samples:N.antialias?4:0,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}else{const vt={antialias:N.antialias,alpha:!0,depth:N.depth,stencil:N.stencil,framebufferScaleFactor:c};y=new XRWebGLLayer(l,i,vt),l.updateRenderState({baseLayer:y}),t.setPixelRatio(1),t.setSize(y.framebufferWidth,y.framebufferHeight,!1),U=new Na(y.framebufferWidth,y.framebufferHeight,{format:Da,type:Li,colorSpace:t.outputColorSpace,stencilBuffer:N.stencil,resolveDepthBuffer:y.ignoreDepthValues===!1,resolveStencilBuffer:y.ignoreDepthValues===!1,storeMultisampledDepthBuffer:y.ignoreDepthValues===!1,storeMultisampledStencilBuffer:y.ignoreDepthValues===!1})}U.isXRRenderTarget=!0,this.setFoveation(m),p=null,h=await l.requestReferenceSpace(d),le.setContext(l),le.start(),s.isPresenting=!0,s.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return S.getDepthTexture()};function ft(L){for(let tt=0;tt<L.removed.length;tt++){const vt=L.removed[tt],Tt=I.indexOf(vt);Tt>=0&&(I[Tt]=null,z[Tt].disconnect(vt))}for(let tt=0;tt<L.added.length;tt++){const vt=L.added[tt];let Tt=I.indexOf(vt);if(Tt===-1){for(let qt=0;qt<z.length;qt++)if(qt>=I.length){I.push(vt),Tt=qt;break}else if(I[qt]===null){I[qt]=vt,Tt=qt;break}if(Tt===-1)break}const yt=z[Tt];yt&&yt.connect(vt)}}function at(L,tt){tt===null?L.matrixWorld.copy(L.matrix):L.matrixWorld.multiplyMatrices(tt.matrixWorld,L.matrix),L.matrixWorldInverse.copy(L.matrixWorld).invert()}this.updateCamera=function(L){if(l===null)return;let tt=L.near,vt=L.far;S.texture!==null&&(S.depthNear>0&&(tt=S.depthNear),S.depthFar>0&&(vt=S.depthFar)),lt.near=W.near=H.near=tt,lt.far=W.far=H.far=vt,(G!==lt.near||et!==lt.far)&&(l.updateRenderState({depthNear:lt.near,depthFar:lt.far}),G=lt.near,et=lt.far),lt.layers.mask=L.layers.mask|6,H.layers.mask=lt.layers.mask&-5,W.layers.mask=lt.layers.mask&-3;const Tt=L.parent,yt=lt.cameras;at(lt,Tt);for(let qt=0;qt<yt.length;qt++)at(yt[qt],Tt);lt.projectionMatrix.copy(H.projectionMatrix),lt.projectionMatrixInverse.copy(H.projectionMatrixInverse),Y===null&&L.isPerspectiveCamera&&(Y={camera:L,fov:L.fov,zoom:L.zoom}),ht(L,lt,Tt)};function ht(L,tt,vt){vt===null?L.matrix.copy(tt.matrixWorld):(L.matrix.copy(vt.matrixWorld),L.matrix.invert(),L.matrix.multiply(tt.matrixWorld)),L.matrix.decompose(L.position,L.quaternion,L.scale),L.updateMatrixWorld(!0),L.projectionMatrix.copy(tt.projectionMatrix),L.projectionMatrixInverse.copy(tt.projectionMatrixInverse),L.isPerspectiveCamera&&(L.fov=Xl*2*Math.atan(1/L.projectionMatrix.elements[5]),L.zoom=1)}this.getCamera=function(){return lt},this.getFoveation=function(){if(!(v===null&&y===null))return m},this.setFoveation=function(L){m=L,v!==null&&(v.fixedFoveation=L),y!==null&&y.fixedFoveation!==void 0&&(y.fixedFoveation=L)},this.hasDepthSensing=function(){return S.texture!==null},this.getDepthSensingMesh=function(){return S.getMesh(lt)},this.getCameraTexture=function(L){return M[L]};let St=null;function Kt(L,tt){if(_=tt.getViewerPose(p||h),T=tt,_!==null){const vt=_.views;y!==null&&(t.setRenderTargetFramebuffer(U,y.framebuffer),t.setRenderTarget(U));let Tt=!1;vt.length!==lt.cameras.length&&(lt.cameras.length=0,Tt=!0);for(let Et=0;Et<vt.length;Et++){const kt=vt[Et];let Ce=null;if(y!==null)Ce=y.getViewport(kt);else{const cn=g.getViewSubImage(v,kt);Ce=cn.viewport,Et===0&&(t.setRenderTargetTextures(U,cn.colorTexture,cn.depthStencilTexture),t.setRenderTarget(U))}let ge=$[Et];ge===void 0&&(ge=new Ni,ge.layers.enable(Et),ge.viewport=new xn,$[Et]=ge),ge.matrix.fromArray(kt.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(kt.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(Ce.x,Ce.y,Ce.width,Ce.height),Et===0&&(lt.matrix.copy(ge.matrix),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale)),Tt===!0&&lt.cameras.push(ge)}const yt=l.enabledFeatures;if(yt&&yt.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&D){g=s.getBinding();const Et=g.getDepthInformation(vt[0]);Et&&Et.isValid&&Et.texture&&S.init(Et,l.renderState)}if(yt&&yt.includes("camera-access")&&D){t.state.unbindTexture(),g=s.getBinding();for(let Et=0;Et<vt.length;Et++){const kt=vt[Et].camera;if(kt){let Ce=M[kt];Ce||(Ce=new VS,M[kt]=Ce);const ge=g.getCameraImage(kt);Ce.sourceTexture=ge}}}}for(let vt=0;vt<z.length;vt++){const Tt=I[vt],yt=z[vt];Tt!==null&&yt!==void 0&&yt.update(Tt,tt,p||h)}St&&St(L,tt),tt.detectedPlanes&&s.dispatchEvent({type:"planesdetected",data:tt}),T=null}const le=new YS;le.setAnimationLoop(Kt),this.setAnimationLoop=function(L){St=L},this.dispose=function(){}}}const D3=new un,iM=new xe;iM.set(-1,0,0,0,1,0,0,0,1);function N3(o,t){function i(S,M){S.matrixAutoUpdate===!0&&S.updateMatrix(),M.value.copy(S.matrix)}function s(S,M){M.color.getRGB(S.fogColor.value,kS(o)),M.isFog?(S.fogNear.value=M.near,S.fogFar.value=M.far):M.isFogExp2&&(S.fogDensity.value=M.density)}function l(S,M,N,C,U){M.isNodeMaterial?M.uniformsNeedUpdate=!1:M.isMeshBasicMaterial?c(S,M):M.isMeshLambertMaterial?(c(S,M),M.envMap&&(S.envMapIntensity.value=M.envMapIntensity)):M.isMeshToonMaterial?(c(S,M),g(S,M)):M.isMeshPhongMaterial?(c(S,M),_(S,M),M.envMap&&(S.envMapIntensity.value=M.envMapIntensity)):M.isMeshStandardMaterial?(c(S,M),v(S,M),M.isMeshPhysicalMaterial&&y(S,M,U)):M.isMeshMatcapMaterial?(c(S,M),T(S,M)):M.isMeshDepthMaterial?c(S,M):M.isMeshDistanceMaterial?(c(S,M),D(S,M)):M.isMeshNormalMaterial?c(S,M):M.isLineBasicMaterial?(h(S,M),M.isLineDashedMaterial&&d(S,M)):M.isPointsMaterial?m(S,M,N,C):M.isSpriteMaterial?p(S,M):M.isShadowMaterial?(S.color.value.copy(M.color),S.opacity.value=M.opacity):M.isShaderMaterial&&(M.uniformsNeedUpdate=!1)}function c(S,M){S.opacity.value=M.opacity,M.color&&S.diffuse.value.copy(M.color),M.emissive&&S.emissive.value.copy(M.emissive).multiplyScalar(M.emissiveIntensity),M.map&&(S.map.value=M.map,i(M.map,S.mapTransform)),M.alphaMap&&(S.alphaMap.value=M.alphaMap,i(M.alphaMap,S.alphaMapTransform)),M.bumpMap&&(S.bumpMap.value=M.bumpMap,i(M.bumpMap,S.bumpMapTransform),S.bumpScale.value=M.bumpScale,M.side===xi&&(S.bumpScale.value*=-1)),M.normalMap&&(S.normalMap.value=M.normalMap,i(M.normalMap,S.normalMapTransform),S.normalScale.value.copy(M.normalScale),M.side===xi&&S.normalScale.value.negate()),M.displacementMap&&(S.displacementMap.value=M.displacementMap,i(M.displacementMap,S.displacementMapTransform),S.displacementScale.value=M.displacementScale,S.displacementBias.value=M.displacementBias),M.emissiveMap&&(S.emissiveMap.value=M.emissiveMap,i(M.emissiveMap,S.emissiveMapTransform)),M.specularMap&&(S.specularMap.value=M.specularMap,i(M.specularMap,S.specularMapTransform)),M.alphaTest>0&&(S.alphaTest.value=M.alphaTest);const N=t.get(M),C=N.envMap,U=N.envMapRotation;C&&(S.envMap.value=C,S.envMapRotation.value.setFromMatrix4(D3.makeRotationFromEuler(U)).transpose(),C.isCubeTexture&&C.isRenderTargetTexture===!1&&S.envMapRotation.value.premultiply(iM),S.reflectivity.value=M.reflectivity,S.ior.value=M.ior,S.refractionRatio.value=M.refractionRatio),M.lightMap&&(S.lightMap.value=M.lightMap,S.lightMapIntensity.value=M.lightMapIntensity,i(M.lightMap,S.lightMapTransform)),M.aoMap&&(S.aoMap.value=M.aoMap,S.aoMapIntensity.value=M.aoMapIntensity,i(M.aoMap,S.aoMapTransform))}function h(S,M){S.diffuse.value.copy(M.color),S.opacity.value=M.opacity,M.map&&(S.map.value=M.map,i(M.map,S.mapTransform))}function d(S,M){S.dashSize.value=M.dashSize,S.totalSize.value=M.dashSize+M.gapSize,S.scale.value=M.scale}function m(S,M,N,C){S.diffuse.value.copy(M.color),S.opacity.value=M.opacity,S.size.value=M.size*N,S.scale.value=C*.5,M.map&&(S.map.value=M.map,i(M.map,S.uvTransform)),M.alphaMap&&(S.alphaMap.value=M.alphaMap,i(M.alphaMap,S.alphaMapTransform)),M.alphaTest>0&&(S.alphaTest.value=M.alphaTest)}function p(S,M){S.diffuse.value.copy(M.color),S.opacity.value=M.opacity,S.rotation.value=M.rotation,M.map&&(S.map.value=M.map,i(M.map,S.mapTransform)),M.alphaMap&&(S.alphaMap.value=M.alphaMap,i(M.alphaMap,S.alphaMapTransform)),M.alphaTest>0&&(S.alphaTest.value=M.alphaTest)}function _(S,M){S.specular.value.copy(M.specular),S.shininess.value=Math.max(M.shininess,1e-4)}function g(S,M){M.gradientMap&&(S.gradientMap.value=M.gradientMap)}function v(S,M){S.metalness.value=M.metalness,M.metalnessMap&&(S.metalnessMap.value=M.metalnessMap,i(M.metalnessMap,S.metalnessMapTransform)),S.roughness.value=M.roughness,M.roughnessMap&&(S.roughnessMap.value=M.roughnessMap,i(M.roughnessMap,S.roughnessMapTransform)),M.envMap&&(S.envMapIntensity.value=M.envMapIntensity)}function y(S,M,N){S.ior.value=M.ior,M.diffuseRoughness>0&&(S.diffuseRoughness.value=M.diffuseRoughness,M.diffuseRoughnessMap&&(S.diffuseRoughnessMap.value=M.diffuseRoughnessMap,i(M.diffuseRoughnessMap,S.diffuseRoughnessMapTransform))),M.sheen>0&&(S.sheenColor.value.copy(M.sheenColor).multiplyScalar(M.sheen),S.sheenRoughness.value=M.sheenRoughness,M.sheenColorMap&&(S.sheenColorMap.value=M.sheenColorMap,i(M.sheenColorMap,S.sheenColorMapTransform)),M.sheenRoughnessMap&&(S.sheenRoughnessMap.value=M.sheenRoughnessMap,i(M.sheenRoughnessMap,S.sheenRoughnessMapTransform))),M.clearcoat>0&&(S.clearcoat.value=M.clearcoat,S.clearcoatRoughness.value=M.clearcoatRoughness,M.clearcoatMap&&(S.clearcoatMap.value=M.clearcoatMap,i(M.clearcoatMap,S.clearcoatMapTransform)),M.clearcoatRoughnessMap&&(S.clearcoatRoughnessMap.value=M.clearcoatRoughnessMap,i(M.clearcoatRoughnessMap,S.clearcoatRoughnessMapTransform)),M.clearcoatNormalMap&&(S.clearcoatNormalMap.value=M.clearcoatNormalMap,i(M.clearcoatNormalMap,S.clearcoatNormalMapTransform),S.clearcoatNormalScale.value.copy(M.clearcoatNormalScale),M.side===xi&&S.clearcoatNormalScale.value.negate())),M.dispersion>0&&(S.dispersion.value=M.dispersion),M.retroreflectivity>0&&(S.retroreflectivity.value=M.retroreflectivity),M.iridescence>0&&(S.iridescence.value=M.iridescence,S.iridescenceIOR.value=M.iridescenceIOR,S.iridescenceThicknessMinimum.value=M.iridescenceThicknessMinimum,S.iridescenceThicknessMaximum.value=M.iridescenceThicknessMaximum,M.iridescenceMap&&(S.iridescenceMap.value=M.iridescenceMap,i(M.iridescenceMap,S.iridescenceMapTransform)),M.iridescenceThicknessMap&&(S.iridescenceThicknessMap.value=M.iridescenceThicknessMap,i(M.iridescenceThicknessMap,S.iridescenceThicknessMapTransform))),M.transmission>0&&(S.transmission.value=M.transmission,S.transmissionSamplerMap.value=N.texture,S.transmissionSamplerSize.value.set(N.width,N.height),M.transmissionMap&&(S.transmissionMap.value=M.transmissionMap,i(M.transmissionMap,S.transmissionMapTransform)),S.thickness.value=M.thickness,M.thicknessMap&&(S.thicknessMap.value=M.thicknessMap,i(M.thicknessMap,S.thicknessMapTransform)),S.attenuationDistance.value=M.attenuationDistance,S.attenuationColor.value.copy(M.attenuationColor)),M.anisotropy>0&&(S.anisotropyVector.value.set(M.anisotropy*Math.cos(M.anisotropyRotation),M.anisotropy*Math.sin(M.anisotropyRotation)),M.anisotropyMap&&(S.anisotropyMap.value=M.anisotropyMap,i(M.anisotropyMap,S.anisotropyMapTransform))),S.specularIntensity.value=M.specularIntensity,S.specularColor.value.copy(M.specularColor),M.specularColorMap&&(S.specularColorMap.value=M.specularColorMap,i(M.specularColorMap,S.specularColorMapTransform)),M.specularIntensityMap&&(S.specularIntensityMap.value=M.specularIntensityMap,i(M.specularIntensityMap,S.specularIntensityMapTransform))}function T(S,M){M.matcap&&(S.matcap.value=M.matcap)}function D(S,M){const N=t.get(M).light;S.referencePosition.value.setFromMatrixPosition(N.matrixWorld),S.nearDistance.value=N.shadow.camera.near,S.farDistance.value=N.shadow.camera.far}return{refreshFogUniforms:s,refreshMaterialUniforms:l}}function L3(o,t,i,s){let l={},c={};function h(N,C){const U=C.program;s.uniformBlockBinding(N,U,l[N.id])}function d(N,C){let U=l[N.id];U===void 0&&(T(N),U=m(N),l[N.id]=U,N.addEventListener("dispose",S));const z=C.program;s.updateUBOMapping(N,z);const I=t.render.frame;c[N.id]!==I&&(p(N),c[N.id]=I)}function m(N){const C=o.createBuffer(),U=N.__size,z=N.usage;return o.bindBuffer(o.UNIFORM_BUFFER,C),o.bufferData(o.UNIFORM_BUFFER,U,z),o.bindBuffer(o.UNIFORM_BUFFER,null),C}function p(N){const C=l[N.id],U=N.uniforms,z=N.__cache;o.bindBuffer(o.UNIFORM_BUFFER,C);for(let I=0,E=U.length;I<E;I++){const A=U[I];if(Array.isArray(A))for(let Y=0,H=A.length;Y<H;Y++)_(A[Y],I,Y,z);else _(A,I,0,z)}o.bindBuffer(o.UNIFORM_BUFFER,null)}function _(N,C,U,z){if(v(N,C,U,z)===!0){const I=N.__offset,E=N.value;if(Array.isArray(E)){let A=0;for(let Y=0;Y<E.length;Y++){const H=E[Y],W=D(H,!0);g(H,N.__data,A),A+=W.storage/Float32Array.BYTES_PER_ELEMENT}}else g(E,N.__data,0);o.bufferSubData(o.UNIFORM_BUFFER,I,N.__data)}}function g(N,C,U){typeof N=="number"||typeof N=="boolean"?C[U]=N:N.isMatrix3?(C[U]=N.elements[0],C[U+1]=N.elements[1],C[U+2]=N.elements[2],C[U+3]=0,C[U+4]=N.elements[3],C[U+5]=N.elements[4],C[U+6]=N.elements[5],C[U+7]=0,C[U+8]=N.elements[6],C[U+9]=N.elements[7],C[U+10]=N.elements[8],C[U+11]=0):ArrayBuffer.isView(N)?C.set(N.subarray(0,C.length-U),U):N.toArray(C,U)}function v(N,C,U,z){const I=N.value,E=C+"_"+U;if(Array.isArray(I)){z[E]===void 0&&(z[E]=[]);const A=z[E];let Y=!1;for(let H=0;H<I.length;H++)y(I[H],A,H)===!0&&(Y=!0);return Y}return y(I,z,E)}function y(N,C,U){if(C[U]===void 0)return typeof N=="number"||typeof N=="boolean"?C[U]=N:ArrayBuffer.isView(N)?C[U]=N.slice():C[U]=N.clone(),!0;{const z=C[U];if(typeof N=="number"||typeof N=="boolean"){if(z!==N)return C[U]=N,!0}else{if(ArrayBuffer.isView(N))return!0;if(z.equals(N)===!1)return z.copy(N),!0}}return!1}function T(N){const C=N.uniforms;let U=0;const z=16;for(let E=0,A=C.length;E<A;E++){const Y=Array.isArray(C[E])?C[E]:[C[E]];for(let H=0,W=Y.length;H<W;H++){const $=Y[H],lt=Array.isArray($.value)?$.value:[$.value],G=Array.isArray(C[E])||Array.isArray($.value);let et=U;for(let k=0,ft=lt.length;k<ft;k++){const at=lt[k],ht=D(at,G),St=U%z,Kt=St%ht.boundary,le=St+Kt;U+=Kt,le!==0&&z-le<ht.storage&&(U+=z-le),k===0&&(et=U),U+=ht.storage}const q=$.type==="int"?Int32Array:$.type==="uint"?Uint32Array:Float32Array;$.__data=new q((U-et)/Float32Array.BYTES_PER_ELEMENT),$.__offset=et}}const I=U%z;return I>0&&(U+=z-I),N.__size=U,N.__cache={},this}function D(N,C){const U={boundary:0,storage:0};return typeof N=="number"||typeof N=="boolean"?(U.boundary=4,U.storage=4):N.isVector2?(U.boundary=8,U.storage=8):N.isVector3||N.isColor?(U.boundary=16,U.storage=12):N.isVector4?(U.boundary=16,U.storage=16):N.isMatrix3?(U.boundary=16,U.storage=48):N.isMatrix4?(U.boundary=16,U.storage=64):N.isTexture?de("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(N)?(U.boundary=16,U.storage=N.byteLength):de("WebGLRenderer: Unsupported uniform value type.",N),C===!0&&(U.boundary=16,U.storage=Math.ceil(U.storage/16)*16),U}function S(N){const C=N.target;C.removeEventListener("dispose",S),o.deleteBuffer(l[C.id]),delete l[C.id],delete c[C.id]}function M(){for(const N in l)o.deleteBuffer(l[N]);l={},c={}}return{bind:h,update:d,dispose:M}}const U3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Aa=null;function O3(){return Aa===null&&(Aa=new BS(U3,16,16,vr,Oa),Aa.name="DFG_LUT",Aa.minFilter=vi,Aa.magFilter=vi,Aa.wrapS=as,Aa.wrapT=as,Aa.generateMipmaps=!1,Aa.needsUpdate=!0),Aa}class aM{constructor(t={}){const{canvas:i=zT(),context:s=null,depth:l=!0,stencil:c=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:m=!0,preserveDrawingBuffer:p=!1,powerPreference:_="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:v=!1,outputBufferType:y=Li}=t;this.isWebGLRenderer=!0;let T;if(s!==null){if(typeof WebGLRenderingContext<"u"&&s instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");T=s.getContextAttributes().alpha}else T=h;const D=y,S=new Set([xm,vm,_m]),M=new Set([Li,Ua,Gl,Ro,pm,mm]),N=new Uint32Array(4),C=new Int32Array(4),U={textures:[],min:[],max:[],resolution:[]};let z=null,I=null;const E=[],A=[];let Y=null;this.domElement=i,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ss,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const H=this;let W=!1,$=null,lt=null,G=null,et=null;this._outputColorSpace=ti;let q=0,k=0,ft=null,at=-1,ht=null;const St=new xn,Kt=new xn;let le=null;const L=new Ae(0);let tt=0,vt=i.width,Tt=i.height,yt=1,qt=null,ue=null;const Et=new xn(0,0,vt,Tt),kt=new xn(0,0,vt,Tt);let Ce=!1;const ge=new Wl,cn=new bm;let Re=!1,Ne=!1;const se=new un,an=new it,ke=new xn,Ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let An=!1;function Rn(){return ft===null?yt:1}let P=s;function te(R,V){return i.getContext(R,V)}let wt,bt,Mt,Yt,Gt,re,O,b,j,At,gt,zt,Ht,dt,mt,Bt,F,pt,ct,Ut,Dt,Nt,ee;try{const R={alpha:!0,depth:l,stencil:c,antialias:d,premultipliedAlpha:m,preserveDrawingBuffer:p,powerPreference:_,failIfMajorPerformanceCaveat:g};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${fm}`),i.addEventListener("webglcontextlost",Jt,!1),i.addEventListener("webglcontextrestored",_e,!1),i.addEventListener("webglcontextcreationerror",Xt,!1),P===null){const V="webgl2";if(P=te(V,R),P===null)throw te(V)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(R){throw i.removeEventListener("webglcontextlost",Jt,!1),i.removeEventListener("webglcontextrestored",_e,!1),i.removeEventListener("webglcontextcreationerror",Xt,!1),Ye("WebGLRenderer: "+R.message),R}function ae(){wt=new BR(P),wt.init(),Dt=new b3(P,wt),bt=new RR(P,wt,t,Dt),Mt=new E3(P,wt),bt.reversedDepthBuffer&&v&&Mt.buffers.depth.setReversed(!0),lt=P.createFramebuffer(),G=P.createFramebuffer(),et=P.createFramebuffer(),Yt=new GR(P),Gt=new u3,re=new T3(P,wt,Mt,Gt,bt,Dt,Yt),O=new zR(H),b=new kb(P),Nt=new bR(P,b),j=new FR(P,b,Yt,Nt),At=new kR(P,j,b,Nt,Yt),pt=new VR(P,bt,re),mt=new wR(Gt),gt=new l3(H,O,wt,bt,Nt,mt),zt=new N3(H,Gt),Ht=new f3,dt=new _3(wt),F=new TR(H,O,Mt,At,T,m),Bt=new y3(H,At,bt),ee=new L3(P,Yt,bt,Mt),ct=new AR(P,wt,Yt),Ut=new HR(P,wt,Yt),Yt.programs=gt.programs,H.capabilities=bt,H.extensions=wt,H.properties=Gt,H.renderLists=Ht,H.shadowMap=Bt,H.state=Mt,H.info=Yt}D!==Li&&(Y=new WR(D,i.width,i.height,d,l,c));const Rt=new C3(H,P);this.xr=Rt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){const R=wt.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=wt.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return yt},this.setPixelRatio=function(R){R!==void 0&&(yt=R,this.setSize(vt,Tt,!1))},this.getSize=function(R){return R.set(vt,Tt)},this.setSize=function(R,V,st=!0){if(Rt.isPresenting){de("WebGLRenderer: Can't change size while VR device is presenting.");return}vt=R,Tt=V,i.width=Math.floor(R*yt),i.height=Math.floor(V*yt),st===!0&&(i.style.width=R+"px",i.style.height=V+"px"),Y!==null&&Y.setSize(i.width,i.height),this.setViewport(0,0,R,V)},this.getDrawingBufferSize=function(R){return R.set(vt*yt,Tt*yt).floor()},this.setDrawingBufferSize=function(R,V,st){vt=R,Tt=V,yt=st,i.width=Math.floor(R*st),i.height=Math.floor(V*st),this.setViewport(0,0,R,V)},this.setEffects=function(R){if(D===Li){Ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let V=0;V<R.length;V++)if(R[V].isOutputPass===!0){de("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}Y.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(St)},this.getViewport=function(R){return R.copy(Et)},this.setViewport=function(R,V,st,Z){R.isVector4?Et.set(R.x,R.y,R.z,R.w):Et.set(R,V,st,Z),Mt.viewport(St.copy(Et).multiplyScalar(Rn()).round())},this.getScissor=function(R){return R.copy(kt)},this.setScissor=function(R,V,st,Z){R.isVector4?kt.set(R.x,R.y,R.z,R.w):kt.set(R,V,st,Z),Mt.scissor(Kt.copy(kt).multiplyScalar(Rn()).round())},this.getScissorTest=function(){return Ce},this.setScissorTest=function(R){Mt.setScissorTest(Ce=R)},this.setOpaqueSort=function(R){qt=R},this.setTransparentSort=function(R){ue=R},this.getClearColor=function(R){return R.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(R=!0,V=!0,st=!0){let Z=0;if(R){let rt=!1;if(ft!==null){const Ot=ft.texture.format;rt=S.has(Ot)}if(rt){const Ot=ft.texture.type,Qt=M.has(Ot),Pt=F.getClearColor(),Ct=F.getClearAlpha(),Vt=Pt.r,ne=Pt.g,ce=Pt.b;Qt?(N[0]=Vt,N[1]=ne,N[2]=ce,N[3]=Ct,P.clearBufferuiv(P.COLOR,0,N)):(C[0]=Vt,C[1]=ne,C[2]=ce,C[3]=Ct,P.clearBufferiv(P.COLOR,0,C))}else Z|=P.COLOR_BUFFER_BIT}V&&(Z|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),st&&(Z|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Z!==0&&P.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),$=R},this.dispose=function(){i.removeEventListener("webglcontextlost",Jt,!1),i.removeEventListener("webglcontextrestored",_e,!1),i.removeEventListener("webglcontextcreationerror",Xt,!1),F.dispose(),Ht.dispose(),dt.dispose(),re.dispose(),Gt.dispose(),O.dispose(),At.dispose(),j.dispose(),Nt.dispose(),ee.dispose(),gt.dispose(),Rt.dispose(),Rt.removeEventListener("sessionstart",ji),Rt.removeEventListener("sessionend",za),Si.stop()};function Jt(R){R.preventDefault(),tx("WebGLRenderer: Context Lost."),W=!0}function _e(){tx("WebGLRenderer: Context Restored."),W=!1;const R=Yt.autoReset,V=Bt.enabled,st=Bt.autoUpdate,Z=Bt.needsUpdate,rt=Bt.type;ae(),Yt.autoReset=R,Bt.enabled=V,Bt.autoUpdate=st,Bt.needsUpdate=Z,Bt.type=rt}function Xt(R){Ye("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function ze(R){const V=R.target;V.removeEventListener("dispose",ze),fn(V)}function fn(R){Qn(R),Gt.remove(R)}function Qn(R){const V=Gt.get(R).programs;V!==void 0&&(V.forEach(function(st){gt.releaseProgram(st)}),R.isShaderMaterial&&gt.releaseShaderCache(R))}this.renderBufferDirect=function(R,V,st,Z,rt,Ot){V===null&&(V=Ve);const Qt=rt.isMesh&&rt.matrixWorld.determinantAffine()<0,Pt=fi(R,V,st,Z,rt);Mt.setMaterial(Z,Qt);let Ct=st.index,Vt=1;if(Z.wireframe===!0){if(Ct=j.getWireframeAttribute(st),Ct===void 0)return;Vt=2}const ne=st.drawRange,ce=st.attributes.position;let It=ne.start*Vt,ye=(ne.start+ne.count)*Vt;Ot!==null&&(It=Math.max(It,Ot.start*Vt),ye=Math.min(ye,(Ot.start+Ot.count)*Vt)),Ct!==null?(It=Math.max(It,0),ye=Math.min(ye,Ct.count)):ce!=null&&(It=Math.max(It,0),ye=Math.min(ye,ce.count));const Ze=ye-It;if(Ze<0||Ze===1/0)return;Nt.setup(rt,Z,Pt,st,Ct);let Me,me=ct;if(Ct!==null&&(Me=b.get(Ct),me=Ut,me.setIndex(Me)),rt.isMesh)Z.wireframe===!0?(Mt.setLineWidth(Z.wireframeLinewidth*Rn()),me.setMode(P.LINES)):me.setMode(P.TRIANGLES);else if(rt.isLine){let on=Z.linewidth;on===void 0&&(on=1),Mt.setLineWidth(on*Rn()),rt.isLineSegments?me.setMode(P.LINES):rt.isLineLoop?me.setMode(P.LINE_LOOP):me.setMode(P.LINE_STRIP)}else rt.isPoints?me.setMode(P.POINTS):rt.isSprite&&me.setMode(P.TRIANGLES);if(rt.isBatchedMesh)if(wt.get("WEBGL_multi_draw"))me.renderMultiDraw(rt._multiDrawStarts,rt._multiDrawCounts,rt._multiDrawCount);else{const on=rt._multiDrawStarts,jt=rt._multiDrawCounts,Fn=rt._multiDrawCount,Fe=Ct?b.get(Ct).bytesPerElement:1,Ba=Gt.get(Z).currentProgram.getUniforms();for(let he=0;he<Fn;he++)Ba.setValue(P,"_gl_DrawID",he),me.render(on[he]/Fe,jt[he])}else if(rt.isInstancedMesh)me.renderInstances(It,Ze,rt.count);else if(st.isInstancedBufferGeometry){const on=st._maxInstanceCount!==void 0?st._maxInstanceCount:1/0,jt=Math.min(st.instanceCount,on);me.renderInstances(It,Ze,jt)}else me.render(It,Ze)};function Oi(R,V,st,Z){$!==null&&R.isNodeMaterial&&$.setObject(Z,R),Re===!0&&mt.setState(R,st,!1),R.transparent===!0&&R.side===Ki&&R.forceSinglePass===!1?(R.side=xi,R.needsUpdate=!0,ni(R,V,Z),R.side=ks,R.needsUpdate=!0,ni(R,V,Z),R.side=Ki):ni(R,V,Z)}this.compile=function(R,V,st=null){st===null&&(st=R),$!==null&&$.renderStart(R,V,st),I=dt.get(st),I.init(V),A.push(I),st.traverseVisible(function(rt){rt.isLight&&rt.layers.test(V.layers)&&(I.pushLight(rt),rt.castShadow&&I.pushShadow(rt))}),R!==st&&R.traverseVisible(function(rt){rt.isLight&&rt.layers.test(V.layers)&&(I.pushLight(rt),rt.castShadow&&I.pushShadow(rt))}),I.setupLights(),$!==null&&$.updateLights(I.state.lightsArray),Ne=this.localClippingEnabled,Re=mt.init(this.clippingPlanes,Ne),Re===!0&&mt.setGlobalState(this.clippingPlanes,V),$!==null&&Bt.render(I.state.shadowsArray,st,V);const Z=new Set;return R.traverse(function(rt){if(!(rt.isMesh||rt.isPoints||rt.isLine||rt.isSprite))return;const Ot=rt.material;if(Ot)if(Array.isArray(Ot))for(let Qt=0;Qt<Ot.length;Qt++){const Pt=Ot[Qt];Oi(Pt,st,V,rt),Z.add(Pt)}else Oi(Ot,st,V,rt),Z.add(Ot)}),I=A.pop(),$!==null&&$.renderEnd(),Z},this.compileAsync=function(R,V,st=null){const Z=this.compile(R,V,st);return new Promise(rt=>{function Ot(){if(Z.forEach(function(Qt){const Ct=Gt.get(Qt).currentProgram;(Ct===void 0||Ct.isReady())&&Z.delete(Qt)}),Z.size===0){rt(R);return}setTimeout(Ot,10)}wt.get("KHR_parallel_shader_compile")!==null?Ot():setTimeout(Ot,10)})};let ui=null;function Ia(R){ui&&ui(R)}function ji(){Si.stop()}function za(){Si.start()}const Si=new YS;Si.setAnimationLoop(Ia),typeof self<"u"&&Si.setContext(self),this.setAnimationLoop=function(R){ui=R,Rt.setAnimationLoop(R),R===null?Si.stop():Si.start()},Rt.addEventListener("sessionstart",ji),Rt.addEventListener("sessionend",za),this.render=function(R,V){if(V!==void 0&&V.isCamera!==!0){Ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(W===!0)return;$!==null&&$.renderStart(R,V);const st=Rt.enabled===!0&&Rt.isPresenting===!0,Z=Y!==null&&(ft===null||st)&&Y.begin(H,ft);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),Rt.enabled===!0&&Rt.isPresenting===!0&&(Y===null||Y.isCompositing()===!1)&&(Rt.cameraAutoUpdate===!0&&Rt.updateCamera(V),V=Rt.getCamera()),R.isScene===!0&&R.onBeforeRender(H,R,V,ft),I=dt.get(R,A.length),I.init(V),I.state.textureUnits=re.getTextureUnits(),A.push(I),se.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),V.isArrayCamera?cn.setFromArrayCamera(V):ge.setFromProjectionMatrix(se,da,V.reversedDepth),Ne=this.localClippingEnabled,Re=mt.init(this.clippingPlanes,Ne),z=Ht.get(R,E.length),z.init(),E.push(z),this.info.render.frame++,Rt.enabled===!0&&Rt.isPresenting===!0){const Qt=H.xr.getDepthSensingMesh();Qt!==null&&ci(Qt,V,-1/0,H.sortObjects)}ci(R,V,0,H.sortObjects),z.finish(),$!==null&&$.updateLights(I.state.lightsArray),H.sortObjects===!0&&z.sort(qt,ue),An=Rt.enabled===!1||Rt.isPresenting===!1||Rt.hasDepthSensing()===!1,An&&F.addToRenderList(z,R),this.info.autoReset===!0&&this.info.reset(),Re===!0&&mt.beginShadows();const rt=I.state.shadowsArray;if(Bt.render(rt,R,V),Re===!0&&mt.endShadows(),(Z&&Y.hasRenderPass())===!1){const Qt=z.opaque,Pt=z.transmissive;if(I.setupLights(),V.isArrayCamera){const Ct=V.cameras;if(Pt.length>0)for(let Vt=0,ne=Ct.length;Vt<ne;Vt++){const ce=Ct[Vt];ta(Qt,Pt,R,ce)}An&&F.render(R);for(let Vt=0,ne=Ct.length;Vt<ne;Vt++){const ce=Ct[Vt];$i(z,R,ce,ce.viewport)}}else Pt.length>0&&ta(Qt,Pt,R,V),An&&F.render(R),$i(z,R,V)}ft!==null&&k===0&&(re.updateMultisampleRenderTarget(ft),re.updateRenderTargetMipmap(ft)),Z&&Y.end(H),R.isScene===!0&&R.onAfterRender(H,R,V),Nt.resetDefaultState(),at=-1,ht=null,A.pop(),A.length>0?(I=A[A.length-1],re.setTextureUnits(I.state.textureUnits),Re===!0&&mt.setGlobalState(H.clippingPlanes,I.state.camera)):I=null,E.pop(),E.length>0?z=E[E.length-1]:z=null,$!==null&&$.renderEnd()};function ci(R,V,st,Z){if(R.visible===!1)return;if(R.layers.test(V.layers)){if(R.isGroup)st=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(V);else if(R.isLight)I.pushLight(R),R.castShadow&&I.pushShadow(R);else if(R.isSprite){const Qt=V.isArrayCamera?cn:ge;if(!R.frustumCulled||R.intersectsFrustum(Qt)){Z&&ke.setFromMatrixPosition(R.matrixWorld).applyMatrix4(se);const Pt=At.update(R),Ct=R.material;Ct.visible&&z.push(R,Pt,Ct,st,ke.z,null,V)}}else if(R.isMesh||R.isLine||R.isPoints){const Qt=V.isArrayCamera?cn:ge;if(!R.frustumCulled||R.intersectsFrustum(Qt)){const Pt=At.update(R),Ct=R.material;if(Z&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),ke.copy(R.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),ke.copy(Pt.boundingSphere.center)),ke.applyMatrix4(R.matrixWorld).applyMatrix4(se)),Array.isArray(Ct)){const Vt=Pt.groups;for(let ne=0,ce=Vt.length;ne<ce;ne++){const It=Vt[ne],ye=Ct[It.materialIndex];ye&&ye.visible&&z.push(R,Pt,ye,st,ke.z,It,V)}}else Ct.visible&&z.push(R,Pt,Ct,st,ke.z,null,V)}}}const Ot=R.children;for(let Qt=0,Pt=Ot.length;Qt<Pt;Qt++)ci(Ot[Qt],V,st,Z)}function $i(R,V,st,Z){const{opaque:rt,transmissive:Ot,transparent:Qt}=R;I.setupLightsView(st),Re===!0&&mt.setGlobalState(H.clippingPlanes,st),Z&&Mt.viewport(St.copy(Z)),rt.length>0&&Se(rt,V,st),Ot.length>0&&Se(Ot,V,st),Qt.length>0&&Se(Qt,V,st),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function ta(R,V,st,Z){if((st.isScene===!0?st.overrideMaterial:null)!==null)return;if(I.state.transmissionRenderTarget[Z.id]===void 0){const It=wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float");I.state.transmissionRenderTarget[Z.id]=new Na(1,1,{generateMipmaps:!0,type:It?Oa:Li,minFilter:Gs,samples:Math.max(4,bt.samples),stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Be.workingColorSpace})}const Ot=I.state.transmissionRenderTarget[Z.id],Qt=Z.viewport||St;Ot.setSize(Qt.z*H.transmissionResolutionScale,Qt.w*H.transmissionResolutionScale);const Pt=H.getRenderTarget(),Ct=H.getActiveCubeFace(),Vt=H.getActiveMipmapLevel();H.setRenderTarget(Ot),H.getClearColor(L),tt=H.getClearAlpha(),tt<1&&H.setClearColor(16777215,.5),H.clear(),An&&F.render(st);const ne=H.toneMapping;H.toneMapping=ss;const ce=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),I.setupLightsView(Z),Re===!0&&mt.setGlobalState(H.clippingPlanes,Z),Se(R,st,Z),re.updateMultisampleRenderTarget(Ot),re.updateRenderTargetMipmap(Ot),wt.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let ye=0,Ze=V.length;ye<Ze;ye++){const Me=V[ye],{object:me,geometry:on,material:jt,group:Fn}=Me;if(jt.side===Ki&&me.layers.test(Z.layers)){const Fe=jt.side;jt.side=xi,jt.needsUpdate=!0,Qe(me,st,Z,on,jt,Fn),jt.side=Fe,jt.needsUpdate=!0,It=!0}}It===!0&&(re.updateMultisampleRenderTarget(Ot),re.updateRenderTargetMipmap(Ot))}H.setRenderTarget(Pt,Ct,Vt),H.setClearColor(L,tt),ce!==void 0&&(Z.viewport=ce),H.toneMapping=ne}function Se(R,V,st){const Z=V.isScene===!0?V.overrideMaterial:null;for(let rt=0,Ot=R.length;rt<Ot;rt++){const Qt=R[rt],{object:Pt,geometry:Ct,group:Vt}=Qt;let ne=Qt.material;ne.allowOverride===!0&&Z!==null&&(ne=Z),Pt.layers.test(st.layers)&&Qe(Pt,V,st,Ct,ne,Vt)}}function Qe(R,V,st,Z,rt,Ot){$!==null&&rt.isNodeMaterial&&$.setObject(R,rt),R.onBeforeRender(H,V,st,Z,rt,Ot),R.modelViewMatrix.multiplyMatrices(st.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),rt.onBeforeRender(H,V,st,Z,R,Ot),rt.transparent===!0&&rt.side===Ki&&rt.forceSinglePass===!1?(rt.side=xi,rt.needsUpdate=!0,H.renderBufferDirect(st,V,Z,rt,R,Ot),rt.side=ks,rt.needsUpdate=!0,H.renderBufferDirect(st,V,Z,rt,R,Ot),rt.side=Ki):H.renderBufferDirect(st,V,Z,rt,R,Ot),R.onAfterRender(H,V,st,Z,rt,Ot)}function Xe(R){let V=0;for(const st of R)st.texture!==null&&V++;return V}function ni(R,V,st){V.isScene!==!0&&(V=Ve);const Z=Gt.get(R),rt=I.state.lights,Ot=I.state.shadowsArray,Qt=rt.state.version,Pt=gt.getParameters(R,rt.state,Ot,V,st,I.state.lightProbeGridArray),Ct=gt.getProgramCacheKey(Pt);let Vt=Z.programs;Z.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?V.environment:null,Z.fog=V.fog;const ne=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;Z.envMap=O.get(R.envMap||Z.environment,ne),Z.envMapRotation=Z.environment!==null&&R.envMap===null?V.environmentRotation:R.envMapRotation,Vt===void 0&&(R.addEventListener("dispose",ze),Vt=new Map,Z.programs=Vt,Z.programVariants=new Map);let ce=Vt.get(Ct);if(ce!==void 0){if(Z.currentProgram===ce&&Z.lightsStateVersion===Qt)return Pi(R,Pt),ce}else Pt.uniforms=gt.getUniforms(R),$!==null&&R.isNodeMaterial&&$.build(R,st,Pt),R.onBeforeCompile(Pt,H),ce=gt.acquireProgram(Pt,Ct),Vt.set(Ct,ce),Z.uniforms=Pt.uniforms;const It=Z.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(It.clippingPlanes=mt.uniform),Pi(R,Pt),Z.needsLights=rn(R),Z.lightsStateVersion=Qt,Z.needsLights&&(It.ambientLightColor.value=rt.state.ambient,It.lightProbe.value=rt.state.probe,It.sunLights.value=rt.state.sun,It.sunLightShadows.value=rt.state.sunShadow,It.directionalLights.value=rt.state.directional,It.directionalLightShadows.value=rt.state.directionalShadow,It.spotLights.value=rt.state.spot,It.spotLightShadows.value=rt.state.spotShadow,It.rectAreaLights.value=rt.state.rectArea,It.ltc_1.value=rt.state.rectAreaLTC1,It.ltc_2.value=rt.state.rectAreaLTC2,It.pointLights.value=rt.state.point,It.pointLightShadows.value=rt.state.pointShadow,It.hemisphereLights.value=rt.state.hemi,It.sunShadowMatrix.value=rt.state.sunShadowMatrix,It.sunShadowCascade.value=rt.state.sunShadowCascade,It.directionalShadowMatrix.value=rt.state.directionalShadowMatrix,It.spotLightMatrix.value=rt.state.spotLightMatrix,It.spotLightMap.value=rt.state.spotLightMap,It.pointShadowMatrix.value=rt.state.pointShadowMatrix),Z.numLightProbeGrids=Xe(I.state.lightProbeGridArray),Z.currentProgram=ce,Z.uniformsList=null,ce}function ea(R,V,st,Z,rt){const Ot=Gt.get(R),Qt=Ot.currentProgram.id+","+Z+","+rt;let Pt=Ot.programVariants.get(Qt);return Pt===void 0?(Pt=ni(R,V,st),Ot.programVariants.set(Qt,Pt)):(Ot.currentProgram=Pt,Ot.uniformsList=null,Ot.outputColorSpace=Z,Ot.toneMapping=rt),Pt}function _n(R){if(R.uniformsList===null){const V=R.currentProgram.getUniforms();R.uniformsList=Kc.seqWithValue(V.seq,R.uniforms)}return R.uniformsList}function Pi(R,V){const st=Gt.get(R);st.outputColorSpace=V.outputColorSpace,st.batching=V.batching,st.batchingColor=V.batchingColor,st.instancing=V.instancing,st.instancingColor=V.instancingColor,st.instancingMorph=V.instancingMorph,st.skinning=V.skinning,st.morphTargets=V.morphTargets,st.morphNormals=V.morphNormals,st.morphColors=V.morphColors,st.morphTargetsCount=V.morphTargetsCount,st.numClippingPlanes=V.numClippingPlanes,st.numIntersection=V.numClipIntersection,st.vertexAlphas=V.vertexAlphas,st.vertexTangents=V.vertexTangents,st.toneMapping=V.toneMapping}function fi(R,V,st,Z,rt){V.isScene!==!0&&(V=Ve),re.resetTextureUnits();const Ot=V.fog,Qt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial?V.environment:null,Pt=ft===null?H.outputColorSpace:ft.isXRRenderTarget===!0?ft.texture.colorSpace:Be.workingColorSpace,Ct=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial&&!Z.envMap||Z.isMeshPhongMaterial&&!Z.envMap,Vt=O.get(Z.envMap||Qt,Ct),ne=Z.vertexColors===!0&&!!st.attributes.color&&st.attributes.color.itemSize===4,ce=!!st.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),It=!!st.morphAttributes.position,ye=!!st.morphAttributes.normal,Ze=!!st.morphAttributes.color;let Me=ss;Z.toneMapped&&(ft===null||ft.isXRRenderTarget===!0)&&(Me=H.toneMapping);const me=st.morphAttributes.position||st.morphAttributes.normal||st.morphAttributes.color,on=me!==void 0?me.length:0,jt=Gt.get(Z),Fn=I.state.lights;if(Re===!0&&(Ne===!0||R!==ht)){const pn=R===ht&&Z.id===at;mt.setState(Z,R,pn)}let Fe=!1,Ba=!1;Z.version===jt.__version?jt.needsLights&&jt.lightsStateVersion!==Fn.state.version||rt.isBatchedMesh&&jt.batching===!1||!rt.isBatchedMesh&&jt.batching===!0||rt.isBatchedMesh&&jt.batchingColor===!0&&rt._colorsTexture===null||rt.isBatchedMesh&&jt.batchingColor===!1&&rt._colorsTexture!==null||rt.isInstancedMesh&&jt.instancing===!1||!rt.isInstancedMesh&&jt.instancing===!0||rt.isSkinnedMesh&&jt.skinning===!1||!rt.isSkinnedMesh&&jt.skinning===!0||rt.isInstancedMesh&&jt.instancingColor===!0&&rt.instanceColor===null||rt.isInstancedMesh&&jt.instancingColor===!1&&rt.instanceColor!==null||rt.isInstancedMesh&&jt.instancingMorph===!0&&rt.morphTexture===null||rt.isInstancedMesh&&jt.instancingMorph===!1&&rt.morphTexture!==null||jt.envMap!==Vt||Z.fog===!0&&jt.fog!==Ot||jt.numClippingPlanes!==void 0&&(jt.numClippingPlanes!==mt.numPlanes||jt.numIntersection!==mt.numIntersection)||jt.vertexAlphas!==ne||jt.vertexTangents!==ce||jt.morphTargets!==It||jt.morphNormals!==ye||jt.morphColors!==Ze||jt.morphTargetsCount!==on||jt.numLightProbeGrids!==Xe(I.state.lightProbeGridArray)?Fe=!0:(jt.outputColorSpace!==Pt||jt.toneMapping!==Me)&&(Ba=!0):(Fe=!0,jt.__version=Z.version);let he=jt.currentProgram;(Fe===!0||Ba===!0)&&(he=Ba===!0?ea(Z,V,rt,Pt,Me):ni(Z,V,rt),$&&Z.isNodeMaterial&&$.onUpdateProgram(Z,he,jt));let qs=!1,Mi=!1,Ii=!1;const Ee=he.getUniforms(),We=jt.uniforms;if(Mt.useProgram(he.program)&&(qs=!0,Mi=!0,Ii=!0),Z.id!==at&&(at=Z.id,Mi=!0),qs||ht!==R){Mt.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),Ee.setValue(P,"projectionMatrix",R.projectionMatrix),Ee.setValue(P,"viewMatrix",R.matrixWorldInverse);const Sn=Ee.map.cameraPosition;Sn!==void 0&&Sn.setValue(P,an.setFromMatrixPosition(R.matrixWorld)),bt.logarithmicDepthBuffer&&Ee.setValue(P,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&Ee.setValue(P,"isOrthographic",R.isOrthographicCamera===!0),ht!==R&&(ht=R,Mi=!0,Ii=!0)}if(jt.needsLights&&(Fn.state.sunShadowMap.length>0&&Ee.setValue(P,"sunShadowMap",Fn.state.sunShadowMap,re),Fn.state.directionalShadowMap.length>0&&Ee.setValue(P,"directionalShadowMap",Fn.state.directionalShadowMap,re),Fn.state.spotShadowMap.length>0&&Ee.setValue(P,"spotShadowMap",Fn.state.spotShadowMap,re),Fn.state.pointShadowMap.length>0&&Ee.setValue(P,"pointShadowMap",Fn.state.pointShadowMap,re)),rt.isSkinnedMesh){Ee.setOptional(P,rt,"bindMatrix"),Ee.setOptional(P,rt,"bindMatrixInverse");const pn=rt.skeleton;pn&&(pn.boneTexture===null&&pn.computeBoneTexture(),Ee.setValue(P,"boneTexture",pn.boneTexture,re))}rt.isBatchedMesh&&(Ee.setOptional(P,rt,"batchingTexture"),Ee.setValue(P,"batchingTexture",rt._matricesTexture,re),Ee.setOptional(P,rt,"batchingIdTexture"),Ee.setValue(P,"batchingIdTexture",rt._indirectTexture,re),Ee.setOptional(P,rt,"batchingColorTexture"),rt._colorsTexture!==null&&Ee.setValue(P,"batchingColorTexture",rt._colorsTexture,re));const hi=st.morphAttributes;if((hi.position!==void 0||hi.normal!==void 0||hi.color!==void 0)&&pt.update(rt,st,he),(Mi||jt.receiveShadow!==rt.receiveShadow)&&(jt.receiveShadow=rt.receiveShadow,Ee.setValue(P,"receiveShadow",rt.receiveShadow)),(Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial)&&Z.envMap===null&&V.environment!==null&&(We.envMapIntensity.value=V.environmentIntensity),We.dfgLUT!==void 0&&(We.dfgLUT.value=O3()),Mi){if(Ee.setValue(P,"toneMappingExposure",H.toneMappingExposure),jt.needsLights&&wn(We,Ii),Ot&&Z.fog===!0&&zt.refreshFogUniforms(We,Ot),zt.refreshMaterialUniforms(We,Z,yt,Tt,I.state.transmissionRenderTarget[R.id]),jt.needsLights&&jt.numLightProbeGrids>0){const pn=U;let Sn=0;for(const zi of I.state.lightProbeGridArray)zi.texture!==null&&(pn.textures[Sn]=zi.texture,pn.min[Sn]=zi.boundingBox.min,pn.max[Sn]=zi.boundingBox.max,pn.resolution[Sn]=zi.resolution,Sn++);for(const zi in pn)pn[zi].length=Sn;We.probesSH.value=pn.textures,We.probesMin.value=pn.min,We.probesMax.value=pn.max,We.probesResolution.value=pn.resolution}Kc.upload(P,_n(jt),We,re)}if(Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(Kc.upload(P,_n(jt),We,re),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&Ee.setValue(P,"center",rt.center),Ee.setValue(P,"modelViewMatrix",rt.modelViewMatrix),Ee.setValue(P,"normalMatrix",rt.normalMatrix),Ee.setValue(P,"modelMatrix",rt.matrixWorld),Z.uniformsGroups!==void 0){const pn=Z.uniformsGroups;for(let Sn=0,zi=pn.length;Sn<zi;Sn++){const Zl=pn[Sn];ee.update(Zl,he),ee.bind(Zl,he)}}return he}function wn(R,V){R.ambientLightColor.needsUpdate=V,R.lightProbe.needsUpdate=V,R.sunLights.needsUpdate=V,R.sunLightShadows.needsUpdate=V,R.directionalLights.needsUpdate=V,R.directionalLightShadows.needsUpdate=V,R.pointLights.needsUpdate=V,R.pointLightShadows.needsUpdate=V,R.spotLights.needsUpdate=V,R.spotLightShadows.needsUpdate=V,R.rectAreaLights.needsUpdate=V,R.hemisphereLights.needsUpdate=V}function rn(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return ft},this.setRenderTargetTextures=function(R,V,st){const Z=Gt.get(R);Z.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,Z.__autoAllocateDepthBuffer===!1&&(Z.__useRenderToTexture=!1),Gt.get(R.texture).__webglTexture=V,Gt.get(R.depthTexture).__webglTexture=Z.__autoAllocateDepthBuffer?void 0:st,Z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,V){const st=Gt.get(R);st.__webglFramebuffer=V,st.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(R,V=0,st=0){ft=R,q=V,k=st;let Z=null,rt=!1,Ot=!1;if(R){const Pt=Gt.get(R);if(Pt.__useDefaultFramebuffer!==void 0){Mt.bindFramebuffer(P.FRAMEBUFFER,Pt.__webglFramebuffer),St.copy(R.viewport),Kt.copy(R.scissor),le=R.scissorTest,Mt.viewport(St),Mt.scissor(Kt),Mt.setScissorTest(le),at=-1;return}else if(Pt.__webglFramebuffer===void 0)re.setupRenderTarget(R);else if(Pt.__hasExternalTextures)re.rebindTextures(R,Gt.get(R.texture).__webglTexture,Gt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const ne=R.depthTexture;if(Pt.__boundDepthTexture!==ne){if(ne!==null&&Gt.has(ne)&&(R.width!==ne.image.width||R.height!==ne.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");re.setupDepthRenderbuffer(R)}}const Ct=R.texture;(Ct.isData3DTexture||Ct.isDataArrayTexture||Ct.isCompressedArrayTexture)&&(Ot=!0);const Vt=Gt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Vt[V])?Z=Vt[V][st]:Z=Vt[V],rt=!0):R.samples>0&&re.useMultisampledRTT(R)===!1?Z=Gt.get(R).__webglMultisampledFramebuffer:Array.isArray(Vt)?Z=Vt[st]:Z=Vt,St.copy(R.viewport),Kt.copy(R.scissor),le=R.scissorTest}else St.copy(Et).multiplyScalar(yt).floor(),Kt.copy(kt).multiplyScalar(yt).floor(),le=Ce;if(st!==0&&(Z=lt),Mt.bindFramebuffer(P.FRAMEBUFFER,Z)&&Mt.drawBuffers(R,Z),Mt.viewport(St),Mt.scissor(Kt),Mt.setScissorTest(le),rt){const Pt=Gt.get(R.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+V,Pt.__webglTexture,st)}else if(Ot){const Pt=V;for(let Ct=0;Ct<R.textures.length;Ct++){const Vt=Gt.get(R.textures[Ct]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Ct,Vt.__webglTexture,st,Pt)}}else if(R!==null&&st!==0){const Pt=Gt.get(R.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Pt.__webglTexture,st)}at=-1};function mn(R){const V=Gt.get(R);return(V.__readFormat!==R.format||V.__readType!==R.type)&&(V.__readFormat=R.format,V.__readType=R.type,V.__formatReadable=bt.textureFormatReadable(R.format),V.__typeReadable=bt.textureTypeReadable(R.type)),V}this.readRenderTargetPixels=function(R,V,st,Z,rt,Ot,Qt,Pt=0){if(!(R&&R.isWebGLRenderTarget)){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Gt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Qt!==void 0&&(Ct=Ct[Qt],Array.isArray(Ct)&&(Ct=Ct[0])),Ct){Mt.bindFramebuffer(P.FRAMEBUFFER,Ct);try{const Vt=R.textures[Pt],ne=Vt.format,ce=Vt.type;R.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Pt);const It=mn(Vt);if(It.__formatReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(It.__typeReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=R.width-Z&&st>=0&&st<=R.height-rt&&P.readPixels(V,st,Z,rt,Dt.convert(ne),Dt.convert(ce),Ot)}finally{const Vt=ft!==null?Gt.get(ft).__webglFramebuffer:null;Mt.bindFramebuffer(P.FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(R,V,st,Z,rt,Ot,Qt,Pt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=Gt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Qt!==void 0&&(Ct=Ct[Qt],Array.isArray(Ct)&&(Ct=Ct[0])),Ct)if(V>=0&&V<=R.width-Z&&st>=0&&st<=R.height-rt){Mt.bindFramebuffer(P.FRAMEBUFFER,Ct);const Vt=R.textures[Pt],ne=Vt.format,ce=Vt.type;R.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Pt);const It=mn(Vt);if(It.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(It.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ye=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,ye),P.bufferData(P.PIXEL_PACK_BUFFER,Ot.byteLength,P.STREAM_READ),P.readPixels(V,st,Z,rt,Dt.convert(ne),Dt.convert(ce),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null);const Ze=ft!==null?Gt.get(ft).__webglFramebuffer:null;Mt.bindFramebuffer(P.FRAMEBUFFER,Ze);const Me=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await BT(P,Me,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,ye),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,Ot),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(ye),P.deleteSync(Me),Ot}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,V=null,st=0){const Z=Math.pow(2,-st),rt=Math.floor(R.image.width*Z),Ot=Math.floor(R.image.height*Z),Qt=V!==null?V.x:0,Pt=V!==null?V.y:0;re.setTexture2D(R,0),P.copyTexSubImage2D(P.TEXTURE_2D,st,0,0,Qt,Pt,rt,Ot),Mt.unbindTexture()},this.copyTextureToTexture=function(R,V,st=null,Z=null,rt=0,Ot=0){let Qt,Pt,Ct,Vt,ne,ce,It,ye,Ze;const Me=R.isCompressedTexture?R.mipmaps[Ot]:R.image;if(st!==null)Qt=st.max.x-st.min.x,Pt=st.max.y-st.min.y,Ct=st.isBox3?st.max.z-st.min.z:1,Vt=st.min.x,ne=st.min.y,ce=st.isBox3?st.min.z:0;else{const Ee=Math.pow(2,-rt);Qt=Math.floor(Me.width*Ee),Pt=Math.floor(Me.height*Ee),R.isDataArrayTexture?Ct=Me.depth:R.isData3DTexture?Ct=Math.floor(Me.depth*Ee):Ct=1,Vt=0,ne=0,ce=0}Z!==null?(It=Z.x,ye=Z.y,Ze=Z.z):(It=0,ye=0,Ze=0);const me=Dt.convert(V.format),on=Dt.convert(V.type);let jt;V.isData3DTexture?(re.setTexture3D(V,0),jt=P.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(re.setTexture2DArray(V,0),jt=P.TEXTURE_2D_ARRAY):(re.setTexture2D(V,0),jt=P.TEXTURE_2D),Mt.activeTexture(P.TEXTURE0),Mt.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,V.flipY),Mt.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),Mt.pixelStorei(P.UNPACK_ALIGNMENT,V.unpackAlignment);const Fn=Mt.getParameter(P.UNPACK_ROW_LENGTH),Fe=Mt.getParameter(P.UNPACK_IMAGE_HEIGHT),Ba=Mt.getParameter(P.UNPACK_SKIP_PIXELS),he=Mt.getParameter(P.UNPACK_SKIP_ROWS),qs=Mt.getParameter(P.UNPACK_SKIP_IMAGES);Mt.pixelStorei(P.UNPACK_ROW_LENGTH,Me.width),Mt.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Me.height),Mt.pixelStorei(P.UNPACK_SKIP_PIXELS,Vt),Mt.pixelStorei(P.UNPACK_SKIP_ROWS,ne),Mt.pixelStorei(P.UNPACK_SKIP_IMAGES,ce);const Mi=R.isDataArrayTexture||R.isData3DTexture,Ii=V.isDataArrayTexture||V.isData3DTexture;if(R.isDepthTexture){const Ee=Gt.get(R),We=Gt.get(V),hi=Gt.get(Ee.__renderTarget),pn=Gt.get(We.__renderTarget);Mt.bindFramebuffer(P.READ_FRAMEBUFFER,hi.__webglFramebuffer),Mt.bindFramebuffer(P.DRAW_FRAMEBUFFER,pn.__webglFramebuffer);for(let Sn=0;Sn<Ct;Sn++)Mi&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Gt.get(R).__webglTexture,rt,ce+Sn),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Gt.get(V).__webglTexture,Ot,Ze+Sn)),P.blitFramebuffer(Vt,ne,Vt+Qt,ne+Pt,It,ye,It+Qt,ye+Pt,P.DEPTH_BUFFER_BIT,P.NEAREST);Mt.bindFramebuffer(P.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(rt!==0||R.isRenderTargetTexture||Gt.has(R)){const Ee=Gt.get(R),We=Gt.get(V);Mt.bindFramebuffer(P.READ_FRAMEBUFFER,G),Mt.bindFramebuffer(P.DRAW_FRAMEBUFFER,et);for(let hi=0;hi<Ct;hi++)Mi?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Ee.__webglTexture,rt,ce+hi):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ee.__webglTexture,rt),Ii?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,We.__webglTexture,Ot,Ze+hi):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,We.__webglTexture,Ot),rt!==0?P.blitFramebuffer(Vt,ne,Vt+Qt,ne+Pt,It,ye,It+Qt,ye+Pt,P.COLOR_BUFFER_BIT,P.NEAREST):Ii?P.copyTexSubImage3D(jt,Ot,It,ye,Ze+hi,Vt,ne,Qt,Pt):P.copyTexSubImage2D(jt,Ot,It,ye,Vt,ne,Qt,Pt);Mt.bindFramebuffer(P.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else Ii?R.isDataTexture||R.isData3DTexture?P.texSubImage3D(jt,Ot,It,ye,Ze,Qt,Pt,Ct,me,on,Me.data):V.isCompressedArrayTexture?P.compressedTexSubImage3D(jt,Ot,It,ye,Ze,Qt,Pt,Ct,me,Me.data):P.texSubImage3D(jt,Ot,It,ye,Ze,Qt,Pt,Ct,me,on,Me):R.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,Ot,It,ye,Qt,Pt,me,on,Me.data):R.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,Ot,It,ye,Me.width,Me.height,me,Me.data):P.texSubImage2D(P.TEXTURE_2D,Ot,It,ye,Qt,Pt,me,on,Me);Mt.pixelStorei(P.UNPACK_ROW_LENGTH,Fn),Mt.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Fe),Mt.pixelStorei(P.UNPACK_SKIP_PIXELS,Ba),Mt.pixelStorei(P.UNPACK_SKIP_ROWS,he),Mt.pixelStorei(P.UNPACK_SKIP_IMAGES,qs),Ot===0&&V.generateMipmaps===!0&&V.mipmapsAutoUpdate===!0&&P.generateMipmap(jt),Mt.unbindTexture()},this.initRenderTarget=function(R){Gt.get(R).__webglFramebuffer===void 0&&re.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?re.setTextureCube(R,0):R.isData3DTexture?re.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?re.setTexture2DArray(R,0):re.setTexture2D(R,0),Mt.unbindTexture()},this.resetState=function(){q=0,k=0,ft=null,Mt.reset(),Nt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return da}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const i=this.getContext();i.drawingBufferColorSpace=Be._getDrawingBufferColorSpace(t),i.unpackColorSpace=Be._getUnpackColorSpace()}}const li=0,La={0:{id:0,name:"air",nameJa:"空気",solid:!1,color:[0,0,0],textures:["","",""],soundType:"stone",breakTime:0},1:{id:1,name:"grass",nameJa:"草ブロック",solid:!0,color:[91,156,63],textures:["grass_carried","grass_side_carried","dirt"],hotbar:!0,soundType:"grass",breakTime:.35},2:{id:2,name:"dirt",nameJa:"土",solid:!0,color:[134,96,67],textures:["dirt","dirt","dirt"],hotbar:!0,soundType:"sand",breakTime:.3},3:{id:3,name:"stone",nameJa:"石",solid:!0,color:[125,125,125],textures:["stone","stone","stone"],hotbar:!0,soundType:"stone",breakTime:.65},4:{id:4,name:"cobblestone",nameJa:"丸石",solid:!0,color:[112,112,112],textures:["cobblestone","cobblestone","cobblestone"],hotbar:!0,soundType:"stone",breakTime:.7},5:{id:5,name:"oak_planks",nameJa:"オークの木材",solid:!0,color:[162,130,78],textures:["planks_oak","planks_oak","planks_oak"],hotbar:!0,soundType:"wood",breakTime:.5},6:{id:6,name:"oak_log",nameJa:"オークの原木",solid:!0,color:[102,81,51],textures:["log_oak_top","log_oak","log_oak_top"],hotbar:!0,soundType:"wood",breakTime:.6},7:{id:7,name:"oak_leaves",nameJa:"オークの葉",solid:!0,color:[60,120,50],textures:["leaves_oak_opaque","leaves_oak_opaque","leaves_oak_opaque"],hotbar:!0,soundType:"grass",breakTime:.2},8:{id:8,name:"sand",nameJa:"砂",solid:!0,color:[219,211,160],textures:["sand","sand","sand"],hotbar:!0,soundType:"sand",breakTime:.3},9:{id:9,name:"glass",nameJa:"ガラス",solid:!0,color:[180,220,230],textures:["glass","glass","glass"],hotbar:!0,soundType:"glass",breakTime:.15},10:{id:10,name:"brick",nameJa:"レンガ",solid:!0,color:[150,97,83],textures:["brick","brick","brick"],hotbar:!0,soundType:"stone",breakTime:.65},11:{id:11,name:"bedrock",nameJa:"岩盤",solid:!0,color:[40,40,40],textures:["bedrock","bedrock","bedrock"],soundType:"stone",breakTime:-1},12:{id:12,name:"crafting_table",nameJa:"作業台",solid:!0,color:[140,100,60],textures:["crafting_table_top","crafting_table_side","planks_oak"],hotbar:!0,soundType:"wood",breakTime:.5},13:{id:13,name:"diamond_block",nameJa:"ダイヤブロック",solid:!0,color:[90,230,220],textures:["diamond_block","diamond_block","diamond_block"],hotbar:!0,soundType:"stone",breakTime:.8},14:{id:14,name:"tnt",nameJa:"TNT",solid:!0,color:[200,50,40],textures:["tnt_top","tnt_side","tnt_bottom"],hotbar:!0,soundType:"grass",breakTime:.1}},jx=[1,2,3,4,5,6,12,13,14],P3=[1,2,3,4,5,6,7,8,9,10,11,12,13,14];function I3(o){switch(o){case"#":case"b":return 1;case"=":return 2;case"-":return 8;case"^":return 3;case"+":return li;case"u":return 4;case"g":return li;case"s":return 5;default:return li}}const z3={"minecraft:grass_block":1,"minecraft:dirt":2,"minecraft:coarse_dirt":2,"minecraft:rooted_dirt":2,"minecraft:farmland":2,"minecraft:grass_path":2,"minecraft:dirt_path":2,"minecraft:stone":3,"minecraft:deepslate":3,"minecraft:andesite":3,"minecraft:diorite":3,"minecraft:granite":3,"minecraft:basalt":3,"minecraft:polished_basalt":3,"minecraft:blackstone":3,"minecraft:netherrack":3,"minecraft:end_stone":3,"minecraft:obsidian":3,"minecraft:crying_obsidian":3,"minecraft:reinforced_deepslate":3,"minecraft:cobblestone":4,"minecraft:oak_planks":5,"minecraft:spruce_planks":5,"minecraft:birch_planks":5,"minecraft:jungle_planks":5,"minecraft:acacia_planks":5,"minecraft:dark_oak_planks":5,"minecraft:mangrove_planks":5,"minecraft:cherry_planks":5,"minecraft:bamboo_planks":5,"minecraft:bamboo_mosaic":5,"minecraft:oak_log":6,"minecraft:spruce_log":6,"minecraft:birch_log":6,"minecraft:jungle_log":6,"minecraft:acacia_log":6,"minecraft:dark_oak_log":6,"minecraft:mangrove_log":6,"minecraft:cherry_log":6,"minecraft:crimson_stem":6,"minecraft:warped_stem":6,"minecraft:bamboo_block":6,"minecraft:oak_leaves":7,"minecraft:spruce_leaves":7,"minecraft:birch_leaves":7,"minecraft:jungle_leaves":7,"minecraft:acacia_leaves":7,"minecraft:dark_oak_leaves":7,"minecraft:mangrove_leaves":7,"minecraft:cherry_leaves":7,"minecraft:azalea_leaves":7,"minecraft:flowering_azalea_leaves":7,"minecraft:sand":8,"minecraft:red_sand":8,"minecraft:gravel":8,"minecraft:suspicious_sand":8,"minecraft:suspicious_gravel":8,"minecraft:glass":9,"minecraft:ice":9,"minecraft:packed_ice":9,"minecraft:blue_ice":9,"minecraft:brick_block":10,"minecraft:bedrock":11,"minecraft:crafting_table":12,"minecraft:diamond_block":13,"minecraft:diamond_ore":13,"minecraft:tnt":14};function B3(o){return o?z3[o]??li:li}class F3{constructor(){Ft(this,"scene",new Tm);Ft(this,"camera");Ft(this,"root",new bn);Ft(this,"itemGroup",new bn);Ft(this,"armMesh",null);Ft(this,"blockMesh",null);Ft(this,"currentBlockId",1);Ft(this,"equipProgress",1);Ft(this,"equipTarget",1);Ft(this,"swingProgress",1);Ft(this,"isSwinging",!1);Ft(this,"bobPhase",0);Ft(this,"baseX",.32);Ft(this,"baseY",-.26);Ft(this,"baseZ",-.48);this.camera=new Ni(54,1,.01,10),this.camera.position.set(0,0,0);const t=new qS(16777215,.9);this.scene.add(t);const i=new wm(16777215,1.1);i.position.set(1,2,1),this.scene.add(i),this.root.add(this.itemGroup),this.scene.add(this.root),this.createSteveArm(),this.setBlock(1)}createSteveArm(){const t=new En(.13,.42,.13),i=t.attributes.position,s=[];for(let c=0;c<i.count;c++)i.getY(c)>.05?s.push(0/255,170/255,170/255):s.push(219/255,154/255,118/255);t.setAttribute("color",new Ui(s,3));const l=new fa({vertexColors:!0});this.armMesh=new en(t,l),this.armMesh.position.set(.08,-.06,.05),this.armMesh.rotation.set(-.25,-.3,.3),this.armMesh.visible=!1,this.itemGroup.add(this.armMesh)}setBlock(t){if(this.currentBlockId===t&&(t===0||this.blockMesh))return;if(this.currentBlockId=t,this.equipProgress=0,this.disposeBlock(),t===0){this.armMesh&&(this.armMesh.visible=!0);return}this.armMesh&&(this.armMesh.visible=!1);const i=La[t];if(!i)return;const s=new En(.24,.24,.24),l=new ql,h=[i.textures[1],i.textures[1],i.textures[0],i.textures[2],i.textures[1],i.textures[1]].map(d=>{const[m,p,_]=i.color,g=new fa({color:new Ae(m/255,p/255,_/255),transparent:t===9,opacity:t===9?.45:1,alphaTest:t===7?.5:0,depthWrite:t!==9}),v=d.split("/").map(encodeURIComponent).join("/");return l.load(`/mc-textures/blocks/${v}.png`,y=>{var T;if(((T=this.blockMesh)==null?void 0:T.material)!==h){y.dispose();return}y.magFilter=nn,y.minFilter=nn,y.colorSpace=ti,g.map=y,g.color.set(16777215),g.needsUpdate=!0}),g});this.blockMesh=new en(s,h),this.blockMesh.position.set(.02,0,0),this.blockMesh.rotation.set(.35,-.65,.15),this.itemGroup.add(this.blockMesh)}swing(){this.isSwinging=!0,this.swingProgress=0}resize(t,i){this.camera.aspect=t/Math.max(i,1),this.camera.updateProjectionMatrix()}update(t,i,s){this.equipProgress<1&&(this.equipProgress=Math.min(1,this.equipProgress+t*5)),i?this.bobPhase+=t*(s?14:9.5):this.bobPhase+=t*2;const l=Math.sin(this.bobPhase)*(i?.016:.003),c=Math.abs(Math.sin(this.bobPhase))*(i?.016:.003);let h=0;this.isSwinging&&(this.swingProgress+=t*4.2,this.swingProgress>=1&&(this.swingProgress=1,this.isSwinging=!1),h=Math.sin(this.swingProgress*Math.PI));const d=(1-this.equipProgress)*-.35;this.root.position.x=this.baseX+l-h*.08,this.root.position.y=this.baseY+c+d-h*.12,this.root.position.z=this.baseZ+h*.1,this.root.rotation.x=h*.75,this.root.rotation.y=-h*.45,this.root.rotation.z=h*.35}render(t){t.autoClear=!1,t.clearDepth(),t.render(this.scene,this.camera),t.autoClear=!0}disposeBlock(){var s;const t=this.blockMesh;if(!t)return;this.blockMesh=null,this.itemGroup.remove(t),t.geometry.dispose();const i=t.material;for(const l of i)(s=l.map)==null||s.dispose(),l.dispose()}dispose(){this.disposeBlock(),this.armMesh&&(this.armMesh.geometry.dispose(),this.armMesh.material.dispose(),this.itemGroup.remove(this.armMesh),this.armMesh=null)}}function H3(o,t,i){const s=i&&t.legacyMirror!==void 0,l=i?t.legacyMirror??t.base:t.base;sM(o,t.size,l,64,i?32:64,s)}function sM(o,[t,i,s],[l,c],h,d,m=!1){const p=c+s,_=[[l+s+t,p,s,i],[l,p,s,i],[l+s,c,t,s],[l+s+t,c,t,s],[l+s,p,t,i],[l+2*s+t,p,t,i]],g=o.getAttribute("uv");for(let v=0;v<_.length;v++){const[y,T,D,S]=_[m&&v<2?1-v:v];for(let M=0;M<4;M++){const N=M%2===1!==m,C=M>=2!=(v===3);g.setXY(v*4+M,(y+(N?D:0))/h,1-(T+(C?S:0))/d)}}g.needsUpdate=!0}class G3{constructor(t){Ft(this,"canvas");Ft(this,"renderer");Ft(this,"scene");Ft(this,"camera");Ft(this,"head");Ft(this,"body");Ft(this,"leftArm");Ft(this,"rightArm");Ft(this,"leftLeg");Ft(this,"rightLeg");Ft(this,"modelRoot");Ft(this,"walkPhase",0);Ft(this,"swingPhase",0);Ft(this,"opacity",0);Ft(this,"targetOpacity",0);Ft(this,"disposed",!1);Ft(this,"skinTexture",null);Ft(this,"materials",new Set);this.canvas=t,this.renderer=new aM({canvas:t,alpha:!0,antialias:!1}),this.renderer.setSize(t.clientWidth||70,t.clientHeight||100,!1),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),this.scene=new Tm,this.camera=new Ni(28,(t.clientWidth||70)/(t.clientHeight||100),.1,20),this.camera.position.set(0,.2,4.4),this.camera.lookAt(0,0,0);const i=new qS(16777215,.95);this.scene.add(i);const s=new wm(16777215,.95);s.position.set(1.5,3,2),this.scene.add(s),this.modelRoot=new bn,this.modelRoot.position.set(0,-.15,0),this.modelRoot.rotation.y=.28,this.scene.add(this.modelRoot);const l=new fa({alphaTest:.5}),c=new fa({color:43178}),h=new fa({color:3028349}),d=new fa({color:14391926}),m=new fa({color:4862489});for(const U of[l,c,h,d,m])this.materials.add(U);this.head=new bn;const p=new en(new En(.38,.38,.38),[d,d,m,d,d,m]);p.position.y=.2,this.head.position.y=.6,this.head.add(p),this.modelRoot.add(this.head),this.body=new bn;const _=new en(new En(.38,.56,.2),c);this.body.position.y=.3,this.body.add(_),this.modelRoot.add(this.body),this.rightArm=new bn,this.rightArm.position.set(-.29,.54,0);const g=new en(new En(.19,.56,.19),d);g.position.y=-.24,this.rightArm.add(g),this.modelRoot.add(this.rightArm),this.leftArm=new bn,this.leftArm.position.set(.29,.54,0);const v=new en(new En(.19,.56,.19),d);v.position.y=-.24,this.leftArm.add(v),this.modelRoot.add(this.leftArm),this.rightLeg=new bn,this.rightLeg.position.set(-.1,.02,0);const y=new en(new En(.19,.58,.19),h);y.position.y=-.26,this.rightLeg.add(y),this.modelRoot.add(this.rightLeg),this.leftLeg=new bn,this.leftLeg.position.set(.1,.02,0);const T=new en(new En(.19,.58,.19),h);T.position.y=-.26,this.leftLeg.add(T),this.modelRoot.add(this.leftLeg);const D=new en(new En(.41,.41,.41),l);D.position.copy(p.position),D.visible=!1,this.head.add(D);const S=(U,z)=>{var H;const{width:I,height:E,depth:A}=U.geometry.parameters,Y=new en(new En(I+z,E+z,A+z),l);return Y.position.copy(U.position),Y.visible=!1,(H=U.parent)==null||H.add(Y),Y},M=[[p,{size:[8,8,8],base:[0,0]}],[_,{size:[8,12,4],base:[16,16]}],[g,{size:[4,12,4],base:[40,16]}],[v,{size:[4,12,4],base:[32,48],legacyMirror:[40,16]}],[y,{size:[4,12,4],base:[0,16]}],[T,{size:[4,12,4],base:[16,48],legacyMirror:[0,16]}],[D,{size:[8,8,8],base:[32,0]}],[S(_,.025),{size:[8,12,4],base:[16,32]},!0],[S(g,.025),{size:[4,12,4],base:[40,32]},!0],[S(v,.025),{size:[4,12,4],base:[48,48]},!0],[S(y,.025),{size:[4,12,4],base:[0,32]},!0],[S(T,.025),{size:[4,12,4],base:[0,48]},!0]],C=new ql().load("/mc-textures/entity/steve.png",U=>{if(this.disposed)return;const{width:z,height:I}=U.image;if(z!==I&&z!==I*2)return;const E=z===I*2;U.magFilter=nn,U.minFilter=nn,U.colorSpace=ti,l.map=U,l.needsUpdate=!0;for(const[A,Y,H]of M)E&&H||(H3(A.geometry,Y,E),A.material=l,A.visible=!0)});this.skinTexture=C}update(t,i){const s=i.isMoving||i.isSprinting||i.isSneaking||!i.isOnGround||i.isSwinging;this.targetOpacity=s?1:.25,this.opacity+=(this.targetOpacity-this.opacity)*Math.min(1,t*7),i.isMoving?this.walkPhase+=t*(i.isSprinting?14:9):(this.walkPhase=this.walkPhase%(Math.PI*2),this.walkPhase+=(0-this.walkPhase)*Math.min(1,t*5));const l=Math.sin(this.walkPhase)*(i.isSprinting?.85:.55);if(this.leftLeg.rotation.x=l,this.rightLeg.rotation.x=-l,this.leftArm.rotation.x=-l*.8,this.rightArm.rotation.x=l*.8,i.isSneaking?(this.modelRoot.position.y=-.28,this.body.rotation.x=.35,this.head.rotation.x=-.35,this.head.position.z=.1):i.isSprinting?(this.modelRoot.position.y=-.15,this.body.rotation.x=.2,this.head.rotation.x=-.15,this.head.position.z=.05):(this.modelRoot.position.y=-.15,this.body.rotation.x=0,this.head.rotation.x=0,this.head.position.z=0),i.isSwinging){this.swingPhase+=t*8;const c=Math.sin(Math.min(Math.PI,this.swingPhase));this.rightArm.rotation.x=-c*1.2,this.rightArm.rotation.y=-c*.4,this.swingPhase>=Math.PI&&(this.swingPhase=0)}else this.swingPhase=0,this.rightArm.rotation.y=0;this.renderer.render(this.scene,this.camera)}getOpacity(){return this.opacity}dispose(){var t;this.disposed=!0,this.modelRoot.traverse(i=>{i instanceof en&&i.geometry.dispose()});for(const i of this.materials)i.dispose();(t=this.skinTexture)==null||t.dispose(),this.renderer.dispose()}}const Gc=.6,V3=1.8,$x=1.62,k3=28,X3=9.2,W3=4.317,q3=5.8,Y3=1.8,Zi=1e-4,rM=[[0,0,0,1,1,1]],Z3=[];function _r(o,t,i,s){var v;if(s===0)return 0;const l=i==="x"?0:i==="y"?1:2,c=(l+1)%3,h=(l+2)%3,d=[t.x-Gc/2,t.y-$x,t.z-Gc/2],m=[t.x+Gc/2,t.y-$x+V3,t.z+Gc/2],p=d.map((y,T)=>Math.floor(y+(T===l?Math.min(0,s):0)-Zi)),_=m.map((y,T)=>Math.floor(y+(T===l?Math.max(0,s):0)+Zi));let g=s;for(let y=p[1];y<=_[1];y++)for(let T=p[2];T<=_[2];T++)for(let D=p[0];D<=_[0];D++){const S=((v=o.collisionBoxes)==null?void 0:v.call(o,D,y,T))??(o.isSolid(D,y,T)?rM:Z3),M=[D,y,T];for(const N of S){if(m[c]<=M[c]+N[c]+Zi||d[c]>=M[c]+N[c+3]-Zi||m[h]<=M[h]+N[h]+Zi||d[h]>=M[h]+N[h+3]-Zi)continue;const C=M[l]+N[l],U=M[l]+N[l+3];s>0&&m[l]<=C+Zi?g=Math.min(g,Math.max(0,C-m[l])):s<0&&d[l]>=U-Zi&&(g=Math.max(g,Math.min(0,U-d[l])))}}return t[i]+=g,g}function oM(o,t,i){const s=Math.sin(i),l=Math.cos(i),c=t*l-o*s,h=-t*s-o*l,d=Math.max(1,Math.hypot(c,h));return{x:c/d,z:h/d}}function K3(o,t,i,s){const l=i.sneak?Y3:i.sprint?q3:W3,{x:c,z:h}=oM(i.forward,i.strafe,t.yaw);t.vel.x=c*l,t.vel.z=h*l,t.vel.y=Math.max(-16,t.vel.y-k3*s),t.sneaking=i.sneak;const d=i.jump&&t.onGround;d&&(t.vel.y=X3,t.onGround=!1);const m=t.vel.x*s,p=t.vel.z*s,_={...t.pos};let g=_r(o,t.pos,"x",m),v=_r(o,t.pos,"z",p);if(t.onGround&&(Math.abs(g-m)>Zi||Math.abs(v-p)>Zi)){const D={..._},S=_r(o,D,"y",.6),M=_r(o,D,"x",m),N=_r(o,D,"z",p);S>Zi&&Math.hypot(M,N)>Math.hypot(g,v)+Zi&&(_r(o,D,"y",-S),t.pos=D,g=M,v=N)}t.vel.x=g/s,t.vel.z=v/s;const y=t.vel.y*s,T=_r(o,t.pos,"y",y);if(Math.abs(T-y)>1e-8?(t.vel.y<0&&(t.onGround=!0),t.vel.y=0):t.onGround=!1,t.pos.y<-20){const D=o.spawnPoint();t.pos={...D},t.vel={x:0,y:0,z:0},t.onGround=!1}return d}function Dm(o,t){return{x:-Math.sin(o)*Math.cos(t),y:Math.sin(t),z:-Math.cos(o)*Math.cos(t)}}function Q3({nx:o,ny:t,nz:i}){return t?t>0?1:0:i?i>0?3:2:o?o>0?5:4:null}function J3(o,t,i,s,l=5){const{x:c,y:h,z:d}=Dm(i,s);let m=Math.floor(t.x),p=Math.floor(t.y),_=Math.floor(t.z);const g=c>0?1:c<0?-1:0,v=h>0?1:h<0?-1:0,y=d>0?1:d<0?-1:0,T=g===0?1/0:Math.abs(1/c),D=v===0?1/0:Math.abs(1/h),S=y===0?1/0:Math.abs(1/d);let M=g===0?1/0:(g>0?m+1-t.x:t.x-m)/Math.abs(c)||0,N=v===0?1/0:(v>0?p+1-t.y:t.y-p)/Math.abs(h)||0,C=y===0?1/0:(y>0?_+1-t.z:t.z-_)/Math.abs(d)||0,U=0,z=0,I=0,E=0;for(let A=0;A<64;A++){if(o.isSolid(m,p,_))return{x:m,y:p,z:_,nx:U,ny:z,nz:I,distance:E};if(M<N)if(M<C){if(E=M,E>l)return null;m+=g,M+=T,U=-g,z=0,I=0}else{if(E=C,E>l)return null;_+=y,C+=S,U=0,z=0,I=-y}else if(N<C){if(E=N,E>l)return null;p+=v,N+=D,U=0,z=-v,I=0}else{if(E=C,E>l)return null;_+=y,C+=S,U=0,z=0,I=-y}}return null}class j3{constructor(t){Ft(this,"mesh",new bn);Ft(this,"shell",new en(new En(.8,.8,.8),new fa({color:7523395})));Ft(this,"eyeGeometry",new En(.11,.11,.025));Ft(this,"eyeMaterial",new bo({color:2374168}));Ft(this,"box",new os);Ft(this,"ray",new rf);Ft(this,"hitPoint",new it);Ft(this,"health",3);Ft(this,"flashUntil",0);Ft(this,"respawnAt",0);Ft(this,"anchor");const i=t.spawnPoint();this.anchor={x:i.x,z:i.z-4},this.mesh.add(this.shell);for(const s of[-.19,.19]){const l=new en(this.eyeGeometry,this.eyeMaterial);l.position.set(s,.1,.4),this.mesh.add(l)}}update(t,i){if(this.health===0&&i<this.respawnAt)return;this.health===0&&(this.health=3);const{x:s,z:l}=this.anchor;let c=t.sizeY-2;for(;c>=0&&!t.isSolid(Math.floor(s),c,Math.floor(l));)c--;this.mesh.visible=c>=0&&c+1<t.sizeY;const h=Math.abs(Math.sin(i/520))*.38;this.mesh.position.set(s,c+1.4+h,l),this.shell.material.color.setHex(i<this.flashUntil?15964787:7523395),this.box.setFromCenterAndSize(this.mesh.position,$3)}hitDistance(t){if(!this.mesh.visible)return 1/0;const i=Dm(t.yaw,t.pitch);this.ray.origin.set(t.pos.x,t.pos.y,t.pos.z),this.ray.direction.set(i.x,i.y,i.z);const s=this.ray.intersectBox(this.box,this.hitPoint);return s?s.distanceTo(this.ray.origin):1/0}occupies(t,i,s){const{min:l,max:c}=this.box;return this.mesh.visible&&l.x<t+1&&c.x>t&&l.y<i+1&&c.y>i&&l.z<s+1&&c.z>s}punch(t){!this.mesh.visible||t<this.flashUntil||(this.flashUntil=t+260,--this.health===0&&(this.mesh.visible=!1,this.respawnAt=t+3500))}dispose(){this.shell.geometry.dispose(),this.shell.material.dispose(),this.eyeGeometry.dispose(),this.eyeMaterial.dispose()}}const $3=new it(.8,.8,.8),tS="/vanilla-packs/",pp=[0,0,0],eS={leg0:1,leg1:-1,leg2:-1,leg3:1,leftLeg:1,rightLeg:-1};function nS(o,t){if(!t)return;const i=Math.PI/180;o.rotation.set(-t[0]*i,-t[1]*i,t[2]*i,"ZYX")}function tC(o,t){const i=new fa({map:t,alphaTest:.5}),s=new bn;s.rotation.y=Math.PI,s.scale.setScalar(1/16);const l=new Map(o.bones.map(h=>[h.name,h.pivot??pp])),c=new Map(o.bones.map(h=>[h.name,new bn]));for(const h of o.bones){const d=c.get(h.name),m=l.get(h.name),p=h.parent?l.get(h.parent)??pp:pp;d.position.set(m[0]-p[0],m[1]-p[1],m[2]-p[2]),nS(d,h.rotation),Object.hasOwn(eS,h.name)&&(d.userData.gait=eS[h.name]),(h.parent?c.get(h.parent)??s:s).add(d);for(const _ of h.cubes??[]){const[g,v,y]=_.size,T=[_.origin[0]+g/2,_.origin[1]+v/2,_.origin[2]+y/2],D=(_.inflate??0)*2,S=new En(g+D,v+D,y+D);sM(S,_.size,_.uv,o.width,o.height,_.mirror??h.mirror),S.rotateY(Math.PI);const M=new en(S,i),N=new bn,C=_.pivot??T;N.position.set(C[0]-m[0],C[1]-m[1],C[2]-m[2]),nS(N,_.rotation),M.position.set(T[0]-C[0],T[1]-C[1],T[2]-C[2]),N.add(M),d.add(N)}}return{model:s,material:i}}class eC{constructor(){Ft(this,"abort",new AbortController);Ft(this,"textures",new Map);Ft(this,"models",new Map);Ft(this,"definitions",{});Ft(this,"revision",0);fetch(`${tS}actors.json`,{signal:this.abort.signal}).then(async t=>{var s;if(!t.ok||!((s=t.headers.get("content-type"))!=null&&s.includes("json")))return;const i=await t.json();this.abort.signal.aborted||i.version!==1||!i.actors||(this.definitions=i.actors,this.revision++)}).catch(()=>{})}get(t){var l;const i=t.replace(/^minecraft:/,"");if(!/^minecraft:[a-z_]+$/.test(t)||!Object.hasOwn(this.definitions,t))return;const s=this.definitions[t];if(!this.textures.has(t)){const c=new ql().load(`${tS}${i}.png`,h=>{this.abort.signal.aborted||(this.models.set(t,tC(s,h)),this.revision++)});c.magFilter=nn,c.minFilter=nn,c.colorSpace=ti,this.textures.set(t,c)}return{definition:s,model:((l=this.models.get(t))==null?void 0:l.model)??null}}dispose(){this.abort.abort();for(const{model:t,material:i}of this.models.values())t.traverse(s=>{s instanceof en&&s.geometry.dispose()}),i.dispose();for(const t of this.textures.values())t.dispose();this.models.clear(),this.textures.clear()}}const iS=[];class nC{constructor(){Ft(this,"group",new bn);Ft(this,"models",new Map);Ft(this,"geometry",new En);Ft(this,"materials",new Map);Ft(this,"ray",new rf);Ft(this,"box",new os);Ft(this,"point",new it);Ft(this,"vanilla",new eC);Ft(this,"assetRevision",-1);Ft(this,"snapshot")}create(t,i){const s=new bn,l=(m,p,_)=>{let g=this.materials.get(m);g||(g=new fa({color:m}),this.materials.set(m,g));const v=new en(this.geometry,g);v.scale.set(p[0],p[1],p[2]),v.position.set(_[0],_[1],_[2]),s.add(v)},c=t.replace(/^minecraft:/,"");let h;const d=[];if(i){const m=i.clone(!0);m.traverse(p=>{const _=p.userData.gait;_&&d.push({joint:p,sign:_,base:p.rotation.x})}),s.add(m),h=new it}else if(["pig","cow","sheep","wolf","cat","goat","horse"].includes(c)){const m=c==="pig"?15768988:c==="cow"?7030060:14209995;l(m,[.76,.57,1.06],[0,.65,0]),l(m,[.48,.5,.5],[0,.81,.63]);for(const p of[-.25,.25])for(const _ of[-.35,.35])l(m,[.2,.4,.2],[p,.2,_]);h=new it(.88,1.06,1.7)}else if(["slime","magma_cube","spider","cave_spider","chicken","bee"].includes(c))l(c==="slime"?7321162:c==="chicken"?15394527:6707010,[.8,.68,.8],[0,.34,0]),h=new it(.8,.68,.8);else{const m=c==="player",p=m?10778713:c==="skeleton"?14210762:7113297,_=m?3378826:c==="creeper"?5544771:5268056;l(p,[.48,.48,.48],[0,1.56,0]),l(_,[.48,.66,.29],[0,.99,0]);for(const g of[-.36,.36])l(_,[.2,.64,.25],[g,1,0]);for(const g of[-.12,.12])l(4014687,[.23,.66,.28],[g,.33,0]);h=new it(.94,1.8,.54)}return this.group.add(s),{kind:t,template:i,mesh:s,size:h,target:new it,yaw:0,gait:d,gaitPhase:0,gaitAmount:0}}update(t,i,s,l){const c=i?t??iS:iS;if(i&&this.group.position.set(s[0]-i[0],s[1]-i[1],s[2]-i[2]),c!==this.snapshot||this.assetRevision!==this.vanilla.revision){this.snapshot=c,this.assetRevision=this.vanilla.revision;const h=new Set;for(const d of c){const m=d.runtime_id;h.add(m);const p=this.models.get(m),_=this.vanilla.get(d.kind),g=(_==null?void 0:_.model)??null,v=(p==null?void 0:p.kind)===d.kind&&p.template===g?p:this.create(d.kind,g);if(p&&v!==p&&(v.mesh.position.copy(p.mesh.position),this.group.remove(p.mesh)),_){const{hitWidth:y,hitHeight:T}=_.definition;v.size.set(y,T,y)}v.target.set(...d.feet),v.yaw=eb.degToRad(-d.yaw),(!p||v.mesh.position.distanceToSquared(v.target)>36)&&v.mesh.position.copy(v.target),this.models.set(m,v)}for(const[d,m]of this.models)h.has(d)||(this.group.remove(m.mesh),this.models.delete(d))}for(const h of this.models.values()){const{x:d,z:m}=h.mesh.position;if(h.mesh.position.lerp(h.target,1-Math.exp(-14*l)),h.mesh.rotation.y=h.yaw,h.gait.length){const p=Math.hypot(h.mesh.position.x-d,h.mesh.position.z-m);h.gaitPhase=(h.gaitPhase+p*6)%(2*Math.PI);const _=Math.min(.55,p/Math.max(l,.01)*.3);h.gaitAmount+=(_-h.gaitAmount)*(1-Math.exp(-14*l));for(const{joint:g,base:v,sign:y}of h.gait)g.rotation.x=v+Math.sin(h.gaitPhase)*h.gaitAmount*y}}}target(t,i){const s=Dm(t.yaw,t.pitch);this.ray.origin.set(t.pos.x,t.pos.y,t.pos.z).sub(this.group.position),this.ray.direction.set(s.x,s.y,s.z);let l=null;for(const[c,{mesh:h,size:d}]of this.models){const{x:m,y:p,z:_}=h.position,g=Math.max(d.x,d.z)/2;this.box.min.set(m-g,p,_-g),this.box.max.set(m+g,p+d.y,_+g);const v=this.ray.intersectBox(this.box,this.point);if(!v)continue;const y=this.ray.origin.distanceTo(v);y<=i&&y<((l==null?void 0:l.distance)??1/0)&&(l={id:c,distance:y})}return l}dispose(){this.vanilla.dispose(),this.geometry.dispose();for(const t of this.materials.values())t.dispose();this.group.clear(),this.models.clear()}}class iC{constructor(){Ft(this,"group",new bn);Ft(this,"particles",[]);Ft(this,"instancedMesh");Ft(this,"maxParticles",256);Ft(this,"dummy",new In);Ft(this,"colorBuffer",new Float32Array(256*3));const t=new En(.08,.08,.08),i=new bo({color:16777215});this.instancedMesh=new Eb(t,i,this.maxParticles),this.instancedMesh.instanceMatrix.setUsage(PT),this.instancedMesh.count=0,this.group.add(this.instancedMesh)}spawnBreakParticles(t,i,s,l){const c=La[l];if(!c||l===0)return;const[h,d,m]=c.color,p=new Ae(h/255,d/255,m/255),_=14;for(let g=0;g<_&&!(this.particles.length>=this.maxParticles);g++){const v=t+.2+Math.random()*.6,y=i+.2+Math.random()*.6,T=s+.2+Math.random()*.6,D=Math.random()*Math.PI*2,S=1.2+Math.random()*2.2,M=Math.cos(D)*S,N=Math.sin(D)*S,C=1.5+Math.random()*3.5,U=this.particles.length;this.instancedMesh.setColorAt(U,p),this.particles.push({pos:new it(v,y,T),vel:new it(M,C,N),rot:new it(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI),rotVel:new it((Math.random()-.5)*10,(Math.random()-.5)*10,(Math.random()-.5)*10),scale:.8+Math.random()*.5,life:0,maxLife:.45+Math.random()*.25})}this.instancedMesh.instanceColor&&(this.instancedMesh.instanceColor.needsUpdate=!0)}spawnPlaceParticles(t,i,s){const l=new Ae(.85,.85,.85),c=8;for(let h=0;h<c&&!(this.particles.length>=this.maxParticles);h++){const d=t+.1+Math.random()*.8,m=i+.1+Math.random()*.8,p=s+.1+Math.random()*.8,_=this.particles.length;this.instancedMesh.setColorAt(_,l),this.particles.push({pos:new it(d,m,p),vel:new it((Math.random()-.5)*1.5,.8+Math.random()*1.2,(Math.random()-.5)*1.5),rot:new it,rotVel:new it,scale:.6,life:0,maxLife:.25})}this.instancedMesh.instanceColor&&(this.instancedMesh.instanceColor.needsUpdate=!0)}update(t){if(this.particles.length===0){this.instancedMesh.count=0;return}const i=-14;let s=0;for(let l=0;l<this.particles.length;l++){const c=this.particles[l];if(c.life+=t,c.life>=c.maxLife)continue;c.vel.y+=i*t,c.pos.x+=c.vel.x*t,c.pos.y+=c.vel.y*t,c.pos.z+=c.vel.z*t,c.rot.x+=c.rotVel.x*t,c.rot.y+=c.rotVel.y*t,c.rot.z+=c.rotVel.z*t;const h=c.life/c.maxLife,d=c.scale*(1-h*.7);if(this.dummy.position.copy(c.pos),this.dummy.rotation.set(c.rot.x,c.rot.y,c.rot.z),this.dummy.scale.setScalar(Math.max(.001,d)),this.dummy.updateMatrix(),this.instancedMesh.setMatrixAt(s,this.dummy.matrix),s!==l){this.particles[s]=c;const m=new Ae;this.instancedMesh.getColorAt(l,m),this.instancedMesh.setColorAt(s,m)}s++}this.particles.length=s,this.instancedMesh.count=s,this.instancedMesh.instanceMatrix.needsUpdate=!0,this.instancedMesh.instanceColor&&(this.instancedMesh.instanceColor.needsUpdate=!0)}dispose(){this.instancedMesh.geometry.dispose(),this.instancedMesh.material.dispose()}}const aC=[{dir:[0,1,0],corners:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],uvFace:0},{dir:[0,-1,0],corners:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],uvFace:2},{dir:[0,0,1],corners:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],uvFace:1},{dir:[0,0,-1],corners:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],uvFace:1},{dir:[1,0,0],corners:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],uvFace:1},{dir:[-1,0,0],corners:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],uvFace:1}],sC=[[0,1],[1,1],[1,0],[0,0]],rC=[[0,0],[1,0],[1,1],[0,1]],mp=new Map,Ol=new Map;function oC(o,t){if(!o)return;const i=mp.get(o);if(i!=null&&i.userData.loaded){t(i);return}if(i){const c=Ol.get(o);c&&c.add(t);return}const l=new ql().load(`/mc-textures/blocks/${o.split("/").map(encodeURIComponent).join("/")}.png`,c=>{c.userData.loaded=!0;for(const h of Ol.get(o)??[])h(c);Ol.delete(o)},void 0,()=>{mp.delete(o),Ol.delete(o)});l.magFilter=nn,l.minFilter=nn,l.colorSpace=ti,mp.set(o,l),Ol.set(o,new Set([t]))}function lC(o,t){const i=La[o],[s,l,c]=i.color,h=new fa({color:new Ae(s/255,l/255,c/255),transparent:o===9,opacity:o===9?.45:1,alphaTest:o===7?.5:0,depthWrite:o!==9,side:o===7||o===9?Ki:ks});return oC(i.textures[t],d=>{h.map=d,h.color.set(16777215),h.needsUpdate=!0}),h}class uC{constructor(){Ft(this,"group",new bn);Ft(this,"particles",new iC);Ft(this,"mesh",null);Ft(this,"materials",new Map);Ft(this,"highlight");Ft(this,"crackMesh");Ft(this,"crackMaterials",[]);Ft(this,"dirty",!0);Ft(this,"sunMesh");Ft(this,"moonMesh");const t=new Rb(new En(1.002,1.002,1.002));this.highlight=new Ab(t,new FS({color:0,transparent:!0,opacity:.55})),this.highlight.visible=!1,this.group.add(this.highlight);const i=new ql;for(let m=0;m<10;m++){const p=i.load(`/mc-textures/environment/destroy_stage_${m}.png`);p.magFilter=nn,p.minFilter=nn;const _=new bo({map:p,transparent:!0,opacity:.85,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});this.crackMaterials.push(_)}const s=new En(1.004,1.004,1.004);this.crackMesh=new en(s,this.crackMaterials[0]),this.crackMesh.visible=!1,this.group.add(this.crackMesh),this.group.add(this.particles.group);const l=i.load("/mc-textures/environment/sun.png");l.magFilter=nn;const c=new bo({map:l,transparent:!0,side:Ki});this.sunMesh=new en(new Co(16,16),c),this.sunMesh.position.set(60,110,30),this.sunMesh.lookAt(0,0,0),this.group.add(this.sunMesh);const h=i.load("/mc-textures/environment/moon_phases.png");h.magFilter=nn;const d=new bo({map:h,transparent:!0,side:Ki});this.moonMesh=new en(new Co(14,14),d),this.moonMesh.position.set(-60,-100,-30),this.moonMesh.lookAt(0,0,0),this.group.add(this.moonMesh)}markDirty(){this.dirty=!0}rebuild(t){var U;if(!this.dirty)return;this.dirty=!1,this.mesh&&(this.group.remove(this.mesh),this.mesh.geometry.dispose(),this.mesh=null);const i=new Map,s=z=>{let I=i.get(z);return I||(I={positions:[],normals:[],uvs:[],indices:[],vertex:0},i.set(z,I)),I},[l,c,h,d,m,p]=t.renderBounds;for(let z=c;z<m;z++)for(let I=h;I<p;I++)for(let E=l;E<d;E++){const A=t.get(E,z,I);if(A!==li)for(const Y of aC){const[H,W,$]=Y.dir,lt=t.get(E+H,z+W,I+$);if((U=La[lt])!=null&&U.solid&&lt!==9&&A!==9)continue;const G=`${A}-${Y.uvFace}`,et=s(G),q=Y.uvFace===1?rC:sC,k=et.vertex;for(let ft=0;ft<4;ft++){const[at,ht,St]=Y.corners[ft];et.positions.push(E+at,z+ht,I+St),et.normals.push(H,W,$),et.uvs.push(...q[ft])}et.indices.push(k,k+1,k+2,k,k+2,k+3),et.vertex+=4}}const _=new Pa;let g=0,v=0;for(const z of i.values())g+=z.vertex,v+=z.indices.length;const y=new Float32Array(g*3),T=new Float32Array(g*3),D=new Float32Array(g*2),S=g<=65536?new Uint16Array(v):new Uint32Array(v),M=[];let N=0,C=0;for(const[z,I]of i){if(I.indices.length===0)continue;const[E,A]=z.split("-"),Y=Number(E),H=Number(A),W=C;for(let G=0;G<I.indices.length;G++)S[C+G]=I.indices[G]+N;y.set(I.positions,N*3),T.set(I.normals,N*3),D.set(I.uvs,N*2);const $=I.indices.length;_.addGroup(W,$,M.length);let lt=this.materials.get(z);lt||(lt=lC(Y,H),this.materials.set(z,lt)),M.push(lt),N+=I.vertex,C+=$}_.setAttribute("position",new Ji(y,3)),_.setAttribute("normal",new Ji(T,3)),_.setAttribute("uv",new Ji(D,2)),_.setIndex(new Ji(S,1)),this.mesh=new en(_,M),this.group.add(this.mesh)}setHighlight(t){if(!t){this.highlight.visible=!1;return}this.highlight.visible=!0,this.highlight.position.set(t.x+.5,t.y+.5,t.z+.5)}setBreakProgress(t,i){if(!t||i===null||i<0){this.crackMesh.visible=!1;return}const s=Math.min(9,Math.floor(i*10));this.crackMesh.visible=!0,this.crackMesh.position.set(t.x+.5,t.y+.5,t.z+.5);const l=this.crackMaterials[s];l&&(this.crackMesh.material=l)}update(t){this.particles.update(t)}dispose(){this.mesh&&this.mesh.geometry.dispose();for(const t of this.materials.values())t.dispose();this.materials.clear(),this.highlight.geometry.dispose(),this.highlight.material.dispose(),this.crackMesh.geometry.dispose();for(const t of this.crackMaterials)t.dispose();this.particles.dispose(),this.sunMesh.geometry.dispose(),this.sunMesh.material.dispose(),this.moonMesh.geometry.dispose(),this.moonMesh.material.dispose()}}class cC{constructor(){Ft(this,"ctx",null);Ft(this,"enabled",!0);Ft(this,"volume",.5)}initCtx(){if(typeof window>"u")return null;if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;t&&(this.ctx=new t)}return this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}setEnabled(t){this.enabled=t}getEnabled(){return this.enabled}setVolume(t){this.volume=Math.max(0,Math.min(1,t))}getVolume(){return this.volume}playClick(){if(!this.enabled)return;const t=this.initCtx();if(!t)return;const i=t.currentTime,s=t.createOscillator(),l=t.createGain();s.type="sine",s.frequency.setValueAtTime(1e3,i),s.frequency.exponentialRampToValueAtTime(320,i+.05),l.gain.setValueAtTime(.3*this.volume,i),l.gain.exponentialRampToValueAtTime(.001,i+.06),s.connect(l),l.connect(t.destination),s.start(i),s.stop(i+.06)}playSlotSwitch(){if(!this.enabled)return;const t=this.initCtx();if(!t)return;const i=t.currentTime,s=t.createOscillator(),l=t.createGain();s.type="triangle",s.frequency.setValueAtTime(800,i),s.frequency.exponentialRampToValueAtTime(1200,i+.03),l.gain.setValueAtTime(.15*this.volume,i),l.gain.exponentialRampToValueAtTime(.001,i+.035),s.connect(l),l.connect(t.destination),s.start(i),s.stop(i+.035)}playStep(t="grass"){if(!this.enabled)return;const i=this.initCtx();if(!i)return;const s=i.currentTime,l=i.sampleRate*.06,c=i.createBuffer(1,l,i.sampleRate),h=c.getChannelData(0);for(let _=0;_<l;_++)h[_]=Math.random()*2-1;const d=i.createBufferSource();d.buffer=c;const m=i.createBiquadFilter(),p=i.createGain();t==="grass"?(m.type="lowpass",m.frequency.setValueAtTime(1100,s),m.frequency.linearRampToValueAtTime(400,s+.06)):t==="wood"?(m.type="bandpass",m.frequency.setValueAtTime(450,s),m.Q.setValueAtTime(2.5,s)):t==="sand"?(m.type="lowpass",m.frequency.setValueAtTime(800,s)):(m.type="bandpass",m.frequency.setValueAtTime(1400,s),m.Q.setValueAtTime(1.8,s)),p.gain.setValueAtTime(.18*this.volume,s),p.gain.exponentialRampToValueAtTime(.001,s+.06),d.connect(m),m.connect(p),p.connect(i.destination),d.start(s),d.stop(s+.06)}playPlace(t="grass"){if(!this.enabled)return;const i=this.initCtx();if(!i)return;const s=i.currentTime,l=i.createOscillator(),c=i.createGain();l.type="sine";const h=t==="wood"?220:t==="stone"?280:180;l.frequency.setValueAtTime(h,s),l.frequency.exponentialRampToValueAtTime(45,s+.12),c.gain.setValueAtTime(.35*this.volume,s),c.gain.exponentialRampToValueAtTime(.001,s+.12),l.connect(c),c.connect(i.destination),l.start(s),l.stop(s+.12);const d=i.sampleRate*.08,m=i.createBuffer(1,d,i.sampleRate),p=m.getChannelData(0);for(let y=0;y<d;y++)p[y]=Math.random()*2-1;const _=i.createBufferSource();_.buffer=m;const g=i.createBiquadFilter();g.type="lowpass",g.frequency.setValueAtTime(t==="stone"?1600:700,s);const v=i.createGain();v.gain.setValueAtTime(.25*this.volume,s),v.gain.exponentialRampToValueAtTime(.001,s+.08),_.connect(g),g.connect(v),v.connect(i.destination),_.start(s),_.stop(s+.08)}playBreak(t="grass"){if(!this.enabled)return;const i=this.initCtx();if(!i)return;const s=i.currentTime;if(t==="glass"){const _=i.createOscillator(),g=i.createGain();_.type="square",_.frequency.setValueAtTime(3200,s),_.frequency.exponentialRampToValueAtTime(600,s+.15),g.gain.setValueAtTime(.2*this.volume,s),g.gain.exponentialRampToValueAtTime(.001,s+.15),_.connect(g),g.connect(i.destination),_.start(s),_.stop(s+.15);return}const l=i.sampleRate*.14,c=i.createBuffer(1,l,i.sampleRate),h=c.getChannelData(0);for(let _=0;_<l;_++)h[_]=(Math.random()*2-1)*(1-_/l);const d=i.createBufferSource();d.buffer=c;const m=i.createBiquadFilter();m.type="bandpass",m.frequency.setValueAtTime(t==="stone"?1800:850,s),m.Q.setValueAtTime(2,s);const p=i.createGain();p.gain.setValueAtTime(.4*this.volume,s),p.gain.exponentialRampToValueAtTime(.001,s+.14),d.connect(m),m.connect(p),p.connect(i.destination),d.start(s),d.stop(s+.14)}playHit(){if(!this.enabled)return;const t=this.initCtx();if(!t)return;const i=t.currentTime,s=t.createOscillator(),l=t.createGain();s.type="triangle",s.frequency.setValueAtTime(240,i),s.frequency.exponentialRampToValueAtTime(60,i+.05),l.gain.setValueAtTime(.18*this.volume,i),l.gain.exponentialRampToValueAtTime(.001,i+.05),s.connect(l),l.connect(t.destination),s.start(i),s.stop(i+.05)}playLevelUp(){if(!this.enabled)return;const t=this.initCtx();if(!t)return;[523.25,659.25,783.99,1046.5].forEach((s,l)=>{const c=t.currentTime+l*.08,h=t.createOscillator(),d=t.createGain();h.type="sine",h.frequency.setValueAtTime(s,c),d.gain.setValueAtTime(.25*this.volume,c),d.gain.exponentialRampToValueAtTime(.001,c+.25),h.connect(d),d.connect(t.destination),h.start(c),h.stop(c+.25)})}}const aS=new cC,Ra=64,wa=64,is=48,sS=[0,0,0,Ra,is,wa],gp=[],fC=[[0,0,0,1,.5,1]],hC=[[0,.5,0,1,1,1]],dC=[[0,0,0,1,15/16,1]];function lm(o,t){let i=Math.imul(o|0,374761393)^Math.imul(t|0,668265263);return i=Math.imul(i^i>>>13,1274126177),(i>>>0)/4294967296}function pC(o,t){const i=Math.sin(o*.17)*Math.cos(t*.13)*3,s=Math.sin((o+t)*.09)*2,l=lm(o,t)*1.4;return Math.floor(8+i+s+l)}class mC{constructor(){Ft(this,"sizeX",Ra);Ft(this,"sizeY",is);Ft(this,"sizeZ",wa);Ft(this,"cells",new Uint8Array(Ra*is*wa));Ft(this,"terrainBuffer",new Uint8Array(Ra*is*wa));Ft(this,"collisionOverrides",new Map);Ft(this,"renderBounds",sS);Ft(this,"botOrigin");Ft(this,"onlineSpawn",null);this.generate(),this.botOrigin=[Math.floor((Ra-33)/2),8,Math.floor((wa-33)/2)]}index(t,i,s){return(i*wa+s)*Ra+t}inBounds(t,i,s){return t>=0&&i>=0&&s>=0&&t<Ra&&i<is&&s<wa}get(t,i,s){return this.inBounds(t,i,s)?this.cells[this.index(t,i,s)]:li}set(t,i,s,l){return!this.inBounds(t,i,s)||this.get(t,i,s)===11&&l===li?!1:(this.cells[this.index(t,i,s)]=l,!0)}breakBlock(t,i,s){if(!this.inBounds(t,i,s))return null;const l=this.get(t,i,s);return l===li||l===11?null:(this.cells[this.index(t,i,s)]=li,l)}placeBlock(t,i,s,l,c){if(!this.inBounds(t,i,s)||l===li||!La[l]||this.get(t,i,s)!==li)return!1;if(c){const h=c.y-1.62;if(t+1>c.x-.3&&t<c.x+.3&&i+1>h&&i<h+1.8&&s+1>c.z-.3&&s<c.z+.3)return!1}return this.cells[this.index(t,i,s)]=l,!0}isSolid(t,i,s){var c;const l=this.get(t,i,s);return((c=La[l])==null?void 0:c.solid)??!1}collisionBoxes(t,i,s){return this.inBounds(t,i,s)?this.collisionOverrides.get(this.index(t,i,s))??(this.isSolid(t,i,s)?rM:gp):gp}generate(){this.collisionOverrides.clear(),this.renderBounds=sS,this.cells.fill(0);for(let t=0;t<wa;t++)for(let i=0;i<Ra;i++){const s=pC(i,t);for(let l=0;l<=s&&l<is;l++){let c=3;l===0?c=11:l===s?c=1:l>=s-3&&(c=2),this.set(i,l,t,c)}if(s>6&&s<is-6&&lm(i*3,t*7)>.97){const l=3+Math.floor(lm(i,t)*2);for(let c=1;c<=l;c++)this.set(i,s+c,t,6);for(let c=0;c<3;c++)for(let h=-2;h<=2;h++)for(let d=-2;d<=2;d++)Math.abs(h)+Math.abs(d)+c>4||h===0&&d===0&&c<2||this.set(i+h,s+l+c,t+d,7)}}}applyOnlineTerrain(t){var v,y,T,D,S;const{layers:i,cells:s,palette:l}=t,[c,h,d]=this.botOrigin,m=((v=i[0])==null?void 0:v.length)??0,p=((T=(y=i[0])==null?void 0:y[0])==null?void 0:T.length)??0;if(!p||!m)return!1;this.renderBounds=[c,h,d,Math.min(Ra,c+p),Math.min(is,h+i.length),Math.min(wa,d+m)];const _=this.terrainBuffer;_.fill(li),this.collisionOverrides.clear();const g=new Map;this.onlineSpawn=t.player?{x:c+t.player[0],y:h+t.player[1]+1.62,z:d+t.player[2]}:null;for(let M=0;M<i.length;M++){const N=i[M];if(N)for(let C=0;C<N.length;C++){const U=N[C];if(U)for(let z=0;z<U.length;z++){const I=c+z,E=h+M,A=d+C;if(!this.inBounds(I,E,A))continue;let Y=li;const H=s==null?void 0:s[(M*p+C)*p+z];if(H&&l)for(const lt of H){const G=(D=l[String(lt)])==null?void 0:D.name;if(G&&G!=="minecraft:air"){Y=B3(G);break}}const W=U[z]??" ";Y===li&&(Y=I3(W));const $=this.index(I,E,A);if(_[$]=Y,W==="-")this.collisionOverrides.set($,fC);else if(W==="^")this.collisionOverrides.set($,hC);else if(W==="=")this.collisionOverrides.set($,dC);else if(W==="s"&&H&&l)for(const lt of H){let G=g.get(lt);if(!G){const et=(S=l[String(lt)])==null?void 0:S.boxes;if(!(et!=null&&et.length))continue;G=et.filter(q=>q.length===6&&q.every(Number.isFinite)),g.set(lt,G)}if(G.length){this.collisionOverrides.set($,G);break}}else La[Y].solid&&".+gu?".includes(W)&&this.collisionOverrides.set($,gp)}}}return _.some((M,N)=>M!==this.cells[N])?(this.terrainBuffer=this.cells,this.cells=_,!0):!1}resetOnlineTerrain(){this.onlineSpawn=null,this.generate()}spawnPoint(){if(this.onlineSpawn)return{...this.onlineSpawn};const t=Math.floor(Ra/2),i=Math.floor(wa/2);let s=is-2;for(;s>1&&!this.isSolid(t,s-1,i);)s--;return{x:t+.5,y:s+1.62,z:i+.5}}}function _p(o){let t=o;const i=new Set;return{get(){return t},set(s){const l=typeof s=="function"?s(t):s;if(!Object.is(t,l)){t=l;for(const c of i)c(t)}},subscribe(s){return i.add(s),()=>{i.delete(s)}}}}function vp(o){const[t,i]=pe.useState(()=>o.get());return pe.useEffect(()=>(i(o.get()),o.subscribe(i)),[o]),t}const rS={"death.attack.player":"%1$s は %2$s に倒されました","death.attack.player.item":"%1$s は %2$s の %3$s で倒されました","death.attack.mob":"%1$s は %2$s に倒されました","death.attack.mob.item":"%1$s は %2$s の %3$s で倒されました","death.attack.generic":"%1$s は死亡しました","death.attack.fall":"%1$s は落下して死亡しました","death.attack.drown":"%1$s は溺れました","death.attack.explosion":"%1$s は爆発に巻き込まれました","death.attack.explosion.player":"%1$s は %2$s に爆破されました","death.attack.lava":"%1$s は溶岩に落ちました","death.attack.inFire":"%1$s は炎に巻き込まれました","death.attack.arrow":"%1$s は %2$s に射抜かれました","multiplayer.player.joined":"%s が参加しました","multiplayer.player.left":"%s が退出しました","chat.type.text":"<%s> %s","entity.zombie.name":"ゾンビ","entity.creeper.name":"クリーパー","entity.skeleton.name":"スケルトン"};function Nm(o,t){const i=t.replace(/^%/,""),s=i==="player.attack"?"death.attack.player":i==="player.attack.item"?"death.attack.player.item":i;return(Object.hasOwn(o,s)?o[s]:void 0)??(Object.hasOwn(rS,s)?rS[s]:void 0)}function lM(o,t,i){if(i.length===0&&/^%?(?:death\.attack\.|player\.attack(?:\.|$))/.test(t))return"プレイヤーが死亡しました";const s=Nm(o,t);if(!s)return/^%?death\.attack\./.test(t)?(i[0]??"プレイヤー")+" は死亡しました":t;let l=0;return s.replace(/%%|%(?:(\d+)\$)?[sd]|%(\d+)/g,(c,h,d)=>{if(c==="%%")return"%";const m=h||d?Number(h??d)-1:l++;return i[m]??"不明"})}function Qc(o,t,i=0){if(i>8||!t||typeof t!="object")return"";const s=t;if(Array.isArray(s.rawtext))return s.rawtext.map(c=>Qc(o,c,i+1)).join("");if(typeof s.text=="string")return s.text;if(typeof s.translate!="string")return"";const l=Array.isArray(s.with)?s.with.map(c=>typeof c=="string"?Nm(o,c)??c:Qc(o,c,i+1)):s.with&&typeof s.with=="object"&&"rawtext"in s.with&&Array.isArray(s.with.rawtext)?s.with.rawtext.map(c=>Qc(o,c,i+1)):[];return lM(o,s.translate,l)}function gC(o,t={}){if(o.filtered)return o.text;if(o.kind.startsWith("text_object"))try{const i=Qc(t,JSON.parse(o.text));if(i)return i}catch{}return o.localize||o.kind==="translate"||(o.kind==="raw"||o.kind==="system")&&/^%?(?:death\.attack\.|player\.attack(?:\.|$))/.test(o.text)&&/^[%\w.]+$/.test(o.text)?lM(t,o.text,(o.parameters??[]).map(i=>i.startsWith("%")?Nm(t,i)??i:i)):o.text}function Pn({variant:o="secondary",size:t="md",className:i="",children:s,...l}){const c=o==="primary"?"ore-btn--primary":o==="danger"?"ore-btn--danger":"",h=t==="sm"?"ore-btn--sm":t==="lg"?"ore-btn--lg":"";return Lt.jsx("button",{type:"button",className:`ore-btn ${c} ${h} ${i}`.trim(),...l,children:s})}function um({className:o="",children:t,...i}){return Lt.jsx("div",{className:`ore-panel ${o}`.trim(),...i,children:t})}function xp({open:o,title:t,onClose:i,children:s}){return o?Lt.jsx("div",{className:"ore-modal-backdrop",role:"dialog","aria-modal":"true","aria-label":t,children:Lt.jsxs(um,{className:"ore-modal",children:[Lt.jsxs("div",{className:"ore-modal__header",children:[Lt.jsx("h2",{className:"ore-modal__title",children:t}),i&&Lt.jsx(Pn,{size:"sm",onClick:i,"aria-label":"Close",children:"✕"})]}),Lt.jsx("div",{className:"ore-modal__body",children:s})]})}):null}function _C({checked:o,onChange:t,label:i}){return Lt.jsxs("label",{className:"ore-toggle",children:[Lt.jsx("input",{type:"checkbox",checked:o,onChange:s=>t(s.target.checked),style:{display:"none"}}),Lt.jsx("span",{className:"ore-toggle__track","data-checked":o,children:Lt.jsx("span",{className:"ore-toggle__thumb"})}),Lt.jsx("span",{style:{fontSize:14,fontWeight:600},children:i})]})}function oS({state:o,label:t}){return Lt.jsxs("span",{className:"ore-badge",children:[Lt.jsx("span",{className:"ore-badge__dot","data-state":o}),Lt.jsx("span",{children:t})]})}const Vc={w:!1,a:!1,s:!1,d:!1,shift:!1,ctrl:!1},lS=.0022,vC=120,xC=[0,.9,.75,7.5,10,3,3,.3,.75,.45,10,-1,3.75,25,0];function uS(o,t){const i=(-o*180/Math.PI+180+360)%360,s=-t*180/Math.PI;return{yaw:i,pitch:s}}const SC=new Intl.DateTimeFormat("ja-JP",{hour:"2-digit",minute:"2-digit",second:"2-digit"});function MC({client:o,connectionSettings:t,onApplyConnectionSettings:i}){const s=pe.useRef(null),l=pe.useRef(null),c=pe.useRef(null),h=pe.useRef({}),[d]=pe.useState(()=>new mC),m=pe.useRef(null),p=pe.useRef(null),_=pe.useRef({...Vc}),g=pe.useRef(!1),v=pe.useRef(0),y=pe.useRef([...jx]),T=pe.useRef(0),D=pe.useRef(null),S=pe.useMemo(()=>_p(null),[]),M=pe.useMemo(()=>_p(""),[]),N=pe.useMemo(()=>_p({x:0,y:0,z:0}),[]),C=vp(S),U=vp(M),z=vp(N),[I,E]=pe.useState(!1),[A,Y]=pe.useState(!1),[H,W]=pe.useState(!1),[$,lt]=pe.useState(!1),[G,et]=pe.useState(!1),[q,k]=pe.useState(!1),[ft,at]=pe.useState(0),[ht,St]=pe.useState([...jx]),[Kt,le]=pe.useState(""),[L,tt]=pe.useState(!1),[vt,Tt]=pe.useState([]),[yt,qt]=pe.useState(!1),[ue,Et]=pe.useState(!1),[kt,Ce]=pe.useState(75),[ge,cn]=pe.useState(1),Re=H||$||G||q,Ne=pe.useRef({fov:kt,sensitivity:ge,inputBlocked:Re});pe.useEffect(()=>{var P;Ne.current={fov:kt,sensitivity:ge,inputBlocked:Re},Re&&(_.current={...Vc},T.current=0,g.current&&((P=document.exitPointerLock)==null||P.call(document)))},[kt,ge,Re]),pe.useEffect(()=>{var P;q&&((P=c.current)==null||P.focus())},[q]),pe.useEffect(()=>{var P;I&&!Re&&((P=s.current)==null||P.focus({preventScroll:!0}))},[I,Re]);const[se,an]=pe.useState(()=>t??{mode:o.mode,wsUrl:"ws://127.0.0.1:8787/ws",server:"127.0.0.1:19132",authMode:"offline",playerName:"mcbe-rs"});pe.useEffect(()=>{t&&an(t)},[t]);const ke=pe.useCallback((P,te)=>{Tt(wt=>[...wt.slice(-40),{id:Date.now()+Math.random(),time:SC.format(),text:P,source:te}])},[]),Ve=pe.useCallback(async P=>{const te=P.op==="connect"||P.op==="disconnect"||P.op==="reconnect"||P.op==="clear_account";te&&qt(!0);try{const wt=await o.sendCommand(P);return P.op==="chat"?(le(""),ke(`You: ${P.text}`)):P.op==="disconnect"?S.set({connected:!1,loaded_sub_chunks:0,terrain:null}):P.op==="connect"||P.op==="reconnect"?S.set({connected:!0,phase:"ResourcePacks",loaded_sub_chunks:0,terrain:null}):te&&wt&&typeof wt=="object"&&S.set(bt=>({...bt??{connected:!1},...wt})),M.set(""),!0}catch(wt){const bt=wt instanceof Error?wt.message:"Command failed";return M.set(bt),ke(`[Error] ${bt}`),!1}finally{te&&qt(!1)}},[ke,o,M,S]);pe.useEffect(()=>{let P=!0,te=null;const wt=new AbortController;fetch("/vanilla-packs/ja_JP.json",{signal:wt.signal}).then(async Yt=>{var re;if(!Yt.ok||!((re=Yt.headers.get("content-type"))!=null&&re.includes("json")))return;const Gt=await Yt.json();P&&Gt&&typeof Gt=="object"&&(h.current=Gt)}).catch(()=>{});const bt=o.subscribeEvents(Yt=>{if(P)switch(Yt.type){case"text_received":ke(gC(Yt,h.current),Yt.source);break;case"disconnected":ke(`Disconnected (code ${Yt.reason_code}): ${Yt.message??""}`),S.set(Gt=>Gt&&{...Gt,connected:!1,terrain:null});break;case"status_changed":Yt.status!=="active"&&S.set(Gt=>Gt&&{...Gt,connected:!1,terrain:null});break;case"phase_changed":S.set(Gt=>Gt&&{...Gt,phase:Yt.phase});break;case"sub_chunks_received":S.set(Gt=>Gt&&{...Gt,loaded_sub_chunks:Yt.loaded_sub_chunks});break;case"world_reset":S.set(Gt=>Gt&&{...Gt,terrain:null,loaded_sub_chunks:0});break}});async function Mt(){try{const Yt=await o.getStatus();if(!P)return;S.set(Yt),M.set("")}catch(Yt){if(!P)return;M.set(Yt instanceof Error?Yt.message:"Server unreachable")}finally{P&&(te=setTimeout(Mt,document.hidden?2500:600))}}return Mt(),()=>{P=!1,wt.abort(),bt(),te&&clearTimeout(te)}},[ke,o,M,S]),pe.useEffect(()=>{if(!I)return;const P=s.current;if(!P)return;d.resetOnlineTerrain(),D.current=null;const te=d.spawnPoint(),wt={pos:{x:te.x,y:te.y,z:te.z},vel:{x:0,y:0,z:0},yaw:0,pitch:0,onGround:!1,sneaking:!1};m.current=wt;const bt=new Tm;bt.background=new Ae(7907327),bt.fog=new Em(7907327,28,72);const Mt=new Ni(Ne.current.fov,P.clientWidth/Math.max(1,P.clientHeight),.05,150);Mt.rotation.order="YXZ";const Yt=new aM({antialias:!1,powerPreference:"high-performance"});Yt.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),Yt.setSize(P.clientWidth,P.clientHeight),P.appendChild(Yt.domElement);const Gt=new Bb(16777215,4473941,.9);bt.add(Gt);const re=new wm(16774624,.85);re.position.set(24,48,16),bt.add(re);const O=new uC;p.current=O,O.rebuild(d),bt.add(O.group);const b=A?new j3(d):null,j=A?null:new nC;j&&bt.add(j.group),b&&(b.update(d,performance.now()),bt.add(b.mesh));const At=new F3;At.resize(P.clientWidth,P.clientHeight),bt.add(Mt);let gt=null;l.current&&(gt=new G3(l.current));const zt=()=>{P&&(Mt.aspect=P.clientWidth/Math.max(1,P.clientHeight),Mt.updateProjectionMatrix(),Yt.setSize(P.clientWidth,P.clientHeight),At.resize(P.clientWidth,P.clientHeight))};window.addEventListener("resize",zt);const Ht=()=>{g.current=document.pointerLockElement===Yt.domElement};document.addEventListener("pointerlockchange",Ht);const dt=Se=>{const{sensitivity:Qe,inputBlocked:Xe}=Ne.current;!g.current||Xe||(wt.yaw-=Se.movementX*lS*Qe,wt.pitch=Math.max(-Math.PI/2+.01,Math.min(Math.PI/2-.01,wt.pitch-Se.movementY*lS*Qe)))};window.addEventListener("mousemove",dt);const mt=5,Bt=()=>{const Se=J3(d,wt.pos,wt.yaw,wt.pitch,mt),Qe=j==null?void 0:j.target(wt,mt);if(Qe&&Qe.distance<((Se==null?void 0:Se.distance)??1/0))return{block:null,mob:null,remoteId:Qe.id};const Xe=(b==null?void 0:b.hitDistance(wt))??1/0;return Xe<=mt&&Xe<((Se==null?void 0:Se.distance)??1/0)?{block:null,mob:b,remoteId:null}:{block:Se,mob:null,remoteId:null}};let F=null,pt=!1,ct=null,Ut=Promise.resolve(!0);const Dt=(Se,{position:Qe,face:Xe})=>(Ut=Ut.then(()=>Ve({op:"mine",phase:Se,position:Qe,face:Xe})),Ut),Nt=()=>{ct&&!ct.finished&&Dt("abort",ct),ct=null};let ee=0;const ae=Se=>{At.swing(),ee=Se+240},Rt=Se=>{var _n,Pi,fi,wn,rn;if(Ne.current.inputBlocked||Se.button!==0&&Se.button!==2)return;if(!g.current){P.focus({preventScroll:!0}),(Pi=(_n=Yt.domElement).requestPointerLock)==null||Pi.call(_n);return}const Qe=performance.now(),{block:Xe,mob:ni,remoteId:ea}=Bt();if(Se.button===0)ae(Qe),A?ni?ni.punch(Qe):pt=!0:(fi=S.get())!=null&&fi.connected&&((wn=D.current)!=null&&wn.origin)&&(ea?Ve({op:"attack",runtime_id:ea}):(rn=S.get())!=null&&rn.can_mine&&(pt=!0));else if(A&&Xe&&(Xe.nx||Xe.ny||Xe.nz)){const mn=y.current[v.current]??1,R=Xe.x+Xe.nx,V=Xe.y+Xe.ny,st=Xe.z+Xe.nz;!(b!=null&&b.occupies(R,V,st))&&d.placeBlock(R,V,st,mn,wt.pos)&&(O.markDirty(),ae(Qe),aS.playPlace())}},Jt=Se=>{Se.button===0&&(pt=!1,F=null,Nt(),O.setBreakProgress(null,null))},_e=()=>{_.current={...Vc},T.current=0,pt=!1,F=null,Nt(),O.setBreakProgress(null,null)},Xt=Se=>Se.preventDefault();Yt.domElement.addEventListener("mousedown",Rt),Yt.domElement.addEventListener("contextmenu",Xt),window.addEventListener("mouseup",Jt),window.addEventListener("blur",_e);let ze=0,fn=performance.now(),Qn=0,Oi=0,ui=0,Ia=-1/0,ji="",za=!1,Si=!0,ci=null,$i=0;const ta=Se=>{var Qt,Pt;ze=requestAnimationFrame(ta);const Qe=Math.min(.05,Math.max(0,(Se-fn)/1e3));fn=Se;const Xe=_.current,{inputBlocked:ni,fov:ea}=Ne.current,_n=S.get(),Pi=!A&&!!D.current&&!!(_n!=null&&_n.connected)&&!_n.respawning,fi=Pi&&!(_n!=null&&_n.drive_unavailable),wn=!ni&&(A||fi),rn=wn?Number(Xe.w)-Number(Xe.s):0,mn=wn?Number(Xe.d)-Number(Xe.a):0,R=wn&&T.current>=Se?T.current:0;if(A||fi){const Ct=.008333333333333333;for($i+=Qe;$i>=Ct;)K3(d,wt,{forward:rn,strafe:mn,jump:T.current!==0&&R!==0,sneak:A&&wn&&Xe.shift,sprint:A&&wn&&Xe.ctrl},Ct)&&(T.current=0),$i-=Ct}else $i=0;const V=`${rn}:${mn}`;if(fi&&!za&&(V!==ji||Se-Ia>=100)){const{x:Ct,z:Vt}=oM(rn,mn,wt.yaw);ji=V,Ia=Se,za=!0,o.sendCommand({op:"drive",x:Ct,z:Vt,...uS(wt.yaw,wt.pitch)}).then(ne=>{Si&&(ci=ne)}).catch(ne=>{Si&&M.set(ne instanceof Error?ne.message:"Movement sync failed")}).finally(()=>{za=!1})}fi&&R&&ui!==R&&(ui=R,Ve({op:"jump"}));const st=(Qt=D.current)==null?void 0:Qt.origin;if(fi&&st&&(ci!=null&&ci.eye)){const{eye:Ct,grounded:Vt,blocked:ne}=ci;ci=null;const[ce,It,ye]=d.botOrigin,Ze=Ct[0]-st[0]+ce-wt.pos.x,Me=Ct[1]-st[1]+It-wt.pos.y,me=Ct[2]-st[2]+ye-wt.pos.z,on=!rn&&!mn,jt=Math.hypot(Ze,me);Math.hypot(jt,Me)>3?(wt.pos={x:wt.pos.x+Ze,y:wt.pos.y+Me,z:wt.pos.z+me},wt.vel={x:0,y:0,z:0},wt.onGround=Vt===!0):(jt>(on||ne?.04:.5)&&(wt.pos.x+=Ze*.25,wt.pos.z+=me*.25),Math.abs(Me)>.1&&(Vt&&wt.onGround||Math.abs(Me)>1.5)&&(wt.pos.y+=Me*.25))}else fi||(ci=null);Mt.position.set(wt.pos.x,wt.pos.y,wt.pos.z),Mt.rotation.set(wt.pitch,wt.yaw,0,"YXZ"),Mt.fov!==ea&&(Mt.fov=ea,Mt.updateProjectionMatrix()),b==null||b.update(d,Se),j==null||j.update(Pi?_n==null?void 0:_n.actors:void 0,st,d.botOrigin,Qe);const{block:Z}=Bt();if(O.setHighlight(Z),(ni||!g.current)&&(pt=!1,F=null),A)if(pt&&Z){const Ct=d.get(Z.x,Z.y,Z.z);(!F||F.x!==Z.x||F.y!==Z.y||F.z!==Z.z||F.blockId!==Ct)&&(F={x:Z.x,y:Z.y,z:Z.z,blockId:Ct,elapsed:0});const Vt=((Pt=La[Ct])==null?void 0:Pt.breakTime)??-1;if(Vt>=0){F.elapsed+=Qe;const ne=Vt===0?1:Math.min(1,F.elapsed/Vt);O.setBreakProgress(Z,ne),ne>=1&&d.breakBlock(Z.x,Z.y,Z.z)!==null&&(O.markDirty(),O.setBreakProgress(null,null),F=null,ae(Se),aS.playBreak())}else O.setBreakProgress(null,null)}else Z||(F=null),O.setBreakProgress(null,null);else{const Ct=Z?d.get(Z.x,Z.y,Z.z):0,Vt=xC[Ct]??-1,ne=Z&&Q3(Z);if(pt&&Pi&&(_n!=null&&_n.can_mine)&&st&&Z&&ne!==null&&Vt>=0){const[ce,It,ye]=d.botOrigin,Ze=[Z.x+st[0]-ce,Z.y+st[1]-It,Z.z+st[2]-ye];if(!ct||ct.blockId!==Ct||ct.position.some((Me,me)=>Me!==Ze[me])){Nt();const Me={position:Ze,face:ne,blockId:Ct,elapsed:0,finished:!1};ct=Me,Dt("start",Me).then(me=>{!me&&ct===Me&&(ct=null,pt=!1)})}if(ct.finished)O.setBreakProgress(null,null);else{ct.elapsed+=Qe;const Me=Vt===0?1:Math.min(1,ct.elapsed/Vt);if(O.setBreakProgress(Z,Me),Me>=1){ct.finished=!0;const me=ct;Dt("finish",me).then(on=>{on||(ct===me&&(ct=null,pt=!1),Dt("abort",me))}),ae(Se)}}}else Nt(),O.setBreakProgress(null,null)}O.rebuild(d),O.update(Qe);const rt=Math.hypot(wt.vel.x,wt.vel.z)>.2,Ot=A&&rt&&!ni&&Xe.ctrl;if(At.setBlock(A?y.current[v.current]??1:0),At.update(Qe,rt,Ot),gt&&(Oi+=Qe,Oi>=1/30&&(gt.update(Oi,{isMoving:rt,isSprinting:Ot,isSneaking:wt.sneaking,isOnGround:wt.onGround,isSwinging:Se<ee}),Oi=0)),Se-Qn>120){Qn=Se;const[Ct,Vt,ne]=d.botOrigin,ce={x:Math.round((wt.pos.x+(st?st[0]-Ct:0))*10)/10,y:Math.round((wt.pos.y+(st?st[1]-Vt:0))*10)/10,z:Math.round((wt.pos.z+(st?st[2]-ne:0))*10)/10},It=N.get();(ce.x!==It.x||ce.y!==It.y||ce.z!==It.z)&&N.set(ce)}Yt.render(bt,Mt),At.render(Yt)};return ze=requestAnimationFrame(ta),()=>{var Se,Qe;Si=!1,!A&&((Se=S.get())!=null&&Se.connected)&&o.sendCommand({op:"drive",x:0,z:0,...uS(wt.yaw,wt.pitch)}).catch(()=>{}),cancelAnimationFrame(ze),Nt(),window.removeEventListener("resize",zt),window.removeEventListener("mousemove",dt),document.removeEventListener("pointerlockchange",Ht),Yt.domElement.removeEventListener("mousedown",Rt),Yt.domElement.removeEventListener("contextmenu",Xt),window.removeEventListener("mouseup",Jt),window.removeEventListener("blur",_e),document.pointerLockElement===Yt.domElement&&((Qe=document.exitPointerLock)==null||Qe.call(document)),g.current=!1,_.current={...Vc},m.current=null,T.current=0,O.dispose(),p.current===O&&(p.current=null),gt==null||gt.dispose(),At.dispose(),b==null||b.dispose(),j==null||j.dispose(),Yt.dispose(),Yt.domElement.parentNode===P&&P.removeChild(Yt.domElement)}},[o,N,M,I,A,Ve,S,d]),pe.useEffect(()=>{var Yt,Gt,re,O;if(!I||A)return;const P=m.current;if(!P)return;const te=C!=null&&C.connected?C.terrain:null,wt=te==null?void 0:te.layers,bt=D.current;if(!te||!((Gt=(Yt=wt==null?void 0:wt[0])==null?void 0:Yt[0])!=null&&Gt.length)){bt&&(D.current=null,d.resetOnlineTerrain(),(re=p.current)==null||re.markDirty(),P.pos=d.spawnPoint(),P.vel={x:0,y:0,z:0},P.onGround=!1);return}d.applyOnlineTerrain({layers:wt,player:te.player,cells:te.cells,palette:te.palette})&&((O=p.current)==null||O.markDirty()),bt!=null&&bt.origin&&te.origin&&(P.pos.x+=bt.origin[0]-te.origin[0],P.pos.y+=bt.origin[1]-te.origin[1],P.pos.z+=bt.origin[2]-te.origin[2]),D.current={origin:te.origin},(!bt||C!=null&&C.respawning)&&(P.pos=d.spawnPoint(),P.vel={x:0,y:0,z:0},P.onGround=!1),(!bt||C!=null&&C.respawning)&&(C!=null&&C.rotation)&&(P.pitch=-C.rotation[0]*Math.PI/180,P.yaw=(180-C.rotation[1])*Math.PI/180)},[o,I,A,C==null?void 0:C.connected,C==null?void 0:C.respawning,C==null?void 0:C.rotation,C==null?void 0:C.terrain,d]),pe.useEffect(()=>{if(!I)return;const P=bt=>{if(bt.defaultPrevented||bt.isComposing||bt.keyCode===229)return;if(bt.code==="Escape"){if(bt.repeat)return;if(q){k(!1);return}if($){lt(!1);return}if(G){et(!1);return}W(Yt=>!Yt);return}if(Re||bt.metaKey||bt.altKey||bt.target instanceof HTMLElement&&(bt.target.isContentEditable||bt.target.closest("button, input, select, textarea, a[href]")))return;if(!A&&(bt.code==="KeyT"||bt.code==="Enter")){if(bt.ctrlKey)return;bt.preventDefault(),bt.repeat||k(!0);return}if(A&&bt.code==="KeyE"){if(bt.ctrlKey)return;bt.preventDefault(),bt.repeat||lt(!0);return}if(A&&bt.code.startsWith("Digit")){const Yt=Number(bt.code.replace("Digit",""))-1;Yt>=0&&Yt<9&&(v.current=Yt,at(Yt))}const Mt=_.current;bt.code==="KeyW"&&(Mt.w=!0),bt.code==="KeyA"&&(Mt.a=!0),bt.code==="KeyS"&&(Mt.s=!0),bt.code==="KeyD"&&(Mt.d=!0),bt.code==="Space"&&(bt.preventDefault(),bt.repeat||(T.current=performance.now()+vC)),(bt.code==="ShiftLeft"||bt.code==="ShiftRight")&&(Mt.shift=!0),(bt.code==="ControlLeft"||bt.code==="ControlRight")&&(Mt.ctrl=!0)},te=bt=>{const Mt=_.current;bt.code==="KeyW"&&(Mt.w=!1),bt.code==="KeyA"&&(Mt.a=!1),bt.code==="KeyS"&&(Mt.s=!1),bt.code==="KeyD"&&(Mt.d=!1),(bt.code==="ShiftLeft"||bt.code==="ShiftRight")&&(Mt.shift=!1),(bt.code==="ControlLeft"||bt.code==="ControlRight")&&(Mt.ctrl=!1)},wt=bt=>{if(!A||Re||bt.deltaY===0)return;const Mt=bt.deltaY>0?1:-1,Yt=(v.current+Mt+9)%9;v.current=Yt,at(Yt)};return window.addEventListener("keydown",P),window.addEventListener("keyup",te),window.addEventListener("wheel",wt,{passive:!0}),()=>{window.removeEventListener("keydown",P),window.removeEventListener("keyup",te),window.removeEventListener("wheel",wt)}},[q,Re,$,I,A,G]);const An=U?"error":C!=null&&C.connected?"online":"offline",Rn=U?`Error: ${U}`:C!=null&&C.connected?`Connected (${C.phase??"active"})`:"Offline / Standby";return Lt.jsxs("div",{className:"ore-shell",children:[!I&&Lt.jsx("div",{className:"ore-modal-backdrop",style:{background:"radial-gradient(circle at 50% 35%, #233022 0%, #101214 70%, #090a0c 100%)"},children:Lt.jsx(um,{style:{width:"min(480px, 100%)",padding:24},children:Lt.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[Lt.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[Lt.jsx("h1",{style:{margin:0,fontSize:28,fontWeight:900,letterSpacing:"0.04em"},children:"MCBE-RS"}),Lt.jsx(oS,{state:An,label:o.mode.toUpperCase()})]}),Lt.jsxs("p",{style:{margin:0,color:"var(--ore-text-muted)",fontSize:13},children:["Ore UI + Rust Bedrock Client (",Rn,")"]}),Lt.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[Lt.jsx(Pn,{variant:"primary",size:"lg",disabled:yt,onClick:()=>{if(C!=null&&C.connected){Y(!1),E(!0);return}Ve({op:"connect"}).then(P=>{P&&(Y(!1),E(!0))})},children:C!=null&&C.connected?"サーバーのワールドに参加":"サーバーへ接続して参加"}),Lt.jsx(Pn,{disabled:yt,onClick:()=>{Y(!0),k(!1),lt(!1),E(!0)},children:"ローカル練習ワールド"}),Lt.jsx(Pn,{size:"md",disabled:yt||(C==null?void 0:C.connected),onClick:()=>void Ve({op:"connect"}),children:C!=null&&C.connected?"サーバー接続済み":"接続のみ"}),(C==null?void 0:C.connected)&&Lt.jsx(Pn,{variant:"danger",size:"md",disabled:yt,onClick:()=>void Ve({op:"disconnect"}),children:"サーバーから切断"}),Lt.jsx(Pn,{size:"md",onClick:()=>et(!0),children:"設定・接続先 (Settings)"})]})]})})}),I&&Lt.jsx("div",{ref:s,className:"ore-viewport",tabIndex:0}),I&&Lt.jsxs(Lt.Fragment,{children:[Lt.jsxs("div",{className:"ore-hud-top",children:[Lt.jsxs("div",{className:"ore-telemetry",children:[Lt.jsx(oS,{state:A?"offline":An,label:A?"ローカル練習":Rn}),Lt.jsxs("div",{children:["XYZ: ",z.x.toFixed(1)," / ",z.y.toFixed(1)," / ",z.z.toFixed(1)]}),!A&&(C==null?void 0:C.loaded_sub_chunks)!==void 0&&Lt.jsxs("div",{children:["SubChunks: ",C.loaded_sub_chunks]}),A?Lt.jsx("div",{children:"左クリック：殴る・長押しで掘る / 右クリック：設置"}):Lt.jsxs("div",{children:[(C==null?void 0:C.drive_unavailable)==="numeric_block_ids"&&"このサーバーの数値ブロック ID では移動未対応 / ",(C==null?void 0:C.drive_unavailable)==="game_mode"&&"このゲームモードでは移動未対応 / ",(C==null?void 0:C.connected)&&(!C.terrain||C.drive_unavailable==="initializing")&&"サーバー地形を受信中 / ",C!=null&&C.can_mine?"左クリック：攻撃・長押しで素手採掘":"左クリック：攻撃"," / 設置は未対応"]})]}),Lt.jsxs("div",{style:{display:"flex",gap:8},children:[!A&&Lt.jsx(Pn,{size:"sm",onClick:()=>k(P=>!P),children:"Chat (T)"}),A&&Lt.jsx(Pn,{size:"sm",onClick:()=>lt(P=>!P),children:"Inv (E)"}),Lt.jsx(Pn,{size:"sm",onClick:()=>W(!0),children:"Menu (Esc)"})]})]}),Lt.jsx("canvas",{ref:l,className:"ore-paperdoll",width:96,height:128}),Lt.jsx("div",{className:"ore-crosshair"}),!A&&(vt.length>0||q)&&Lt.jsxs("div",{className:"ore-chat-panel",children:[vt.length>0&&Lt.jsx("div",{className:"ore-chat-log",children:vt.slice(-8).map(P=>Lt.jsxs("div",{children:[Lt.jsxs("span",{style:{color:"var(--ore-text-muted)",marginRight:6},children:["[",P.time,"]"]}),P.source&&Lt.jsxs("strong",{style:{marginRight:4},children:["<",P.source,">"]}),Lt.jsx("span",{children:P.text})]},P.id))}),q&&Lt.jsxs("form",{onSubmit:P=>{P.preventDefault();const te=Kt.trim();!te||L||(tt(!0),Ve({op:"chat",text:te}).finally(()=>{tt(!1)}))},style:{display:"flex",gap:6},children:[Lt.jsx("input",{ref:c,className:"ore-input","aria-label":"チャットメッセージ",value:Kt,readOnly:L,onChange:P=>le(P.target.value),placeholder:"チャットメッセージを入力..."}),Lt.jsx(Pn,{type:"submit",variant:"primary",size:"sm",disabled:L||!Kt.trim(),children:L?"送信中…":"送信"})]})]}),A&&Lt.jsxs("div",{className:"ore-hud-bottom",children:[Lt.jsx("div",{className:"ore-xp-bar",children:Lt.jsx("div",{className:"ore-xp-bar__fill",style:{width:"25%"}})}),Lt.jsx("div",{className:"ore-hotbar",children:ht.map((P,te)=>{var Mt;const wt=La[P],bt=(wt==null?void 0:wt.name)??`Block ${P}`;return Lt.jsx("button",{type:"button",className:"ore-hotbar-slot","data-selected":ft===te,"aria-pressed":ft===te,"aria-label":`${te+1}: ${bt}`,onClick:()=>{v.current=te,at(te)},title:bt,children:((Mt=wt==null?void 0:wt.name)==null?void 0:Mt.slice(0,5))??P},`${P}-${te}`)})})]})]}),Lt.jsxs(xp,{open:H,title:"ゲームメニュー",onClose:()=>W(!1),children:[Lt.jsx(Pn,{variant:"primary",onClick:()=>W(!1),children:"ゲームに戻る"}),!A&&Lt.jsxs("div",{className:"ore-grid-2",children:[Lt.jsx(Pn,{disabled:yt,onClick:()=>void Ve({op:C!=null&&C.connected?"reconnect":"connect"}),children:C!=null&&C.connected?"再接続":"サーバーに接続"}),Lt.jsx(Pn,{variant:"danger",disabled:yt||!(C!=null&&C.connected),onClick:()=>void Ve({op:"disconnect"}),children:"切断"})]}),Lt.jsx(Pn,{onClick:()=>{W(!1),et(!0)},children:"設定 (Settings)"}),Lt.jsx(Pn,{onClick:()=>{W(!1),k(!1),lt(!1),E(!1),Y(!1)},children:"タイトル画面へ戻る"})]}),Lt.jsx(xp,{open:$,title:"ブロックインベントリ",onClose:()=>lt(!1),children:Lt.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(6, 1fr)",gap:6},children:P3.map(P=>{var wt;const te=La[P];return Lt.jsx(Pn,{size:"sm",onClick:()=>{const bt=[...y.current];bt[v.current]=P,y.current=bt,St(bt),lt(!1)},children:((wt=te==null?void 0:te.name)==null?void 0:wt.slice(0,6))??P},P)})})}),Lt.jsxs(xp,{open:G,title:"設定・接続構成",onClose:()=>et(!1),children:[!A&&Lt.jsx(_C,{checked:ue,onChange:P=>{Et(P),Ve({op:"set_auto_jump",enabled:P})},label:"オートジャンプ (Auto-Jump)"}),Lt.jsxs("label",{style:{display:"flex",flexDirection:"column",gap:4,fontSize:13},children:[Lt.jsxs("span",{children:["FOV: ",kt]}),Lt.jsx("input",{type:"range",min:55,max:110,value:kt,onChange:P=>Ce(Number(P.target.value))})]}),Lt.jsxs("label",{style:{display:"flex",flexDirection:"column",gap:4,fontSize:13},children:[Lt.jsxs("span",{children:["マウス感度: ",ge.toFixed(1),"x"]}),Lt.jsx("input",{type:"range",min:.3,max:2.5,step:.1,value:ge,onChange:P=>cn(Number(P.target.value))})]}),i&&Lt.jsxs(um,{style:{padding:12,display:"flex",flexDirection:"column",gap:10},children:[Lt.jsx("strong",{style:{fontSize:13},children:"バックエンド接続モード"}),Lt.jsxs("div",{className:"ore-grid-2",children:[Lt.jsx(Pn,{size:"sm",variant:se.mode==="tauri"?"primary":"secondary",onClick:()=>an(P=>({...P,mode:"tauri"})),children:"インプロセス (Tauri)"}),Lt.jsx(Pn,{size:"sm",variant:se.mode==="websocket"?"primary":"secondary",onClick:()=>an(P=>({...P,mode:"websocket"})),children:"外部 API (WebSocket)"})]}),se.mode==="tauri"?Lt.jsxs(Lt.Fragment,{children:[Lt.jsx("input",{className:"ore-input",value:se.server,onChange:P=>an(te=>({...te,server:P.target.value})),placeholder:"Bedrock Server (例: 127.0.0.1:19132)"}),Lt.jsx("input",{className:"ore-input",value:se.playerName,onChange:P=>an(te=>({...te,playerName:P.target.value})),placeholder:"オフラインプレイヤー名"})]}):Lt.jsx("input",{className:"ore-input",value:se.wsUrl,onChange:P=>an(te=>({...te,wsUrl:P.target.value})),placeholder:"WebSocket URL (例: ws://127.0.0.1:8787/ws)"}),Lt.jsx(Pn,{variant:"primary",size:"sm",onClick:()=>{i(se),et(!1)},children:"接続設定を適用"})]})]})]})}function yC(){const[o,t]=pe.useState(null);return pe.useEffect(()=>{const i=eT();return t(i),()=>{var s;return(s=i.dispose)==null?void 0:s.call(i)}},[]),o?Lt.jsx(MC,{client:o}):null}jE.createRoot(document.getElementById("root")).render(Lt.jsx(pe.StrictMode,{children:Lt.jsx(yC,{})}));
