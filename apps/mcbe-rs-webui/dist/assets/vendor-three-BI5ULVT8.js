import{U as _r,c as i_,N as Kn,S as o_,C as vt,M as bt,R as s_,e as He,w as We,V as Dt,l as Ya,F as a_,a as Gd,W as Ao,b as Tr,d as pt,L as Sr,H as sn,D as vr,B as cn,f as yo,g as Ae,p as c_,h as jl,i as l_,j as u_,A as Gi,O as d_,k as f_,m as p_,n as h_,o as m_,q as g_,r as Hd,s as __,t as v_,u as x_,v as S_,x as zd,y as T_,z as M_,Z as E_,E as N_,G as Ro,I as A_,J as Sa,K as vn,P as ts,Q as y_,T as rr,X as R_,Y as ja,_ as Ki,$ as b_,a0 as Oo,a1 as kd,a2 as Wd,a3 as C_,a4 as nt,a5 as Xd,a6 as w_,a7 as L_,a8 as Yi,a9 as Gt,aa as pc,ab as qd,ac as yr,ad as xo,ae as P_,af as Mr,ag as Vr,ah as Fn,ai as Rr,aj as ir,ak as ji,al as hc,am as Wr,an as vs,ao as I_,ap as $d,aq as Br,ar as Ei,as as Tt,at as mc,au as Ta,av as D_,aw as Ma,ax as Gr,ay as U_,az as Bs,aA as wn,aB as Jr,aC as Kd,aD as gc,aE as _c,aF as xs,aG as Yd,aH as jd,aI as O_,aJ as F_,aK as V_,aL as B_,aM as G_,aN as H_,aO as z_,aP as k_,aQ as Zl,aR as W_,aS as So,aT as X_,aU as Jl,aV as Ql,aW as eu,aX as q_,aY as To,aZ as Zd,a_ as Fo,a$ as Za,b0 as Jd,b1 as Qd,b2 as Vo,b3 as Zi,b4 as ef,b5 as $_,b6 as K_,b7 as Y_,b8 as j_,b9 as Gs,ba as tf,bb as nf,bc as rf,bd as Ea,be as Na,bf as Aa,bg as ya,bh as tu,bi as nu,bj as ru,bk as iu,bl as ou,bm as su,bn as au,bo as cu,bp as lu,bq as Ss,br as uu,bs as du,bt as fu,bu as pu,bv as hu,bw as mu,bx as gu,by as _u,bz as vu,bA as xu,bB as Su,bC as Tu,bD as Mu,bE as Eu,bF as Nu,bG as Au,bH as yu,bI as Ru,bJ as bu,bK as Cu,bL as Ts,bM as wu,bN as vc,bO as Lu,bP as of,bQ as Z_,bR as J_,bS as Pu,bT as yn,bU as Q_,bV as sf,bW as af,bX as cf,bY as lf,bZ as uf,b_ as df,b$ as ff,c0 as Ra,c1 as ba,c2 as Hs,c3 as Ni,c4 as ni,c5 as pf,c6 as ev,c7 as tv,c8 as nv,c9 as rv,ca as iv,cb as hf,cc as ov,cd as sv,ce as av,cf as xc,cg as Sc,ch as Bo,ci as cv,cj as Go,ck as mf,cl as lv,cm as Iu,cn as Ji,co as Ui,cp as Ca,cq as uv,cr as dv,cs as fv,ct as gf,cu as ms,cv as _f,cw as pv,cx as hv,cy as mv,cz as gv,cA as _v,cB as vv,cC as xv}from"./vendor-three-core-CMdvBShF.js";/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function vf(){let n=null,e=!1,t=null,r=null;function i(o,s){r=n.requestAnimationFrame(i),t(o,s)}return{start:function(){e!==!0&&t!==null&&n!==null&&(r=n.requestAnimationFrame(i),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(r),e=!1},setAnimationLoop:function(o){t=o},setContext:function(o){n=o}}}function Sv(n){const e=new WeakMap;function t(a,c){const l=a.array,u=a.usage,d=l.byteLength,f=n.createBuffer();n.bindBuffer(c,f),n.bufferData(c,l,u),a.onUploadCallback();let m;if(l instanceof Float32Array)m=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)m=n.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?m=n.HALF_FLOAT:m=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=n.SHORT;else if(l instanceof Uint32Array)m=n.UNSIGNED_INT;else if(l instanceof Int32Array)m=n.INT;else if(l instanceof Int8Array)m=n.BYTE;else if(l instanceof Uint8Array)m=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function r(a,c,l){const u=c.array,d=c.updateRanges;if(n.bindBuffer(l,a),d.length===0)n.bufferSubData(l,0,u);else{d.sort((m,x)=>m.start-x.start);let f=0;for(let m=1;m<d.length;m++){const x=d[f],S=d[m];S.start<=x.start+x.count+1?x.count=Math.max(x.count,S.start+S.count-x.start):(++f,d[f]=S)}d.length=f+1;for(let m=0,x=d.length;m<x;m++){const S=d[m];n.bufferSubData(l,S.start*u.BYTES_PER_ELEMENT,u,S.start,S.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=e.get(a);c&&(n.deleteBuffer(c.buffer),e.delete(a))}function s(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(l.buffer,a,c),l.version=a.version}}return{get:i,remove:o,update:s}}var Tv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mv=`#ifdef USE_ALPHAHASH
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
#endif`,Ev=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Nv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Av=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rv=`#ifdef USE_AOMAP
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
#endif`,bv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cv=`#ifdef USE_BATCHING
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
#endif`,wv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Lv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Pv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Iv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Dv=`#ifdef USE_IRIDESCENCE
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
#endif`,Uv=`#ifdef USE_BUMPMAP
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
#endif`,Ov=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Fv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Gv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Hv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,zv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,kv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Wv=`#define PI 3.141592653589793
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
} // validated`,Xv=`vec3 transformedNormal = objectNormal;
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
#endif`,qv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,$v=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Yv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Jv=`#ifdef USE_ENVMAP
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
#endif`,Qv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ex=`#ifdef USE_ENVMAP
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
#endif`,tx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,nx=`#ifdef USE_ENVMAP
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
#endif`,rx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ix=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ox=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,sx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ax=`#ifdef USE_GRADIENTMAP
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
}`,cx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ux=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,dx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,fx=`#ifdef USE_ENVMAP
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
#endif`,px=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,mx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_x=`PhysicalMaterial material;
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
#endif`,vx=`uniform sampler2D dfgLUT;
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
}`,xx=`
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
#endif`,Sx=`#if defined( RE_IndirectDiffuse )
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
#endif`,Tx=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Mx=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Ex=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Nx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ax=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Rx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,bx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,wx=`#if defined( USE_POINTS_UV )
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
#endif`,Lx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Px=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ix=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Dx=`#if defined( USE_MORPHCOLORS )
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
#endif`,Ux=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ox=`#ifdef USE_MORPHTARGETS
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
#endif`,Fx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Bx=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Gx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,kx=`#ifdef USE_NORMALMAP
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
#endif`,Wx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,$x=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Kx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Yx=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,jx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Zx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,e0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,t0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,n0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,r0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,i0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,o0=`float getShadowMask() {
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
}`,s0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,a0=`#ifdef USE_SKINNING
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
#endif`,c0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,l0=`#ifdef USE_SKINNING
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
#endif`,u0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,d0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,f0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,p0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,h0=`#ifdef USE_TRANSMISSION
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
#endif`,m0=`#ifdef USE_TRANSMISSION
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
#endif`,g0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,v0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,x0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const S0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,T0=`uniform sampler2D t2D;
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
}`,M0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,E0=`uniform float backgroundBlurriness;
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
}`,N0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,A0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,y0=`#include <common>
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
}`,R0=`#if DEPTH_PACKING == 3200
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
}`,b0=`#define DISTANCE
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
}`,C0=`#define DISTANCE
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
}`,w0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,L0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P0=`uniform float scale;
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
}`,I0=`uniform vec3 diffuse;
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
}`,D0=`#include <common>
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
}`,U0=`uniform vec3 diffuse;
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
}`,O0=`#define LAMBERT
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
}`,F0=`#define LAMBERT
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
}`,V0=`#define MATCAP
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
}`,B0=`#define MATCAP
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
}`,G0=`#define NORMAL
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
}`,H0=`#define NORMAL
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
}`,z0=`#define PHONG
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
}`,k0=`#define PHONG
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
}`,W0=`#define STANDARD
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
}`,X0=`#define STANDARD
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
}`,q0=`#define TOON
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
}`,$0=`#define TOON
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
}`,K0=`uniform float size;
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
}`,Y0=`uniform vec3 diffuse;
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
}`,j0=`#include <common>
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
}`,Z0=`uniform vec3 color;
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
}`,J0=`uniform float rotation;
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
}`,Q0=`uniform vec3 diffuse;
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
}`,tt={alphahash_fragment:Tv,alphahash_pars_fragment:Mv,alphamap_fragment:Ev,alphamap_pars_fragment:Nv,alphatest_fragment:Av,alphatest_pars_fragment:yv,aomap_fragment:Rv,aomap_pars_fragment:bv,batching_pars_vertex:Cv,batching_vertex:wv,begin_vertex:Lv,beginnormal_vertex:Pv,bsdfs:Iv,iridescence_fragment:Dv,bumpmap_pars_fragment:Uv,clipping_planes_fragment:Ov,clipping_planes_pars_fragment:Fv,clipping_planes_pars_vertex:Vv,clipping_planes_vertex:Bv,color_fragment:Gv,color_pars_fragment:Hv,color_pars_vertex:zv,color_vertex:kv,common:Wv,defaultnormal_vertex:Xv,displacementmap_pars_vertex:qv,displacementmap_vertex:$v,emissivemap_fragment:Kv,emissivemap_pars_fragment:Yv,colorspace_fragment:jv,colorspace_pars_fragment:Zv,envmap_fragment:Jv,envmap_common_pars_fragment:Qv,envmap_pars_fragment:ex,envmap_pars_vertex:tx,envmap_physical_pars_fragment:fx,envmap_vertex:nx,fog_vertex:rx,fog_pars_vertex:ix,fog_fragment:ox,fog_pars_fragment:sx,gradientmap_pars_fragment:ax,lightmap_pars_fragment:cx,lights_lambert_fragment:lx,lights_lambert_pars_fragment:ux,lights_pars_begin:dx,lights_toon_fragment:px,lights_toon_pars_fragment:hx,lights_phong_fragment:mx,lights_phong_pars_fragment:gx,lights_physical_fragment:_x,lights_physical_pars_fragment:vx,lights_fragment_begin:xx,lights_fragment_maps:Sx,lights_fragment_end:Tx,lightprobes_pars_fragment:Mx,logdepthbuf_fragment:Ex,logdepthbuf_pars_fragment:Nx,logdepthbuf_pars_vertex:Ax,logdepthbuf_vertex:yx,map_fragment:Rx,map_pars_fragment:bx,map_particle_fragment:Cx,map_particle_pars_fragment:wx,metalnessmap_fragment:Lx,metalnessmap_pars_fragment:Px,morphinstance_vertex:Ix,morphcolor_vertex:Dx,morphnormal_vertex:Ux,morphtarget_pars_vertex:Ox,morphtarget_vertex:Fx,normal_fragment_begin:Vx,normal_fragment_maps:Bx,normal_pars_fragment:Gx,normal_pars_vertex:Hx,normal_vertex:zx,normalmap_pars_fragment:kx,clearcoat_normal_fragment_begin:Wx,clearcoat_normal_fragment_maps:Xx,clearcoat_pars_fragment:qx,iridescence_pars_fragment:$x,opaque_fragment:Kx,packing:Yx,premultiplied_alpha_fragment:jx,project_vertex:Zx,dithering_fragment:Jx,dithering_pars_fragment:Qx,roughnessmap_fragment:e0,roughnessmap_pars_fragment:t0,shadowmap_pars_fragment:n0,shadowmap_pars_vertex:r0,shadowmap_vertex:i0,shadowmask_pars_fragment:o0,skinbase_vertex:s0,skinning_pars_vertex:a0,skinning_vertex:c0,skinnormal_vertex:l0,specularmap_fragment:u0,specularmap_pars_fragment:d0,tonemapping_fragment:f0,tonemapping_pars_fragment:p0,transmission_fragment:h0,transmission_pars_fragment:m0,uv_pars_fragment:g0,uv_pars_vertex:_0,uv_vertex:v0,worldpos_vertex:x0,background_vert:S0,background_frag:T0,backgroundCube_vert:M0,backgroundCube_frag:E0,cube_vert:N0,cube_frag:A0,depth_vert:y0,depth_frag:R0,distance_vert:b0,distance_frag:C0,equirect_vert:w0,equirect_frag:L0,linedashed_vert:P0,linedashed_frag:I0,meshbasic_vert:D0,meshbasic_frag:U0,meshlambert_vert:O0,meshlambert_frag:F0,meshmatcap_vert:V0,meshmatcap_frag:B0,meshnormal_vert:G0,meshnormal_frag:H0,meshphong_vert:z0,meshphong_frag:k0,meshphysical_vert:W0,meshphysical_frag:X0,meshtoon_vert:q0,meshtoon_frag:$0,points_vert:K0,points_frag:Y0,shadow_vert:j0,shadow_frag:Z0,sprite_vert:J0,sprite_frag:Q0},Ne={common:{diffuse:{value:new vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new nt},alphaMap:{value:null},alphaMapTransform:{value:new nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new nt}},envmap:{envMap:{value:null},envMapRotation:{value:new nt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new nt},normalScale:{value:new Gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new vt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new nt},alphaTest:{value:0},uvTransform:{value:new nt}},sprite:{diffuse:{value:new vt(16777215)},opacity:{value:1},center:{value:new Gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new nt},alphaMap:{value:null},alphaMapTransform:{value:new nt},alphaTest:{value:0}}},gr={basic:{uniforms:yn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.fog]),vertexShader:tt.meshbasic_vert,fragmentShader:tt.meshbasic_frag},lambert:{uniforms:yn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,Ne.lights,{emissive:{value:new vt(0)},envMapIntensity:{value:1}}]),vertexShader:tt.meshlambert_vert,fragmentShader:tt.meshlambert_frag},phong:{uniforms:yn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,Ne.lights,{emissive:{value:new vt(0)},specular:{value:new vt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:tt.meshphong_vert,fragmentShader:tt.meshphong_frag},standard:{uniforms:yn([Ne.common,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.roughnessmap,Ne.metalnessmap,Ne.fog,Ne.lights,{emissive:{value:new vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag},toon:{uniforms:yn([Ne.common,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.gradientmap,Ne.fog,Ne.lights,{emissive:{value:new vt(0)}}]),vertexShader:tt.meshtoon_vert,fragmentShader:tt.meshtoon_frag},matcap:{uniforms:yn([Ne.common,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,{matcap:{value:null}}]),vertexShader:tt.meshmatcap_vert,fragmentShader:tt.meshmatcap_frag},points:{uniforms:yn([Ne.points,Ne.fog]),vertexShader:tt.points_vert,fragmentShader:tt.points_frag},dashed:{uniforms:yn([Ne.common,Ne.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:tt.linedashed_vert,fragmentShader:tt.linedashed_frag},depth:{uniforms:yn([Ne.common,Ne.displacementmap]),vertexShader:tt.depth_vert,fragmentShader:tt.depth_frag},normal:{uniforms:yn([Ne.common,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,{opacity:{value:1}}]),vertexShader:tt.meshnormal_vert,fragmentShader:tt.meshnormal_frag},sprite:{uniforms:yn([Ne.sprite,Ne.fog]),vertexShader:tt.sprite_vert,fragmentShader:tt.sprite_frag},background:{uniforms:{uvTransform:{value:new nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:tt.background_vert,fragmentShader:tt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new nt}},vertexShader:tt.backgroundCube_vert,fragmentShader:tt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:tt.cube_vert,fragmentShader:tt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:tt.equirect_vert,fragmentShader:tt.equirect_frag},distance:{uniforms:yn([Ne.common,Ne.displacementmap,{referencePosition:{value:new Ae},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:tt.distance_vert,fragmentShader:tt.distance_frag},shadow:{uniforms:yn([Ne.lights,Ne.fog,{color:{value:new vt(0)},opacity:{value:1}}]),vertexShader:tt.shadow_vert,fragmentShader:tt.shadow_frag}};gr.physical={uniforms:yn([gr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new nt},clearcoatNormalScale:{value:new Gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new nt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new nt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new nt},sheen:{value:0},sheenColor:{value:new vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new nt},transmissionSamplerSize:{value:new Gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new nt},attenuationDistance:{value:0},attenuationColor:{value:new vt(0)},specularColor:{value:new vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new nt},anisotropyVector:{value:new Gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new nt}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag};const ns={r:0,b:0,g:0},eS=new bt,xf=new nt;xf.set(-1,0,0,0,1,0,0,0,1);function tS(n,e,t,r,i,o){const s=new vt(0);let a=i===!0?0:1,c,l,u=null,d=0,f=null;function m(E){let w=E.isScene===!0?E.background:null;if(w&&w.isTexture){const y=E.backgroundBlurriness>0;w=e.get(w,y)}return w}function x(E){let w=!1;const y=m(E);y===null?p(s,a):y&&y.isColor&&(p(y,1),w=!0);const D=n.xr.getEnvironmentBlendMode();D==="additive"?t.buffers.color.setClear(0,0,0,1,o):D==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,o),(n.autoClear||w)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function S(E,w){const y=m(w);y&&y.isCubeTexture?(l===void 0&&(l=new yr(new Fo(1,1,1),new Yi({name:"BackgroundCubeMaterial",uniforms:Za(gr.backgroundCube.uniforms),vertexShader:gr.backgroundCube.vertexShader,fragmentShader:gr.backgroundCube.fragmentShader,side:cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(D,b,g){this.matrixWorld.copyPosition(g.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=y,l.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(eS.makeRotationFromEuler(w.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(xf),l.material.toneMapped=pt.getTransfer(y.colorSpace)!==Tt,(u!==y||d!==y.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,u=y,d=y.version,f=n.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new yr(new Jd(2,2),new Yi({name:"BackgroundMaterial",uniforms:Za(gr.background.uniforms),vertexShader:gr.background.vertexShader,fragmentShader:gr.background.fragmentShader,side:yo,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=pt.getTransfer(y.colorSpace)!==Tt,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||d!==y.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=y,d=y.version,f=n.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null))}function p(E,w){E.getRGB(ns,Qd(n)),t.buffers.color.setClear(ns.r,ns.g,ns.b,w,o)}function h(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return s},setClearColor:function(E,w=1){s.set(E),a=w,p(s,a)},getClearAlpha:function(){return a},setClearAlpha:function(E){a=E,p(s,a)},render:x,addToRenderList:S,dispose:h}}function nS(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),r={},i=f(null);let o=i,s=!1;function a(z,K,ie,O,oe){let J=!1;const $=d(z,O,ie,K);o!==$&&(o=$,l(o.object)),J=m(z,O,ie,oe),J&&x(z,O,ie,oe),oe!==null&&e.update(oe,n.ELEMENT_ARRAY_BUFFER),(J||s)&&(s=!1,y(z,K,ie,O),oe!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(oe).buffer))}function c(){return n.createVertexArray()}function l(z){return n.bindVertexArray(z)}function u(z){return n.deleteVertexArray(z)}function d(z,K,ie,O){const oe=O.wireframe===!0;let J=r[K.id];J===void 0&&(J={},r[K.id]=J);const $=z.isInstancedMesh===!0?z.id:0;let ve=J[$];ve===void 0&&(ve={},J[$]=ve);let re=ve[ie.id];re===void 0&&(re={},ve[ie.id]=re);let ue=re[oe];return ue===void 0&&(ue=f(c()),re[oe]=ue),ue}function f(z){const K=[],ie=[],O=[];for(let oe=0;oe<t;oe++)K[oe]=0,ie[oe]=0,O[oe]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:K,enabledAttributes:ie,attributeDivisors:O,object:z,attributes:{},index:null}}function m(z,K,ie,O){const oe=o.attributes,J=K.attributes;let $=0;const ve=ie.getAttributes();for(const re in ve)if(ve[re].location>=0){const me=oe[re];let qe=J[re];if(qe===void 0&&(re==="instanceMatrix"&&z.instanceMatrix&&(qe=z.instanceMatrix),re==="instanceColor"&&z.instanceColor&&(qe=z.instanceColor)),me===void 0||me.attribute!==qe||qe&&me.data!==qe.data)return!0;$++}return o.attributesNum!==$||o.index!==O}function x(z,K,ie,O){const oe={},J=K.attributes;let $=0;const ve=ie.getAttributes();for(const re in ve)if(ve[re].location>=0){let me=J[re];me===void 0&&(re==="instanceMatrix"&&z.instanceMatrix&&(me=z.instanceMatrix),re==="instanceColor"&&z.instanceColor&&(me=z.instanceColor));const qe={};qe.attribute=me,me&&me.data&&(qe.data=me.data),oe[re]=qe,$++}o.attributes=oe,o.attributesNum=$,o.index=O}function S(){const z=o.newAttributes;for(let K=0,ie=z.length;K<ie;K++)z[K]=0}function p(z){h(z,0)}function h(z,K){const ie=o.newAttributes,O=o.enabledAttributes,oe=o.attributeDivisors;ie[z]=1,O[z]===0&&(n.enableVertexAttribArray(z),O[z]=1),oe[z]!==K&&(n.vertexAttribDivisor(z,K),oe[z]=K)}function E(){const z=o.newAttributes,K=o.enabledAttributes;for(let ie=0,O=K.length;ie<O;ie++)K[ie]!==z[ie]&&(n.disableVertexAttribArray(ie),K[ie]=0)}function w(z,K,ie,O,oe,J,$){$===!0?n.vertexAttribIPointer(z,K,ie,oe,J):n.vertexAttribPointer(z,K,ie,O,oe,J)}function y(z,K,ie,O){S();const oe=O.attributes,J=ie.getAttributes(),$=K.defaultAttributeValues;for(const ve in J){const re=J[ve];if(re.location>=0){let ue=oe[ve];if(ue===void 0&&(ve==="instanceMatrix"&&z.instanceMatrix&&(ue=z.instanceMatrix),ve==="instanceColor"&&z.instanceColor&&(ue=z.instanceColor)),ue!==void 0){const me=ue.normalized,qe=ue.itemSize,at=e.get(ue);if(at===void 0)continue;const te=at.buffer,Re=at.type,De=at.bytesPerElement,$e=Re===n.INT||Re===n.UNSIGNED_INT||ue.gpuType===Gs;if(ue.isInterleavedBufferAttribute){const be=ue.data,st=be.isInterleavedBuffer===!0?be.stride:be.itemSize,Nn=ue.offset;if(be.isInstancedInterleavedBuffer||be.isInstancedBufferAttribute){for(let Ke=0;Ke<re.locationSize;Ke++)h(re.location+Ke,be.meshPerAttribute);z.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=be.meshPerAttribute*be.count)}else for(let Ke=0;Ke<re.locationSize;Ke++)p(re.location+Ke);n.bindBuffer(n.ARRAY_BUFFER,te);for(let Ke=0;Ke<re.locationSize;Ke++)w(re.location+Ke,qe/re.locationSize,Re,me,st*De,(Nn+qe/re.locationSize*Ke)*De,$e)}else{if(ue.isInstancedBufferAttribute){for(let be=0;be<re.locationSize;be++)h(re.location+be,ue.meshPerAttribute);z.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ue.meshPerAttribute*ue.count)}else for(let be=0;be<re.locationSize;be++)p(re.location+be);n.bindBuffer(n.ARRAY_BUFFER,te);for(let be=0;be<re.locationSize;be++)w(re.location+be,qe/re.locationSize,Re,me,qe*De,qe/re.locationSize*be*De,$e)}}else if($!==void 0){const me=$[ve];if(me!==void 0)switch(me.length){case 2:n.vertexAttrib2fv(re.location,me);break;case 3:n.vertexAttrib3fv(re.location,me);break;case 4:n.vertexAttrib4fv(re.location,me);break;default:n.vertexAttrib1fv(re.location,me)}}}}E()}function D(){j();for(const z in r){const K=r[z];for(const ie in K){const O=K[ie];for(const oe in O){const J=O[oe];for(const $ in J)u(J[$].object),delete J[$];delete O[oe]}}delete r[z]}}function b(z){if(r[z.id]===void 0)return;const K=r[z.id];for(const ie in K){const O=K[ie];for(const oe in O){const J=O[oe];for(const $ in J)u(J[$].object),delete J[$];delete O[oe]}}delete r[z.id]}function g(z){for(const K in r){const ie=r[K];for(const O in ie){const oe=ie[O];if(oe[z.id]===void 0)continue;const J=oe[z.id];for(const $ in J)u(J[$].object),delete J[$];delete oe[z.id]}}}function M(z){for(const K in r){const ie=r[K],O=z.isInstancedMesh===!0?z.id:0,oe=ie[O];if(oe!==void 0){for(const J in oe){const $=oe[J];for(const ve in $)u($[ve].object),delete $[ve];delete oe[J]}delete ie[O],Object.keys(ie).length===0&&delete r[K]}}}function j(){F(),s=!0,o!==i&&(o=i,l(o.object))}function F(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:j,resetDefaultState:F,dispose:D,releaseStatesOfGeometry:b,releaseStatesOfObject:M,releaseStatesOfProgram:g,initAttributes:S,enableAttribute:p,disableUnusedAttributes:E}}function rS(n,e,t){let r;function i(c){r=c}function o(c,l){n.drawArrays(r,c,l),t.update(l,r,1)}function s(c,l,u){u!==0&&(n.drawArraysInstanced(r,c,l,u),t.update(l,r,u))}function a(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(r,c,0,l,0,u);let f=0;for(let m=0;m<u;m++)f+=l[m];t.update(f,r,1)}this.setMode=i,this.render=o,this.renderInstances=s,this.renderMultiDraw=a}function iS(n,e,t,r){let i;function o(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const g=e.get("EXT_texture_filter_anisotropic");i=n.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function s(g){return!(g!==Gr&&r.convert(g)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(g){const M=g===sn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==_r&&g!==ir&&!M&&r.convert(g)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(g){if(g==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const u=c(l);u!==l&&(We("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&We("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&We("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const m=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),h=n.getParameter(n.MAX_VERTEX_ATTRIBS),E=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),w=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),D=n.getParameter(n.MAX_SAMPLES),b=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:c,textureFormatReadable:s,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:m,maxVertexTextures:x,maxTextureSize:S,maxCubemapSize:p,maxAttributes:h,maxVertexUniforms:E,maxVaryings:w,maxFragmentUniforms:y,maxSamples:D,samples:b}}function oS(n){const e=this;let t=null,r=0,i=!1,o=!1;const s=new Xd,a=new nt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const m=d.length!==0||f||r!==0||i;return i=f,r=d.length,m},this.beginShadows=function(){o=!0,u(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(d,f){t=u(d,f,0)},this.setState=function(d,f,m){const x=d.clippingPlanes,S=d.clipIntersection,p=d.clipShadows,h=n.get(d);if(!i||x===null||x.length===0||o&&!p)o?u(null):l();else{const E=o?0:r,w=E*4;let y=h.clippingState||null;c.value=y,y=u(x,f,w,m);for(let D=0;D!==w;++D)y[D]=t[D];h.clippingState=y,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=E}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=r>0),e.numPlanes=r,e.numIntersection=0}function u(d,f,m,x){const S=d!==null?d.length:0;let p=null;if(S!==0){if(p=c.value,x!==!0||p===null){const h=m+S*4,E=f.matrixWorldInverse;a.getNormalMatrix(E),(p===null||p.length<h)&&(p=new Float32Array(h));for(let w=0,y=m;w!==S;++w,y+=4)s.copy(d[w]).applyMatrix4(E,a),s.normal.toArray(p,y),p[y+3]=s.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,p}}class Tc extends Tr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const r={width:e,height:e,depth:1},i=[r,r,r,r,r,r];this.texture=new Vo(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const r={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Fo(5,5,5),o=new Yi({name:"CubemapFromEquirect",uniforms:Za(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:cn,blending:Mr});o.uniforms.tEquirect.value=t;const s=new yr(i,o),a=t.minFilter;return t.minFilter===Sr&&(t.minFilter=vn),new Zi(1,10,this).update(e,s),t.minFilter=a,s.geometry.dispose(),s.material.dispose(),this}clear(e,t=!0,r=!0,i=!0){const o=e.getRenderTarget();for(let s=0;s<6;s++)e.setRenderTarget(this,s),e.clear(t,r,i);e.setRenderTarget(o)}}const Du=256,sS=3,aS=20,Sf=256,Tf=16,cS=3,lS=new Ae,uS=new vt;let Uu=class Mf{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Zi(1,10,null),this._boxMesh=new yr(new Fo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,r=.1,i=100,o={}){const{size:s=256,position:a=lS}=o,c=this._renderer;this._setSize(s);const l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const d=c.autoClear,f=c.autoClearColor,m=c.autoClearDepth,x=c.autoClearStencil,S=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,S===null&&(e.background=c.getClearColor(uS));const p=new Zi(r,i,u);return p.position.copy(a),p.update(c,e),c.autoClear=d,c.autoClearColor=f,c.autoClearDepth=m,c.autoClearStencil=x,e.background=S,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Du,pf(e))}_fromTexture(e,t){e.mapping===Ni||e.mapping===ni?this._setSize(e.image.length===0?Du:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const r=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(r),r}_allocateTarget(){const e=this._cubeSize,t=Ou(e,!1,!1),r=Math.log2(e)-sS;for(let i=0;i<=r;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,r=this._sourceTarget;return(r===null||r.width!==t||e&&r.depthBuffer===!1)&&(r!==null&&r.dispose(),this._sourceTarget=Ou(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,r){const i=this._boxMesh,o=this._cubeCamera;i.material=r,o.renderTarget=e,o.activeMipmapLevel=t;const s=e.width>>t;e.viewport.set(0,0,s,s),o.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Ni||e.mapping===ni?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Fu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=dS(),this._integrationMaterial=fS());const t=this._cubeSize,r=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;const o=this._integrationMaterial.uniforms;o.envMap.value=this._sourceTarget.texture,o.sourceLod.value=Math.log2(t/Tf);for(let s=0;s<=r;s++){const a=Mf.lodToRoughness(s,r);if(s>r-cS)o.roughness.value=a,this._renderCube(e,s,this._integrationMaterial);else{const c=a>0?Math.log2(t)+.5*Math.log2(6/(Sf*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=c,this._renderCube(e,s,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=pS());const r=this._blurMaterial,i=r.uniforms,o=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=o.texture,this._renderCube(e,0,r),i.envMap.value=e.texture,this._renderCube(o,0,r)}};function Ou(n,e,t){return new Tc(n,{minFilter:Sr,generateMipmaps:e,type:sn,colorSpace:Hs,depthBuffer:t})}function Ho(n,e,t){return new Yi({name:n,uniforms:e,vertexShader:tt.cube_vert,fragmentShader:t,side:cn,blending:Mr,depthTest:!1,depthWrite:!1})}function dS(){return Ho("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Sf}u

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
	`)}function fS(){return Ho("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Tf}},`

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
	`)}function pS(){return Ho("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${aS}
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
	`)}function Fu(){return Ho("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Vu(){return Ho("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function hS(n){let e=new WeakMap,t=new WeakMap,r=null;function i(f,m=!1){return f==null?null:m?s(f):o(f)}function o(f){if(f&&f.isTexture){const m=f.mapping;if(m===Ra||m===ba)if(e.has(f)){const x=e.get(f).texture;return a(x,f.mapping)}else{const x=f.image;if(x&&x.height>0){const S=new Tc(x.height);return S.fromEquirectangularTexture(n,f),e.set(f,S),f.addEventListener("dispose",l),a(S.texture,f.mapping)}else return null}}return f}function s(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const m=f.mapping,x=m===Ra||m===ba,S=m===Ni||m===ni;if(x||S){let p=t.get(f);const h=p!==void 0?p.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==h)return r===null&&(r=new Uu(n)),p=x?r.fromEquirectangular(f,p):r.fromCubemap(f,p),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),p.texture;if(p!==void 0)return p.texture;{const E=f.image;return x&&E&&E.height>0||S&&E&&c(E)?(r===null&&(r=new Uu(n)),p=x?r.fromEquirectangular(f):r.fromCubemap(f),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),f.addEventListener("dispose",u),p.texture):null}}}return f}function a(f,m){return m===Ra?f.mapping=Ni:m===ba&&(f.mapping=ni),f}function c(f){let m=0;const x=6;for(let S=0;S<x;S++)f[S]!==void 0&&m++;return m===x}function l(f){const m=f.target;m.removeEventListener("dispose",l);const x=e.get(m);x!==void 0&&(e.delete(m),x.dispose())}function u(f){const m=f.target;m.removeEventListener("dispose",u);const x=t.get(m);x!==void 0&&(t.delete(m),x.dispose())}function d(){e=new WeakMap,t=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function mS(n){const e={};function t(r){if(e[r]!==void 0)return e[r];const i=n.getExtension(r);return e[r]=i,i}return{has:function(r){return t(r)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(r){const i=t(r);return i===null&&wn("WebGLRenderer: "+r+" extension not supported."),i}}}function gS(n,e,t,r){const i={},o=new WeakMap,s=new FinalizationRegistry(x=>delete i[x]);function a(x){c(x.target)}function c(x){x.index!==null&&e.remove(x.index);for(const p in x.attributes)e.remove(x.attributes[p]);x.removeEventListener("dispose",a),delete i[x.id],s.unregister(x);const S=o.get(x);S&&(e.remove(S),o.delete(x)),r.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function l(x,S){return i[S.id]!==void 0||(S.addEventListener("dispose",a),i[S.id]=new WeakRef(S),s.register(S,S.id,S),t.memory.geometries++),S}function u(x){const S=x.attributes;for(const p in S)e.update(S[p],n.ARRAY_BUFFER)}function d(x){const S=x.index,p=x.attributes.position;let h=0;if(p===void 0)return;const E=S!==null?S.array.length:p.array.length/3-1,w=p.count>=65535?Z_:J_,y=new w(Math.ceil(E/3)*6,1),D=y.array;if(S!==null){const g=S.array;h=S.version;for(let M=0,j=0;M<E;M+=3){const F=g[M+0],z=g[M+1],K=g[M+2];D[j++]=F,D[j++]=z,D[j++]=z,D[j++]=K,D[j++]=K,D[j++]=F}}else{h=p.version;for(let g=0,M=0;g<E;g+=3){const j=g+0,F=g+1,z=g+2;D[M++]=j,D[M++]=F,D[M++]=F,D[M++]=z,D[M++]=z,D[M++]=j}}y.version=h;const b=o.get(x);b&&e.remove(b),o.set(x,y)}function f(x){const S=o.get(x);if(S){const p=x.index;p!==null&&S.version<p.version&&d(x)}else d(x);return o.get(x)}function m(){for(const x in i){const S=i[x].deref();S!==void 0&&c(S)}}return{get:l,update:u,getWireframeAttribute:f,dispose:m}}function _S(n,e,t){let r;function i(d){r=d}let o,s;function a(d){o=d.type,s=d.bytesPerElement}function c(d,f){n.drawElements(r,f,o,d*s),t.update(f,r,1)}function l(d,f,m){m!==0&&(n.drawElementsInstanced(r,f,o,d*s,m),t.update(f,r,m))}function u(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(r,f,0,o,d,0,m);let S=0;for(let p=0;p<m;p++)S+=f[p];t.update(S,r,1)}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function vS(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function r(o,s,a){switch(t.calls++,s){case n.TRIANGLES:t.triangles+=a*(o/3);break;case n.LINES:t.lines+=a*(o/2);break;case n.LINE_STRIP:t.lines+=a*(o-1);break;case n.LINE_LOOP:t.lines+=a*o;break;case n.POINTS:t.points+=a*o;break;default:He("WebGLInfo: Unknown draw mode:",s);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:r}}function xS(n,e,t){const r=new WeakMap,i=new Dt;function o(s,a,c){const l=s.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0;let f=r.get(a);if(f===void 0||f.count!==d){let j=function(){g.dispose(),r.delete(a),a.removeEventListener("dispose",j)};f!==void 0&&f.texture.dispose();const m=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,S=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],h=a.morphAttributes.normal||[],E=a.morphAttributes.color||[];let w=0;m===!0&&(w=1),x===!0&&(w=2),S===!0&&(w=3);let y=a.attributes.position.count*w,D=1;y>e.maxTextureSize&&(D=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);const b=new Float32Array(y*D*4*d),g=new vc(b,y,D,d);g.type=ir,g.needsUpdate=!0;const M=w*4;for(let F=0;F<d;F++){const z=p[F],K=h[F],ie=E[F],O=y*D*4*F;for(let oe=0;oe<z.count;oe++){const J=oe*M;m===!0&&(i.fromBufferAttribute(z,oe),b[O+J+0]=i.x,b[O+J+1]=i.y,b[O+J+2]=i.z,b[O+J+3]=0),x===!0&&(i.fromBufferAttribute(K,oe),b[O+J+4]=i.x,b[O+J+5]=i.y,b[O+J+6]=i.z,b[O+J+7]=0),S===!0&&(i.fromBufferAttribute(ie,oe),b[O+J+8]=i.x,b[O+J+9]=i.y,b[O+J+10]=i.z,b[O+J+11]=ie.itemSize===4?i.w:1)}}f={count:d,texture:g,size:new Gt(y,D)},r.set(a,f),a.addEventListener("dispose",j)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",s.morphTexture,t);else{let m=0;for(let S=0;S<l.length;S++)m+=l[S];const x=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(n,"morphTargetBaseInfluence",x),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:o}}function SS(n,e,t,r,i){let o=new WeakMap;function s(l){const u=i.render.frame,d=l.geometry,f=e.get(l,d);if(o.get(f)!==u&&(e.update(f),o.set(f,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),o.get(l)!==u&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),o.set(l,u))),l.isSkinnedMesh){const m=l.skeleton;o.get(m)!==u&&(m.update(),o.set(m,u))}return f}function a(){o=new WeakMap}function c(l){const u=l.target;u.removeEventListener("dispose",c),r.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:s,dispose:a}}const TS={[ff]:"LINEAR_TONE_MAPPING",[df]:"REINHARD_TONE_MAPPING",[uf]:"CINEON_TONE_MAPPING",[lf]:"ACES_FILMIC_TONE_MAPPING",[cf]:"AGX_TONE_MAPPING",[af]:"NEUTRAL_TONE_MAPPING",[sf]:"CUSTOM_TONE_MAPPING"};function MS(n,e,t,r,i,o){const s=new Tr(e,t,{type:n,depthBuffer:i,stencilBuffer:o,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,c=null,l=null;const u=new pc;u.setAttribute("position",new vs([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new vs([0,2,0,0,2,0],2));const d=new I_({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new yr(u,d),m=new $d(-1,1,1,-1,0,1);let x=null,S=null,p=!1,h,E=null,w=[],y=!1;this.setSize=function(D,b){s.setSize(D,b),a!==null&&a.setSize(D,b),c!==null&&c.setSize(D,b);for(let g=0;g<w.length;g++){const M=w[g];M.setSize&&M.setSize(D,b)}},this.setEffects=function(D){w=D,y=w.length>0&&w[0].isRenderPass===!0;const b=s.width,g=s.height;w.length>0&&a===null&&(a=new Tr(b,g,{type:sn,depthBuffer:!1,stencilBuffer:!1}),c=new Tr(b,g,{type:sn,depthBuffer:!1,stencilBuffer:!1}));const M=i===!0&&w.some(j=>j.needsDepthTexture===!0);M!==(s.depthTexture!==null)&&(M===!0&&l===null&&(l=new Rr(b,g),o===!0&&(l.format=Br,l.type=Ei)),s.dispose(),s.depthTexture=M?l:null,s.resolveDepthBuffer=M,s.storeMultisampledDepthBuffer=M);for(let j=0;j<w.length;j++){const F=w[j];F.setSize&&F.setSize(b,g),M&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(l)}},this.begin=function(D,b){if(p||D.toneMapping===Kn&&w.length===0)return!1;if(E=b,b!==null){const g=b.width,M=b.height;(s.width!==g||s.height!==M)&&this.setSize(g,M)}return y===!1&&D.setRenderTarget(s),h=D.toneMapping,D.toneMapping=Kn,!0},this.hasRenderPass=function(){return y},this.end=function(D,b){D.toneMapping=h,p=!0;let g=s,M=a;for(let j=0;j<w.length;j++){const F=w[j];F.enabled!==!1&&(F.render(D,M,g,b),F.needsSwap!==!1&&(g=M,M=M===a?c:a))}if(x!==D.outputColorSpace||S!==D.toneMapping){x=D.outputColorSpace,S=D.toneMapping,d.defines={},pt.getTransfer(x)===Tt&&(d.defines.SRGB_TRANSFER="");const j=TS[S];j&&(d.defines[j]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=g.texture,D.setRenderTarget(E),D.render(f,m),E=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){s.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}const Ef=new hf,Nf=new Rr(1,1),Af=new hc(1),yf=new vc,Rf=new iv,bf=new Vo,Bu=[],Gu=[],Hu=new Float32Array(16),zu=new Float32Array(9),ku=new Float32Array(4);function to(n,e,t){const r=n[0];if(r<=0||r>0)return n;const i=e*t;let o=Bu[i];if(o===void 0&&(o=new Float32Array(i),Bu[i]=o),e!==0){r.toArray(o,0);for(let s=1,a=0;s!==e;++s)a+=t,n[s].toArray(o,a)}return o}function Qt(n,e){if(n.length!==e.length)return!1;for(let t=0,r=n.length;t<r;t++)if(n[t]!==e[t])return!1;return!0}function en(n,e){for(let t=0,r=e.length;t<r;t++)n[t]=e[t]}function zs(n,e){let t=Gu[e];t===void 0&&(t=new Int32Array(e),Gu[e]=t);for(let r=0;r!==e;++r)t[r]=n.allocateTextureUnit();return t}function ES(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function NS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Qt(t,e))return;n.uniform2fv(this.addr,e),en(t,e)}}function AS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Qt(t,e))return;n.uniform3fv(this.addr,e),en(t,e)}}function yS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Qt(t,e))return;n.uniform4fv(this.addr,e),en(t,e)}}function RS(n,e){const t=this.cache,r=e.elements;if(r===void 0){if(Qt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),en(t,e)}else{if(Qt(t,r))return;ku.set(r),n.uniformMatrix2fv(this.addr,!1,ku),en(t,r)}}function bS(n,e){const t=this.cache,r=e.elements;if(r===void 0){if(Qt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),en(t,e)}else{if(Qt(t,r))return;zu.set(r),n.uniformMatrix3fv(this.addr,!1,zu),en(t,r)}}function CS(n,e){const t=this.cache,r=e.elements;if(r===void 0){if(Qt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),en(t,e)}else{if(Qt(t,r))return;Hu.set(r),n.uniformMatrix4fv(this.addr,!1,Hu),en(t,r)}}function wS(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function LS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Qt(t,e))return;n.uniform2iv(this.addr,e),en(t,e)}}function PS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Qt(t,e))return;n.uniform3iv(this.addr,e),en(t,e)}}function IS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Qt(t,e))return;n.uniform4iv(this.addr,e),en(t,e)}}function DS(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function US(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Qt(t,e))return;n.uniform2uiv(this.addr,e),en(t,e)}}function OS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Qt(t,e))return;n.uniform3uiv(this.addr,e),en(t,e)}}function FS(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Qt(t,e))return;n.uniform4uiv(this.addr,e),en(t,e)}}function ks(n){return n.version===0&&(n.compareFunction=Wd,n.needsUpdate=!0),n}function VS(n,e,t){const r=this.cache,i=t.allocateTextureUnit();r[0]!==i&&(n.uniform1i(this.addr,i),r[0]=i);let o;this.type===n.SAMPLER_2D_SHADOW?o=ks(Nf):o=Ef,t.setTexture2D(e||o,i)}function BS(n,e,t){const r=this.cache,i=t.allocateTextureUnit();r[0]!==i&&(n.uniform1i(this.addr,i),r[0]=i),t.setTexture3D(e||Rf,i)}function GS(n,e,t){const r=this.cache,i=t.allocateTextureUnit();r[0]!==i&&(n.uniform1i(this.addr,i),r[0]=i);let o;this.type===n.SAMPLER_CUBE_SHADOW?o=ks(Af):o=bf,t.setTextureCube(e||o,i)}function HS(n,e,t){const r=this.cache,i=t.allocateTextureUnit();r[0]!==i&&(n.uniform1i(this.addr,i),r[0]=i),t.setTexture2DArray(e||yf,i)}function zS(n){switch(n){case 5126:return ES;case 35664:return NS;case 35665:return AS;case 35666:return yS;case 35674:return RS;case 35675:return bS;case 35676:return CS;case 5124:case 35670:return wS;case 35667:case 35671:return LS;case 35668:case 35672:return PS;case 35669:case 35673:return IS;case 5125:return DS;case 36294:return US;case 36295:return OS;case 36296:return FS;case 35678:case 36198:case 36298:case 36306:case 35682:return VS;case 35679:case 36299:case 36307:return BS;case 35680:case 36300:case 36308:case 36293:return GS;case 36289:case 36303:case 36311:case 36292:return HS}}function kS(n,e){n.uniform1fv(this.addr,e)}function WS(n,e){const t=to(e,this.size,2);n.uniform2fv(this.addr,t)}function XS(n,e){const t=to(e,this.size,3);n.uniform3fv(this.addr,t)}function qS(n,e){const t=to(e,this.size,4);n.uniform4fv(this.addr,t)}function $S(n,e){const t=to(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function KS(n,e){const t=to(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function YS(n,e){const t=to(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function jS(n,e){n.uniform1iv(this.addr,e)}function ZS(n,e){n.uniform2iv(this.addr,e)}function JS(n,e){n.uniform3iv(this.addr,e)}function QS(n,e){n.uniform4iv(this.addr,e)}function eT(n,e){n.uniform1uiv(this.addr,e)}function tT(n,e){n.uniform2uiv(this.addr,e)}function nT(n,e){n.uniform3uiv(this.addr,e)}function rT(n,e){n.uniform4uiv(this.addr,e)}function iT(n,e,t){const r=this.cache,i=e.length,o=zs(t,i);Qt(r,o)||(n.uniform1iv(this.addr,o),en(r,o));let s;this.type===n.SAMPLER_2D_SHADOW?s=ks(Nf):s=Ef;for(let a=0;a!==i;++a)t.setTexture2D(e[a]||s,o[a])}function oT(n,e,t){const r=this.cache,i=e.length,o=zs(t,i);Qt(r,o)||(n.uniform1iv(this.addr,o),en(r,o));for(let s=0;s!==i;++s)t.setTexture3D(e[s]||Rf,o[s])}function sT(n,e,t){const r=this.cache,i=e.length,o=zs(t,i);Qt(r,o)||(n.uniform1iv(this.addr,o),en(r,o));let s;this.type===n.SAMPLER_CUBE_SHADOW?s=ks(Af):s=bf;for(let a=0;a!==i;++a)t.setTextureCube(e[a]||s,o[a])}function aT(n,e,t){const r=this.cache,i=e.length,o=zs(t,i);Qt(r,o)||(n.uniform1iv(this.addr,o),en(r,o));for(let s=0;s!==i;++s)t.setTexture2DArray(e[s]||yf,o[s])}function cT(n){switch(n){case 5126:return kS;case 35664:return WS;case 35665:return XS;case 35666:return qS;case 35674:return $S;case 35675:return KS;case 35676:return YS;case 5124:case 35670:return jS;case 35667:case 35671:return ZS;case 35668:case 35672:return JS;case 35669:case 35673:return QS;case 5125:return eT;case 36294:return tT;case 36295:return nT;case 36296:return rT;case 35678:case 36198:case 36298:case 36306:case 35682:return iT;case 35679:case 36299:case 36307:return oT;case 35680:case 36300:case 36308:case 36293:return sT;case 36289:case 36303:case 36311:case 36292:return aT}}class lT{constructor(e,t,r){this.id=e,this.addr=r,this.cache=[],this.type=t.type,this.setValue=zS(t.type)}}class uT{constructor(e,t,r){this.id=e,this.addr=r,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=cT(t.type)}}class dT{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,r){const i=this.seq;for(let o=0,s=i.length;o!==s;++o){const a=i[o];a.setValue(e,t[a.id],r)}}}const wa=/(\w+)(\])?(\[|\.)?/g;function Wu(n,e){n.seq.push(e),n.map[e.id]=e}function fT(n,e,t){const r=n.name,i=r.length;for(wa.lastIndex=0;;){const o=wa.exec(r),s=wa.lastIndex;let a=o[1];const c=o[2]==="]",l=o[3];if(c&&(a=a|0),l===void 0||l==="["&&s+2===i){Wu(t,l===void 0?new lT(a,n,e):new uT(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new dT(a),Wu(t,d)),t=d}}}class gs{constructor(e,t){this.seq=[],this.map={};const r=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<r;++s){const a=e.getActiveUniform(t,s),c=e.getUniformLocation(t,a.name);fT(a,c,this)}const i=[],o=[];for(const s of this.seq)s.type===e.SAMPLER_2D_SHADOW||s.type===e.SAMPLER_CUBE_SHADOW||s.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(s):o.push(s);i.length>0&&(this.seq=i.concat(o))}setValue(e,t,r,i){const o=this.map[t];o!==void 0&&o.setValue(e,r,i)}setOptional(e,t,r){const i=t[r];i!==void 0&&this.setValue(e,r,i)}static upload(e,t,r,i){for(let o=0,s=t.length;o!==s;++o){const a=t[o],c=r[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,i)}}static seqWithValue(e,t){const r=[];for(let i=0,o=e.length;i!==o;++i){const s=e[i];s.id in t&&r.push(s)}return r}}function Xu(n,e,t){const r=n.createShader(e);return n.shaderSource(r,t),n.compileShader(r),r}const pT=37297;let hT=0;function mT(n,e){const t=n.split(`
`),r=[],i=Math.max(e-6,0),o=Math.min(e+6,t.length);for(let s=i;s<o;s++){const a=s+1;r.push(`${a===e?">":" "} ${a}: ${t[s]}`)}return r.join(`
`)}const qu=new nt;function gT(n){pt._getMatrix(qu,pt.workingColorSpace,n);const e=`mat3( ${qu.elements.map(t=>t.toFixed(4))} )`;switch(pt.getTransfer(n)){case of:return[e,"LinearTransferOETF"];case Tt:return[e,"sRGBTransferOETF"];default:return We("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function $u(n,e,t){const r=n.getShaderParameter(e,n.COMPILE_STATUS),o=(n.getShaderInfoLog(e)||"").trim();if(r&&o==="")return"";const s=/ERROR: 0:(\d+)/.exec(o);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+o+`

`+mT(n.getShaderSource(e),a)}else return o}function _T(n,e){const t=gT(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const vT={[ff]:"Linear",[df]:"Reinhard",[uf]:"Cineon",[lf]:"ACESFilmic",[cf]:"AgX",[af]:"Neutral",[sf]:"Custom"};function xT(n,e){const t=vT[e];return t===void 0?(We("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const rs=new Ae;function ST(){pt.getLuminanceCoefficients(rs);const n=rs.x.toFixed(4),e=rs.y.toFixed(4),t=rs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function TT(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(go).join(`
`)}function MT(n){const e=[];for(const t in n){const r=n[t];r!==!1&&e.push("#define "+t+" "+r)}return e.join(`
`)}function ET(n,e){const t={},r=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){const o=n.getActiveAttrib(e,i),s=o.name;let a=1;o.type===n.FLOAT_MAT2&&(a=2),o.type===n.FLOAT_MAT3&&(a=3),o.type===n.FLOAT_MAT4&&(a=4),t[s]={type:o.type,location:n.getAttribLocation(e,s),locationSize:a}}return t}function go(n){return n!==""}function Ku(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Yu(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const NT=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ja(n){return n.replace(NT,AT)}function AT(n,e){const t=tt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ja(t)}const yT=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ju(n){return n.replace(yT,RT)}function RT(n,e,t,r){let i="";for(let o=parseInt(e);o<parseInt(t);o++)i+=r.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return i}function Zu(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const bT={[xo]:"SHADOWMAP_TYPE_PCF",[Vr]:"SHADOWMAP_TYPE_VSM"};function CT(n){return bT[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const wT={[ni]:"ENVMAP_MODE_REFRACTION"};function LT(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":wT[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const PT={[rv]:"ENVMAP_BLENDING_MULTIPLY",[nv]:"ENVMAP_BLENDING_MIX",[tv]:"ENVMAP_BLENDING_ADD"};function IT(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":PT[n.combine]||"ENVMAP_BLENDING_NONE"}function DT(n,e,t,r){const i=n.getContext(),o=t.defines;let s=t.vertexShader,a=t.fragmentShader;const c=CT(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=LT(t),d=IT(t),f=TT(t),m=MT(o),x=i.createProgram();let S,p,h=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(go).join(`
`),S.length>0&&(S+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(go).join(`
`),p.length>0&&(p+=`
`)):(S=[Zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(go).join(`
`),p=[Zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Kn?"#define TONE_MAPPING":"",t.toneMapping!==Kn?tt.tonemapping_pars_fragment:"",t.toneMapping!==Kn?xT("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",tt.colorspace_pars_fragment,_T("linearToOutputTexel",t.outputColorSpace),ST(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(go).join(`
`)),s=Ja(s),s=Ku(s,t),s=Yu(s,t),a=Ja(a),a=Ku(a,t),a=Yu(a,t),s=ju(s),a=ju(a),t.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,S=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,p=["#define varying in",t.glslVersion===Pu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Pu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const E=h+S+s,w=h+p+a,y=Xu(i,i.VERTEX_SHADER,E),D=Xu(i,i.FRAGMENT_SHADER,w);i.attachShader(x,y),i.attachShader(x,D),t.index0AttributeName!==void 0?i.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(x,0,"position"),i.linkProgram(x);function b(F){if(n.debug.checkShaderErrors){const z=i.getProgramInfoLog(x)||"",K=i.getShaderInfoLog(y)||"",ie=i.getShaderInfoLog(D)||"",O=z.trim(),oe=K.trim(),J=ie.trim();let $=!0,ve=!0;if(i.getProgramParameter(x,i.LINK_STATUS)===!1)if($=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(i,x,y,D);else{const re=$u(i,y,"vertex"),ue=$u(i,D,"fragment");He("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(x,i.VALIDATE_STATUS)+`

Material Name: `+F.name+`
Material Type: `+F.type+`

Program Info Log: `+O+`
`+re+`
`+ue)}else O!==""?We("WebGLProgram: Program Info Log:",O):(oe===""||J==="")&&(ve=!1);ve&&(F.diagnostics={runnable:$,programLog:O,vertexShader:{log:oe,prefix:S},fragmentShader:{log:J,prefix:p}})}i.deleteShader(y),i.deleteShader(D),g=new gs(i,x),M=ET(i,x)}let g;this.getUniforms=function(){return g===void 0&&b(this),g};let M;this.getAttributes=function(){return M===void 0&&b(this),M};let j=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return j===!1&&(j=i.getProgramParameter(x,pT)),j},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=hT++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=y,this.fragmentShader=D,this}let UT=0;class OT{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,r){const i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(r)===!1&&(i.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const r of t)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let r=t.get(e);return r===void 0&&(r=new Set,t.set(e,r)),r}_getShaderStage(e){const t=this.shaderCache;let r=t.get(e);return r===void 0&&(r=new FT(e),t.set(e,r)),r}}class FT{constructor(e){this.id=UT++,this.code=e,this.usedTimes=0}}function VT(n){return n===Fn||n===Ss||n===Ts}function BT(n,e,t,r,i,o){const s=new Q_,a=new OT,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(g){return c.add(g),g===0?"uv":`uv${g}`}function x(g,M,j,F,z,K){const ie=F.fog,O=z.geometry,oe=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?F.environment:null,J=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,$=e.get(g.envMap||oe,J),ve=f[g.type];let re=r.precision;g.precision!==null&&(re=r.getMaxPrecision(g.precision),re!==g.precision&&We("WebGLProgram.getParameters:",g.precision,"not supported, using",re,"instead."));const ue=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,me=ue!==void 0?ue.length:0;let qe=0;O.morphAttributes.position!==void 0&&(qe=1),O.morphAttributes.normal!==void 0&&(qe=2),O.morphAttributes.color!==void 0&&(qe=3);let at,te,Re,De;if(ve){const Ee=gr[ve];at=Ee.vertexShader,te=Ee.fragmentShader}else{at=g.vertexShader,te=g.fragmentShader;const Ee=a.getVertexShaderStage(g),xt=a.getFragmentShaderStage(g);a.update(g,Ee,xt),Re=Ee.id,De=xt.id}const $e=n.getRenderTarget(),be=n.state.buffers.depth.getReversed(),st=z.isInstancedMesh===!0,Nn=z.isBatchedMesh===!0,Ke=!!g.map,Rt=!!g.matcap,Et=!!$,ct=Et&&$.isPMREMTexture===!0,un=!!g.aoMap,Yt=!!g.lightMap,An=!!g.bumpMap&&g.wireframe===!1,Ot=!!g.normalMap,lr=!!g.displacementMap,tn=!!g.emissiveMap,Hn=!!g.metalnessMap,zn=!!g.roughnessMap,kn=g.anisotropy>0,U=g.clearcoat>0,Wn=g.diffuseRoughness>0,wt=g.dispersion>0,Lt=g.retroreflectivity>0,Me=g.iridescence>0,jt=g.sheen>0,Xe=g.transmission>0,Ye=kn&&!!g.anisotropyMap,N=U&&!!g.clearcoatMap,_=U&&!!g.clearcoatNormalMap,G=U&&!!g.clearcoatRoughnessMap,se=Wn&&!!g.diffuseRoughnessMap,ne=Me&&!!g.iridescenceMap,fe=Me&&!!g.iridescenceThicknessMap,Se=jt&&!!g.sheenColorMap,Y=jt&&!!g.sheenRoughnessMap,Z=!!g.specularMap,ge=!!g.specularColorMap,L=!!g.specularIntensityMap,ee=Xe&&!!g.transmissionMap,q=Xe&&!!g.thicknessMap,_e=!!g.gradientMap,de=!!g.alphaMap,pe=g.alphaTest>0,Ge=!!g.alphaHash,et=!!g.extensions;let ce=Kn;g.toneMapped&&($e===null||$e.isXRRenderTarget===!0)&&(ce=n.toneMapping);const ke=ct?$.isCompressedCubeTexture?$.image[0].mipmaps:$.mipmaps:null,Qe={shaderID:ve,shaderType:g.type,shaderName:g.name,vertexShader:at,fragmentShader:te,defines:g.defines,customVertexShaderID:Re,customFragmentShaderID:De,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:re,batching:Nn,batchingColor:Nn&&z._colorsTexture!==null,instancing:st,instancingColor:st&&z.instanceColor!==null,instancingMorph:st&&z.morphTexture!==null,outputColorSpace:$e===null?n.outputColorSpace:$e.isXRRenderTarget===!0?$e.texture.colorSpace:pt.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Ke,matcap:Rt,envMap:Et,envMapMode:Et&&$.mapping,envMapPMREM:ct,envMapMaxLod:ct?ke.length-1:null,envMapSize:ct?ke[0].width:null,aoMap:un,lightMap:Yt,bumpMap:An,normalMap:Ot,displacementMap:lr,emissiveMap:tn,normalMapObjectSpace:Ot&&g.normalMapType===Zd,normalMapTangentSpace:Ot&&g.normalMapType===To,packedNormalMap:Ot&&g.normalMapType===To&&VT(g.normalMap.format),metalnessMap:Hn,roughnessMap:zn,anisotropy:kn,anisotropyMap:Ye,clearcoat:U,clearcoatMap:N,clearcoatNormalMap:_,clearcoatRoughnessMap:G,diffuseRoughness:Wn,diffuseRoughnessMap:se,dispersion:wt,retroreflection:Lt,iridescence:Me,iridescenceMap:ne,iridescenceThicknessMap:fe,sheen:jt,sheenColorMap:Se,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:ge,specularIntensityMap:L,transmission:Xe,transmissionMap:ee,thicknessMap:q,gradientMap:_e,opaque:g.transparent===!1&&g.blending===So&&g.alphaToCoverage===!1,alphaMap:de,alphaTest:pe,alphaHash:Ge,combine:g.combine,mapUv:Ke&&m(g.map.channel),aoMapUv:un&&m(g.aoMap.channel),lightMapUv:Yt&&m(g.lightMap.channel),bumpMapUv:An&&m(g.bumpMap.channel),normalMapUv:Ot&&m(g.normalMap.channel),displacementMapUv:lr&&m(g.displacementMap.channel),emissiveMapUv:tn&&m(g.emissiveMap.channel),metalnessMapUv:Hn&&m(g.metalnessMap.channel),roughnessMapUv:zn&&m(g.roughnessMap.channel),anisotropyMapUv:Ye&&m(g.anisotropyMap.channel),clearcoatMapUv:N&&m(g.clearcoatMap.channel),clearcoatNormalMapUv:_&&m(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&m(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:se&&m(g.diffuseRoughnessMap.channel),iridescenceMapUv:ne&&m(g.iridescenceMap.channel),iridescenceThicknessMapUv:fe&&m(g.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&m(g.sheenColorMap.channel),sheenRoughnessMapUv:Y&&m(g.sheenRoughnessMap.channel),specularMapUv:Z&&m(g.specularMap.channel),specularColorMapUv:ge&&m(g.specularColorMap.channel),specularIntensityMapUv:L&&m(g.specularIntensityMap.channel),transmissionMapUv:ee&&m(g.transmissionMap.channel),thicknessMapUv:q&&m(g.thicknessMap.channel),alphaMapUv:de&&m(g.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Ot||kn),vertexNormals:!!O.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!O.attributes.uv&&(Ke||de),fog:!!ie,useFog:g.fog===!0,fogExp2:!!ie&&ie.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||O.attributes.normal===void 0&&Ot===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:be,skinning:z.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:qe,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:K.filter(Ee=>Ee.texture!==null).length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:g.dithering,shadowMapEnabled:n.shadowMap.enabled&&j.length>0,shadowMapType:n.shadowMap.type,toneMapping:ce,decodeVideoTexture:Ke&&g.map.isVideoTexture===!0&&pt.getTransfer(g.map.colorSpace)===Tt,decodeVideoTextureEmissive:tn&&g.emissiveMap.isVideoTexture===!0&&pt.getTransfer(g.emissiveMap.colorSpace)===Tt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===vr,flipSided:g.side===cn,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:et&&g.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(et&&g.extensions.multiDraw===!0||Nn)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Qe.vertexUv1s=c.has(1),Qe.vertexUv2s=c.has(2),Qe.vertexUv3s=c.has(3),c.clear(),Qe}function S(g){const M=[];if(g.shaderID?M.push(g.shaderID):(M.push(g.customVertexShaderID),M.push(g.customFragmentShaderID)),g.defines!==void 0)for(const j in g.defines)M.push(j),M.push(g.defines[j]);return g.isRawShaderMaterial===!1&&(p(M,g),h(M,g),M.push(n.outputColorSpace)),M.push(g.customProgramCacheKey),M.join()}function p(g,M){g.push(M.precision),g.push(M.outputColorSpace),g.push(M.envMapMode),g.push(M.envMapPMREM),g.push(M.envMapMaxLod),g.push(M.envMapSize),g.push(M.mapUv),g.push(M.alphaMapUv),g.push(M.lightMapUv),g.push(M.aoMapUv),g.push(M.bumpMapUv),g.push(M.normalMapUv),g.push(M.displacementMapUv),g.push(M.emissiveMapUv),g.push(M.metalnessMapUv),g.push(M.roughnessMapUv),g.push(M.anisotropyMapUv),g.push(M.clearcoatMapUv),g.push(M.clearcoatNormalMapUv),g.push(M.clearcoatRoughnessMapUv),g.push(M.diffuseRoughnessMapUv),g.push(M.iridescenceMapUv),g.push(M.iridescenceThicknessMapUv),g.push(M.sheenColorMapUv),g.push(M.sheenRoughnessMapUv),g.push(M.specularMapUv),g.push(M.specularColorMapUv),g.push(M.specularIntensityMapUv),g.push(M.transmissionMapUv),g.push(M.thicknessMapUv),g.push(M.combine),g.push(M.fogExp2),g.push(M.sizeAttenuation),g.push(M.morphTargetsCount),g.push(M.numSunLights),g.push(M.numDirLights),g.push(M.numPointLights),g.push(M.numSpotLights),g.push(M.numSpotLightMaps),g.push(M.numHemiLights),g.push(M.numRectAreaLights),g.push(M.numSunLightShadows),g.push(M.numDirLightShadows),g.push(M.numPointLightShadows),g.push(M.numSpotLightShadows),g.push(M.numSpotLightShadowsWithMaps),g.push(M.numLightProbes),g.push(M.numLightProbeGrids),g.push(M.shadowMapType),g.push(M.toneMapping),g.push(M.numClippingPlanes),g.push(M.numClipIntersection),g.push(M.depthPacking)}function h(g,M){s.disableAll(),M.instancing&&s.enable(0),M.instancingColor&&s.enable(1),M.instancingMorph&&s.enable(2),M.matcap&&s.enable(3),M.envMap&&s.enable(4),M.normalMapObjectSpace&&s.enable(5),M.normalMapTangentSpace&&s.enable(6),M.clearcoat&&s.enable(7),M.iridescence&&s.enable(8),M.alphaTest&&s.enable(9),M.vertexColors&&s.enable(10),M.vertexAlphas&&s.enable(11),M.vertexUv1s&&s.enable(12),M.vertexUv2s&&s.enable(13),M.vertexUv3s&&s.enable(14),M.vertexTangents&&s.enable(15),M.anisotropy&&s.enable(16),M.alphaHash&&s.enable(17),M.batching&&s.enable(18),M.dispersion&&s.enable(19),M.retroreflection&&s.enable(24),M.diffuseRoughness&&s.enable(25),M.batchingColor&&s.enable(20),M.gradientMap&&s.enable(21),M.packedNormalMap&&s.enable(22),M.vertexNormals&&s.enable(23),g.push(s.mask),s.disableAll(),M.fog&&s.enable(0),M.useFog&&s.enable(1),M.flatShading&&s.enable(2),M.logarithmicDepthBuffer&&s.enable(3),M.reversedDepthBuffer&&s.enable(4),M.skinning&&s.enable(5),M.morphTargets&&s.enable(6),M.morphNormals&&s.enable(7),M.morphColors&&s.enable(8),M.premultipliedAlpha&&s.enable(9),M.shadowMapEnabled&&s.enable(10),M.doubleSided&&s.enable(11),M.flipSided&&s.enable(12),M.useDepthPacking&&s.enable(13),M.dithering&&s.enable(14),M.transmission&&s.enable(15),M.sheen&&s.enable(16),M.opaque&&s.enable(17),M.pointsUvs&&s.enable(18),M.decodeVideoTexture&&s.enable(19),M.decodeVideoTextureEmissive&&s.enable(20),M.alphaToCoverage&&s.enable(21),M.numLightProbeGrids>0&&s.enable(22),M.hasPositionAttribute&&s.enable(23),g.push(s.mask)}function E(g){const M=f[g.type];let j;if(M){const F=gr[M];j=q_.clone(F.uniforms)}else j=g.uniforms;return j}function w(g,M){let j=u.get(M);return j!==void 0?++j.usedTimes:(j=new DT(n,M,g,i),l.push(j),u.set(M,j)),j}function y(g){if(--g.usedTimes===0){const M=l.indexOf(g);l[M]=l[l.length-1],l.pop(),u.delete(g.cacheKey),g.destroy()}}function D(g){a.remove(g)}function b(){a.dispose()}return{getParameters:x,getProgramCacheKey:S,getUniforms:E,acquireProgram:w,releaseProgram:y,releaseShaderCache:D,programs:l,dispose:b}}function GT(){let n=new WeakMap;function e(s){return n.has(s)}function t(s){let a=n.get(s);return a===void 0&&(a={},n.set(s,a)),a}function r(s){n.delete(s)}function i(s,a,c){n.get(s)[a]=c}function o(){n=new WeakMap}return{has:e,get:t,remove:r,update:i,dispose:o}}function HT(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Ju(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Qu(){const n=[];let e=0;const t=[],r=[],i=[];function o(){e=0,t.length=0,r.length=0,i.length=0}function s(f){let m=0;return f.isInstancedMesh&&(m+=2),f.isSkinnedMesh&&(m+=1),m}function a(f,m,x,S,p,h){let E=n[e];return E===void 0?(E={id:f.id,object:f,geometry:m,material:x,materialVariant:s(f),groupOrder:S,renderOrder:f.renderOrder,z:p,group:h},n[e]=E):(E.id=f.id,E.object=f,E.geometry=m,E.material=x,E.materialVariant=s(f),E.groupOrder=S,E.renderOrder=f.renderOrder,E.z=p,E.group=h),e++,E}function c(f,m,x,S,p,h,E){E.reversedDepth===!0&&(p=-p);const w=a(f,m,x,S,p,h);x.transmission>0?r.push(w):x.transparent===!0?i.push(w):t.push(w)}function l(f,m,x,S,p,h){const E=a(f,m,x,S,p,h);x.transmission>0?r.unshift(E):x.transparent===!0?i.unshift(E):t.unshift(E)}function u(f,m){t.length>1&&t.sort(f||HT),r.length>1&&r.sort(m||Ju),i.length>1&&i.sort(m||Ju)}function d(){for(let f=e,m=n.length;f<m;f++){const x=n[f];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:r,transparent:i,init:o,push:c,unshift:l,finish:d,sort:u}}function zT(){let n=new WeakMap;function e(r,i){const o=n.get(r);let s;return o===void 0?(s=new Qu,n.set(r,[s])):i>=o.length?(s=new Qu,o.push(s)):s=o[i],s}function t(){n=new WeakMap}return{get:e,dispose:t}}function kT(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new Ae,color:new vt};break;case"SpotLight":t={position:new Ae,direction:new Ae,color:new vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Ae,color:new vt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Ae,skyColor:new vt,groundColor:new vt};break;case"RectAreaLight":t={color:new vt,position:new Ae,halfWidth:new Ae,halfHeight:new Ae};break}return n[e.id]=t,t}}}function WT(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let XT=0;function qT(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function $T(n){const e=new kT,t=WT(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)r.probe.push(new Ae);const i=new Ae,o=new bt,s=new bt;function a(l){let u=0,d=0,f=0;for(let K=0;K<9;K++)r.probe[K].set(0,0,0);let m=0,x=0,S=0,p=0,h=0,E=0,w=0,y=0,D=0,b=0,g=0,M=0,j=0,F=0;l.sort(qT);for(let K=0,ie=l.length;K<ie;K++){const O=l[K],oe=O.color,J=O.intensity,$=O.distance;let ve=null;if(O.shadow&&O.shadow.map&&(O.shadow.map.texture.format===Fn?ve=O.shadow.map.texture:ve=O.shadow.map.depthTexture||O.shadow.map.texture),O.isAmbientLight)u+=oe.r*J,d+=oe.g*J,f+=oe.b*J;else if(O.isLightProbe){for(let re=0;re<9;re++)r.probe[re].addScaledVector(O.sh.coefficients[re],J);F++}else if(O.isSunLight){const re=e.get(O);if(re.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){const ue=O.shadow,me=t.get(O);me.shadowIntensity=ue.intensity,me.shadowBias=ue.bias,me.shadowNormalBias=ue.normalBias,me.shadowRadius=ue.radius,me.shadowMapSize.copy(ue.mapSize).multiply(ue.getFrameExtents()),r.sunShadow[x]=me,r.sunShadowMap[x]=ve;const qe=ue.getViewportCount();for(let at=0;at<qe;at++)r.sunShadowMatrix[S+at]=ue.getMatrix(at),r.sunShadowCascade[S+at]=ue._cascadeData[at];S+=qe,x++}r.sun[m]=re,m++}else if(O.isDirectionalLight){const re=e.get(O);if(re.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){const ue=O.shadow,me=t.get(O);me.shadowIntensity=ue.intensity,me.shadowBias=ue.bias,me.shadowNormalBias=ue.normalBias,me.shadowRadius=ue.radius,me.shadowMapSize=ue.mapSize,r.directionalShadow[p]=me,r.directionalShadowMap[p]=ve,r.directionalShadowMatrix[p]=O.shadow.matrix,D++}r.directional[p]=re,p++}else if(O.isSpotLight){const re=e.get(O);re.position.setFromMatrixPosition(O.matrixWorld),re.color.copy(oe).multiplyScalar(J),re.distance=$,re.coneCos=Math.cos(O.angle),re.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),re.decay=O.decay,r.spot[E]=re;const ue=O.shadow;if(O.map&&(r.spotLightMap[M]=O.map,M++,ue.updateMatrices(O),O.castShadow&&j++),r.spotLightMatrix[E]=ue.matrix,O.castShadow){const me=t.get(O);me.shadowIntensity=ue.intensity,me.shadowBias=ue.bias,me.shadowNormalBias=ue.normalBias,me.shadowRadius=ue.radius,me.shadowMapSize=ue.mapSize,r.spotShadow[E]=me,r.spotShadowMap[E]=ve,g++}E++}else if(O.isRectAreaLight){const re=e.get(O);re.color.copy(oe).multiplyScalar(J),re.halfWidth.set(O.width*.5,0,0),re.halfHeight.set(0,O.height*.5,0),r.rectArea[w]=re,w++}else if(O.isPointLight){const re=e.get(O);if(re.color.copy(O.color).multiplyScalar(O.intensity),re.distance=O.distance,re.decay=O.decay,O.castShadow){const ue=O.shadow,me=t.get(O);me.shadowIntensity=ue.intensity,me.shadowBias=ue.bias,me.shadowNormalBias=ue.normalBias,me.shadowRadius=ue.radius,me.shadowMapSize=ue.mapSize,me.shadowCameraNear=ue.camera.near,me.shadowCameraFar=ue.camera.far,r.pointShadow[h]=me,r.pointShadowMap[h]=ve,r.pointShadowMatrix[h]=O.shadow.matrix,b++}r.point[h]=re,h++}else if(O.isHemisphereLight){const re=e.get(O);re.skyColor.copy(O.color).multiplyScalar(J),re.groundColor.copy(O.groundColor).multiplyScalar(J),r.hemi[y]=re,y++}}w>0&&(n.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=Ne.LTC_FLOAT_1,r.rectAreaLTC2=Ne.LTC_FLOAT_2):(r.rectAreaLTC1=Ne.LTC_HALF_1,r.rectAreaLTC2=Ne.LTC_HALF_2)),r.ambient[0]=u,r.ambient[1]=d,r.ambient[2]=f;const z=r.hash;(z.sunLength!==m||z.directionalLength!==p||z.pointLength!==h||z.spotLength!==E||z.rectAreaLength!==w||z.hemiLength!==y||z.numSunShadows!==x||z.numDirectionalShadows!==D||z.numPointShadows!==b||z.numSpotShadows!==g||z.numSpotMaps!==M||z.numLightProbes!==F)&&(r.sun.length=m,r.directional.length=p,r.spot.length=E,r.rectArea.length=w,r.point.length=h,r.hemi.length=y,r.sunShadow.length=x,r.sunShadowMap.length=x,r.sunShadowMatrix.length=S,r.sunShadowCascade.length=S,r.directionalShadow.length=D,r.directionalShadowMap.length=D,r.directionalShadowMatrix.length=D,r.pointShadow.length=b,r.pointShadowMap.length=b,r.pointShadowMatrix.length=b,r.spotShadow.length=g,r.spotShadowMap.length=g,r.spotLightMatrix.length=g+M-j,r.spotLightMap.length=M,r.numSpotLightShadowsWithMaps=j,r.numLightProbes=F,z.sunLength=m,z.directionalLength=p,z.pointLength=h,z.spotLength=E,z.rectAreaLength=w,z.hemiLength=y,z.numSunShadows=x,z.numDirectionalShadows=D,z.numPointShadows=b,z.numSpotShadows=g,z.numSpotMaps=M,z.numLightProbes=F,r.version=XT++)}function c(l,u){let d=0,f=0,m=0,x=0,S=0,p=0;const h=u.matrixWorldInverse;for(let E=0,w=l.length;E<w;E++){const y=l[E];if(y.isSunLight){const D=r.sun[d];D.direction.setFromMatrixPosition(y.matrixWorld),D.direction.transformDirection(h),d++}else if(y.isDirectionalLight){const D=r.directional[f];D.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),D.direction.sub(i),D.direction.transformDirection(h),f++}else if(y.isSpotLight){const D=r.spot[x];D.position.setFromMatrixPosition(y.matrixWorld),D.position.applyMatrix4(h),D.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),D.direction.sub(i),D.direction.transformDirection(h),x++}else if(y.isRectAreaLight){const D=r.rectArea[S];D.position.setFromMatrixPosition(y.matrixWorld),D.position.applyMatrix4(h),s.identity(),o.copy(y.matrixWorld),o.premultiply(h),s.extractRotation(o),D.halfWidth.set(y.width*.5,0,0),D.halfHeight.set(0,y.height*.5,0),D.halfWidth.applyMatrix4(s),D.halfHeight.applyMatrix4(s),S++}else if(y.isPointLight){const D=r.point[m];D.position.setFromMatrixPosition(y.matrixWorld),D.position.applyMatrix4(h),m++}else if(y.isHemisphereLight){const D=r.hemi[p];D.direction.setFromMatrixPosition(y.matrixWorld),D.direction.transformDirection(h),p++}}}return{setup:a,setupView:c,state:r}}function ed(n){const e=new $T(n),t=[],r=[],i=[];function o(d){u.camera=d,t.length=0,r.length=0,i.length=0}function s(d){d.isLightProbeGrid?i.push(d):t.push(d)}function a(d){r.push(d)}function c(){e.setup(t),i.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function l(d){e.setupView(t,d)}const u={lightsArray:t,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:o,state:u,setupLights:c,setupLightsView:l,pushLight:s,pushShadow:a}}function KT(n){let e=new WeakMap;function t(i,o=0){const s=e.get(i);let a;return s===void 0?(a=new ed(n),e.set(i,[a])):o>=s.length?(a=new ed(n),s.push(a)):a=s[o],a}function r(){e=new WeakMap}return{get:t,dispose:r}}const YT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,jT=`uniform sampler2D shadow_pass;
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
}`,ZT=[new Ae(1,0,0),new Ae(-1,0,0),new Ae(0,1,0),new Ae(0,-1,0),new Ae(0,0,1),new Ae(0,0,-1)],JT=[new Ae(0,-1,0),new Ae(0,-1,0),new Ae(0,0,1),new Ae(0,0,-1),new Ae(0,-1,0),new Ae(0,-1,0)],td=new bt,co=new Ae,La=new Ae;function QT(n,e,t){let r=new Gd;const i=new Gt,o=new Gt,s=new Dt,a=new w_,c=new L_,l={},u=t.maxTextureSize,d={[yo]:cn,[cn]:yo,[vr]:vr},f=new Yi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Gt},radius:{value:4}},vertexShader:YT,fragmentShader:jT}),m=f.clone();m.defines.HORIZONTAL_PASS=1;const x=new pc;x.setAttribute("position",new qd(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const S=new yr(x,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=xo;let h=this.type;this.render=function(b,g,M){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;this.type===P_&&(We("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=xo);const j=n.getRenderTarget(),F=n.getActiveCubeFace(),z=n.getActiveMipmapLevel(),K=n.state;K.setBlending(Mr),K.buffers.depth.getReversed()===!0?K.buffers.color.setClear(0,0,0,0):K.buffers.color.setClear(1,1,1,1),K.buffers.depth.setTest(!0),K.setScissorTest(!1);const ie=h!==this.type;ie&&g.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(oe=>oe.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,oe=b.length;O<oe;O++){const J=b[O],$=J.shadow;if($===void 0){We("WebGLShadowMap:",J,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;i.copy($.mapSize);const ve=$.getFrameExtents();i.multiply(ve),o.copy($.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(o.x=Math.floor(u/ve.x),i.x=o.x*ve.x,$.mapSize.x=o.x),i.y>u&&(o.y=Math.floor(u/ve.y),i.y=o.y*ve.y,$.mapSize.y=o.y));const re=n.state.buffers.depth.getReversed();if($.camera._reversedDepth=re,$.map===null||ie===!0){if($.map!==null&&($.map.depthTexture!==null&&($.map.depthTexture.dispose(),$.map.depthTexture=null),$.map.dispose()),this.type===Vr){if(J.isPointLight){We("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}$.map=new Tr(i.x,i.y,{format:Fn,type:sn,minFilter:vn,magFilter:vn,generateMipmaps:!1}),$.map.texture.name=J.name+".shadowMap",$.map.depthTexture=new Rr(i.x,i.y,ir),$.map.depthTexture.name=J.name+".shadowMapDepth",$.map.depthTexture.format=ji,$.map.depthTexture.compareFunction=null,$.map.depthTexture.minFilter=rr,$.map.depthTexture.magFilter=rr}else J.isPointLight?($.map=new Tc(i.x),$.map.depthTexture=new hc(i.x,Wr)):($.map=new Tr(i.x,i.y),$.map.depthTexture=new Rr(i.x,i.y,Wr)),$.map.depthTexture.name=J.name+".shadowMap",$.map.depthTexture.format=ji,this.type===xo?($.map.depthTexture.compareFunction=re?Ki:Oo,$.map.depthTexture.minFilter=vn,$.map.depthTexture.magFilter=vn):($.map.depthTexture.compareFunction=null,$.map.depthTexture.minFilter=rr,$.map.depthTexture.magFilter=rr);$.camera.updateProjectionMatrix()}$.map.isWebGLCubeRenderTarget!==!0&&($.map.width!==i.x||$.map.height!==i.y)&&$.map.setSize(i.x,i.y);const ue=$.map.isWebGLCubeRenderTarget?6:$.getViewportCount();J.isPointLight!==!0&&$.updateMatrices(J,M);const me=($.camera.layers.mask&4294967294)!==0?$.camera.layers:M.layers;for(let qe=0;qe<ue;qe++){const at=$.getCamera(qe);if(J.isPointLight){const te=$.camera,Re=$.matrix,De=J.distance||te.far;De!==te.far&&(te.far=De,te.updateProjectionMatrix()),co.setFromMatrixPosition(J.matrixWorld),te.position.copy(co),La.copy(te.position),La.add(ZT[qe]),te.up.copy(JT[qe]),te.lookAt(La),te.updateMatrixWorld(),Re.makeTranslation(-co.x,-co.y,-co.z),td.multiplyMatrices(te.projectionMatrix,te.matrixWorldInverse),$._frustum.setFromProjectionMatrix(td,te.coordinateSystem,te.reversedDepth)}if($.map.isWebGLCubeRenderTarget)n.setRenderTarget($.map,qe),n.clear();else{qe===0&&(n.setRenderTarget($.map),n.clear());const te=$.getViewport(qe);s.set(o.x*te.x,o.y*te.y,o.x*te.z,o.y*te.w),K.viewport(s)}r=$.getFrustum(qe),y(g,M,at,J,me,this.type)}$.isPointLightShadow!==!0&&this.type===Vr&&E($,M),$.needsUpdate=!1}h=this.type,p.needsUpdate=!1,n.setRenderTarget(j,F,z)};function E(b,g){const M=e.update(S);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,m.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),b.mapPass===null?b.mapPass=new Tr(i.x,i.y,{format:Fn,type:sn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),f.uniforms.shadow_pass.value=b.map.depthTexture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(g,null,M,f,S,null),m.uniforms.shadow_pass.value=b.mapPass.texture,m.uniforms.resolution.value.set(b.map.width,b.map.height),m.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(g,null,M,m,S,null)}function w(b,g,M,j){let F=null;const z=M.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(z!==void 0)F=z;else if(F=M.isPointLight===!0?c:a,n.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){const K=F.uuid,ie=g.uuid;let O=l[K];O===void 0&&(O={},l[K]=O);let oe=O[ie];oe===void 0&&(oe=F.clone(),O[ie]=oe,g.addEventListener("dispose",D)),F=oe}if(F.visible=g.visible,F.wireframe=g.wireframe,j===Vr?F.side=g.shadowSide!==null?g.shadowSide:g.side:F.side=g.shadowSide!==null?g.shadowSide:d[g.side],F.alphaMap=g.alphaMap,F.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,F.map=g.map,F.clipShadows=g.clipShadows,F.clippingPlanes=g.clippingPlanes,F.clipIntersection=g.clipIntersection,F.displacementMap=g.displacementMap,F.displacementScale=g.displacementScale,F.displacementBias=g.displacementBias,F.wireframeLinewidth=g.wireframeLinewidth,F.linewidth=g.linewidth,M.isPointLight===!0&&F.isMeshDistanceMaterial===!0){const K=n.properties.get(F);K.light=M}return F}function y(b,g,M,j,F,z){if(b.visible===!1)return;if(b.layers.test(F)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&z===Vr)&&(!b.frustumCulled||b.intersectsFrustum(r))){b.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,b.matrixWorld);const O=e.update(b),oe=b.material;if(Array.isArray(oe)){const J=O.groups;for(let $=0,ve=J.length;$<ve;$++){const re=J[$],ue=oe[re.materialIndex];if(ue&&ue.visible){const me=w(b,ue,j,z);b.onBeforeShadow(n,b,g,M,O,me,re),n.renderBufferDirect(M,null,O,me,b,re),b.onAfterShadow(n,b,g,M,O,me,re)}}}else if(oe.visible){const J=w(b,oe,j,z);b.onBeforeShadow(n,b,g,M,O,J,null),n.renderBufferDirect(M,null,O,J,b,null),b.onAfterShadow(n,b,g,M,O,J,null)}}const ie=b.children;for(let O=0,oe=ie.length;O<oe;O++)y(ie[O],g,M,j,F,z)}function D(b){b.target.removeEventListener("dispose",D);for(const M in l){const j=l[M],F=b.target.uuid;F in j&&(j[F].dispose(),delete j[F])}}}function eM(n,e){function t(){let L=!1;const ee=new Dt;let q=null;const _e=new Dt(0,0,0,0);return{setMask:function(de){q!==de&&!L&&(n.colorMask(de,de,de,de),q=de)},setLocked:function(de){L=de},setClear:function(de,pe,Ge,et,ce){ce===!0&&(de*=et,pe*=et,Ge*=et),ee.set(de,pe,Ge,et),_e.equals(ee)===!1&&(n.clearColor(de,pe,Ge,et),_e.copy(ee))},reset:function(){L=!1,q=null,_e.set(-1,0,0,0)}}}function r(){let L=!1,ee=!1,q=null,_e=null,de=null;return{setReversed:function(pe){if(ee!==pe){const Ge=e.get("EXT_clip_control");pe?Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.ZERO_TO_ONE_EXT):Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.NEGATIVE_ONE_TO_ONE_EXT),ee=pe;const et=de;de=null,this.setClear(et)}},getReversed:function(){return ee},setTest:function(pe){pe?be(n.DEPTH_TEST):st(n.DEPTH_TEST)},setMask:function(pe){q!==pe&&!L&&(n.depthMask(pe),q=pe)},setFunc:function(pe){if(ee&&(pe=ov[pe]),_e!==pe){switch(pe){case z_:n.depthFunc(n.NEVER);break;case H_:n.depthFunc(n.ALWAYS);break;case G_:n.depthFunc(n.LESS);break;case jl:n.depthFunc(n.LEQUAL);break;case B_:n.depthFunc(n.EQUAL);break;case V_:n.depthFunc(n.GEQUAL);break;case F_:n.depthFunc(n.GREATER);break;case O_:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}_e=pe}},setLocked:function(pe){L=pe},setClear:function(pe){de!==pe&&(de=pe,ee&&(pe=1-pe),n.clearDepth(pe))},reset:function(){L=!1,q=null,_e=null,de=null,ee=!1}}}function i(){let L=!1,ee=null,q=null,_e=null,de=null,pe=null,Ge=null,et=null,ce=null;return{setTest:function(ke){L||(ke?be(n.STENCIL_TEST):st(n.STENCIL_TEST))},setMask:function(ke){ee!==ke&&!L&&(n.stencilMask(ke),ee=ke)},setFunc:function(ke,Qe,Ee){(q!==ke||_e!==Qe||de!==Ee)&&(n.stencilFunc(ke,Qe,Ee),q=ke,_e=Qe,de=Ee)},setOp:function(ke,Qe,Ee){(pe!==ke||Ge!==Qe||et!==Ee)&&(n.stencilOp(ke,Qe,Ee),pe=ke,Ge=Qe,et=Ee)},setLocked:function(ke){L=ke},setClear:function(ke){ce!==ke&&(n.clearStencil(ke),ce=ke)},reset:function(){L=!1,ee=null,q=null,_e=null,de=null,pe=null,Ge=null,et=null,ce=null}}}const o=new t,s=new r,a=new i;let c={};const l=new WeakMap;let u={},d={},f={},m=new WeakMap,x=[],S=null,p=!1,h=null,E=null,w=null,y=null,D=null,b=null,g=null,M=new vt(0,0,0),j=0,F=!1,z=null,K=null,ie=null,O=null,oe=null;const J=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,ve=0;const re=n.getParameter(n.VERSION);re.indexOf("WebGL")!==-1?(ve=parseFloat(/^WebGL (\d)/.exec(re)[1]),$=ve>=1):re.indexOf("OpenGL ES")!==-1&&(ve=parseFloat(/^OpenGL ES (\d)/.exec(re)[1]),$=ve>=2);let ue=null,me={};const qe=n.getParameter(n.SCISSOR_BOX),at=n.getParameter(n.VIEWPORT),te=new Dt().fromArray(qe),Re=new Dt().fromArray(at);function De(L,ee,q,_e){const de=new Uint8Array(4),pe=n.createTexture();n.bindTexture(L,pe),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ge=0;Ge<q;Ge++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(ee,0,n.RGBA,1,1,_e,0,n.RGBA,n.UNSIGNED_BYTE,de):n.texImage2D(ee+Ge,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,de);return pe}const $e={};$e[n.TEXTURE_2D]=De(n.TEXTURE_2D,n.TEXTURE_2D,1),$e[n.TEXTURE_CUBE_MAP]=De(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),$e[n.TEXTURE_2D_ARRAY]=De(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),$e[n.TEXTURE_3D]=De(n.TEXTURE_3D,n.TEXTURE_3D,1,1),o.setClear(0,0,0,1),s.setClear(1),a.setClear(0),be(n.DEPTH_TEST),s.setFunc(jl),An(!1),Ot(Zl),be(n.CULL_FACE),un(Mr);function be(L){u[L]!==!0&&(n.enable(L),u[L]=!0)}function st(L){u[L]!==!1&&(n.disable(L),u[L]=!1)}function Nn(L,ee){return f[L]!==ee?(n.bindFramebuffer(L,ee),f[L]=ee,L===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ee),L===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ke(L,ee){let q=x,_e=!1;if(L){q=m.get(ee),q===void 0&&(q=[],m.set(ee,q));const de=L.textures;if(q.length!==de.length||q[0]!==n.COLOR_ATTACHMENT0){for(let pe=0,Ge=de.length;pe<Ge;pe++)q[pe]=n.COLOR_ATTACHMENT0+pe;q.length=de.length,_e=!0}}else q[0]!==n.BACK&&(q[0]=n.BACK,_e=!0);_e&&n.drawBuffers(q)}function Rt(L){return S!==L?(n.useProgram(L),S=L,!0):!1}const Et={[Gi]:n.FUNC_ADD,[u_]:n.FUNC_SUBTRACT,[l_]:n.FUNC_REVERSE_SUBTRACT};Et[sv]=n.MIN,Et[av]=n.MAX;const ct={[E_]:n.ZERO,[M_]:n.ONE,[T_]:n.SRC_COLOR,[zd]:n.SRC_ALPHA,[S_]:n.SRC_ALPHA_SATURATE,[x_]:n.DST_COLOR,[v_]:n.DST_ALPHA,[__]:n.ONE_MINUS_SRC_COLOR,[Hd]:n.ONE_MINUS_SRC_ALPHA,[g_]:n.ONE_MINUS_DST_COLOR,[m_]:n.ONE_MINUS_DST_ALPHA,[h_]:n.CONSTANT_COLOR,[p_]:n.ONE_MINUS_CONSTANT_COLOR,[f_]:n.CONSTANT_ALPHA,[d_]:n.ONE_MINUS_CONSTANT_ALPHA};function un(L,ee,q,_e,de,pe,Ge,et,ce,ke){if(L===Mr){p===!0&&(st(n.BLEND),p=!1);return}if(p===!1&&(be(n.BLEND),p=!0),L!==X_){if(L!==h||ke!==F){if((E!==Gi||D!==Gi)&&(n.blendEquation(n.FUNC_ADD),E=Gi,D=Gi),ke)switch(L){case So:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case eu:n.blendFunc(n.ONE,n.ONE);break;case Ql:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Jl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:He("WebGLState: Invalid blending: ",L);break}else switch(L){case So:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case eu:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ql:He("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Jl:He("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:He("WebGLState: Invalid blending: ",L);break}w=null,y=null,b=null,g=null,M.set(0,0,0),j=0,h=L,F=ke}return}de=de||ee,pe=pe||q,Ge=Ge||_e,(ee!==E||de!==D)&&(n.blendEquationSeparate(Et[ee],Et[de]),E=ee,D=de),(q!==w||_e!==y||pe!==b||Ge!==g)&&(n.blendFuncSeparate(ct[q],ct[_e],ct[pe],ct[Ge]),w=q,y=_e,b=pe,g=Ge),(et.equals(M)===!1||ce!==j)&&(n.blendColor(et.r,et.g,et.b,ce),M.copy(et),j=ce),h=L,F=!1}function Yt(L,ee){L.side===vr?st(n.CULL_FACE):be(n.CULL_FACE);let q=L.side===cn;ee&&(q=!q),An(q),L.blending===So&&L.transparent===!1?un(Mr):un(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),s.setFunc(L.depthFunc),s.setTest(L.depthTest),s.setMask(L.depthWrite),o.setMask(L.colorWrite);const _e=L.stencilWrite;a.setTest(_e),_e&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),tn(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?be(n.SAMPLE_ALPHA_TO_COVERAGE):st(n.SAMPLE_ALPHA_TO_COVERAGE)}function An(L){z!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),z=L)}function Ot(L){L!==k_?(be(n.CULL_FACE),L!==K&&(L===Zl?n.cullFace(n.BACK):L===W_?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):st(n.CULL_FACE),K=L}function lr(L){L!==ie&&($&&n.lineWidth(L),ie=L)}function tn(L,ee,q){L?(be(n.POLYGON_OFFSET_FILL),(O!==ee||oe!==q)&&(O=ee,oe=q,s.getReversed()&&(ee=-ee,q=-q),n.polygonOffset(ee,q))):st(n.POLYGON_OFFSET_FILL)}function Hn(L){L?be(n.SCISSOR_TEST):st(n.SCISSOR_TEST)}function zn(L){L===void 0&&(L=n.TEXTURE0+J-1),ue!==L&&(n.activeTexture(L),ue=L)}function kn(L,ee,q){q===void 0&&(ue===null?q=n.TEXTURE0+J-1:q=ue);let _e=me[q];_e===void 0&&(_e={type:void 0,texture:void 0},me[q]=_e),(_e.type!==L||_e.texture!==ee)&&(ue!==q&&(n.activeTexture(q),ue=q),n.bindTexture(L,ee||$e[L]),_e.type=L,_e.texture=ee)}function U(){const L=me[ue];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Wn(){try{n.compressedTexImage2D(...arguments)}catch(L){He("WebGLState:",L)}}function wt(){try{n.compressedTexImage3D(...arguments)}catch(L){He("WebGLState:",L)}}function Lt(){try{n.texSubImage2D(...arguments)}catch(L){He("WebGLState:",L)}}function Me(){try{n.texSubImage3D(...arguments)}catch(L){He("WebGLState:",L)}}function jt(){try{n.compressedTexSubImage2D(...arguments)}catch(L){He("WebGLState:",L)}}function Xe(){try{n.compressedTexSubImage3D(...arguments)}catch(L){He("WebGLState:",L)}}function Ye(){try{n.texStorage2D(...arguments)}catch(L){He("WebGLState:",L)}}function N(){try{n.texStorage3D(...arguments)}catch(L){He("WebGLState:",L)}}function _(){try{n.texImage2D(...arguments)}catch(L){He("WebGLState:",L)}}function G(){try{n.texImage3D(...arguments)}catch(L){He("WebGLState:",L)}}function se(L){return d[L]!==void 0?d[L]:n.getParameter(L)}function ne(L,ee){d[L]!==ee&&(n.pixelStorei(L,ee),d[L]=ee)}function fe(L){te.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),te.copy(L))}function Se(L){Re.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),Re.copy(L))}function Y(L,ee){let q=l.get(ee);q===void 0&&(q=new WeakMap,l.set(ee,q));let _e=q.get(L);_e===void 0&&(_e=n.getUniformBlockIndex(ee,L.name),n.uniformBlockBinding(ee,_e,_e),q.set(L,_e))}function Z(L,ee,q){const de=l.get(ee).get(L);c[de]!==q&&(n.bindBufferBase(n.UNIFORM_BUFFER,de,q),c[de]=q)}function ge(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),s.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},ue=null,me={},f={},c={},m=new WeakMap,x=[],S=null,p=!1,h=null,E=null,w=null,y=null,D=null,b=null,g=null,M=new vt(0,0,0),j=0,F=!1,z=null,K=null,ie=null,O=null,oe=null,te.set(0,0,n.canvas.width,n.canvas.height),Re.set(0,0,n.canvas.width,n.canvas.height),o.reset(),s.reset(),a.reset()}return{buffers:{color:o,depth:s,stencil:a},enable:be,disable:st,bindFramebuffer:Nn,drawBuffers:Ke,useProgram:Rt,setBlending:un,setMaterial:Yt,setFlipSided:An,setCullFace:Ot,setLineWidth:lr,setPolygonOffset:tn,setScissorTest:Hn,activeTexture:zn,bindTexture:kn,unbindTexture:U,compressedTexImage2D:Wn,compressedTexImage3D:wt,texImage2D:_,texImage3D:G,pixelStorei:ne,getParameter:se,updateUBOMapping:Y,uniformBlockBinding:Z,texStorage2D:Ye,texStorage3D:N,texSubImage2D:Lt,texSubImage3D:Me,compressedTexSubImage2D:jt,compressedTexSubImage3D:Xe,scissor:fe,viewport:Se,reset:ge}}function tM(n,e,t,r,i,o,s){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Gt,u=new WeakMap,d=new Set;let f;const m=new WeakMap,x=new Set,S=new FinalizationRegistry(N=>x.delete(N));let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(N,_){return p?new OffscreenCanvas(N,_):ev("canvas")}function E(N,_,G){let se=1;const ne=Ye(N);if((ne.width>G||ne.height>G)&&(se=G/Math.max(ne.width,ne.height)),se<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){const fe=Math.floor(se*ne.width),Se=Math.floor(se*ne.height);f===void 0&&(f=h(fe,Se));const Y=_?h(fe,Se):f;return Y.width=fe,Y.height=Se,Y.getContext("2d").drawImage(N,0,0,fe,Se),We("WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+fe+"x"+Se+")."),Y}else return"data"in N&&We("WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),N;return N}function w(N){return N.generateMipmaps}function y(N){n.generateMipmap(N)}function D(N){return N.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?n.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(N,_,G,se,ne,fe=!1){if(N!==null){if(n[N]!==void 0)return n[N];We("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let Se;se&&(Se=e.get("EXT_texture_norm16"),Se||We("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=_;if(_===n.RED&&(G===n.FLOAT&&(Y=n.R32F),G===n.HALF_FLOAT&&(Y=n.R16F),G===n.UNSIGNED_BYTE&&(Y=n.R8),G===n.UNSIGNED_SHORT&&Se&&(Y=Se.R16_EXT),G===n.SHORT&&Se&&(Y=Se.R16_SNORM_EXT)),_===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.R8UI),G===n.UNSIGNED_SHORT&&(Y=n.R16UI),G===n.UNSIGNED_INT&&(Y=n.R32UI),G===n.BYTE&&(Y=n.R8I),G===n.SHORT&&(Y=n.R16I),G===n.INT&&(Y=n.R32I)),_===n.RG&&(G===n.FLOAT&&(Y=n.RG32F),G===n.HALF_FLOAT&&(Y=n.RG16F),G===n.UNSIGNED_BYTE&&(Y=n.RG8),G===n.UNSIGNED_SHORT&&Se&&(Y=Se.RG16_EXT),G===n.SHORT&&Se&&(Y=Se.RG16_SNORM_EXT)),_===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.RG8UI),G===n.UNSIGNED_SHORT&&(Y=n.RG16UI),G===n.UNSIGNED_INT&&(Y=n.RG32UI),G===n.BYTE&&(Y=n.RG8I),G===n.SHORT&&(Y=n.RG16I),G===n.INT&&(Y=n.RG32I)),_===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),G===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),G===n.UNSIGNED_INT&&(Y=n.RGB32UI),G===n.BYTE&&(Y=n.RGB8I),G===n.SHORT&&(Y=n.RGB16I),G===n.INT&&(Y=n.RGB32I)),_===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),G===n.UNSIGNED_INT&&(Y=n.RGBA32UI),G===n.BYTE&&(Y=n.RGBA8I),G===n.SHORT&&(Y=n.RGBA16I),G===n.INT&&(Y=n.RGBA32I)),_===n.RGB&&(G===n.UNSIGNED_SHORT&&Se&&(Y=Se.RGB16_EXT),G===n.SHORT&&Se&&(Y=Se.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(Y=n.R11F_G11F_B10F)),_===n.RGBA){const Z=fe?of:pt.getTransfer(ne);G===n.FLOAT&&(Y=n.RGBA32F),G===n.HALF_FLOAT&&(Y=n.RGBA16F),G===n.UNSIGNED_BYTE&&(Y=Z===Tt?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&Se&&(Y=Se.RGBA16_EXT),G===n.SHORT&&Se&&(Y=Se.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function g(N,_){let G;return N?_===null||_===Wr||_===Ei?G=n.DEPTH24_STENCIL8:_===ir?G=n.DEPTH32F_STENCIL8:_===xs&&(G=n.DEPTH24_STENCIL8,We("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===Wr||_===Ei?G=n.DEPTH_COMPONENT24:_===ir?G=n.DEPTH_COMPONENT32F:_===xs&&(G=n.DEPTH_COMPONENT16),G}function M(N,_){return w(N)===!0||N.isFramebufferTexture&&N.minFilter!==rr&&N.minFilter!==vn?Math.log2(Math.max(_.width,_.height))+1:N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?_.mipmaps.length:1}function j(N){const _=new WeakRef(N);r.get(N).__ref=_,x.add(_),S.register(N,_,_)}function F(N){const _=r.get(N).__ref;_!==void 0&&(x.delete(_),S.unregister(_))}function z(N){ie(N.target)}function K(N){O(N.target)}function ie(N){N.removeEventListener("dispose",z),F(N),J(N),N.isVideoTexture&&u.delete(N),N.isHTMLTexture&&d.delete(N)}function O(N){N.removeEventListener("dispose",K),F(N),ve(N)}function oe(){for(const N of x){const _=N.deref();_!==void 0&&(_.isRenderTarget===!0?O(_):ie(_))}x.clear(),d.clear()}function J(N){const _=r.get(N);if(_.__webglInit===void 0)return;const G=N.source,se=m.get(G);if(se){const ne=se[_.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&$(N),Object.keys(se).length===0&&m.delete(G)}r.remove(N)}function $(N){const _=r.get(N);n.deleteTexture(_.__webglTexture);const G=N.source,se=m.get(G);delete se[_.__cacheKey],s.memory.textures--}function ve(N){const _=r.get(N);_.__depthDisposeCallback&&_.__depthDisposeCallback();const G=N.depthTexture;if(G&&G.renderTarget===N&&ie(G),N.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(_.__webglFramebuffer[ne]))for(let fe=0;fe<_.__webglFramebuffer[ne].length;fe++)n.deleteFramebuffer(_.__webglFramebuffer[ne][fe]);else n.deleteFramebuffer(_.__webglFramebuffer[ne]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[ne])}else{if(Array.isArray(_.__webglFramebuffer))for(let ne=0;ne<_.__webglFramebuffer.length;ne++)n.deleteFramebuffer(_.__webglFramebuffer[ne]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let ne=0;ne<_.__webglColorRenderbuffer.length;ne++)_.__webglColorRenderbuffer[ne]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[ne]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}const se=N.textures;for(let ne=0,fe=se.length;ne<fe;ne++){const Se=r.get(se[ne]);Se.__webglTexture&&(n.deleteTexture(Se.__webglTexture),s.memory.textures--),r.remove(se[ne])}r.remove(N)}let re=0;function ue(){re=0}function me(){return re}function qe(N){re=N}function at(){const N=re;return N>=i.maxTextures&&We("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+i.maxTextures),re+=1,N}function te(N){const _=[];return _.push(N.wrapS),_.push(N.wrapT),_.push(N.wrapR||0),_.push(N.magFilter),_.push(N.minFilter),_.push(N.anisotropy),_.push(N.internalFormat),_.push(N.format),_.push(N.type),_.push(N.generateMipmaps),_.push(N.mipmapsAutoUpdate),_.push(N.premultiplyAlpha),_.push(N.flipY),_.push(N.unpackAlignment),_.push(N.colorSpace),_.join()}function Re(N,_){const G=r.get(N);if(N.isVideoTexture&&jt(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&G.__version!==N.version){const se=N.image;if(se===null)We("WebGLRenderer: Texture marked for update but no image data found.");else if(se.complete===!1)We("WebGLRenderer: Texture marked for update but image is incomplete");else{Yt(G,N,_);return}}else N.isExternalTexture&&(G.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+_)}function De(N,_){const G=r.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&G.__version!==N.version){Yt(G,N,_);return}else N.isExternalTexture&&(G.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+_)}function $e(N,_){const G=r.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&G.__version!==N.version){Yt(G,N,_);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+_)}function be(N,_){const G=r.get(N);if(N.version>0&&G.__version!==N.version){An(G,N,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+_)}const st={[A_]:n.REPEAT,[Ro]:n.CLAMP_TO_EDGE,[N_]:n.MIRRORED_REPEAT},Nn={[rr]:n.NEAREST,[y_]:n.NEAREST_MIPMAP_NEAREST,[ts]:n.NEAREST_MIPMAP_LINEAR,[vn]:n.LINEAR,[Sa]:n.LINEAR_MIPMAP_NEAREST,[Sr]:n.LINEAR_MIPMAP_LINEAR},Ke={[C_]:n.NEVER,[Wd]:n.ALWAYS,[kd]:n.LESS,[Oo]:n.LEQUAL,[b_]:n.EQUAL,[Ki]:n.GEQUAL,[ja]:n.GREATER,[R_]:n.NOTEQUAL};function Rt(N,_){if(_.type===ir&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===vn||_.magFilter===Sa||_.magFilter===ts||_.magFilter===Sr||_.minFilter===vn||_.minFilter===Sa||_.minFilter===ts||_.minFilter===Sr)&&We("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(N,n.TEXTURE_WRAP_S,st[_.wrapS]),n.texParameteri(N,n.TEXTURE_WRAP_T,st[_.wrapT]),(N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY)&&n.texParameteri(N,n.TEXTURE_WRAP_R,st[_.wrapR]),n.texParameteri(N,n.TEXTURE_MAG_FILTER,Nn[_.magFilter]),n.texParameteri(N,n.TEXTURE_MIN_FILTER,Nn[_.minFilter]),_.compareFunction&&(n.texParameteri(N,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(N,n.TEXTURE_COMPARE_FUNC,Ke[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===rr||_.minFilter!==ts&&_.minFilter!==Sr||_.type===ir&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||r.get(_).__currentAnisotropy){const G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(N,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,i.getMaxAnisotropy())),r.get(_).__currentAnisotropy=_.anisotropy}}}function Et(N,_){let G=!1;N.__webglInit===void 0&&(N.__webglInit=!0,_.addEventListener("dispose",z),j(_));const se=_.source;let ne=m.get(se);ne===void 0&&(ne={},m.set(se,ne));const fe=te(_);if(fe!==N.__cacheKey){ne[fe]===void 0&&(ne[fe]={texture:n.createTexture(),usedTimes:0},s.memory.textures++,G=!0),ne[fe].usedTimes++;const Se=ne[N.__cacheKey];Se!==void 0&&(ne[N.__cacheKey].usedTimes--,Se.usedTimes===0&&$(_)),N.__cacheKey=fe,N.__webglTexture=ne[fe].texture}return G}function ct(N,_,G){return Math.floor(Math.floor(N/G)/_)}function un(N,_,G,se){const fe=N.updateRanges;if(fe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,G,se,_.data);else{fe.sort((L,ee)=>L.start-ee.start);let Se=0;for(let L=1;L<fe.length;L++){const ee=fe[Se],q=fe[L],_e=ee.start+ee.count,de=ct(q.start,_.width,4),pe=ct(ee.start,_.width,4);q.start<=_e+1&&de===pe&&ct(q.start+q.count-1,_.width,4)===de?ee.count=Math.max(ee.count,q.start+q.count-ee.start):(++Se,fe[Se]=q)}fe.length=Se+1;const Y=t.getParameter(n.UNPACK_ROW_LENGTH),Z=t.getParameter(n.UNPACK_SKIP_PIXELS),ge=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let L=0,ee=fe.length;L<ee;L++){const q=fe[L],_e=Math.floor(q.start/4),de=Math.ceil(q.count/4),pe=_e%_.width,Ge=Math.floor(_e/_.width),et=de,ce=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ge),t.texSubImage2D(n.TEXTURE_2D,0,pe,Ge,et,ce,G,se,_.data)}N.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Y),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(n.UNPACK_SKIP_ROWS,ge)}}function Yt(N,_,G){let se=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(se=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(se=n.TEXTURE_3D);const ne=Et(N,_),fe=_.source;t.bindTexture(se,N.__webglTexture,n.TEXTURE0+G);const Se=r.get(fe);if(fe.version!==Se.__version||ne===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){const ce=pt.getPrimaries(pt.workingColorSpace),ke=_.colorSpace===Jr?null:pt.getPrimaries(_.colorSpace),Qe=_.colorSpace===Jr||ce===ke?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Qe)}t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment);let Z=E(_.image,!1,i.maxTextureSize);Z=Xe(_,Z);const ge=o.convert(_.format,_.colorSpace),L=o.convert(_.type);let ee=b(_.internalFormat,ge,L,_.normalized,_.colorSpace,_.isVideoTexture);Rt(se,_);let q;const _e=_.mipmaps,de=_.isVideoTexture!==!0,pe=Se.__version===void 0||ne===!0,Ge=fe.dataReady,et=M(_,Z);if(_.isDepthTexture)ee=g(_.format===Br,_.type),pe&&(de?t.texStorage2D(n.TEXTURE_2D,1,ee,Z.width,Z.height):t.texImage2D(n.TEXTURE_2D,0,ee,Z.width,Z.height,0,ge,L,null));else if(_.isDataTexture)if(_e.length>0){de&&pe&&t.texStorage2D(n.TEXTURE_2D,et,ee,_e[0].width,_e[0].height);for(let ce=0,ke=_e.length;ce<ke;ce++)q=_e[ce],de?Ge&&t.texSubImage2D(n.TEXTURE_2D,ce,0,0,q.width,q.height,ge,L,q.data):t.texImage2D(n.TEXTURE_2D,ce,ee,q.width,q.height,0,ge,L,q.data);_.generateMipmaps=!1}else de?(pe&&t.texStorage2D(n.TEXTURE_2D,et,ee,Z.width,Z.height),Ge&&un(_,Z,ge,L)):t.texImage2D(n.TEXTURE_2D,0,ee,Z.width,Z.height,0,ge,L,Z.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){de&&pe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,et,ee,_e[0].width,_e[0].height,Z.depth);for(let ce=0,ke=_e.length;ce<ke;ce++)if(q=_e[ce],_.format!==Gr)if(ge!==null)if(de){if(Ge)if(_.layerUpdates.size>0){const Qe=Lu(q.width,q.height,_.format,_.type);for(const Ee of _.layerUpdates){const xt=q.data.subarray(Ee*Qe/q.data.BYTES_PER_ELEMENT,(Ee+1)*Qe/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ce,0,0,Ee,q.width,q.height,1,ge,xt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ce,0,0,0,q.width,q.height,Z.depth,ge,q.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ce,ee,q.width,q.height,Z.depth,0,q.data,0,0);else We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else de?Ge&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ce,0,0,0,q.width,q.height,Z.depth,ge,L,q.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ce,ee,q.width,q.height,Z.depth,0,ge,L,q.data);_.layerUpdates.size>0&&_.clearLayerUpdates()}else{de&&pe&&t.texStorage2D(n.TEXTURE_2D,et,ee,_e[0].width,_e[0].height);for(let ce=0,ke=_e.length;ce<ke;ce++)q=_e[ce],_.format!==Gr?ge!==null?de?Ge&&t.compressedTexSubImage2D(n.TEXTURE_2D,ce,0,0,q.width,q.height,ge,q.data):t.compressedTexImage2D(n.TEXTURE_2D,ce,ee,q.width,q.height,0,q.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):de?Ge&&t.texSubImage2D(n.TEXTURE_2D,ce,0,0,q.width,q.height,ge,L,q.data):t.texImage2D(n.TEXTURE_2D,ce,ee,q.width,q.height,0,ge,L,q.data)}else if(_.isDataArrayTexture)if(de){if(pe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,et,ee,Z.width,Z.height,Z.depth),Ge)if(_.layerUpdates.size>0){const ce=Lu(Z.width,Z.height,_.format,_.type);for(const ke of _.layerUpdates){const Qe=Z.data.subarray(ke*ce/Z.data.BYTES_PER_ELEMENT,(ke+1)*ce/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ke,Z.width,Z.height,1,ge,L,Qe)}_.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ge,L,Z.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ee,Z.width,Z.height,Z.depth,0,ge,L,Z.data);else if(_.isData3DTexture)de?(pe&&t.texStorage3D(n.TEXTURE_3D,et,ee,Z.width,Z.height,Z.depth),Ge&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ge,L,Z.data)):t.texImage3D(n.TEXTURE_3D,0,ee,Z.width,Z.height,Z.depth,0,ge,L,Z.data);else if(_.isFramebufferTexture){if(pe)if(de)t.texStorage2D(n.TEXTURE_2D,et,ee,Z.width,Z.height);else{let ce=Z.width,ke=Z.height;for(let Qe=0;Qe<et;Qe++)t.texImage2D(n.TEXTURE_2D,Qe,ee,ce,ke,0,ge,L,null),ce>>=1,ke>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in n){const ce=n.canvas;if(ce.hasAttribute("layoutsubtree")||ce.setAttribute("layoutsubtree","true"),Z.parentNode!==ce){ce.appendChild(Z),d.add(_),ce.onpaint=ke=>{const Qe=ke.changedElements;for(const Ee of d)Qe.includes(Ee.image)&&(Ee.needsUpdate=!0)},ce.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,Z);else{const Qe=n.RGBA,Ee=n.RGBA,xt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Qe,Ee,xt,Z)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(_e.length>0){if(de&&pe){const ce=Ye(_e[0]);t.texStorage2D(n.TEXTURE_2D,et,ee,ce.width,ce.height)}for(let ce=0,ke=_e.length;ce<ke;ce++)q=_e[ce],de?Ge&&t.texSubImage2D(n.TEXTURE_2D,ce,0,0,ge,L,q):t.texImage2D(n.TEXTURE_2D,ce,ee,ge,L,q);_.generateMipmaps=!1}else if(de){if(pe){const ce=Ye(Z);t.texStorage2D(n.TEXTURE_2D,et,ee,ce.width,ce.height)}Ge&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ge,L,Z)}else t.texImage2D(n.TEXTURE_2D,0,ee,ge,L,Z);w(_)&&_.mipmapsAutoUpdate===!0&&y(se),Se.__version=fe.version,_.onUpdate&&_.onUpdate(_)}N.__version=_.version}function An(N,_,G){if(_.image.length!==6)return;const se=Et(N,_),ne=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,N.__webglTexture,n.TEXTURE0+G);const fe=r.get(ne);if(ne.version!==fe.__version||se===!0){t.activeTexture(n.TEXTURE0+G);const Se=pt.getPrimaries(pt.workingColorSpace),Y=_.colorSpace===Jr?null:pt.getPrimaries(_.colorSpace),Z=_.colorSpace===Jr||Se===Y?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);const ge=_.isCompressedTexture||_.image[0].isCompressedTexture,L=_.image[0]&&_.image[0].isDataTexture,ee=[];for(let Ee=0;Ee<6;Ee++)!ge&&!L?ee[Ee]=E(_.image[Ee],!0,i.maxCubemapSize):ee[Ee]=L?_.image[Ee].image:_.image[Ee],ee[Ee]=Xe(_,ee[Ee]);const q=ee[0],_e=o.convert(_.format,_.colorSpace),de=o.convert(_.type);let pe=b(_.internalFormat,_e,de,_.normalized,_.colorSpace);const Ge=_.isVideoTexture!==!0,et=fe.__version===void 0||se===!0,ce=ne.dataReady;let ke=M(_,q);Rt(n.TEXTURE_CUBE_MAP,_);let Qe;if(_.isDepthTexture){if(pe=g(_.format===Br,_.type),et)if(Ge)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,pe,q.width,q.height);else for(let Ee=0;Ee<6;Ee++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,pe,q.width,q.height,0,_e,de,null)}else if(ge){Ge&&et&&t.texStorage2D(n.TEXTURE_CUBE_MAP,ke,pe,q.width,q.height);for(let Ee=0;Ee<6;Ee++){Qe=ee[Ee].mipmaps;for(let xt=0;xt<Qe.length;xt++){const nn=Qe[xt];_.format!==Gr?_e!==null?Ge?ce&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt,0,0,nn.width,nn.height,_e,nn.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt,pe,nn.width,nn.height,0,nn.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ge?ce&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt,0,0,nn.width,nn.height,_e,de,nn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt,pe,nn.width,nn.height,0,_e,de,nn.data)}}}else{if(Qe=_.mipmaps,Ge&&et){Qe.length>0&&ke++;const Ee=Ye(ee[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,ke,pe,Ee.width,Ee.height)}for(let Ee=0;Ee<6;Ee++)if(L){Ge?ce&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,ee[Ee].width,ee[Ee].height,_e,de,ee[Ee].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,pe,ee[Ee].width,ee[Ee].height,0,_e,de,ee[Ee].data);for(let xt=0;xt<Qe.length;xt++){const Yr=Qe[xt].image[Ee].image;Ge?ce&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt+1,0,0,Yr.width,Yr.height,_e,de,Yr.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt+1,pe,Yr.width,Yr.height,0,_e,de,Yr.data)}}else{Ge?ce&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,_e,de,ee[Ee]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,pe,_e,de,ee[Ee]);for(let xt=0;xt<Qe.length;xt++){const nn=Qe[xt];Ge?ce&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt+1,0,0,_e,de,nn.image[Ee]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,xt+1,pe,_e,de,nn.image[Ee])}}}w(_)&&_.mipmapsAutoUpdate===!0&&y(n.TEXTURE_CUBE_MAP),fe.__version=ne.version,_.onUpdate&&_.onUpdate(_)}N.__version=_.version}function Ot(N,_,G,se,ne,fe){const Se=o.convert(G.format,G.colorSpace),Y=o.convert(G.type),Z=b(G.internalFormat,Se,Y,G.normalized,G.colorSpace),ge=r.get(_),L=r.get(G);if(L.__renderTarget=_,!ge.__hasExternalTextures){const ee=Math.max(1,_.width>>fe),q=Math.max(1,_.height>>fe);ne===n.TEXTURE_3D||ne===n.TEXTURE_2D_ARRAY?t.texImage3D(ne,fe,Z,ee,q,_.depth,0,Se,Y,null):t.texImage2D(ne,fe,Z,ee,q,0,Se,Y,null)}t.bindFramebuffer(n.FRAMEBUFFER,N),Me(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,se,ne,L.__webglTexture,0,Lt(_)):(ne===n.TEXTURE_2D||ne>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,se,ne,L.__webglTexture,fe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function lr(N,_,G){if(n.bindRenderbuffer(n.RENDERBUFFER,N),_.depthBuffer){const se=_.depthTexture,ne=se&&se.isDepthTexture?se.type:null,fe=g(_.stencilBuffer,ne),Se=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Me(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Lt(_),fe,_.width,_.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Lt(_),fe,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,fe,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Se,n.RENDERBUFFER,N)}else{const se=_.textures;for(let ne=0;ne<se.length;ne++){const fe=se[ne],Se=o.convert(fe.format,fe.colorSpace),Y=o.convert(fe.type),Z=b(fe.internalFormat,Se,Y,fe.normalized,fe.colorSpace);Me(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Lt(_),Z,_.width,_.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Lt(_),Z,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,Z,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function tn(N,_,G){const se=_.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,N),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const ne=r.get(_.depthTexture);ne.__renderTarget=_;const fe=se?_.depthTexture.image[0]:_.depthTexture.image;(!ne.__webglTexture||fe.width!==_.width||fe.height!==_.height)&&(fe.width=_.width,fe.height=_.height,_.depthTexture.needsUpdate=!0),se?be(_.depthTexture,0):Re(_.depthTexture,0);const Se=ne.__webglTexture,Y=Lt(_),Z=se?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,ge=_.depthTexture.format===Br?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(_.depthTexture.format===ji)Me(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ge,Z,Se,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,ge,Z,Se,0);else if(_.depthTexture.format===Br)Me(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ge,Z,Se,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,ge,Z,Se,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Hn(N){const _=r.get(N),G=N.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==N.depthTexture){const se=N.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),se){const ne=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,se.removeEventListener("dispose",ne)};se.addEventListener("dispose",ne),_.__depthDisposeCallback=ne}_.__boundDepthTexture=se}if(N.depthTexture&&!_.__autoAllocateDepthBuffer)if(G)for(let se=0;se<6;se++)tn(_.__webglFramebuffer[se],N,se);else N.texture.mipmaps.length>0?tn(_.__webglFramebuffer[0],N,0):tn(_.__webglFramebuffer,N,0);else if(G){_.__webglDepthbuffer=[];for(let se=0;se<6;se++)if(t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[se]),_.__webglDepthbuffer[se]===void 0)_.__webglDepthbuffer[se]=n.createRenderbuffer(),lr(_.__webglDepthbuffer[se],N,!1);else{const ne=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=_.__webglDepthbuffer[se];n.bindRenderbuffer(n.RENDERBUFFER,fe),n.framebufferRenderbuffer(n.FRAMEBUFFER,ne,n.RENDERBUFFER,fe)}}else if(N.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),lr(_.__webglDepthbuffer,N,!1);else{const ne=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,fe),n.framebufferRenderbuffer(n.FRAMEBUFFER,ne,n.RENDERBUFFER,fe)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function zn(N,_,G){const se=r.get(N);_!==void 0&&Ot(se.__webglFramebuffer,N,N.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&Hn(N)}function kn(N){const _=N.texture,G=r.get(N),se=r.get(_);N.addEventListener("dispose",K),j(N);const ne=N.textures,fe=N.isWebGLCubeRenderTarget===!0,Se=ne.length>1;if(Se||(se.__webglTexture===void 0&&(se.__webglTexture=n.createTexture()),se.__version=_.version,s.memory.textures++),fe){G.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(_.mipmaps.length>0){G.__webglFramebuffer[Y]=[];for(let Z=0;Z<_.mipmaps.length;Z++)G.__webglFramebuffer[Y][Z]=n.createFramebuffer()}else G.__webglFramebuffer[Y]=n.createFramebuffer()}else{if(_.mipmaps.length>0){G.__webglFramebuffer=[];for(let Y=0;Y<_.mipmaps.length;Y++)G.__webglFramebuffer[Y]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(Se)for(let Y=0,Z=ne.length;Y<Z;Y++){const ge=r.get(ne[Y]);ge.__webglTexture===void 0&&(ge.__webglTexture=n.createTexture(),s.memory.textures++)}if(N.samples>0&&Me(N)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Y=0;Y<ne.length;Y++){const Z=ne[Y];G.__webglColorRenderbuffer[Y]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[Y]);const ge=o.convert(Z.format,Z.colorSpace),L=o.convert(Z.type),ee=b(Z.internalFormat,ge,L,Z.normalized,Z.colorSpace,N.isXRRenderTarget===!0),q=Lt(N);n.renderbufferStorageMultisample(n.RENDERBUFFER,q,ee,N.width,N.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Y,n.RENDERBUFFER,G.__webglColorRenderbuffer[Y])}n.bindRenderbuffer(n.RENDERBUFFER,null),N.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),lr(G.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(fe){t.bindTexture(n.TEXTURE_CUBE_MAP,se.__webglTexture),Rt(n.TEXTURE_CUBE_MAP,_);for(let Y=0;Y<6;Y++)if(_.mipmaps.length>0)for(let Z=0;Z<_.mipmaps.length;Z++)Ot(G.__webglFramebuffer[Y][Z],N,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else Ot(G.__webglFramebuffer[Y],N,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);w(_)?y(n.TEXTURE_CUBE_MAP):_.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,_.mipmaps.length-1),t.unbindTexture()}else if(Se){for(let Y=0,Z=ne.length;Y<Z;Y++){const ge=ne[Y],L=r.get(ge);let ee=n.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(ee=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ee,L.__webglTexture),Rt(ee,ge),Ot(G.__webglFramebuffer,N,ge,n.COLOR_ATTACHMENT0+Y,ee,0),w(ge)&&y(ee)}t.unbindTexture()}else{let Y=n.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Y=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Y,se.__webglTexture),Rt(Y,_),_.mipmaps.length>0)for(let Z=0;Z<_.mipmaps.length;Z++)Ot(G.__webglFramebuffer[Z],N,_,n.COLOR_ATTACHMENT0,Y,Z);else Ot(G.__webglFramebuffer,N,_,n.COLOR_ATTACHMENT0,Y,0);w(_)?y(Y):_.mipmaps.length>0&&n.texParameteri(Y,n.TEXTURE_MAX_LEVEL,_.mipmaps.length-1),t.unbindTexture()}N.depthBuffer&&Hn(N)}function U(N){const _=N.textures;for(let G=0,se=_.length;G<se;G++){const ne=_[G];if(w(ne)&&ne.mipmapsAutoUpdate===!0){const fe=D(N),Se=r.get(ne).__webglTexture;t.bindTexture(fe,Se),y(fe),t.unbindTexture()}}}const Wn=[];function wt(N){if(N.samples>0){if(Me(N)===!1){const _=N.textures,G=N.width,se=N.height;let ne=n.COLOR_BUFFER_BIT;const fe=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Se=r.get(N),Y=_.length>1;if(Y)for(let ge=0;ge<_.length;ge++)t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Se.__webglMultisampledFramebuffer),N.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Se.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Se.__webglFramebuffer);for(let ge=0;ge<_.length;ge++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(ne|=n.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(ne|=n.STENCIL_BUFFER_BIT)),Y){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Se.__webglColorRenderbuffer[ge]);const L=r.get(_[ge]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,L,0)}n.blitFramebuffer(0,0,G,se,0,0,G,se,ne,n.NEAREST),c===!0&&(Wn.length=0,Wn.push(n.COLOR_ATTACHMENT0+ge),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&Wn.push(fe),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Wn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Y)for(let ge=0;ge<_.length;ge++){t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,Se.__webglColorRenderbuffer[ge]);const L=r.get(_[ge]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,L,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Se.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){const _=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function Lt(N){return Math.min(i.maxSamples,N.samples)}function Me(N){const _=r.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function jt(N){const _=s.render.frame;u.get(N)!==_&&(u.set(N,_),N.update())}function Xe(N,_){const G=N.colorSpace,se=N.format,ne=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||G!==Hs&&G!==Jr&&(pt.getTransfer(G)===Tt?(se!==Gr||ne!==_r)&&We("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):He("WebGLTextures: Unsupported texture color space:",G)),_}function Ye(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=at,this.resetTextureUnits=ue,this.getTextureUnits=me,this.setTextureUnits=qe,this.setTexture2D=Re,this.setTexture2DArray=De,this.setTexture3D=$e,this.setTextureCube=be,this.rebindTextures=zn,this.setupRenderTarget=kn,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=wt,this.setupDepthRenderbuffer=Hn,this.setupFrameBufferTexture=Ot,this.useMultisampledRTT=Me,this.dispose=oe}function nM(n,e){function t(r,i=Jr){let o;const s=pt.getTransfer(i);if(r===_r)return n.UNSIGNED_BYTE;if(r===Yd)return n.UNSIGNED_SHORT_4_4_4_4;if(r===jd)return n.UNSIGNED_SHORT_5_5_5_1;if(r===$_)return n.UNSIGNED_INT_5_9_9_9_REV;if(r===K_)return n.UNSIGNED_INT_10F_11F_11F_REV;if(r===Y_)return n.BYTE;if(r===j_)return n.SHORT;if(r===xs)return n.UNSIGNED_SHORT;if(r===Gs)return n.INT;if(r===Wr)return n.UNSIGNED_INT;if(r===ir)return n.FLOAT;if(r===sn)return n.HALF_FLOAT;if(r===tf)return n.ALPHA;if(r===nf)return n.RGB;if(r===Gr)return n.RGBA;if(r===ji)return n.DEPTH_COMPONENT;if(r===Br)return n.DEPTH_STENCIL;if(r===rf)return n.RED;if(r===_c)return n.RED_INTEGER;if(r===Fn)return n.RG;if(r===gc)return n.RG_INTEGER;if(r===Kd)return n.RGBA_INTEGER;if(r===Ea||r===Na||r===Aa||r===ya)if(s===Tt)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===Ea)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Na)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Aa)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===ya)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===Ea)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Na)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Aa)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===ya)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===tu||r===nu||r===ru||r===iu)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===tu)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===nu)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===ru)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===iu)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===ou||r===su||r===au||r===cu||r===lu||r===Ss||r===uu)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(r===ou||r===su)return s===Tt?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===au)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC;if(r===cu)return o.COMPRESSED_R11_EAC;if(r===lu)return o.COMPRESSED_SIGNED_R11_EAC;if(r===Ss)return o.COMPRESSED_RG11_EAC;if(r===uu)return o.COMPRESSED_SIGNED_RG11_EAC}else return null;if(r===du||r===fu||r===pu||r===hu||r===mu||r===gu||r===_u||r===vu||r===xu||r===Su||r===Tu||r===Mu||r===Eu||r===Nu)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(r===du)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===fu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===pu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===hu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===mu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===gu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===_u)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===vu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===xu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Su)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Tu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Mu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Eu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Nu)return s===Tt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Au||r===yu||r===Ru)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(r===Au)return s===Tt?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===yu)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Ru)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===bu||r===Cu||r===Ts||r===wu)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(r===bu)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Cu)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Ts)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===wu)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Ei?n.UNSIGNED_INT_24_8:n[r]!==void 0?n[r]:null}return{convert:t}}const rM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,iM=`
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

}`;class oM{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const r=new ef(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,r=new Yi({vertexShader:rM,fragmentShader:iM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new yr(new Jd(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class sM extends mc{constructor(e,t){super();const r=this;let i=null,o=1,s=null,a="local-floor",c=1,l=null,u=null,d=null,f=null,m=null,x=null;const S=typeof XRWebGLBinding<"u",p=new oM,h={},E=t.getContextAttributes();let w=null,y=null;const D=[],b=[],g=new Gt;let M=null,j=null;const F=new Ta;F.viewport=new Dt;const z=new Ta;z.viewport=new Dt;const K=[F,z],ie=new D_;let O=null,oe=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(te){let Re=D[te];return Re===void 0&&(Re=new Ma,D[te]=Re),Re.getTargetRaySpace()},this.getControllerGrip=function(te){let Re=D[te];return Re===void 0&&(Re=new Ma,D[te]=Re),Re.getGripSpace()},this.getHand=function(te){let Re=D[te];return Re===void 0&&(Re=new Ma,D[te]=Re),Re.getHandSpace()};function J(te){const Re=b.indexOf(te.inputSource);if(Re===-1)return;const De=D[Re];De!==void 0&&(De.update(te.inputSource,te.frame,l||s),De.dispatchEvent({type:te.type,data:te.inputSource}))}function $(){i.removeEventListener("select",J),i.removeEventListener("selectstart",J),i.removeEventListener("selectend",J),i.removeEventListener("squeeze",J),i.removeEventListener("squeezestart",J),i.removeEventListener("squeezeend",J),i.removeEventListener("end",$),i.removeEventListener("inputsourceschange",ve);for(let te=0;te<D.length;te++){const Re=b[te];Re!==null&&(b[te]=null,D[te].disconnect(Re))}O=null,oe=null,p.reset();for(const te in h)delete h[te];if(e.setRenderTarget(w),m=null,f=null,d=null,i=null,y=null,at.stop(),r.isPresenting=!1,e.setPixelRatio(M),e.setSize(g.width,g.height,!1),j!==null){const te=j.camera;te.fov=j.fov,te.zoom=j.zoom,te.updateProjectionMatrix(),j=null}r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(te){o=te,r.isPresenting===!0&&We("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(te){a=te,r.isPresenting===!0&&We("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||s},this.setReferenceSpace=function(te){l=te},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return d===null&&S&&(d=new XRWebGLBinding(i,t)),d},this.getFrame=function(){return x},this.getSession=function(){return i},this.setSession=async function(te){if(i=te,i!==null){if(w=e.getRenderTarget(),i.addEventListener("select",J),i.addEventListener("selectstart",J),i.addEventListener("selectend",J),i.addEventListener("squeeze",J),i.addEventListener("squeezestart",J),i.addEventListener("squeezeend",J),i.addEventListener("end",$),i.addEventListener("inputsourceschange",ve),E.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(g),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let De=null,$e=null,be=null;E.depth&&(be=E.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,De=E.stencil?Br:ji,$e=E.stencil?Ei:Wr);const st={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:o};d=this.getBinding(),f=d.createProjectionLayer(st),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new Tr(f.textureWidth,f.textureHeight,{format:Gr,type:_r,depthTexture:new Rr(f.textureWidth,f.textureHeight,$e,void 0,void 0,void 0,void 0,void 0,void 0,De),stencilBuffer:E.stencil,colorSpace:e.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const De={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:o};m=new XRWebGLLayer(i,t,De),i.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),y=new Tr(m.framebufferWidth,m.framebufferHeight,{format:Gr,type:_r,colorSpace:e.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,s=await i.requestReferenceSpace(a),at.setContext(i),at.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function ve(te){for(let Re=0;Re<te.removed.length;Re++){const De=te.removed[Re],$e=b.indexOf(De);$e>=0&&(b[$e]=null,D[$e].disconnect(De))}for(let Re=0;Re<te.added.length;Re++){const De=te.added[Re];let $e=b.indexOf(De);if($e===-1){for(let st=0;st<D.length;st++)if(st>=b.length){b.push(De),$e=st;break}else if(b[st]===null){b[st]=De,$e=st;break}if($e===-1)break}const be=D[$e];be&&be.connect(De)}}function re(te,Re){Re===null?te.matrixWorld.copy(te.matrix):te.matrixWorld.multiplyMatrices(Re.matrixWorld,te.matrix),te.matrixWorldInverse.copy(te.matrixWorld).invert()}this.updateCamera=function(te){if(i===null)return;let Re=te.near,De=te.far;p.texture!==null&&(p.depthNear>0&&(Re=p.depthNear),p.depthFar>0&&(De=p.depthFar)),ie.near=z.near=F.near=Re,ie.far=z.far=F.far=De,(O!==ie.near||oe!==ie.far)&&(i.updateRenderState({depthNear:ie.near,depthFar:ie.far}),O=ie.near,oe=ie.far),ie.layers.mask=te.layers.mask|6,F.layers.mask=ie.layers.mask&-5,z.layers.mask=ie.layers.mask&-3;const $e=te.parent,be=ie.cameras;re(ie,$e);for(let st=0;st<be.length;st++)re(be[st],$e);ie.projectionMatrix.copy(F.projectionMatrix),ie.projectionMatrixInverse.copy(F.projectionMatrixInverse),j===null&&te.isPerspectiveCamera&&(j={camera:te,fov:te.fov,zoom:te.zoom}),ue(te,ie,$e)};function ue(te,Re,De){De===null?te.matrix.copy(Re.matrixWorld):(te.matrix.copy(De.matrixWorld),te.matrix.invert(),te.matrix.multiply(Re.matrixWorld)),te.matrix.decompose(te.position,te.quaternion,te.scale),te.updateMatrixWorld(!0),te.projectionMatrix.copy(Re.projectionMatrix),te.projectionMatrixInverse.copy(Re.projectionMatrixInverse),te.isPerspectiveCamera&&(te.fov=U_*2*Math.atan(1/te.projectionMatrix.elements[5]),te.zoom=1)}this.getCamera=function(){return ie},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(te){c=te,f!==null&&(f.fixedFoveation=te),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=te)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(ie)},this.getCameraTexture=function(te){return h[te]};let me=null;function qe(te,Re){if(u=Re.getViewerPose(l||s),x=Re,u!==null){const De=u.views;m!==null&&(e.setRenderTargetFramebuffer(y,m.framebuffer),e.setRenderTarget(y));let $e=!1;De.length!==ie.cameras.length&&(ie.cameras.length=0,$e=!0);for(let Ke=0;Ke<De.length;Ke++){const Rt=De[Ke];let Et=null;if(m!==null)Et=m.getViewport(Rt);else{const un=d.getViewSubImage(f,Rt);Et=un.viewport,Ke===0&&(e.setRenderTargetTextures(y,un.colorTexture,un.depthStencilTexture),e.setRenderTarget(y))}let ct=K[Ke];ct===void 0&&(ct=new Ta,ct.layers.enable(Ke),ct.viewport=new Dt,K[Ke]=ct),ct.matrix.fromArray(Rt.transform.matrix),ct.matrix.decompose(ct.position,ct.quaternion,ct.scale),ct.projectionMatrix.fromArray(Rt.projectionMatrix),ct.projectionMatrixInverse.copy(ct.projectionMatrix).invert(),ct.viewport.set(Et.x,Et.y,Et.width,Et.height),Ke===0&&(ie.matrix.copy(ct.matrix),ie.matrix.decompose(ie.position,ie.quaternion,ie.scale)),$e===!0&&ie.cameras.push(ct)}const be=i.enabledFeatures;if(be&&be.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&S){d=r.getBinding();const Ke=d.getDepthInformation(De[0]);Ke&&Ke.isValid&&Ke.texture&&p.init(Ke,i.renderState)}if(be&&be.includes("camera-access")&&S){e.state.unbindTexture(),d=r.getBinding();for(let Ke=0;Ke<De.length;Ke++){const Rt=De[Ke].camera;if(Rt){let Et=h[Rt];Et||(Et=new ef,h[Rt]=Et);const ct=d.getCameraImage(Rt);Et.sourceTexture=ct}}}}for(let De=0;De<D.length;De++){const $e=b[De],be=D[De];$e!==null&&be!==void 0&&be.update($e,Re,l||s)}me&&me(te,Re),Re.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:Re}),x=null}const at=new vf;at.setAnimationLoop(qe),this.setAnimationLoop=function(te){me=te},this.dispose=function(){}}}const aM=new bt,Cf=new nt;Cf.set(-1,0,0,0,1,0,0,0,1);function cM(n,e){function t(p,h){p.matrixAutoUpdate===!0&&p.updateMatrix(),h.value.copy(p.matrix)}function r(p,h){h.color.getRGB(p.fogColor.value,Qd(n)),h.isFog?(p.fogNear.value=h.near,p.fogFar.value=h.far):h.isFogExp2&&(p.fogDensity.value=h.density)}function i(p,h,E,w,y){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?o(p,h):h.isMeshLambertMaterial?(o(p,h),h.envMap&&(p.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(o(p,h),d(p,h)):h.isMeshPhongMaterial?(o(p,h),u(p,h),h.envMap&&(p.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(o(p,h),f(p,h),h.isMeshPhysicalMaterial&&m(p,h,y)):h.isMeshMatcapMaterial?(o(p,h),x(p,h)):h.isMeshDepthMaterial?o(p,h):h.isMeshDistanceMaterial?(o(p,h),S(p,h)):h.isMeshNormalMaterial?o(p,h):h.isLineBasicMaterial?(s(p,h),h.isLineDashedMaterial&&a(p,h)):h.isPointsMaterial?c(p,h,E,w):h.isSpriteMaterial?l(p,h):h.isShadowMaterial?(p.color.value.copy(h.color),p.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function o(p,h){p.opacity.value=h.opacity,h.color&&p.diffuse.value.copy(h.color),h.emissive&&p.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(p.map.value=h.map,t(h.map,p.mapTransform)),h.alphaMap&&(p.alphaMap.value=h.alphaMap,t(h.alphaMap,p.alphaMapTransform)),h.bumpMap&&(p.bumpMap.value=h.bumpMap,t(h.bumpMap,p.bumpMapTransform),p.bumpScale.value=h.bumpScale,h.side===cn&&(p.bumpScale.value*=-1)),h.normalMap&&(p.normalMap.value=h.normalMap,t(h.normalMap,p.normalMapTransform),p.normalScale.value.copy(h.normalScale),h.side===cn&&p.normalScale.value.negate()),h.displacementMap&&(p.displacementMap.value=h.displacementMap,t(h.displacementMap,p.displacementMapTransform),p.displacementScale.value=h.displacementScale,p.displacementBias.value=h.displacementBias),h.emissiveMap&&(p.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,p.emissiveMapTransform)),h.specularMap&&(p.specularMap.value=h.specularMap,t(h.specularMap,p.specularMapTransform)),h.alphaTest>0&&(p.alphaTest.value=h.alphaTest);const E=e.get(h),w=E.envMap,y=E.envMapRotation;w&&(p.envMap.value=w,p.envMapRotation.value.setFromMatrix4(aM.makeRotationFromEuler(y)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Cf),p.reflectivity.value=h.reflectivity,p.ior.value=h.ior,p.refractionRatio.value=h.refractionRatio),h.lightMap&&(p.lightMap.value=h.lightMap,p.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,p.lightMapTransform)),h.aoMap&&(p.aoMap.value=h.aoMap,p.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,p.aoMapTransform))}function s(p,h){p.diffuse.value.copy(h.color),p.opacity.value=h.opacity,h.map&&(p.map.value=h.map,t(h.map,p.mapTransform))}function a(p,h){p.dashSize.value=h.dashSize,p.totalSize.value=h.dashSize+h.gapSize,p.scale.value=h.scale}function c(p,h,E,w){p.diffuse.value.copy(h.color),p.opacity.value=h.opacity,p.size.value=h.size*E,p.scale.value=w*.5,h.map&&(p.map.value=h.map,t(h.map,p.uvTransform)),h.alphaMap&&(p.alphaMap.value=h.alphaMap,t(h.alphaMap,p.alphaMapTransform)),h.alphaTest>0&&(p.alphaTest.value=h.alphaTest)}function l(p,h){p.diffuse.value.copy(h.color),p.opacity.value=h.opacity,p.rotation.value=h.rotation,h.map&&(p.map.value=h.map,t(h.map,p.mapTransform)),h.alphaMap&&(p.alphaMap.value=h.alphaMap,t(h.alphaMap,p.alphaMapTransform)),h.alphaTest>0&&(p.alphaTest.value=h.alphaTest)}function u(p,h){p.specular.value.copy(h.specular),p.shininess.value=Math.max(h.shininess,1e-4)}function d(p,h){h.gradientMap&&(p.gradientMap.value=h.gradientMap)}function f(p,h){p.metalness.value=h.metalness,h.metalnessMap&&(p.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,p.metalnessMapTransform)),p.roughness.value=h.roughness,h.roughnessMap&&(p.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,p.roughnessMapTransform)),h.envMap&&(p.envMapIntensity.value=h.envMapIntensity)}function m(p,h,E){p.ior.value=h.ior,h.diffuseRoughness>0&&(p.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=h.diffuseRoughnessMap,t(h.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),h.sheen>0&&(p.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),p.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(p.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,p.sheenColorMapTransform)),h.sheenRoughnessMap&&(p.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,p.sheenRoughnessMapTransform))),h.clearcoat>0&&(p.clearcoat.value=h.clearcoat,p.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(p.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,p.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(p.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===cn&&p.clearcoatNormalScale.value.negate())),h.dispersion>0&&(p.dispersion.value=h.dispersion),h.retroreflectivity>0&&(p.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(p.iridescence.value=h.iridescence,p.iridescenceIOR.value=h.iridescenceIOR,p.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(p.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,p.iridescenceMapTransform)),h.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),h.transmission>0&&(p.transmission.value=h.transmission,p.transmissionSamplerMap.value=E.texture,p.transmissionSamplerSize.value.set(E.width,E.height),h.transmissionMap&&(p.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,p.transmissionMapTransform)),p.thickness.value=h.thickness,h.thicknessMap&&(p.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=h.attenuationDistance,p.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(p.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(p.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=h.specularIntensity,p.specularColor.value.copy(h.specularColor),h.specularColorMap&&(p.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,p.specularColorMapTransform)),h.specularIntensityMap&&(p.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,p.specularIntensityMapTransform))}function x(p,h){h.matcap&&(p.matcap.value=h.matcap)}function S(p,h){const E=e.get(h).light;p.referencePosition.value.setFromMatrixPosition(E.matrixWorld),p.nearDistance.value=E.shadow.camera.near,p.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function lM(n,e,t,r){let i={},o={};function s(E,w){const y=w.program;r.uniformBlockBinding(E,y,i[E.id])}function a(E,w){let y=i[E.id];y===void 0&&(x(E),y=c(E),i[E.id]=y,E.addEventListener("dispose",p));const D=w.program;r.updateUBOMapping(E,D);const b=e.render.frame;o[E.id]!==b&&(l(E),o[E.id]=b)}function c(E){const w=n.createBuffer(),y=E.__size,D=E.usage;return n.bindBuffer(n.UNIFORM_BUFFER,w),n.bufferData(n.UNIFORM_BUFFER,y,D),n.bindBuffer(n.UNIFORM_BUFFER,null),w}function l(E){const w=i[E.id],y=E.uniforms,D=E.__cache;n.bindBuffer(n.UNIFORM_BUFFER,w);for(let b=0,g=y.length;b<g;b++){const M=y[b];if(Array.isArray(M))for(let j=0,F=M.length;j<F;j++)u(M[j],b,j,D);else u(M,b,0,D)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(E,w,y,D){if(f(E,w,y,D)===!0){const b=E.__offset,g=E.value;if(Array.isArray(g)){let M=0;for(let j=0;j<g.length;j++){const F=g[j],z=S(F,!0);d(F,E.__data,M),M+=z.storage/Float32Array.BYTES_PER_ELEMENT}}else d(g,E.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,b,E.__data)}}function d(E,w,y){typeof E=="number"||typeof E=="boolean"?w[y]=E:E.isMatrix3?(w[y]=E.elements[0],w[y+1]=E.elements[1],w[y+2]=E.elements[2],w[y+3]=0,w[y+4]=E.elements[3],w[y+5]=E.elements[4],w[y+6]=E.elements[5],w[y+7]=0,w[y+8]=E.elements[6],w[y+9]=E.elements[7],w[y+10]=E.elements[8],w[y+11]=0):ArrayBuffer.isView(E)?w.set(E.subarray(0,w.length-y),y):E.toArray(w,y)}function f(E,w,y,D){const b=E.value,g=w+"_"+y;if(Array.isArray(b)){D[g]===void 0&&(D[g]=[]);const M=D[g];let j=!1;for(let F=0;F<b.length;F++)m(b[F],M,F)===!0&&(j=!0);return j}return m(b,D,g)}function m(E,w,y){if(w[y]===void 0)return typeof E=="number"||typeof E=="boolean"?w[y]=E:ArrayBuffer.isView(E)?w[y]=E.slice():w[y]=E.clone(),!0;{const D=w[y];if(typeof E=="number"||typeof E=="boolean"){if(D!==E)return w[y]=E,!0}else{if(ArrayBuffer.isView(E))return!0;if(D.equals(E)===!1)return D.copy(E),!0}}return!1}function x(E){const w=E.uniforms;let y=0;const D=16;for(let g=0,M=w.length;g<M;g++){const j=Array.isArray(w[g])?w[g]:[w[g]];for(let F=0,z=j.length;F<z;F++){const K=j[F],ie=Array.isArray(K.value)?K.value:[K.value],O=Array.isArray(w[g])||Array.isArray(K.value);let oe=y;for(let $=0,ve=ie.length;$<ve;$++){const re=ie[$],ue=S(re,O),me=y%D,qe=me%ue.boundary,at=me+qe;y+=qe,at!==0&&D-at<ue.storage&&(y+=D-at),$===0&&(oe=y),y+=ue.storage}const J=K.type==="int"?Int32Array:K.type==="uint"?Uint32Array:Float32Array;K.__data=new J((y-oe)/Float32Array.BYTES_PER_ELEMENT),K.__offset=oe}}const b=y%D;return b>0&&(y+=D-b),E.__size=y,E.__cache={},this}function S(E,w){const y={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(y.boundary=4,y.storage=4):E.isVector2?(y.boundary=8,y.storage=8):E.isVector3||E.isColor?(y.boundary=16,y.storage=12):E.isVector4?(y.boundary=16,y.storage=16):E.isMatrix3?(y.boundary=16,y.storage=48):E.isMatrix4?(y.boundary=16,y.storage=64):E.isTexture?We("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(y.boundary=16,y.storage=E.byteLength):We("WebGLRenderer: Unsupported uniform value type.",E),w===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function p(E){const w=E.target;w.removeEventListener("dispose",p),n.deleteBuffer(i[w.id]),delete i[w.id],delete o[w.id]}function h(){for(const E in i)n.deleteBuffer(i[E]);i={},o={}}return{bind:s,update:a,dispose:h}}const uM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ur=null;function dM(){return ur===null&&(ur=new Bs(uM,16,16,Fn,sn),ur.name="DFG_LUT",ur.minFilter=vn,ur.magFilter=vn,ur.wrapS=Ro,ur.wrapT=Ro,ur.generateMipmaps=!1,ur.needsUpdate=!0),ur}class UP{constructor(e={}){const{canvas:t=i_(),context:r=null,depth:i=!0,stencil:o=!1,alpha:s=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:m=_r}=e;this.isWebGLRenderer=!0;let x;if(r!==null){if(typeof WebGLRenderingContext<"u"&&r instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=r.getContextAttributes().alpha}else x=s;const S=m,p=new Set([Kd,gc,_c]),h=new Set([_r,Wr,xs,Ei,Yd,jd]),E=new Uint32Array(4),w=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]};let D=null,b=null;const g=[],M=[];let j=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const F=this;let z=!1,K=null,ie=null,O=null,oe=null;this._outputColorSpace=o_;let J=0,$=0,ve=null,re=-1,ue=null;const me=new Dt,qe=new Dt;let at=null;const te=new vt(0);let Re=0,De=t.width,$e=t.height,be=1,st=null,Nn=null;const Ke=new Dt(0,0,De,$e),Rt=new Dt(0,0,De,$e);let Et=!1;const ct=new Gd,un=new a_;let Yt=!1,An=!1;const Ot=new bt,lr=new Ae,tn=new Dt,Hn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let zn=!1;function kn(){return ve===null?be:1}let U=r;function Wn(v,I){return t.getContext(v,I)}let wt,Lt,Me,jt,Xe,Ye,N,_,G,se,ne,fe,Se,Y,Z,ge,L,ee,q,_e,de,pe,Ge;try{const v={alpha:!0,depth:i,stencil:o,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${s_}`),t.addEventListener("webglcontextlost",ke,!1),t.addEventListener("webglcontextrestored",Qe,!1),t.addEventListener("webglcontextcreationerror",Ee,!1),U===null){const I="webgl2";if(U=Wn(I,v),U===null)throw Wn(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}et()}catch(v){throw t.removeEventListener("webglcontextlost",ke,!1),t.removeEventListener("webglcontextrestored",Qe,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),He("WebGLRenderer: "+v.message),v}function et(){wt=new mS(U),wt.init(),de=new nM(U,wt),Lt=new iS(U,wt,e,de),Me=new eM(U,wt),Lt.reversedDepthBuffer&&f&&Me.buffers.depth.setReversed(!0),ie=U.createFramebuffer(),O=U.createFramebuffer(),oe=U.createFramebuffer(),jt=new vS(U),Xe=new GT,Ye=new tM(U,wt,Me,Xe,Lt,de,jt),N=new hS(F),_=new Sv(U),pe=new nS(U,_),G=new gS(U,_,jt,pe),se=new SS(U,G,_,pe,jt),ee=new xS(U,Lt,Ye),Z=new oS(Xe),ne=new BT(F,N,wt,Lt,pe,Z),fe=new cM(F,Xe),Se=new zT,Y=new KT(wt),L=new tS(F,N,Me,se,x,c),ge=new QT(F,se,Lt),Ge=new lM(U,jt,Lt,Me),q=new rS(U,wt,jt),_e=new _S(U,wt,jt),jt.programs=ne.programs,F.capabilities=Lt,F.extensions=wt,F.properties=Xe,F.renderLists=Se,F.shadowMap=ge,F.state=Me,F.info=jt}S!==_r&&(j=new MS(S,t.width,t.height,a,i,o));const ce=new sM(F,U);this.xr=ce,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const v=wt.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){const v=wt.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(v){v!==void 0&&(be=v,this.setSize(De,$e,!1))},this.getSize=function(v){return v.set(De,$e)},this.setSize=function(v,I,W=!0){if(ce.isPresenting){We("WebGLRenderer: Can't change size while VR device is presenting.");return}De=v,$e=I,t.width=Math.floor(v*be),t.height=Math.floor(I*be),W===!0&&(t.style.width=v+"px",t.style.height=I+"px"),j!==null&&j.setSize(t.width,t.height),this.setViewport(0,0,v,I)},this.getDrawingBufferSize=function(v){return v.set(De*be,$e*be).floor()},this.setDrawingBufferSize=function(v,I,W){De=v,$e=I,be=W,t.width=Math.floor(v*W),t.height=Math.floor(I*W),this.setViewport(0,0,v,I)},this.setEffects=function(v){if(S===_r){He("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let I=0;I<v.length;I++)if(v[I].isOutputPass===!0){We("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}j.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(me)},this.getViewport=function(v){return v.copy(Ke)},this.setViewport=function(v,I,W,V){v.isVector4?Ke.set(v.x,v.y,v.z,v.w):Ke.set(v,I,W,V),Me.viewport(me.copy(Ke).multiplyScalar(kn()).round())},this.getScissor=function(v){return v.copy(Rt)},this.setScissor=function(v,I,W,V){v.isVector4?Rt.set(v.x,v.y,v.z,v.w):Rt.set(v,I,W,V),Me.scissor(qe.copy(Rt).multiplyScalar(kn()).round())},this.getScissorTest=function(){return Et},this.setScissorTest=function(v){Me.setScissorTest(Et=v)},this.setOpaqueSort=function(v){st=v},this.setTransparentSort=function(v){Nn=v},this.getClearColor=function(v){return v.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(v=!0,I=!0,W=!0){let V=0;if(v){let H=!1;if(ve!==null){const Te=ve.texture.format;H=p.has(Te)}if(H){const Te=ve.texture.type,we=h.has(Te),xe=L.getClearColor(),ye=L.getClearAlpha(),Ue=xe.r,je=xe.g,lt=xe.b;we?(E[0]=Ue,E[1]=je,E[2]=lt,E[3]=ye,U.clearBufferuiv(U.COLOR,0,E)):(w[0]=Ue,w[1]=je,w[2]=lt,w[3]=ye,U.clearBufferiv(U.COLOR,0,w))}else V|=U.COLOR_BUFFER_BIT}I&&(V|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(V|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&U.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),K=v},this.dispose=function(){t.removeEventListener("webglcontextlost",ke,!1),t.removeEventListener("webglcontextrestored",Qe,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),L.dispose(),Se.dispose(),Y.dispose(),Ye.dispose(),Xe.dispose(),N.dispose(),se.dispose(),G.dispose(),pe.dispose(),Ge.dispose(),ne.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",Gl),ce.removeEventListener("sessionend",Hl),li.stop()};function ke(v){v.preventDefault(),Ya("WebGLRenderer: Context Lost."),z=!0}function Qe(){Ya("WebGLRenderer: Context Restored."),z=!1;const v=jt.autoReset,I=ge.enabled,W=ge.autoUpdate,V=ge.needsUpdate,H=ge.type;et(),jt.autoReset=v,ge.enabled=I,ge.autoUpdate=W,ge.needsUpdate=V,ge.type=H}function Ee(v){He("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function xt(v){const I=v.target;I.removeEventListener("dispose",xt),nn(I)}function nn(v){Yr(v),Xe.remove(v)}function Yr(v){const I=Xe.get(v).programs;I!==void 0&&(I.forEach(function(W){ne.releaseProgram(W)}),v.isShaderMaterial&&ne.releaseShaderCache(v))}this.renderBufferDirect=function(v,I,W,V,H,Te){I===null&&(I=Hn);const we=H.isMesh&&H.matrixWorld.determinantAffine()<0,xe=t_(v,I,W,V,H);Me.setMaterial(V,we);let ye=W.index,Ue=1;if(V.wireframe===!0){if(ye=G.getWireframeAttribute(W),ye===void 0)return;Ue=2}const je=W.drawRange,lt=W.attributes.position;let Le=je.start*Ue,ut=(je.start+je.count)*Ue;Te!==null&&(Le=Math.max(Le,Te.start*Ue),ut=Math.min(ut,(Te.start+Te.count)*Ue)),ye!==null?(Le=Math.max(Le,0),ut=Math.min(ut,ye.count)):lt!=null&&(Le=Math.max(Le,0),ut=Math.min(ut,lt.count));const kt=ut-Le;if(kt<0||kt===1/0)return;pe.setup(H,V,xe,W,ye);let At,Nt=q;if(ye!==null&&(At=_.get(ye),Nt=_e,Nt.setIndex(At)),H.isMesh)V.wireframe===!0?(Me.setLineWidth(V.wireframeLinewidth*kn()),Nt.setMode(U.LINES)):Nt.setMode(U.TRIANGLES);else if(H.isLine){let gn=V.linewidth;gn===void 0&&(gn=1),Me.setLineWidth(gn*kn()),H.isLineSegments?Nt.setMode(U.LINES):H.isLineLoop?Nt.setMode(U.LINE_LOOP):Nt.setMode(U.LINE_STRIP)}else H.isPoints?Nt.setMode(U.POINTS):H.isSprite&&Nt.setMode(U.TRIANGLES);if(H.isBatchedMesh)if(wt.get("WEBGL_multi_draw"))Nt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const gn=H._multiDrawStarts,Pe=H._multiDrawCounts,Mn=H._multiDrawCount,_t=ye?_.get(ye).bytesPerElement:1,ui=Xe.get(V).currentProgram.getUniforms();for(let _n=0;_n<Mn;_n++)ui.setValue(U,"_gl_DrawID",_n),Nt.render(gn[_n]/_t,Pe[_n])}else if(H.isInstancedMesh)Nt.renderInstances(Le,kt,H.count);else if(W.isInstancedBufferGeometry){const gn=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Pe=Math.min(W.instanceCount,gn);Nt.renderInstances(Le,kt,Pe)}else Nt.render(Le,kt)};function Bl(v,I,W,V){K!==null&&v.isNodeMaterial&&K.setObject(V,v),Yt===!0&&Z.setState(v,W,!1),v.transparent===!0&&v.side===vr&&v.forceSinglePass===!1?(v.side=cn,v.needsUpdate=!0,ao(v,I,V),v.side=yo,v.needsUpdate=!0,ao(v,I,V),v.side=vr):ao(v,I,V)}this.compile=function(v,I,W=null){W===null&&(W=v),K!==null&&K.renderStart(v,I,W),b=Y.get(W),b.init(I),M.push(b),W.traverseVisible(function(H){H.isLight&&H.layers.test(I.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),v!==W&&v.traverseVisible(function(H){H.isLight&&H.layers.test(I.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),b.setupLights(),K!==null&&K.updateLights(b.state.lightsArray),An=this.localClippingEnabled,Yt=Z.init(this.clippingPlanes,An),Yt===!0&&Z.setGlobalState(this.clippingPlanes,I),K!==null&&ge.render(b.state.shadowsArray,W,I);const V=new Set;return v.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const Te=H.material;if(Te)if(Array.isArray(Te))for(let we=0;we<Te.length;we++){const xe=Te[we];Bl(xe,W,I,H),V.add(xe)}else Bl(Te,W,I,H),V.add(Te)}),b=M.pop(),K!==null&&K.renderEnd(),V},this.compileAsync=function(v,I,W=null){const V=this.compile(v,I,W);return new Promise(H=>{function Te(){if(V.forEach(function(we){const ye=Xe.get(we).currentProgram;(ye===void 0||ye.isReady())&&V.delete(we)}),V.size===0){H(v);return}setTimeout(Te,10)}wt.get("KHR_parallel_shader_compile")!==null?Te():setTimeout(Te,10)})};let va=null;function Qg(v){va&&va(v)}function Gl(){li.stop()}function Hl(){li.start()}const li=new vf;li.setAnimationLoop(Qg),typeof self<"u"&&li.setContext(self),this.setAnimationLoop=function(v){va=v,ce.setAnimationLoop(v),v===null?li.stop():li.start()},ce.addEventListener("sessionstart",Gl),ce.addEventListener("sessionend",Hl),this.render=function(v,I){if(I!==void 0&&I.isCamera!==!0){He("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(z===!0)return;K!==null&&K.renderStart(v,I);const W=ce.enabled===!0&&ce.isPresenting===!0,V=j!==null&&(ve===null||W)&&j.begin(F,ve);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(j===null||j.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(I),I=ce.getCamera()),v.isScene===!0&&v.onBeforeRender(F,v,I,ve),b=Y.get(v,M.length),b.init(I),b.state.textureUnits=Ye.getTextureUnits(),M.push(b),Ot.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?un.setFromArrayCamera(I):ct.setFromProjectionMatrix(Ot,Ao,I.reversedDepth),An=this.localClippingEnabled,Yt=Z.init(this.clippingPlanes,An),D=Se.get(v,g.length),D.init(),g.push(D),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){const we=F.xr.getDepthSensingMesh();we!==null&&xa(we,I,-1/0,F.sortObjects)}xa(v,I,0,F.sortObjects),D.finish(),K!==null&&K.updateLights(b.state.lightsArray),F.sortObjects===!0&&D.sort(st,Nn),zn=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,zn&&L.addToRenderList(D,v),this.info.autoReset===!0&&this.info.reset(),Yt===!0&&Z.beginShadows();const H=b.state.shadowsArray;if(ge.render(H,v,I),Yt===!0&&Z.endShadows(),(V&&j.hasRenderPass())===!1){const we=D.opaque,xe=D.transmissive;if(b.setupLights(),I.isArrayCamera){const ye=I.cameras;if(xe.length>0)for(let Ue=0,je=ye.length;Ue<je;Ue++){const lt=ye[Ue];kl(we,xe,v,lt)}zn&&L.render(v);for(let Ue=0,je=ye.length;Ue<je;Ue++){const lt=ye[Ue];zl(D,v,lt,lt.viewport)}}else xe.length>0&&kl(we,xe,v,I),zn&&L.render(v),zl(D,v,I)}ve!==null&&$===0&&(Ye.updateMultisampleRenderTarget(ve),Ye.updateRenderTargetMipmap(ve)),V&&j.end(F),v.isScene===!0&&v.onAfterRender(F,v,I),pe.resetDefaultState(),re=-1,ue=null,M.pop(),M.length>0?(b=M[M.length-1],Ye.setTextureUnits(b.state.textureUnits),Yt===!0&&Z.setGlobalState(F.clippingPlanes,b.state.camera)):b=null,g.pop(),g.length>0?D=g[g.length-1]:D=null,K!==null&&K.renderEnd()};function xa(v,I,W,V){if(v.visible===!1)return;if(v.layers.test(I.layers)){if(v.isGroup)W=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(I);else if(v.isLight)b.pushLight(v),v.castShadow&&b.pushShadow(v);else if(v.isSprite){const we=I.isArrayCamera?un:ct;if(!v.frustumCulled||v.intersectsFrustum(we)){V&&tn.setFromMatrixPosition(v.matrixWorld).applyMatrix4(Ot);const xe=se.update(v),ye=v.material;ye.visible&&D.push(v,xe,ye,W,tn.z,null,I)}}else if(v.isMesh||v.isLine||v.isPoints){const we=I.isArrayCamera?un:ct;if(!v.frustumCulled||v.intersectsFrustum(we)){const xe=se.update(v),ye=v.material;if(V&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),tn.copy(v.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),tn.copy(xe.boundingSphere.center)),tn.applyMatrix4(v.matrixWorld).applyMatrix4(Ot)),Array.isArray(ye)){const Ue=xe.groups;for(let je=0,lt=Ue.length;je<lt;je++){const Le=Ue[je],ut=ye[Le.materialIndex];ut&&ut.visible&&D.push(v,xe,ut,W,tn.z,Le,I)}}else ye.visible&&D.push(v,xe,ye,W,tn.z,null,I)}}}const Te=v.children;for(let we=0,xe=Te.length;we<xe;we++)xa(Te[we],I,W,V)}function zl(v,I,W,V){const{opaque:H,transmissive:Te,transparent:we}=v;b.setupLightsView(W),Yt===!0&&Z.setGlobalState(F.clippingPlanes,W),V&&Me.viewport(me.copy(V)),H.length>0&&Qo(H,I,W),Te.length>0&&Qo(Te,I,W),we.length>0&&Qo(we,I,W),Me.buffers.depth.setTest(!0),Me.buffers.depth.setMask(!0),Me.buffers.color.setMask(!0),Me.setPolygonOffset(!1)}function kl(v,I,W,V){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[V.id]===void 0){const Le=wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[V.id]=new Tr(1,1,{generateMipmaps:!0,type:Le?sn:_r,minFilter:Sr,samples:Math.max(4,Lt.samples),stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pt.workingColorSpace})}const Te=b.state.transmissionRenderTarget[V.id],we=V.viewport||me;Te.setSize(we.z*F.transmissionResolutionScale,we.w*F.transmissionResolutionScale);const xe=F.getRenderTarget(),ye=F.getActiveCubeFace(),Ue=F.getActiveMipmapLevel();F.setRenderTarget(Te),F.getClearColor(te),Re=F.getClearAlpha(),Re<1&&F.setClearColor(16777215,.5),F.clear(),zn&&L.render(W);const je=F.toneMapping;F.toneMapping=Kn;const lt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),b.setupLightsView(V),Yt===!0&&Z.setGlobalState(F.clippingPlanes,V),Qo(v,W,V),Ye.updateMultisampleRenderTarget(Te),Ye.updateRenderTargetMipmap(Te),wt.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let ut=0,kt=I.length;ut<kt;ut++){const At=I[ut],{object:Nt,geometry:gn,material:Pe,group:Mn}=At;if(Pe.side===vr&&Nt.layers.test(V.layers)){const _t=Pe.side;Pe.side=cn,Pe.needsUpdate=!0,Wl(Nt,W,V,gn,Pe,Mn),Pe.side=_t,Pe.needsUpdate=!0,Le=!0}}Le===!0&&(Ye.updateMultisampleRenderTarget(Te),Ye.updateRenderTargetMipmap(Te))}F.setRenderTarget(xe,ye,Ue),F.setClearColor(te,Re),lt!==void 0&&(V.viewport=lt),F.toneMapping=je}function Qo(v,I,W){const V=I.isScene===!0?I.overrideMaterial:null;for(let H=0,Te=v.length;H<Te;H++){const we=v[H],{object:xe,geometry:ye,group:Ue}=we;let je=we.material;je.allowOverride===!0&&V!==null&&(je=V),xe.layers.test(W.layers)&&Wl(xe,I,W,ye,je,Ue)}}function Wl(v,I,W,V,H,Te){K!==null&&H.isNodeMaterial&&K.setObject(v,H),v.onBeforeRender(F,I,W,V,H,Te),v.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),H.onBeforeRender(F,I,W,V,v,Te),H.transparent===!0&&H.side===vr&&H.forceSinglePass===!1?(H.side=cn,H.needsUpdate=!0,F.renderBufferDirect(W,I,V,H,v,Te),H.side=yo,H.needsUpdate=!0,F.renderBufferDirect(W,I,V,H,v,Te),H.side=vr):F.renderBufferDirect(W,I,V,H,v,Te),v.onAfterRender(F,I,W,V,H,Te)}function Xl(v){let I=0;for(const W of v)W.texture!==null&&I++;return I}function ao(v,I,W){I.isScene!==!0&&(I=Hn);const V=Xe.get(v),H=b.state.lights,Te=b.state.shadowsArray,we=H.state.version,xe=ne.getParameters(v,H.state,Te,I,W,b.state.lightProbeGridArray),ye=ne.getProgramCacheKey(xe);let Ue=V.programs;V.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?I.environment:null,V.fog=I.fog;const je=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;V.envMap=N.get(v.envMap||V.environment,je),V.envMapRotation=V.environment!==null&&v.envMap===null?I.environmentRotation:v.envMapRotation,Ue===void 0&&(v.addEventListener("dispose",xt),Ue=new Map,V.programs=Ue,V.programVariants=new Map);let lt=Ue.get(ye);if(lt!==void 0){if(V.currentProgram===lt&&V.lightsStateVersion===we)return $l(v,xe),lt}else xe.uniforms=ne.getUniforms(v),K!==null&&v.isNodeMaterial&&K.build(v,W,xe),v.onBeforeCompile(xe,F),lt=ne.acquireProgram(xe,ye),Ue.set(ye,lt),V.uniforms=xe.uniforms;const Le=V.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(Le.clippingPlanes=Z.uniform),$l(v,xe),V.needsLights=r_(v),V.lightsStateVersion=we,V.needsLights&&(Le.ambientLightColor.value=H.state.ambient,Le.lightProbe.value=H.state.probe,Le.sunLights.value=H.state.sun,Le.sunLightShadows.value=H.state.sunShadow,Le.directionalLights.value=H.state.directional,Le.directionalLightShadows.value=H.state.directionalShadow,Le.spotLights.value=H.state.spot,Le.spotLightShadows.value=H.state.spotShadow,Le.rectAreaLights.value=H.state.rectArea,Le.ltc_1.value=H.state.rectAreaLTC1,Le.ltc_2.value=H.state.rectAreaLTC2,Le.pointLights.value=H.state.point,Le.pointLightShadows.value=H.state.pointShadow,Le.hemisphereLights.value=H.state.hemi,Le.sunShadowMatrix.value=H.state.sunShadowMatrix,Le.sunShadowCascade.value=H.state.sunShadowCascade,Le.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Le.spotLightMatrix.value=H.state.spotLightMatrix,Le.spotLightMap.value=H.state.spotLightMap,Le.pointShadowMatrix.value=H.state.pointShadowMatrix),V.numLightProbeGrids=Xl(b.state.lightProbeGridArray),V.currentProgram=lt,V.uniformsList=null,lt}function e_(v,I,W,V,H){const Te=Xe.get(v),we=Te.currentProgram.id+","+V+","+H;let xe=Te.programVariants.get(we);return xe===void 0?(xe=ao(v,I,W),Te.programVariants.set(we,xe)):(Te.currentProgram=xe,Te.uniformsList=null,Te.outputColorSpace=V,Te.toneMapping=H),xe}function ql(v){if(v.uniformsList===null){const I=v.currentProgram.getUniforms();v.uniformsList=gs.seqWithValue(I.seq,v.uniforms)}return v.uniformsList}function $l(v,I){const W=Xe.get(v);W.outputColorSpace=I.outputColorSpace,W.batching=I.batching,W.batchingColor=I.batchingColor,W.instancing=I.instancing,W.instancingColor=I.instancingColor,W.instancingMorph=I.instancingMorph,W.skinning=I.skinning,W.morphTargets=I.morphTargets,W.morphNormals=I.morphNormals,W.morphColors=I.morphColors,W.morphTargetsCount=I.morphTargetsCount,W.numClippingPlanes=I.numClippingPlanes,W.numIntersection=I.numClipIntersection,W.vertexAlphas=I.vertexAlphas,W.vertexTangents=I.vertexTangents,W.toneMapping=I.toneMapping}function t_(v,I,W,V,H){I.isScene!==!0&&(I=Hn),Ye.resetTextureUnits();const Te=I.fog,we=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?I.environment:null,xe=ve===null?F.outputColorSpace:ve.isXRRenderTarget===!0?ve.texture.colorSpace:pt.workingColorSpace,ye=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Ue=N.get(V.envMap||we,ye),je=V.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,lt=!!W.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Le=!!W.morphAttributes.position,ut=!!W.morphAttributes.normal,kt=!!W.morphAttributes.color;let At=Kn;V.toneMapped&&(ve===null||ve.isXRRenderTarget===!0)&&(At=F.toneMapping);const Nt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,gn=Nt!==void 0?Nt.length:0,Pe=Xe.get(V),Mn=b.state.lights;if(Yt===!0&&(An===!0||v!==ue)){const Ft=v===ue&&V.id===re;Z.setState(V,v,Ft)}let _t=!1,ui=!1;V.version===Pe.__version?Pe.needsLights&&Pe.lightsStateVersion!==Mn.state.version||H.isBatchedMesh&&Pe.batching===!1||!H.isBatchedMesh&&Pe.batching===!0||H.isBatchedMesh&&Pe.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Pe.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Pe.instancing===!1||!H.isInstancedMesh&&Pe.instancing===!0||H.isSkinnedMesh&&Pe.skinning===!1||!H.isSkinnedMesh&&Pe.skinning===!0||H.isInstancedMesh&&Pe.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Pe.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Pe.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Pe.instancingMorph===!1&&H.morphTexture!==null||Pe.envMap!==Ue||V.fog===!0&&Pe.fog!==Te||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==Z.numPlanes||Pe.numIntersection!==Z.numIntersection)||Pe.vertexAlphas!==je||Pe.vertexTangents!==lt||Pe.morphTargets!==Le||Pe.morphNormals!==ut||Pe.morphColors!==kt||Pe.morphTargetsCount!==gn||Pe.numLightProbeGrids!==Xl(b.state.lightProbeGridArray)?_t=!0:(Pe.outputColorSpace!==xe||Pe.toneMapping!==At)&&(ui=!0):(_t=!0,Pe.__version=V.version);let _n=Pe.currentProgram;(_t===!0||ui===!0)&&(_n=ui===!0?e_(V,I,H,xe,At):ao(V,I,H),K&&V.isNodeMaterial&&K.onUpdateProgram(V,_n,Pe));let es=!1,jr=!1,di=!1;const ht=_n.getUniforms(),dn=Pe.uniforms;if(Me.useProgram(_n.program)&&(es=!0,jr=!0,di=!0),V.id!==re&&(re=V.id,jr=!0),es||ue!==v){Me.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),ht.setValue(U,"projectionMatrix",v.projectionMatrix),ht.setValue(U,"viewMatrix",v.matrixWorldInverse);const rn=ht.map.cameraPosition;rn!==void 0&&rn.setValue(U,lr.setFromMatrixPosition(v.matrixWorld)),Lt.logarithmicDepthBuffer&&ht.setValue(U,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&ht.setValue(U,"isOrthographic",v.isOrthographicCamera===!0),ue!==v&&(ue=v,jr=!0,di=!0)}if(Pe.needsLights&&(Mn.state.sunShadowMap.length>0&&ht.setValue(U,"sunShadowMap",Mn.state.sunShadowMap,Ye),Mn.state.directionalShadowMap.length>0&&ht.setValue(U,"directionalShadowMap",Mn.state.directionalShadowMap,Ye),Mn.state.spotShadowMap.length>0&&ht.setValue(U,"spotShadowMap",Mn.state.spotShadowMap,Ye),Mn.state.pointShadowMap.length>0&&ht.setValue(U,"pointShadowMap",Mn.state.pointShadowMap,Ye)),H.isSkinnedMesh){ht.setOptional(U,H,"bindMatrix"),ht.setOptional(U,H,"bindMatrixInverse");const Ft=H.skeleton;Ft&&(Ft.boneTexture===null&&Ft.computeBoneTexture(),ht.setValue(U,"boneTexture",Ft.boneTexture,Ye))}H.isBatchedMesh&&(ht.setOptional(U,H,"batchingTexture"),ht.setValue(U,"batchingTexture",H._matricesTexture,Ye),ht.setOptional(U,H,"batchingIdTexture"),ht.setValue(U,"batchingIdTexture",H._indirectTexture,Ye),ht.setOptional(U,H,"batchingColorTexture"),H._colorsTexture!==null&&ht.setValue(U,"batchingColorTexture",H._colorsTexture,Ye));const nr=W.morphAttributes;if((nr.position!==void 0||nr.normal!==void 0||nr.color!==void 0)&&ee.update(H,W,_n),(jr||Pe.receiveShadow!==H.receiveShadow)&&(Pe.receiveShadow=H.receiveShadow,ht.setValue(U,"receiveShadow",H.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&I.environment!==null&&(dn.envMapIntensity.value=I.environmentIntensity),dn.dfgLUT!==void 0&&(dn.dfgLUT.value=dM()),jr){if(ht.setValue(U,"toneMappingExposure",F.toneMappingExposure),Pe.needsLights&&n_(dn,di),Te&&V.fog===!0&&fe.refreshFogUniforms(dn,Te),fe.refreshMaterialUniforms(dn,V,be,$e,b.state.transmissionRenderTarget[v.id]),Pe.needsLights&&Pe.numLightProbeGrids>0){const Ft=y;let rn=0;for(const Ur of b.state.lightProbeGridArray)Ur.texture!==null&&(Ft.textures[rn]=Ur.texture,Ft.min[rn]=Ur.boundingBox.min,Ft.max[rn]=Ur.boundingBox.max,Ft.resolution[rn]=Ur.resolution,rn++);for(const Ur in Ft)Ft[Ur].length=rn;dn.probesSH.value=Ft.textures,dn.probesMin.value=Ft.min,dn.probesMax.value=Ft.max,dn.probesResolution.value=Ft.resolution}gs.upload(U,ql(Pe),dn,Ye)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(gs.upload(U,ql(Pe),dn,Ye),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&ht.setValue(U,"center",H.center),ht.setValue(U,"modelViewMatrix",H.modelViewMatrix),ht.setValue(U,"normalMatrix",H.normalMatrix),ht.setValue(U,"modelMatrix",H.matrixWorld),V.uniformsGroups!==void 0){const Ft=V.uniformsGroups;for(let rn=0,Ur=Ft.length;rn<Ur;rn++){const Yl=Ft[rn];Ge.update(Yl,_n),Ge.bind(Yl,_n)}}return _n}function n_(v,I){v.ambientLightColor.needsUpdate=I,v.lightProbe.needsUpdate=I,v.sunLights.needsUpdate=I,v.sunLightShadows.needsUpdate=I,v.directionalLights.needsUpdate=I,v.directionalLightShadows.needsUpdate=I,v.pointLights.needsUpdate=I,v.pointLightShadows.needsUpdate=I,v.spotLights.needsUpdate=I,v.spotLightShadows.needsUpdate=I,v.rectAreaLights.needsUpdate=I,v.hemisphereLights.needsUpdate=I}function r_(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return $},this.getRenderTarget=function(){return ve},this.setRenderTargetTextures=function(v,I,W){const V=Xe.get(v);V.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Xe.get(v.texture).__webglTexture=I,Xe.get(v.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:W,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,I){const W=Xe.get(v);W.__webglFramebuffer=I,W.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(v,I=0,W=0){ve=v,J=I,$=W;let V=null,H=!1,Te=!1;if(v){const xe=Xe.get(v);if(xe.__useDefaultFramebuffer!==void 0){Me.bindFramebuffer(U.FRAMEBUFFER,xe.__webglFramebuffer),me.copy(v.viewport),qe.copy(v.scissor),at=v.scissorTest,Me.viewport(me),Me.scissor(qe),Me.setScissorTest(at),re=-1;return}else if(xe.__webglFramebuffer===void 0)Ye.setupRenderTarget(v);else if(xe.__hasExternalTextures)Ye.rebindTextures(v,Xe.get(v.texture).__webglTexture,Xe.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){const je=v.depthTexture;if(xe.__boundDepthTexture!==je){if(je!==null&&Xe.has(je)&&(v.width!==je.image.width||v.height!==je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ye.setupDepthRenderbuffer(v)}}const ye=v.texture;(ye.isData3DTexture||ye.isDataArrayTexture||ye.isCompressedArrayTexture)&&(Te=!0);const Ue=Xe.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Ue[I])?V=Ue[I][W]:V=Ue[I],H=!0):v.samples>0&&Ye.useMultisampledRTT(v)===!1?V=Xe.get(v).__webglMultisampledFramebuffer:Array.isArray(Ue)?V=Ue[W]:V=Ue,me.copy(v.viewport),qe.copy(v.scissor),at=v.scissorTest}else me.copy(Ke).multiplyScalar(be).floor(),qe.copy(Rt).multiplyScalar(be).floor(),at=Et;if(W!==0&&(V=ie),Me.bindFramebuffer(U.FRAMEBUFFER,V)&&Me.drawBuffers(v,V),Me.viewport(me),Me.scissor(qe),Me.setScissorTest(at),H){const xe=Xe.get(v.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+I,xe.__webglTexture,W)}else if(Te){const xe=I;for(let ye=0;ye<v.textures.length;ye++){const Ue=Xe.get(v.textures[ye]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+ye,Ue.__webglTexture,W,xe)}}else if(v!==null&&W!==0){const xe=Xe.get(v.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,xe.__webglTexture,W)}re=-1};function Kl(v){const I=Xe.get(v);return(I.__readFormat!==v.format||I.__readType!==v.type)&&(I.__readFormat=v.format,I.__readType=v.type,I.__formatReadable=Lt.textureFormatReadable(v.format),I.__typeReadable=Lt.textureTypeReadable(v.type)),I}this.readRenderTargetPixels=function(v,I,W,V,H,Te,we,xe=0){if(!(v&&v.isWebGLRenderTarget)){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ye=Xe.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&we!==void 0&&(ye=ye[we],Array.isArray(ye)&&(ye=ye[0])),ye){Me.bindFramebuffer(U.FRAMEBUFFER,ye);try{const Ue=v.textures[xe],je=Ue.format,lt=Ue.type;v.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+xe);const Le=Kl(Ue);if(Le.__formatReadable===!1){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Le.__typeReadable===!1){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=v.width-V&&W>=0&&W<=v.height-H&&U.readPixels(I,W,V,H,de.convert(je),de.convert(lt),Te)}finally{const Ue=ve!==null?Xe.get(ve).__webglFramebuffer:null;Me.bindFramebuffer(U.FRAMEBUFFER,Ue)}}},this.readRenderTargetPixelsAsync=async function(v,I,W,V,H,Te,we,xe=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ye=Xe.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&we!==void 0&&(ye=ye[we],Array.isArray(ye)&&(ye=ye[0])),ye)if(I>=0&&I<=v.width-V&&W>=0&&W<=v.height-H){Me.bindFramebuffer(U.FRAMEBUFFER,ye);const Ue=v.textures[xe],je=Ue.format,lt=Ue.type;v.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+xe);const Le=Kl(Ue);if(Le.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Le.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ut=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,ut),U.bufferData(U.PIXEL_PACK_BUFFER,Te.byteLength,U.STREAM_READ),U.readPixels(I,W,V,H,de.convert(je),de.convert(lt),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);const kt=ve!==null?Xe.get(ve).__webglFramebuffer:null;Me.bindFramebuffer(U.FRAMEBUFFER,kt);const At=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await c_(U,At,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,ut),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,Te),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(ut),U.deleteSync(At),Te}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,I=null,W=0){const V=Math.pow(2,-W),H=Math.floor(v.image.width*V),Te=Math.floor(v.image.height*V),we=I!==null?I.x:0,xe=I!==null?I.y:0;Ye.setTexture2D(v,0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,we,xe,H,Te),Me.unbindTexture()},this.copyTextureToTexture=function(v,I,W=null,V=null,H=0,Te=0){let we,xe,ye,Ue,je,lt,Le,ut,kt;const At=v.isCompressedTexture?v.mipmaps[Te]:v.image;if(W!==null)we=W.max.x-W.min.x,xe=W.max.y-W.min.y,ye=W.isBox3?W.max.z-W.min.z:1,Ue=W.min.x,je=W.min.y,lt=W.isBox3?W.min.z:0;else{const ht=Math.pow(2,-H);we=Math.floor(At.width*ht),xe=Math.floor(At.height*ht),v.isDataArrayTexture?ye=At.depth:v.isData3DTexture?ye=Math.floor(At.depth*ht):ye=1,Ue=0,je=0,lt=0}V!==null?(Le=V.x,ut=V.y,kt=V.z):(Le=0,ut=0,kt=0);const Nt=de.convert(I.format),gn=de.convert(I.type);let Pe;I.isData3DTexture?(Ye.setTexture3D(I,0),Pe=U.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(Ye.setTexture2DArray(I,0),Pe=U.TEXTURE_2D_ARRAY):(Ye.setTexture2D(I,0),Pe=U.TEXTURE_2D),Me.activeTexture(U.TEXTURE0),Me.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,I.flipY),Me.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),Me.pixelStorei(U.UNPACK_ALIGNMENT,I.unpackAlignment);const Mn=Me.getParameter(U.UNPACK_ROW_LENGTH),_t=Me.getParameter(U.UNPACK_IMAGE_HEIGHT),ui=Me.getParameter(U.UNPACK_SKIP_PIXELS),_n=Me.getParameter(U.UNPACK_SKIP_ROWS),es=Me.getParameter(U.UNPACK_SKIP_IMAGES);Me.pixelStorei(U.UNPACK_ROW_LENGTH,At.width),Me.pixelStorei(U.UNPACK_IMAGE_HEIGHT,At.height),Me.pixelStorei(U.UNPACK_SKIP_PIXELS,Ue),Me.pixelStorei(U.UNPACK_SKIP_ROWS,je),Me.pixelStorei(U.UNPACK_SKIP_IMAGES,lt);const jr=v.isDataArrayTexture||v.isData3DTexture,di=I.isDataArrayTexture||I.isData3DTexture;if(v.isDepthTexture){const ht=Xe.get(v),dn=Xe.get(I),nr=Xe.get(ht.__renderTarget),Ft=Xe.get(dn.__renderTarget);Me.bindFramebuffer(U.READ_FRAMEBUFFER,nr.__webglFramebuffer),Me.bindFramebuffer(U.DRAW_FRAMEBUFFER,Ft.__webglFramebuffer);for(let rn=0;rn<ye;rn++)jr&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Xe.get(v).__webglTexture,H,lt+rn),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Xe.get(I).__webglTexture,Te,kt+rn)),U.blitFramebuffer(Ue,je,Ue+we,je+xe,Le,ut,Le+we,ut+xe,U.DEPTH_BUFFER_BIT,U.NEAREST);Me.bindFramebuffer(U.READ_FRAMEBUFFER,null),Me.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(H!==0||v.isRenderTargetTexture||Xe.has(v)){const ht=Xe.get(v),dn=Xe.get(I);Me.bindFramebuffer(U.READ_FRAMEBUFFER,O),Me.bindFramebuffer(U.DRAW_FRAMEBUFFER,oe);for(let nr=0;nr<ye;nr++)jr?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,ht.__webglTexture,H,lt+nr):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ht.__webglTexture,H),di?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,dn.__webglTexture,Te,kt+nr):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,dn.__webglTexture,Te),H!==0?U.blitFramebuffer(Ue,je,Ue+we,je+xe,Le,ut,Le+we,ut+xe,U.COLOR_BUFFER_BIT,U.NEAREST):di?U.copyTexSubImage3D(Pe,Te,Le,ut,kt+nr,Ue,je,we,xe):U.copyTexSubImage2D(Pe,Te,Le,ut,Ue,je,we,xe);Me.bindFramebuffer(U.READ_FRAMEBUFFER,null),Me.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else di?v.isDataTexture||v.isData3DTexture?U.texSubImage3D(Pe,Te,Le,ut,kt,we,xe,ye,Nt,gn,At.data):I.isCompressedArrayTexture?U.compressedTexSubImage3D(Pe,Te,Le,ut,kt,we,xe,ye,Nt,At.data):U.texSubImage3D(Pe,Te,Le,ut,kt,we,xe,ye,Nt,gn,At):v.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,Te,Le,ut,we,xe,Nt,gn,At.data):v.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,Te,Le,ut,At.width,At.height,Nt,At.data):U.texSubImage2D(U.TEXTURE_2D,Te,Le,ut,we,xe,Nt,gn,At);Me.pixelStorei(U.UNPACK_ROW_LENGTH,Mn),Me.pixelStorei(U.UNPACK_IMAGE_HEIGHT,_t),Me.pixelStorei(U.UNPACK_SKIP_PIXELS,ui),Me.pixelStorei(U.UNPACK_SKIP_ROWS,_n),Me.pixelStorei(U.UNPACK_SKIP_IMAGES,es),Te===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&U.generateMipmap(Pe),Me.unbindTexture()},this.initRenderTarget=function(v){Xe.get(v).__webglFramebuffer===void 0&&Ye.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?Ye.setTextureCube(v,0):v.isData3DTexture?Ye.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?Ye.setTexture2DArray(v,0):Ye.setTexture2D(v,0),Me.unbindTexture()},this.resetState=function(){J=0,$=0,ve=null,Me.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ao}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=pt._getDrawingBufferColorSpace(e),t.unpackColorSpace=pt._getUnpackColorSpace()}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const mi={VERTEX:"vertex",FRAGMENT:"fragment"},ot={NONE:"none",FRAME:"frame",RENDER:"render",OBJECT:"object"},fM={BOOLEAN:"bool",INTEGER:"int",FLOAT:"float",VECTOR2:"vec2",VECTOR3:"vec3",VECTOR4:"vec4",MATRIX2:"mat2",MATRIX3:"mat3",MATRIX4:"mat4"},vi={READ_ONLY:"readOnly",WRITE_ONLY:"writeOnly",READ_WRITE:"readWrite"},wf=["fragment","vertex"],pM=["setup","analyze","generate"],hM=[...wf,"compute"],no=["x","y","z","w"],mM=[/^StackTrace\.js$/,/^TSLCore\.js$/,/^.*Node\.js$/,/^three\.webgpu.*\.js$/];function gM(n){const e=/(?:at\s+(.+?)\s+\()?(?:(.+?)@)?([^@\s()]+):(\d+):(\d+)/;return n.split(`
`).map(t=>{const r=t.match(e);if(!r)return null;const i=r[1]||r[2]||"",o=r[3].split("?")[0],s=parseInt(r[4],10),a=parseInt(r[5],10),c=o.split("/").pop();return{fn:i,file:c,line:s,column:a}}).filter(t=>t&&!mM.some(r=>r.test(t.file)))}class mn{constructor(e=null){this.isStackTrace=!0,this.stack=gM(e||new Error().stack)}getLocation(){if(this.stack.length===0)return"[Unknown location]";const e=this.stack[0],t=e.fn;return`${t?`"${t}()" at `:""}"${e.file}:${e.line}"`}getError(e){if(this.stack.length===0)return e;const t=this.stack.map(r=>{const i=`${r.file}:${r.line}:${r.column}`;return r.fn?`    at ${r.fn} (${i})`:`    at ${i}`}).join(`
`);return`${e}
${t}`}}function Mc(n,e=0){let t=3735928559^e,r=1103547991^e;if(Array.isArray(n))for(let i=0,o;i<n.length;i++)o=n[i],t=Math.imul(t^o,2654435761),r=Math.imul(r^o,1597334677);else for(let i=0,o;i<n.length;i++)o=n.charCodeAt(i),t=Math.imul(t^o,2654435761),r=Math.imul(r^o,1597334677);return t=Math.imul(t^t>>>16,2246822507),t^=Math.imul(r^r>>>13,3266489909),r=Math.imul(r^r>>>16,2246822507),r^=Math.imul(t^t>>>13,3266489909),4294967296*(2097151&r)+(t>>>0)}const zo=n=>Mc(n),Ws=n=>Mc(n),Xs=(...n)=>Mc(n),_M=new Map([[1,"float"],[2,"vec2"],[3,"vec3"],[4,"vec4"],[9,"mat3"],[16,"mat4"]]),nd=new WeakMap;function Ec(n){return _M.get(n)}function bo(n){if(/[iu]?vec\d/.test(n))return n.startsWith("ivec")?Int32Array:n.startsWith("uvec")?Uint32Array:Float32Array;if(/mat\d/.test(n)||/float/.test(n))return Float32Array;if(/uint/.test(n))return Uint32Array;if(/int/.test(n))return Int32Array;throw new Error(`THREE.NodeUtils: Unsupported type: ${n}`)}function qs(n){if(/float|int|uint|bool/.test(n))return 1;if(/vec2/.test(n))return 2;if(/vec3/.test(n))return 3;if(/vec4/.test(n)||/mat2/.test(n))return 4;if(/mat3/.test(n))return 9;if(/mat4/.test(n))return 16;He(`TSL: Unsupported type: ${n}`,new mn)}function Lf(n){if(/float|int|uint|bool/.test(n))return 1;if(/vec2/.test(n))return 2;if(/vec3/.test(n))return 3;if(/vec4/.test(n)||/mat2/.test(n))return 4;if(/mat3/.test(n))return 12;if(/mat4/.test(n))return 16;He(`TSL: Unsupported type: ${n}`,new mn)}function Pf(n){if(/float|int|uint|bool/.test(n))return 1;if(/vec2/.test(n))return 2;if(/vec3/.test(n)||/vec4/.test(n))return 4;if(/mat2/.test(n))return 2;if(/mat3/.test(n)||/mat4/.test(n))return 4;He(`TSL: Unsupported type: ${n}`,new mn)}function Hr(n){if(n==null)return null;const e=typeof n;return n.isNode===!0?"node":e==="number"?"float":e==="boolean"?"bool":e==="string"?"string":e==="function"?"shader":n.isVector2===!0?"vec2":n.isVector3===!0?"vec3":n.isVector4===!0?"vec4":n.isMatrix2===!0?"mat2":n.isMatrix3===!0?"mat3":n.isMatrix4===!0?"mat4":n.isColor===!0?"color":n instanceof ArrayBuffer?"ArrayBuffer":null}function If(n){if(n.isDepthTexture===!0)return"float";const e=n.format;let t;e===rf||e===_c||e===ji||e===Br||e===tf?t=1:e===Fn||e===gc?t=2:e===nf||e===xv?t=3:t=4;let r;if(n.type===Wr?r="uint":n.type===Gs?r="int":r="float",t===1)return r;let i=Ec(t);return r!=="float"&&(i=r[0]+i),i}function $s(n,...e){const t=n?n.slice(-4):void 0;return e.length===1&&(t==="vec2"?e=[e[0],e[0]]:t==="vec3"?e=[e[0],e[0],e[0]]:t==="vec4"&&(e=[e[0],e[0],e[0],e[0]])),n==="color"?new vt(...e):t==="vec2"?new Gt(...e):t==="vec3"?new Ae(...e):t==="vec4"?new Dt(...e):t==="mat2"?new hv(...e):t==="mat3"?new nt(...e):t==="mat4"?new bt(...e):n==="bool"?e[0]||!1:n==="float"||n==="int"||n==="uint"?e[0]||0:n==="string"?e[0]||"":n==="ArrayBuffer"?Uf(e[0]):null}function vM(n){let e=nd.get(n);return e===void 0&&(e={},nd.set(n,e)),e}function Df(n){let e="";const t=new Uint8Array(n);for(let r=0;r<t.length;r++)e+=String.fromCharCode(t[r]);return btoa(e)}function Nc(n,e){const t={...n,...e};return n.overrideNodes!==void 0&&e.overrideNodes!==void 0&&n.overrideNodes!==e.overrideNodes&&(t.overrideNodes=new Map([...n.overrideNodes,...e.overrideNodes])),t}function Uf(n){return Uint8Array.from(atob(n),e=>e.charCodeAt(0)).buffer}function Ks(n){return n[0]!==void 0&&n[0]!==null&&(n[0].isNode||Object.getPrototypeOf(n[0])!==Object.prototype)}var OP=Object.freeze({__proto__:null,arrayBufferToBase64:Df,base64ToArrayBuffer:Uf,getAlignmentFromType:Pf,getDataFromObject:vM,getLengthFromType:qs,getMemoryLengthFromType:Lf,getTextureType:If,getTypeFromLength:Ec,getTypedArrayFromType:bo,getValueFromType:$s,getValueType:Hr,hash:Xs,hashArray:Ws,hashString:zo,isArrayAsParameter:Ks,mergeContext:Nc});const xM={analyze:"setup",generate:"analyze"};let SM=0;class le extends mc{static get type(){return"Node"}constructor(e=null){super(),this.nodeType=e,this.updateType=ot.NONE,this.updateBeforeType=ot.NONE,this.updateAfterType=ot.NONE,this.version=0,this.name="",this.global=!1,this.parents=!1,this.assignable=!1,this.isNode=!0,this._inspectorNode=null,this._cacheKey=null,this._uuid=null,this._cacheKeyVersion=0,this.id=SM++,this.stackTrace=null,le.captureStackTrace===!0&&(this.stackTrace=new mn)}isCacheable(){return!0}toAssignable(){return this.assignable=!0,this.toStack()}isAssignable(e){return e.getDataFromNode(this).forceDeclaration===!0?!1:this.assignable}isAssign(e){return e.getDataFromNode(this).assign}_updateAssignable(e,t,r=this){const i=e.context.nodeLoop;if(t.stack===void 0&&e.buildStage==="setup")t.stack=e.declareBeforeBlock(this);else if(this.assignable===!0&&i&&e.buildStage==="analyze"&&r.isCacheable(e)===!1&&e.isDeterministic(r)===!1){const o=e.activeStacks.indexOf(t.stack),s=e.activeStacks.indexOf(e.getDataFromNode(i).stack);o!==-1&&s>=o&&(t.forceDeclaration=!0)}}_declaresAssignable(){return!0}_declareVariable(e,t,r,i,o){const s=e.getVarFromNode(this,null,r,void 0,i,!0,o),a=e.getPropertyName(s),c=i?e.generateLetStatement(s.type,a,s.count):e.generateVarStatement(s.type,a,s.count);return e.addLineFlowCode(`${c} = ${t}`,this),a}_isVariable(e,t){return(t.assign===!0||t.forceDeclaration===!0)&&this.getNodeType(e)!=="void"}_buildVariable(e,t,r){const i=this.getNodeType(e),o=e.getVectorType(i);if(t.propertyName===void 0){const s=this.generate.length<2?e.format(this.generate(e)||"",i,o):this.generate(e,o)||"";t.propertyName=this._declareVariable(e,s,o,!1,"variable")}return e.format(t.propertyName,o,r)}_isFunctionScope(){return!1}_checkFlowBlock(e,t){if(t.flowBlock!==void 0){const{guard:r,parent:i}=t.flowBlock,o=r!==void 0&&this._isFunctionScope();let s=e.flowBlock;for(;s!==null&&s!==t.flowBlock&&!(o&&s.guard===r&&s.parent===i);)s=s.parent;s===null&&(t.flowBlock=void 0,t.propertyName=void 0,t.snippet=void 0,t.generated=void 0)}}_setFlowBlock(e,t,r,i){const o=this.isGlobal(e)===!1||e.flow.code.length!==i;r===!1&&(t.propertyName!==void 0||t.snippet!==void 0)&&o&&e.flowBlock!==null&&(t.flowBlock=e.flowBlock)}set needsUpdate(e){e===!0&&this.version++}get uuid(){return this._uuid===null&&(this._uuid=lv()),this._uuid}get type(){return this.constructor.type}onUpdate(e,t){return this.updateType=t,this.update=e.bind(this),this}onFrameUpdate(e){return this.onUpdate(e,ot.FRAME)}onRenderUpdate(e){return this.onUpdate(e,ot.RENDER)}onObjectUpdate(e){return this.onUpdate(e,ot.OBJECT)}onReference(e){return this.updateReference=e.bind(this),this}updateReference(){return this}isGlobal(){return this.global}getChildren(){const e=this._getChildren(),t=[];for(let r=0;r<e.length;r++)t.push(e[r].childNode);return t}dispose(){this.dispatchEvent({type:"dispose"})}traverse(e){e(this);for(const t of this.getChildren())t.traverse(e)}_getChildren(e=new Set){const t=[];e.add(this);const r=Object.getOwnPropertyNames(this);for(let i=0;i<r.length;i++){const o=r[i];if(o.charCodeAt(0)===95)continue;const s=this[o];if(!(s===null||typeof s!="object"&&typeof s!="function"||e.has(s))){if(Array.isArray(s)===!0)for(let a=0;a<s.length;a++){const c=s[a];c&&c.isNode===!0&&t.push({property:o,index:a,childNode:c})}else if(s&&s.isNode===!0)t.push({property:o,childNode:s});else if(s&&Object.getPrototypeOf(s)===Object.prototype)for(const a in s){if(a.startsWith("_")===!0)continue;const c=s[a];c&&c.isNode===!0&&t.push({property:o,index:a,childNode:c})}}}return t}getCacheKey(e=!1,t=null){if(e=e||this.version!==this._cacheKeyVersion,e===!0||this._cacheKey===null){t===null&&(t=new Set);const r=[];for(const{property:i,childNode:o}of this._getChildren(t))r.push(zo(i.slice(0,-4)),o.getCacheKey(e,t));this._cacheKey=Xs(Ws(r),this.customCacheKey()),this._cacheKeyVersion=this.version}return this._cacheKey}customCacheKey(){return this.id}getScope(){return this}getHash(){return String(this.id)}getUpdateType(){return this.updateType}getUpdateBeforeType(){return this.updateBeforeType}getUpdateAfterType(){return this.updateAfterType}getElementType(e){const t=this.getNodeType(e);return e.getElementType(t)}getMemberType(){return"void"}getNodeType(e,t=null){const r=e.getDataFromNode(this);let i;return t!==null?(r.typeFromOutput=r.typeFromOutput||{},i=r.typeFromOutput[t],i===void 0&&(i=this.generateNodeType(e,t),r.typeFromOutput[t]=i)):(i=r.type,i===void 0&&(i=this.generateNodeType(e),r.type=i)),i}generateNodeType(e,t=null){const r=e.getNodeProperties(this);return r.outputNode?r.outputNode.getNodeType(e,t):this.nodeType}getShared(e){const t=this.getHash(e),r=e.getNodeFromHash(t);let i=null;if(r&&r!==this)i=r;else if(e.context.overrideNodes){const o=e.context.overrideNodes.get(this);if(o){const s=e.getDataFromNode(this),a=s.overrides||(s.overrides=new Map);a.has(o)===!1?(a.set(o,null),i=o(e).overrideNode(this,null),a.set(o,i)):i=a.get(o)}}return i||this}getArrayCount(){return null}setup(e){const t=e.getNodeProperties(this);let r=0;for(const i of this.getChildren())t["node"+r++]=i;return t.outputNode||null}analyze(e,t=null){const r=e.increaseUsage(this);if(this.parents===!0){const i=e.getDataFromNode(this,"any");i.stages=i.stages||{},i.stages[e.shaderStage]=i.stages[e.shaderStage]||[],i.stages[e.shaderStage].push(t)}if(r===1){const i=e.getNodeProperties(this);for(const o of Object.values(i))o&&o.isNode===!0&&o.build(e,this)}}generate(e,t){const{outputNode:r}=e.getNodeProperties(this);if(r&&r.isNode===!0)return r.build(e,t)}updateBefore(){We("Abstract function.")}updateAfter(){We("Abstract function.")}update(){We("Abstract function.")}_setupInspector(e){this._inspectorNode!==null&&e.buildStage==="setup"&&e.addNode(this._inspectorNode)}build(e,t=null){this._setupInspector(e);const r=this.getShared(e);if(this!==r)return r.build(e,t);const i=e.getDataFromNode(this);this.assignable===!0&&this._declaresAssignable()&&this._updateAssignable(e,i),i.buildStages=i.buildStages||{setup:!1,analyze:!1,generate:!1},i.buildStages[e.buildStage]=!0;const o=xM[e.buildStage];if(o&&i.buildStages[o]!==!0){const c=e.getBuildStage();e.setBuildStage(o),this.build(e),e.setBuildStage(c)}e.addChain(this);let s=null;const a=e.getBuildStage();if(a==="setup"){e.addNode(this),this.updateReference(e);const c=e.getNodeProperties(this);if(c.initialized!==!0){c.initialized=!0,c.outputNode=this.setup(e)||c.outputNode||null;for(const l of Object.values(c))if(l&&l.isNode===!0){if(l.parents===!0){const u=e.getNodeProperties(l);u.parents=u.parents||[],u.parents.push(this)}l.build(e)}e.addSequentialNode(this)}s=c.outputNode}else if(a==="analyze")this.analyze(e,t);else if(a==="generate"){this._checkFlowBlock(e,i);const c=i.propertyName!==void 0||i.snippet!==void 0,l=e.flow.code.length,u=this.isCacheable(e)&&e.isReference(t)===!1,d=u?e.getVectorType(this.getNodeType(e,t)):null,f=u&&d!=="void"&&t!=="void"&&i.usageCount>1,m=f?d:t;if(this.assignable===!0&&this._declaresAssignable()&&this._isVariable(e,i))s=this._buildVariable(e,i,t);else if(u&&i.propertyName!==void 0)s=e.format(i.propertyName,d,t);else{if(this.generate.length<2){const S=this.getNodeType(e);s=i.snippet,s===void 0&&(i.generated===void 0?(i.generated=!0,s=this.generate(e)||"",i.snippet=s):(We("Node: Recursion detected.",this),s="/* Recursion detected. */")),s=e.format(s,S,m)}else s=this.generate(e,m)||"";if(s===""&&m!==null&&m!=="void"&&m!=="OutputType"&&(He(`TSL: Invalid generated code, expected a "${m}".`),s=e.generateConst(m)),f){const S=this._declareVariable(e,s,d,i.assign!==!0,"cacheVariable");i.snippet=s,i.propertyName=S,s=e.format(S,d,t)}}this._setFlowBlock(e,i,c,l)}return e.removeChain(this),s}getSerializeChildren(){return this._getChildren()}serialize(e){const t=this.getSerializeChildren(),r={};for(const{property:i,index:o,childNode:s}of t)o!==void 0?(r[i]===void 0&&(r[i]=Number.isInteger(o)?[]:{}),r[i][o]=s.toJSON(e.meta).uuid):r[i]=s.toJSON(e.meta).uuid;Object.keys(r).length>0&&(e.inputNodes=r)}deserialize(e){if(e.inputNodes!==void 0){const t=e.meta.nodes;for(const r in e.inputNodes)if(Array.isArray(e.inputNodes[r])){const i=[];for(const o of e.inputNodes[r])i.push(t[o]);this[r]=i}else if(typeof e.inputNodes[r]=="object"){const i={};for(const o in e.inputNodes[r]){const s=e.inputNodes[r][o];i[o]=t[s]}this[r]=i}else{const i=e.inputNodes[r];this[r]=t[i]}}}toJSON(e){const{uuid:t,type:r}=this,i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{},nodes:{}});let o=e.nodes[t];o===void 0&&(o={uuid:t,type:r,meta:e,metadata:{version:4.7,type:"Node",generator:"Node.toJSON"}},i!==!0&&(e.nodes[o.uuid]=o),this.serialize(o),delete o.meta);function s(a){const c=[];for(const l in a){const u=a[l];delete u.metadata,c.push(u)}return c}if(i){const a=s(e.textures),c=s(e.images),l=s(e.nodes);a.length>0&&(o.textures=a),c.length>0&&(o.images=c),l.length>0&&(o.nodes=l)}return o}}le.captureStackTrace=!1;class ro extends le{static get type(){return"ArrayElementNode"}constructor(e,t){super(),this.node=e,this.indexNode=t,this.isArrayElementNode=!0}isCacheable(){return!1}getScope(){return this.node.getScope()}generateNodeType(e){return this.node.getElementType(e)}getMemberType(e,t){return this.node.getMemberType(e,t)}generate(e){const t=this.indexNode.getNodeType(e),r=this.node.build(e),i=this.indexNode.build(e,!e.isVector(t)&&e.isInteger(t)?t:"uint");return`${r}[ ${i} ]`}}class Qa extends le{static get type(){return"ConvertNode"}constructor(e,t){super(),this.node=e,this.convertTo=t}generateNodeType(e){const t=this.node.getNodeType(e);let r=null;for(const i of this.convertTo.split("|"))(r===null||e.getTypeLength(t)===e.getTypeLength(i))&&(r=i);return r}serialize(e){super.serialize(e),e.convertTo=this.convertTo}deserialize(e){super.deserialize(e),this.convertTo=e.convertTo}generate(e,t){const r=this.node,i=this.getNodeType(e),o=r.build(e,i);return e.format(o,i,t)}}class TM extends le{static get type(){return"JoinNode"}constructor(e=[],t=null){super(t),this.nodes=e}generateNodeType(e){return this.nodeType!==null?e.getVectorType(this.nodeType):e.getTypeFromLength(this.nodes.reduce((t,r)=>t+e.getTypeLength(r.getNodeType(e)),0))}generate(e,t){const r=this.getNodeType(e),i=e.getTypeLength(r),o=this.nodes,s=e.getComponentType(r),a=[];let c=0;for(const u of o){if(c>=i){He(`TSL: Length of parameters exceeds maximum length of function '${r}()' type.`,this.stackTrace);break}let d=u.getNodeType(e),f=e.getTypeLength(d),m;if(c+f>i&&(He(`TSL: Length of '${r}()' data exceeds maximum length of output type.`,this.stackTrace),f=i-c,d=e.getTypeFromLength(f)),c+=f,m=u.build(e,d),e.getComponentType(d)!==s){const S=e.getTypeFromLength(f,s);m=e.format(m,d,S)}a.push(m)}const l=`${e.getType(r)}( ${a.join(", ")} )`;return e.format(l,r,t)}}const MM=no.join("");class Of extends le{static get type(){return"SplitNode"}constructor(e,t="x"){super(),this.node=e,this.components=t,this.isSplitNode=!0}isCacheable(){return!1}getVectorLength(){let e=this.components.length;for(const t of this.components)e=Math.max(no.indexOf(t)+1,e);return e}getComponentType(e){return e.getComponentType(this.node.getNodeType(e))}generateNodeType(e){return e.getTypeFromLength(this.components.length,this.getComponentType(e))}getScope(){return this.node.getScope()}generate(e,t){const r=this.node,i=e.getTypeLength(r.getNodeType(e));let o=null;if(i>1){let s=null;this.getVectorLength()>=i&&(s=e.getTypeFromLength(this.getVectorLength(),this.getComponentType(e)));const c=r.build(e,s);this.components.length===i&&this.components===MM.slice(0,this.components.length)?o=e.format(c,s,t):o=e.format(`${c}.${this.components}`,this.getNodeType(e),t)}else o=r.build(e,t);return o}serialize(e){super.serialize(e),e.components=this.components}deserialize(e){super.deserialize(e),this.components=e.components}}class EM extends le{static get type(){return"SetNode"}constructor(e,t,r){super(),this.sourceNode=e,this.components=t,this.targetNode=r}generateNodeType(e){return this.sourceNode.getNodeType(e)}generate(e){const{sourceNode:t,components:r,targetNode:i}=this,o=this.getNodeType(e),s=e.getComponentType(i.getNodeType(e)),a=e.getTypeFromLength(r.length,s),c=i.build(e,a),l=t.build(e,o),u=e.getTypeLength(o),d=[];for(let f=0;f<u;f++){const m=no[f];m===r[0]?(d.push(c),f+=r.length-1):d.push(l+"."+m)}return`${e.getType(o)}( ${d.join(", ")} )`}}class NM extends le{static get type(){return"FlipNode"}constructor(e,t){super(),this.sourceNode=e,this.components=t}generateNodeType(e){return this.sourceNode.getNodeType(e)}generate(e){const{components:t,sourceNode:r}=this,i=this.getNodeType(e),o=r.build(e),s=e.getVarFromNode(this),a=e.getPropertyName(s);e.addLineFlowCode(a+" = "+o,this);const c=e.getTypeLength(i),l=[];let u=0;for(let d=0;d<c;d++){const f=no[d];f===t[u]?(l.push("1.0 - "+(a+"."+f)),u++):l.push(a+"."+f)}return`${e.getType(i)}( ${l.join(", ")} )`}}class Ac extends le{static get type(){return"InputNode"}constructor(e,t=null){super(t),this.isInputNode=!0,this.value=e,this.precision=null}isCacheable(){return!1}generateNodeType(){return this.nodeType===null?Hr(this.value):this.nodeType}getInputType(e){return this.getNodeType(e)}setPrecision(e){return this.precision=e,this}serialize(e){super.serialize(e),e.value=this.value,this.value&&this.value.toArray&&(e.value=this.value.toArray()),e.valueType=Hr(this.value),e.nodeType=this.nodeType,e.valueType==="ArrayBuffer"&&(e.value=Df(e.value)),e.precision=this.precision}deserialize(e){super.deserialize(e),this.nodeType=e.nodeType,this.value=Array.isArray(e.value)?$s(e.valueType,...e.value):e.value,this.precision=e.precision||null,this.value&&this.value.fromArray&&(this.value=this.value.fromArray(e.value))}generate(){We("Abstract function.")}}const rd=/float|u?int/;class Vn extends Ac{static get type(){return"ConstNode"}constructor(e,t=null){super(e,t),this.isConstNode=!0,this.isWeak=!1}generateConst(e){return e.generateConst(this.getNodeType(e),this.value)}generate(e,t){const r=this.getNodeType(e);if(rd.test(r)&&rd.test(t)){let i=this.value;return r==="int"?i=Math.trunc(i):r==="uint"&&(i=i>=0?Math.trunc(i):0),e.generateConst(t,i)}return e.format(this.generateConst(e),r,t)}serialize(e){super.serialize(e),e.isWeak=this.isWeak}deserialize(e){super.deserialize(e),this.isWeak=e.isWeak===!0}}class AM extends le{static get type(){return"MemberNode"}constructor(e,t){super(),this.structNode=e,this.property=t,this.isMemberNode=!0}isCacheable(){return!1}getScope(){return this.structNode.getScope()}hasMember(e){return this.structNode.isMemberNode&&this.structNode.hasMember(e)===!1?!1:this.structNode.getMemberType(e,this.property)!=="void"}generateNodeType(e){return this.hasMember(e)===!1?"float":this.structNode.getMemberType(e,this.property)}getMemberType(e,t){if(this.hasMember(e)===!1)return"float";const r=this.getNodeType(e);return e.getStructTypeNode(r).getMemberType(e,t)}generate(e){if(this.hasMember(e)===!1){We(`TSL: Member "${this.property}" does not exist in struct.`,this.stackTrace);const r=this.getNodeType(e);return e.generateConst(r)}return this.structNode.build(e)+"."+this.property}}let ri=null;const id=new WeakMap,ec=new Map;function k(n,e){if(ec.has(n)){We(`TSL: Redefinition of method chaining '${n}'.`);return}if(typeof e!="function")throw new Error(`THREE.TSL: Node element ${n} is not a function`);ec.set(n,e),n!=="assign"&&(le.prototype[n]=function(...t){return this.isStackNode?this.addToStack(e(...t)):e(this,...t)},le.prototype[n+"Assign"]=function(...t){return this.isStackNode?this.assign(t[0],e(...t)):this.assign(e(this,...t))})}const yM=n=>n.replace(/r|s/g,"x").replace(/g|t/g,"y").replace(/b|p/g,"z").replace(/a|q/g,"w"),od=n=>yM(n).split("").sort().join("");le.prototype.assign=function(...n){if(this.isStackNode!==!0)return ri!==null?ri.assign(this,...n):He("TSL: No stack defined for assign operation. Make sure the assign is inside a Fn().",new mn),this;{const e=ec.get("assign");return this.addToStack(e(...n))}};le.prototype.get=function(n){return new AM(this,n)};const Mo={},sd=new WeakMap;function Ff(n){let e=sd.get(n);return e===void 0&&(e={},sd.set(n,e)),e}function is(n,e,t){Mo[n]=Mo[e]=Mo[t]={get(){const s=Ff(this);let a=s[n];return a===void 0&&(a=new Of(this,n),s[n]=a),a},set(s){this[n].assign(Oe(s))}};const r=n.toUpperCase(),i=e.toUpperCase(),o=t.toUpperCase();le.prototype["set"+r]=le.prototype["set"+i]=le.prototype["set"+o]=function(s){const a=od(n);return new EM(this,a,Oe(s))},le.prototype["flip"+r]=le.prototype["flip"+i]=le.prototype["flip"+o]=function(){const s=od(n);return new NM(this,s)}}const dr=["x","y","z","w"],fr=["r","g","b","a"],pr=["s","t","p","q"];for(let n=0;n<4;n++){let e=dr[n],t=fr[n],r=pr[n];is(e,t,r);for(let i=0;i<4;i++){e=dr[n]+dr[i],t=fr[n]+fr[i],r=pr[n]+pr[i],is(e,t,r);for(let o=0;o<4;o++){e=dr[n]+dr[i]+dr[o],t=fr[n]+fr[i]+fr[o],r=pr[n]+pr[i]+pr[o],is(e,t,r);for(let s=0;s<4;s++)e=dr[n]+dr[i]+dr[o]+dr[s],t=fr[n]+fr[i]+fr[o]+fr[s],r=pr[n]+pr[i]+pr[o]+pr[s],is(e,t,r)}}}for(let n=0;n<32;n++)Mo[n]={get(){const e=Ff(this);let t=e[n];return t===void 0&&(t=new ro(this,new Vn(n,"uint")),e[n]=t),t},set(e){this[n].assign(Oe(e))}};Object.defineProperties(le.prototype,Mo);const RM=function(n,e=null){const t=Hr(n);return t==="node"?n:e===null&&(t==="float"||t==="boolean")||t&&t!=="shader"&&t!=="string"?Ms(n,e):t==="shader"?n.isFn?n:C(n):n},bM=function(n,e=null){for(const t in n)n[t]=Oe(n[t],e);return n},CM=function(n,e=null){const t=n.length;for(let r=0;r<t;r++)n[r]=Oe(n[r],e);return n},Vf=function(n,e=null,t=null,r=null){function i(u){return r!==null&&(Object.assign(u,r),r.assignable===!0&&(u=u.toAssignable())),u}let o,s=e,a,c;function l(u){let d;return s?d=/[a-z]/i.test(s)?s+"()":s:d=n.type,a!==void 0&&u.length<a?(He(`TSL: "${d}" parameter length is less than minimum required.`,new mn),u.concat(new Array(a-u.length).fill(0))):c!==void 0&&u.length>c?(He(`TSL: "${d}" parameter length exceeds limit.`,new mn),u.slice(0,c)):u}return e===null?o=(...u)=>i(new n(...Si(l(u)))):t!==null?(t=Oe(t),o=(...u)=>i(new n(e,...Si(l(u)),t))):o=(...u)=>i(new n(e,...Si(l(u)))),o.setParameterLength=(...u)=>(u.length===1?a=c=u[0]:u.length===2&&([a,c]=u),o),o.setName=u=>(s=u,o),o},wM=function(n,...e){return new n(...Si(e))};class LM extends le{constructor(e,t){super(),this.shaderNode=e,this.rawInputs=t,this.isShaderCallNodeInternal=!0}isCacheable(e){return this.getOutputNode(e).nodes.length===0}generateNodeType(e){return this.shaderNode.nodeType||this.getOutputNode(e).getNodeType(e)}getElementType(e){return this.getOutputNode(e).getElementType(e)}getMemberType(e,t){return this.getOutputNode(e).getMemberType(e,t)}call(e){const{shaderNode:t,rawInputs:r}=this,i=e.getNodeProperties(t),o=e.getClosestSubBuild(t.subBuilds)||"",s=o||"default";if(i[s])return i[s];const a=e.subBuildFn,c=e.fnCall;e.subBuildFn=o,e.fnCall=this;let l=null;const u=t.layout?e._getLayoutInputs(t,r):null;if(u!==null){const d=t.layout.inputs;if(Ks(u)){const x=u;for(let S=0;S<d.length;S++){const p=x[S];p&&p.isNode&&p.build(e)}}else{const x=u[0];for(const S of d){const p=x[S.name];p&&p.isNode&&p.build(e)}}const f=e.buildFunctionNode(t);e.addInclude(f);const m=PM(u);l=f.call(m)}else{let d=id.get(e);d===void 0&&(d=new Proxy(e,{get:(p,h,E)=>{let w;return Symbol.iterator===h?w=function*(){yield void 0}:w=Reflect.get(p,h,E),w}}),id.set(e,d));const f=r?IM(r):null,m=Array.isArray(r)?r.length>0:r!==null,x=t.jsFunc,S=m||x.length>1?x(f,d):x(d);l=Oe(S)}return e.subBuildFn=a,e.fnCall=c,t.once&&(i[s]=l),l}setupOutput(e){return e.addStack(),e.stack.outputNode=this.call(e),e.removeStack()}getOutputNode(e){const t=e.getNodeProperties(this),r=e.getSubBuildOutput(this);return t[r]=t[r]||this.setupOutput(e),t[r].subBuild=e.getClosestSubBuild(this),t[r]}generate(e,t){return this.getOutputNode(e).build(e,t)||""}build(e,t=null){this._setupInspector(e);const r=this.getShared(e);if(this!==r)return r.build(e,t);let i=null;const o=e.getBuildStage(),s=e.getNodeProperties(this),a=this.assignable===!0?e.getDataFromNode(this):null;a!==null&&this._updateAssignable(e,a);const c=e.getSubBuildOutput(this),l=this.getOutputNode(e),u=e.fnCall;if(e.fnCall=this,o==="setup"){const d=e.getSubBuildProperty("initialized",this);if(s[d]!==!0&&(s[d]=!0,s[c]=this.getOutputNode(e),s[c].build(e),this.shaderNode.subBuilds))for(const f of e.chaining){const m=e.getDataFromNode(f,"any");m.subBuilds=m.subBuilds||new Set;for(const x of this.shaderNode.subBuilds)m.subBuilds.add(x)}i=s[c]}else if(o==="analyze")(a===null||this._isVariable(e,a)===!1||e.increaseUsage(this)===1)&&l.build(e,t);else if(o==="generate")if(a!==null&&this._isVariable(e,a)){this._checkFlowBlock(e,a);const d=a.propertyName!==void 0,f=e.flow.code.length;i=this._buildVariable(e,a,t),this._setFlowBlock(e,a,d,f)}else i=l.build(e,t)||"";return e.fnCall=u,i}}function PM(n){let e;return Zs(n),Ks(n)?e=[...n]:e=n[0],e}function IM(n){let e=0;return Zs(n),new Proxy(n,{get:(t,r,i)=>{let o;if(r==="length")return o=n.length,o;if(Symbol.iterator===r)o=function*(){for(const s of n)yield s};else{if(n.length>0)if(Object.getPrototypeOf(n[0])===Object.prototype){const s=n[0];s[r]===void 0?o=s[e++]:o=Reflect.get(s,r,i)}else n[0]instanceof le&&(n[r]===void 0?o=n[e++]:o=Reflect.get(n,r,i));else o=Reflect.get(t,r,i);o=Oe(o)}return o}})}class DM extends le{constructor(e,t){super(t),this.jsFunc=e,this.layout=null,this.global=!0,this.once=!1}isCacheable(){return!1}setLayout(e){return this.layout=e,this}getLayout(){return this.layout}call(e=null){return new LM(this,e)}setup(){return this.call()}}const UM=[!1,!0],OM=[0,1,2,3],FM=[-1,-2],Bf=[.5,1.5,1/3,1e-6,1e6,Math.PI,Math.PI*2,1/Math.PI,2/Math.PI,1/(Math.PI*2),Math.PI/2],yc=new Map;for(const n of UM)yc.set(n,new Vn(n));const Rc=new Map;for(const n of OM)Rc.set(n,new Vn(n,"uint"));const Ys=new Map;for(const n of Rc.keys())Ys.set(n,new Vn(n,"int"));for(const n of FM)Ys.set(n,new Vn(n,"int"));const ko=new Map;for(const n of Ys.keys())ko.set(n,new Vn(n));for(const n of Bf)ko.set(n,new Vn(n));for(const n of Bf)ko.set(-n,new Vn(-n));const js={bool:yc,uint:Rc,ints:Ys,float:ko},Co=new Map(yc),Ms=(n,e)=>{if(Co.has(n))return Co.get(n);if(n.isNode===!0)return n;{const t=new Vn(n,e);return t.isWeak=!e&&typeof n=="number",t}};for(const n of ko.keys())Co.set(n,Ms(n));const Kt=function(n,e=null){return(...t)=>{for(const i of t)if(i===void 0)return He(`TSL: Invalid parameter for the type "${n}".`,new mn),new Vn(0,n);if((t.length===0||!["bool","float","int","uint"].includes(n)&&t.every(i=>{const o=typeof i;return o!=="object"&&o!=="function"}))&&(t=[$s(n,...t)]),t.length===1&&e!==null&&e.has(t[0])){const i=e.get(t[0]);return new Vn(i.value,i.nodeType).toAssignable()}if(t.length===1){const i=t[0],o=Ms(i,n);return o.nodeType===n?o===i?new Qa(o,n).toAssignable():Co.get(i)===o?new Vn(o.value,o.nodeType).toAssignable():o.toAssignable():new Qa(o,n).toAssignable()}const r=t.map(i=>Ms(i));return new TM(r,n).toAssignable()}};function xi(n){return n&&n.isNode&&n.traverse(e=>{e.isConstNode&&(n=e.value)}),!!n}const Gf=n=>n!=null?n.nodeType||n.convertTo||(typeof n=="string"?n:null):null;function ki(n,e){return new DM(n,e)}const Oe=(n,e=null)=>RM(n,e),VM=(n,e=null)=>{let t=Oe(n,e);if(t.isConstNode===!0&&Co.get(t.value)===t){const r=new Vn(t.value,t.nodeType);r.isWeak=t.isWeak,t=r}return t.toAssignable()},Zs=(n,e=null)=>new bM(n,e),Si=(n,e=null)=>new CM(n,e),Je=(n,e=null,t=null,r=null)=>new Vf(n,e,t,r),ae=(n,...e)=>new wM(n,...e),Q=(n,e=null,t=null,r={})=>new Vf(n,e,t,{...r,assignable:!0}),bc=(n,e)=>new Proxy(n,{get(t,r,i){return Reflect.get(e,r,i)},set(t,r,i){return Reflect.set(e,r,i)}});let BM=0;class GM extends le{constructor(e,t=null){super();let r=null;t!==null&&(typeof t=="object"?r=t.return:(typeof t=="string"?r=t:He("TSL: Invalid layout type.",new mn),t=null)),this.shaderNode=new ki(e,r),t!==null&&this.setLayout(t),this.isFn=!0}isCacheable(){return!1}setLayout(e){const t=this.shaderNode.nodeType;if(typeof e.inputs!="object"){const r={name:"fn"+BM++,type:t,inputs:[]};for(const i in e)i!=="return"&&r.inputs.push({name:i,type:e[i]});e=r}return this.shaderNode.setLayout(e),this}generateNodeType(e){return this.shaderNode.getNodeType(e)||"float"}call(...e){const t=this.shaderNode.call(e);return this.shaderNode.nodeType==="void"?t.toStack():t.toAssignable()}once(e=null){return this.shaderNode.once=!0,this.shaderNode.subBuilds=e,this}generate(e){const t=this.getNodeType(e);return He('TSL: "Fn()" was declared but not invoked. Try calling it like "Fn()( ...params )".',this.stackTrace),e.generateConst(t)}}function C(n,e=null){const t=new GM(n,e);return new Proxy(()=>{},{apply(r,i,o){return t.call(...o)},get(r,i,o){return Reflect.get(t,i,o)},set(r,i,o,s){return Reflect.set(t,i,o,s)}})}const tc=n=>{ri=n},Hf=()=>ri,ze=(...n)=>ri.If(...n),HM=(...n)=>ri.Switch(...n);function zf(n){return ri&&ri.addToStack(n),n}k("toStack",zf);const kf=new Kt("color"),T=new Kt("float",js.float),A=new Kt("int",js.ints),B=new Kt("uint",js.uint),Qn=new Kt("bool",js.bool),he=new Kt("vec2"),Pt=new Kt("ivec2"),Cc=new Kt("uvec2"),Wf=new Kt("bvec2"),P=new Kt("vec3"),wc=new Kt("ivec3"),Bn=new Kt("uvec3"),Lc=new Kt("bvec3"),Ce=new Kt("vec4"),Qi=new Kt("ivec4"),Ai=new Kt("uvec4"),Xf=new Kt("bvec4"),Js=new Kt("mat2"),Sn=new Kt("mat3"),Er=new Kt("mat4");k("toColor",kf);k("toFloat",T);k("toInt",A);k("toUint",B);k("toBool",Qn);k("toVec2",he);k("toIVec2",Pt);k("toUVec2",Cc);k("toBVec2",Wf);k("toVec3",P);k("toIVec3",wc);k("toUVec3",Bn);k("toBVec3",Lc);k("toVec4",Ce);k("toIVec4",Qi);k("toUVec4",Ai);k("toBVec4",Xf);k("toMat2",Js);k("toMat3",Sn);k("toMat4",Er);const qf=Je(ro).setParameterLength(2),$f=(n,e)=>new Qa(Oe(n),e),zM=(n,e)=>new Of(Oe(n),e);k("element",qf);k("convert",$f);class kM extends le{static get type(){return"AssignNode"}constructor(e,t){super(),this.targetNode=e,this.sourceNode=t,this.isAssignNode=!0}isCacheable(){return!1}generateNodeType(e,t){return t!=="void"?this.targetNode.getNodeType(e):"void"}needsSplitAssign(e){const{targetNode:t}=this;if(e.isAvailable("swizzleAssign")===!1&&t.isSplitNode&&t.components.length>1){const r=e.getTypeLength(t.node.getNodeType(e));return no.join("").slice(0,r)!==t.components}return!1}setup(e){const{targetNode:t,sourceNode:r}=this,i=t.getScope(),o=e.getDataFromNode(i);o.assign=!0;const s=e.getNodeProperties(this);s.sourceNode=r,s.targetNode=t.context({assign:!0})}generate(e,t){const{targetNode:r,sourceNode:i}=e.getNodeProperties(this),o=this.needsSplitAssign(e),s=r.build(e),a=r.getNodeType(e),c=i.build(e,a),l=i.getNodeType(e),u=e.getDataFromNode(this);let d;if(u.propertyName!==void 0)t!=="void"&&(d=s);else if(o){const f=e.getVarFromNode(this,null,a),m=e.getPropertyName(f);e.addLineFlowCode(`${m} = ${c}`,this);const x=r.node,p=x.node.context({assign:!0}).build(e);for(let h=0;h<x.components.length;h++){const E=x.components[h];e.addLineFlowCode(`${p}.${E} = ${m}[ ${h} ]`,this)}t!=="void"&&(d=s)}else d=`${s} = ${c}`,(t==="void"||l==="void")&&(e.addLineFlowCode(d,this),t!=="void"&&(d=s));return u.propertyName=s,e.format(d,a,t)}}const Kf=Je(kM).setParameterLength(2);k("assign",Kf);class ad extends le{static get type(){return"ArrayNode"}constructor(e,t,r=null){super(e),this.count=t,this.values=r,this.isArrayNode=!0}getArrayCount(){return this.count}generateNodeType(e){return this.nodeType===null?this.values[0].getNodeType(e):this.nodeType}getElementType(e){return this.getNodeType(e)}getMemberType(e,t){return this.nodeType===null?this.values[0].getMemberType(e,t):super.getMemberType(e,t)}generate(e){const t=this.getNodeType(e);return e.generateArray(t,this.count,this.values)}}const Es=(...n)=>{let e;if(n.length===1){const t=n[0].map(r=>Oe(r));e=new ad(null,t.length,t)}else{const t=n[0],r=n[1];e=new ad(t,r)}return e};k("toArray",(n,e)=>Es(Array(e).fill(n)));class Yf extends le{static get type(){return"UniformGroupNode"}constructor(e,t=!1,r=1,i=null){super("string"),this.name=e,this.shared=t,this.order=r,this.updateType=i,this.isUniformGroup=!0}isCacheable(){return!1}update(){this.needsUpdate=!0}serialize(e){super.serialize(e),e.name=this.name,e.version=this.version,e.shared=this.shared}deserialize(e){super.deserialize(e),this.name=e.name,this.version=e.version,this.shared=e.shared}}const jf=(n,e=1,t=null)=>new Yf(n,!1,e,t),Qs=(n,e=0,t=null)=>new Yf(n,!0,e,t),WM=Qs("frame",0,ot.FRAME),Ve=Qs("render",0,ot.RENDER),Zf=jf("object",1,ot.OBJECT);class Wo extends Ac{static get type(){return"UniformNode"}constructor(e,t=null){super(e,t),this.isUniformNode=!0,this.name="",this.groupNode=Zf}setName(e){return this.name=e,this}label(e){return We('TSL: "label()" has been deprecated. Use "setName()" instead.',new mn),this.setName(e)}setGroup(e){return this.groupNode=e,this}getGroup(){return this.groupNode}getUniformHash(e){return this.getHash(e)}getSharedNode(e){const t=this.getUniformHash(e);let r=e.getNodeFromHash(t);return r===void 0&&(e.setHashNode(this,t),r=this),r}onUpdate(e,t){return e=e.bind(this),super.onUpdate(r=>{const i=e(r,this);i!==void 0&&(this.value=i)},t)}getInputType(e){let t=super.getInputType(e);return t==="bool"&&(t="uint"),t}generate(e,t){const r=this.getNodeType(e),i=this.getSharedNode(e),o=i.getInputType(e),s=e.getUniformFromNode(i,o,e.shaderStage,this.name||e.context.nodeName),a=e.getPropertyName(s);e.context.nodeName!==void 0&&delete e.context.nodeName;let c=a;if(r==="bool"){const l=e.getDataFromNode(this);let u=l.propertyName;if(u===void 0){const d=e.getVarFromNode(this,null,"bool");u=e.getPropertyName(d),l.propertyName=u,c=e.format(a,o,r),e.addLineFlowCode(`${u} = ${c}`,this)}c=u}return e.format(c,r,t)}}const Fe=(n,e)=>{const t=Gf(e||n);if(t===n&&(n=$s(t)),n&&n.isNode===!0){let r=n.value;n.traverse(i=>{i.isConstNode===!0&&(r=i.value)}),n=r}return new Wo(n,t)};class dt extends le{static get type(){return"PropertyNode"}constructor(e,t=null,r=!1,i=null){super(e),this.name=t,this.varying=r,this.placeholderNode=Oe(i),this.isPropertyNode=!0,this.global=!0}isCacheable(){return!1}getNodeType(e){const t=super.getNodeType(e);return t==="output"?e.getOutputType():t}customCacheKey(){return zo(this.type+":"+(this.name||"")+":"+(this.varying?"1":"0"))}getHash(e){return this.name||super.getHash(e)}generate(e){let t;if(this.varying===!0)t=e.getVaryingFromNode(this,this.name),t.needsInterpolation=!0;else if(t=e.getVarFromNode(this,this.name),this.placeholderNode!==null&&e.hasWriteUsage(this)===!1){const r=this.placeholderNode.build(e,this.getNodeType(e));e.addLineFlowCode(`${e.getPropertyName(t)} = ${r}`,this)}return e.getPropertyName(t)}}const Ci=(n,e,t=null)=>new dt(n,e,!1,t),ea=(n,e,t=null)=>new dt(n,e,!0,t),En=ae(dt,"vec4","DiffuseColor"),XM=ae(dt,"vec3","DiffuseContribution"),qM=ae(dt,"float","DiffuseRoughness"),nc=ae(dt,"vec3","EmissiveColor"),Jf=ae(dt,"float","Roughness"),$M=ae(dt,"float","Metalness"),KM=ae(dt,"float","Clearcoat"),YM=ae(dt,"float","ClearcoatRoughness"),Qf=ae(dt,"vec3","Sheen"),ep=ae(dt,"float","SheenRoughness"),tp=ae(dt,"float","Iridescence"),jM=ae(dt,"float","IridescenceIOR"),ZM=ae(dt,"float","IridescenceThickness"),np=ae(dt,"float","AlphaT"),rp=ae(dt,"float","Anisotropy"),_s=ae(dt,"vec3","AnisotropyT"),Xi=ae(dt,"vec3","AnisotropyB"),JM=ae(dt,"color","SpecularColor"),QM=ae(dt,"color","SpecularColorBlended"),eE=ae(dt,"float","SpecularF90"),tE=ae(dt,"float","Shininess"),qi=ae(dt,"output","Output"),nE=ae(dt,"float","dashSize"),rE=ae(dt,"float","gapSize"),iE=ae(dt,"float","pointWidth"),oE=ae(dt,"float","IOR"),sE=ae(dt,"float","Transmission"),aE=ae(dt,"float","Thickness"),cE=ae(dt,"float","AttenuationDistance"),lE=ae(dt,"color","AttenuationColor"),uE=ae(dt,"float","Dispersion"),dE=ae(dt,"float","Retroreflectivity"),rc=ae(dt,"float","AmbientOcclusion",!1,1);class fE extends le{static get type(){return"FunctionCallNode"}constructor(e=null,t={}){super(),this.functionNode=e,this.parameters=t}setParameters(e){return this.parameters=e,this}getParameters(){return this.parameters}generateNodeType(e){return this.functionNode.getNodeType(e)}getMemberType(e,t){return this.functionNode.getMemberType(e,t)}generate(e){const t=[],r=this.functionNode,i=r.getInputs(e),o=this.parameters,s=(c,l)=>{const u=l.type,d=u==="pointer";let f;return d?f="&"+c.build(e):f=c.build(e,u),f};if(Array.isArray(o)){if(o.length>i.length)He("TSL: The number of provided parameters exceeds the expected number of inputs in 'Fn()'."),o.length=i.length;else if(o.length<i.length)for(He("TSL: The number of provided parameters is less than the expected number of inputs in 'Fn()'.");o.length<i.length;)o.push(T(0));for(let c=0;c<o.length;c++)t.push(s(o[c],i[c]))}else for(const c of i){const l=o[c.name];l!==void 0?t.push(s(l,c)):(He(`TSL: Input '${c.name}' not found in 'Fn()'.`),t.push(s(T(0),c)))}return`${r.build(e,"property")}( ${t.join(", ")} )`}}const ip=(n,...e)=>(e=e.length>1||e[0]&&e[0].isNode===!0?Si(e):Zs(e[0]),new fE(Oe(n),e));k("call",ip);const pE={"==":"equal","!=":"notEqual","<":"lessThan",">":"greaterThan","<=":"lessThanEqual",">=":"greaterThanEqual","%":"mod"};class Ut extends le{static get type(){return"OperatorNode"}constructor(e,t,r,...i){if(super(),i.length>0){let o=new Ut(e,t,r);for(let s=0;s<i.length-1;s++)o=new Ut(e,o,i[s]);t=o,r=i[i.length-1]}this.op=e,this.aNode=t,this.bNode=r,this.isOperatorNode=!0}getOperatorMethod(e,t){return e.getMethod(pE[this.op],t)}generateNodeType(e,t=null){const r=this.op,i=this.aNode,o=this.bNode,s=i.getNodeType(e),a=o?o.getNodeType(e):null;if(s==="void"||a==="void")return t||"void";if(r==="~"||r==="&"||r==="|"||r==="^"||r===">>"||r==="<<")return e.getIntegerType(s);if(r==="&&"||r==="||"||r==="^^")return"bool";if(r==="!"){const c=e.getTypeLength(s);return c>1?`bvec${c}`:"bool"}else if(r==="=="||r==="!="||r==="<"||r===">"||r==="<="||r===">="){const c=Math.max(e.getTypeLength(s),e.getTypeLength(a));return c>1?`bvec${c}`:"bool"}else{if(a===null)return s;{if(e.isMatrix(s)){if(e.isScalar(a))return s;if(e.isVector(a))return e.getVectorFromMatrix(s);if(e.isMatrix(a))return s}else if(e.isMatrix(a)){if(e.isScalar(s))return a;if(e.isVector(s))return e.getVectorFromMatrix(a)}const c=e.getTypeLength(a)>e.getTypeLength(s)?a:s,l=e.getPromotedComponentType(i,o);return e.changeComponentType(c,l)}}}generate(e,t){const r=this.op,{aNode:i,bNode:o}=this,s=this.getNodeType(e,t);let a=null,c=null;if(s!=="void")if(a=i.getNodeType(e),c=o?o.getNodeType(e):null,r==="<"||r===">"||r==="<="||r===">="||r==="=="||r==="!="){const f=Math.max(e.getTypeLength(a),e.getTypeLength(c));a=c=e.getTypeFromLength(f,e.getPromotedComponentType(i,o))}else r===">>"||r==="<<"?(a=s,c=e.changeComponentType(c,"uint")):e.isMatrix(a)?e.isScalar(c)?c="float":e.isVector(c)?c=e.getVectorFromMatrix(a):e.isMatrix(c)||(a=c=s):e.isMatrix(c)?e.isScalar(a)?a="float":e.isVector(a)?a=e.getVectorFromMatrix(c):a=c=s:a=c=s;else a=c=s;const l=i.build(e,a),u=o?o.build(e,c):null,d=e.getFunctionOperator(r);if(t!=="void"){const f=e.renderer.coordinateSystem===Ao;if(r==="=="||r==="!="||r==="<"||r===">"||r==="<="||r===">=")return f?e.isVector(a)?e.format(`${this.getOperatorMethod(e,t)}( ${l}, ${u} )`,s,t):e.format(`( ${l} ${r} ${u} )`,s,t):e.format(`( ${l} ${r} ${u} )`,s,t);if(r==="%")return e.isInteger(c)?e.format(`( ${l} % ${u} )`,s,t):e.format(`${this.getOperatorMethod(e,s)}( ${l}, ${u} )`,s,t);if(r==="!")return f&&e.isVector(a)?e.format(`not( ${l} )`,t):e.format(`( ${r} ${l} )`,a,t);if(r==="~")return e.format(`( ${r} ${l} )`,a,t);if(d)return e.format(`${d}( ${l}, ${u} )`,s,t);if(e.isMatrix(a)&&e.isScalar(c))return e.format(`( ${u} ${r} ${l} )`,s,t);if(e.isScalar(a)&&e.isMatrix(c))return e.format(`${l} ${r} ${u}`,s,t);{let m=`( ${l} ${r} ${u} )`;return!f&&s==="bool"&&e.isVector(a)&&e.isVector(c)&&(m=`all${m}`),e.format(m,s,t)}}else if(a!=="void")return d?e.format(`${d}( ${l}, ${u} )`,s,t):e.isMatrix(a)&&e.isScalar(c)?e.format(`${u} ${r} ${l}`,s,t):e.format(`${l} ${r} ${u}`,s,t)}serialize(e){super.serialize(e),e.op=this.op}deserialize(e){super.deserialize(e),this.op=e.op}}const mt=Q(Ut,"+").setParameterLength(2,1/0).setName("add"),Ze=Q(Ut,"-").setParameterLength(2,1/0).setName("sub"),Ie=Q(Ut,"*").setParameterLength(2,1/0).setName("mul"),Pn=Q(Ut,"/").setParameterLength(2,1/0).setName("div"),Pc=Q(Ut,"%").setParameterLength(2).setName("mod"),op=Q(Ut,"==").setParameterLength(2).setName("equal"),sp=Q(Ut,"!=").setParameterLength(2).setName("notEqual"),ap=Q(Ut,"<").setParameterLength(2).setName("lessThan"),Ic=Q(Ut,">").setParameterLength(2).setName("greaterThan"),cp=Q(Ut,"<=").setParameterLength(2).setName("lessThanEqual"),lp=Q(Ut,">=").setParameterLength(2).setName("greaterThanEqual"),up=Q(Ut,"&&").setParameterLength(2,1/0).setName("and"),dp=Q(Ut,"||").setParameterLength(2,1/0).setName("or"),fp=Q(Ut,"!").setParameterLength(1).setName("not"),pp=Q(Ut,"^^").setParameterLength(2).setName("xor"),hp=Q(Ut,"&").setParameterLength(2).setName("bitAnd"),mp=Q(Ut,"~").setParameterLength(1).setName("bitNot"),gp=Q(Ut,"|").setParameterLength(2).setName("bitOr"),_p=Q(Ut,"^").setParameterLength(2).setName("bitXor"),vp=Q(Ut,"<<").setParameterLength(2).setName("shiftLeft"),xp=Q(Ut,">>").setParameterLength(2).setName("shiftRight"),Sp=C(([n])=>(n.addAssign(1),n)),Tp=C(([n])=>(n.subAssign(1),n)),Mp=C(([n])=>{const e=A(n).toConst();return n.addAssign(1),e}),Ep=C(([n])=>{const e=A(n).toConst();return n.subAssign(1),e});k("add",mt);k("sub",Ze);k("mul",Ie);k("div",Pn);k("mod",Pc);k("equal",op);k("notEqual",sp);k("lessThan",ap);k("greaterThan",Ic);k("lessThanEqual",cp);k("greaterThanEqual",lp);k("and",up);k("or",dp);k("not",fp);k("xor",pp);k("bitAnd",hp);k("bitNot",mp);k("bitOr",gp);k("bitXor",_p);k("shiftLeft",vp);k("shiftRight",xp);k("incrementBefore",Sp);k("decrementBefore",Tp);k("increment",Mp);k("decrement",Ep);class R extends le{static get type(){return"MathNode"}constructor(e,t,r=null,i=null){if(super(),(e===R.MAX||e===R.MIN)&&arguments.length>3){let o=new R(e,t,r);for(let s=3;s<arguments.length-1;s++)o=new R(e,o,arguments[s]);t=o,r=arguments[arguments.length-1],i=null}this.method=e,this.aNode=t,this.bNode=r,this.cNode=i,this.isMathNode=!0}getInputType(e){const t=this.aNode.getNodeType(e),r=this.bNode?this.bNode.getNodeType(e):null,i=this.cNode?this.cNode.getNodeType(e):null,o=e.isMatrix(t)?0:e.getTypeLength(t),s=e.isMatrix(r)?0:e.getTypeLength(r),a=e.isMatrix(i)?0:e.getTypeLength(i);let c;if(o>s&&o>a?c=t:s>a?c=r:a>o?c=i:c=t,e.isMatrix(c))return c;const l=hE.has(this.method)?"float":e.getPromotedComponentType(this.aNode,this.bNode,this.cNode);return e.changeComponentType(c,l)}generateNodeType(e){const t=this.method;return t===R.LENGTH||t===R.DISTANCE||t===R.DOT||t===R.DETERMINANT?"float":t===R.CROSS?"vec3":t===R.ALL||t===R.ANY?"bool":t===R.EQUALS?e.changeComponentType(this.aNode.getNodeType(e),"bool"):this.getInputType(e)}setup(e){const{aNode:t,bNode:r,method:i}=this;let o=null;if(i===R.ONE_MINUS)o=Ze(1,t);else if(i===R.RECIPROCAL)o=Pn(T(1),t);else if(i===R.DIFFERENCE)o=yt(Ze(t,r));else if(i===R.TRANSFORM_DIRECTION){let s,a;e.isMatrix(t.getNodeType(e))?(s=t,a=r):(s=r,a=t),o=Gn(Ie(s,Ce(P(a),0)).xyz)}return o!==null?o:super.setup(e)}generate(e,t){if(e.getNodeProperties(this).outputNode)return super.generate(e,t);let i=this.method;const o=this.getNodeType(e),s=this.getInputType(e),a=this.aNode,c=this.bNode,l=this.cNode,u=e.renderer.coordinateSystem;if(i===R.NEGATE)return e.format("( - "+a.build(e,s)+" )",o,t);{const d=[];return i===R.CROSS?d.push(a.build(e,o),c.build(e,o)):u===Ao&&i===R.STEP?d.push(a.build(e,e.getTypeLength(a.getNodeType(e))===1?"float":s),c.build(e,s)):u===Ao&&(i===R.MIN||i===R.MAX)?d.push(a.build(e,s),c.build(e,e.getTypeLength(c.getNodeType(e))===1?e.getComponentType(s):s)):i===R.REFRACT?d.push(a.build(e,s),c.build(e,s),l.build(e,"float")):i===R.MIX?d.push(a.build(e,s),c.build(e,s),l.build(e,e.getTypeLength(l.getNodeType(e))===1?"float":s)):(u===Go&&i===R.ATAN&&c!==null&&(i="atan2"),e.shaderStage!=="fragment"&&(i===R.DFDX||i===R.DFDY)&&(He(`TSL: '${i}' is not supported in the ${e.shaderStage} stage.`,this.stackTrace),i="/*"+i+"*/"),d.push(a.build(e,s)),c!==null&&d.push(c.build(e,s)),l!==null&&d.push(l.build(e,s))),e.format(`${e.getMethod(i,o)}( ${d.join(", ")} )`,o,t)}}serialize(e){super.serialize(e),e.method=this.method}deserialize(e){super.deserialize(e),this.method=e.method}}R.ALL="all";R.ANY="any";R.RADIANS="radians";R.DEGREES="degrees";R.EXP="exp";R.EXP2="exp2";R.LOG="log";R.LOG2="log2";R.SQRT="sqrt";R.INVERSE_SQRT="inversesqrt";R.FLOOR="floor";R.CEIL="ceil";R.NORMALIZE="normalize";R.FRACT="fract";R.SIN="sin";R.SINH="sinh";R.COS="cos";R.COSH="cosh";R.TAN="tan";R.TANH="tanh";R.ASIN="asin";R.ASINH="asinh";R.ACOS="acos";R.ACOSH="acosh";R.ATAN="atan";R.ATANH="atanh";R.ABS="abs";R.SIGN="sign";R.LENGTH="length";R.NEGATE="negate";R.ONE_MINUS="oneMinus";R.DFDX="dFdx";R.DFDY="dFdy";R.ROUND="round";R.RECIPROCAL="reciprocal";R.TRUNC="trunc";R.FWIDTH="fwidth";R.TRANSPOSE="transpose";R.DETERMINANT="determinant";R.INVERSE="inverse";R.EQUALS="equals";R.MIN="min";R.MAX="max";R.STEP="step";R.REFLECT="reflect";R.DISTANCE="distance";R.DIFFERENCE="difference";R.DOT="dot";R.CROSS="cross";R.POW="pow";R.TRANSFORM_DIRECTION="transformDirection";R.MIX="mix";R.CLAMP="clamp";R.REFRACT="refract";R.SMOOTHSTEP="smoothstep";R.FACEFORWARD="faceforward";const hE=new Set([R.RADIANS,R.DEGREES,R.EXP,R.EXP2,R.LOG,R.LOG2,R.SQRT,R.INVERSE_SQRT,R.FLOOR,R.CEIL,R.NORMALIZE,R.FRACT,R.SIN,R.SINH,R.COS,R.COSH,R.TAN,R.TANH,R.ASIN,R.ASINH,R.ACOS,R.ACOSH,R.ATAN,R.ATANH,R.LENGTH,R.DFDX,R.DFDY,R.ROUND,R.TRUNC,R.FWIDTH,R.RECIPROCAL,R.STEP,R.REFLECT,R.DISTANCE,R.DOT,R.CROSS,R.POW,R.MIX,R.REFRACT,R.SMOOTHSTEP,R.FACEFORWARD]),ii=T(1e-6),mE=T(1e6),Dc=T(Math.PI),gE=T(Math.PI*2),_E=T(Math.PI*2),vE=T(Math.PI*.5),Np=Q(R,R.ALL).setParameterLength(1),Ap=Q(R,R.ANY).setParameterLength(1),yp=Q(R,R.RADIANS).setParameterLength(1),Rp=Q(R,R.DEGREES).setParameterLength(1),Uc=Q(R,R.EXP).setParameterLength(1),Ns=Q(R,R.EXP2).setParameterLength(1),ta=Q(R,R.LOG).setParameterLength(1),zr=Q(R,R.LOG2).setParameterLength(1),Dn=Q(R,R.SQRT).setParameterLength(1),na=Q(R,R.INVERSE_SQRT).setParameterLength(1),pn=Q(R,R.FLOOR).setParameterLength(1),ra=Q(R,R.CEIL).setParameterLength(1),Gn=Q(R,R.NORMALIZE).setParameterLength(1),sr=Q(R,R.FRACT).setParameterLength(1),Zt=Q(R,R.SIN).setParameterLength(1),bp=Q(R,R.SINH).setParameterLength(1),Rn=Q(R,R.COS).setParameterLength(1),Cp=Q(R,R.COSH).setParameterLength(1),wp=Q(R,R.TAN).setParameterLength(1),Lp=Q(R,R.TANH).setParameterLength(1),Pp=Q(R,R.ASIN).setParameterLength(1),Ip=Q(R,R.ASINH).setParameterLength(1),Dp=Q(R,R.ACOS).setParameterLength(1),Up=Q(R,R.ACOSH).setParameterLength(1),Oc=Q(R,R.ATAN).setParameterLength(1,2),Op=Q(R,R.ATANH).setParameterLength(1),yt=Q(R,R.ABS).setParameterLength(1),Fc=Q(R,R.SIGN).setParameterLength(1),As=Q(R,R.LENGTH).setParameterLength(1),Vc=Q(R,R.NEGATE).setParameterLength(1),Fp=Q(R,R.ONE_MINUS).setParameterLength(1),Bc=Q(R,R.DFDX).setParameterLength(1),Gc=Q(R,R.DFDY).setParameterLength(1),Vp=Q(R,R.ROUND).setParameterLength(1),Bp=Q(R,R.RECIPROCAL).setParameterLength(1),Hc=Q(R,R.TRUNC).setParameterLength(1),zc=Q(R,R.FWIDTH).setParameterLength(1),Gp=Q(R,R.TRANSPOSE).setParameterLength(1),Hp=Q(R,R.DETERMINANT).setParameterLength(1),zp=Q(R,R.INVERSE).setParameterLength(1),ar=Q(R,R.MIN).setParameterLength(2,1/0),$t=Q(R,R.MAX).setParameterLength(2,1/0),br=Q(R,R.STEP).setParameterLength(2),kp=Q(R,R.REFLECT).setParameterLength(2),Wp=Q(R,R.DISTANCE).setParameterLength(2),Xp=Q(R,R.DIFFERENCE).setParameterLength(2),In=Q(R,R.DOT).setParameterLength(2),Cr=Q(R,R.CROSS).setParameterLength(2),bn=Q(R,R.POW).setParameterLength(2),qp=n=>Ie(n,n),$p=n=>Ie(n,n,n),Kp=n=>Ie(n,n,n,n),Yp=Q(R,R.TRANSFORM_DIRECTION).setParameterLength(2),jp=(n,e)=>Gn(Ie(e,Ce(P(n),0)).xyz),Zp=(n,e)=>Gn(Ce(P(n),0).mul(e).xyz),Jp=n=>Ie(Fc(n),bn(yt(n),1/3)),kc=n=>In(n,n),Xt=Q(R,R.MIX).setParameterLength(3),er=(n,e=0,t=1)=>new R(R.CLAMP,Oe(n),Oe(e),Oe(t)),Wc=n=>er(n),Qp=Q(R,R.REFRACT).setParameterLength(3),oi=Q(R,R.SMOOTHSTEP).setParameterLength(3),Xc=Q(R,R.FACEFORWARD).setParameterLength(3),eh=C(([n])=>{const r=43758.5453,i=In(n.xy,he(12.9898,78.233)),o=Pc(i,Dc);return sr(Zt(o).mul(r))},{uv:"vec2",return:"float"}),th=(n,e,t)=>Xt(e,t,n),nh=(n,e,t)=>oi(e,t,n),rh=(n,e)=>br(e,n),xE=Xc,SE=na;k("all",Np);k("any",Ap);k("radians",yp);k("degrees",Rp);k("exp",Uc);k("exp2",Ns);k("log",ta);k("log2",zr);k("sqrt",Dn);k("inverseSqrt",na);k("floor",pn);k("ceil",ra);k("normalize",Gn);k("fract",sr);k("sin",Zt);k("sinh",bp);k("cos",Rn);k("cosh",Cp);k("tan",wp);k("tanh",Lp);k("asin",Pp);k("asinh",Ip);k("acos",Dp);k("acosh",Up);k("atan",Oc);k("atanh",Op);k("abs",yt);k("sign",Fc);k("length",As);k("lengthSq",kc);k("negate",Vc);k("oneMinus",Fp);k("dFdx",Bc);k("dFdy",Gc);k("round",Vp);k("reciprocal",Bp);k("trunc",Hc);k("fwidth",zc);k("min",ar);k("max",$t);k("step",rh);k("reflect",kp);k("distance",Wp);k("dot",In);k("cross",Cr);k("pow",bn);k("pow2",qp);k("pow3",$p);k("pow4",Kp);k("transformDirection",Yp);k("transformNormalByViewMatrix",jp);k("transformNormalByInverseViewMatrix",Zp);k("mix",th);k("clamp",er);k("refract",Qp);k("smoothstep",nh);k("faceForward",Xc);k("difference",Xp);k("saturate",Wc);k("cbrt",Jp);k("transpose",Gp);k("determinant",Hp);k("inverse",zp);k("rand",eh);class qc extends Error{constructor(e,t=null){super(e),this.name="NodeError",this.stackTrace=t}}class TE extends le{static get type(){return"ConditionalNode"}constructor(e,t,r=null){super(),this.condNode=e,this.ifNode=t,this.elseNode=r}isCacheable(){return!1}generateNodeType(e){const{condNode:t,ifNode:r,elseNode:i}=e.getNodeProperties(this);if(r===void 0)return e.flowBuildStage(this,"setup"),this.getNodeType(e);let o=r.getNodeType(e);if(i!==null){const a=i.getNodeType(e);e.getTypeLength(a)>e.getTypeLength(o)&&(o=a)}const s=e.getTypeLength(t.getNodeType(e));return s>1&&!e.isReference(o)&&(e.getTypeLength(o)===1||e.isVector(e.getVectorType(o)))&&(o=e.getTypeFromLength(Math.max(s,e.getTypeLength(o)),e.getComponentType(o))),o}setup(e){const{condNode:t,ifNode:r,elseNode:i}=this,o=e.getNodeProperties(this);o.condNode=t,o.ifNode=r,o.elseNode=i}generate(e,t){const r=this.getNodeType(e),i=e.getDataFromNode(this);if(i.propertyName!==void 0)return e.format(i.propertyName,r,t);const{condNode:o,ifNode:s,elseNode:a}=e.getNodeProperties(this),c=e.currentFunctionNode,l=t!=="void",u=l?Ci(r).build(e):"";i.propertyName=u;const d=o.getNodeType(e);if(e.getTypeLength(d)>1){const w=e.getVectorType(r);if(e.isReference(r)||!e.isVector(w))throw new qc(`TSL: select() with a vector condition ("${d}") requires scalar or vector values, received "${r}".`,this.stackTrace);let y;a!==null?y=a.build(e,r):y=e.generateConst(r);const D=e.changeComponentType(r,"bool"),b=o.build(e,D),g=s.build(e,r),M=e.getVectorSelect(b,g,y,r);return l?(e.addFlowCode(`
${e.tab}${u} = ${M};

`),e.format(u,r,t)):""}const m=o.build(e,"bool");if(e.context.uniformFlow&&a!==null){const w=s.build(e,r),y=a.build(e,r),D=e.getTernary(m,w,y);return e.format(D,r,t)}e.addFlowCode(`
${e.tab}if ( ${m} ) {

`).addFlowTab();const S=e.getDataFromNode(o),p=S.propertyName===m&&S.assign!==!0?m:void 0,h=e.flowBlock;e.flowBlock={parent:h,guard:p};let E=s.build(e,r);if(e.flowBlock=h,E&&(l?E=u+" = "+E+";":(E="return "+E+";",c===null&&(We("TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values.",this.stackTrace),E="// "+E))),e.removeFlowTab().addFlowCode(e.tab+"	"+E+`

`+e.tab+"}"),a!==null){e.addFlowCode(` else {

`).addFlowTab(),e.flowBlock={parent:h,guard:p!==void 0?"!"+p:void 0};let w=a.build(e,r);e.flowBlock=h,w&&(l?w=u+" = "+w+";":(w="return "+w+";",c===null&&(We("TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values.",this.stackTrace),w="// "+w))),e.removeFlowTab().addFlowCode(e.tab+"	"+w+`

`+e.tab+`}

`)}else e.addFlowCode(`

`);return e.format(u,r,t)}}const xn=Je(TE).setParameterLength(2,3);k("select",xn);class $c extends le{static get type(){return"ContextNode"}constructor(e=null,t={}){super(),this.isContextNode=!0,this.node=e,this.value=t}isCacheable(){return!1}getScope(){return this.node.getScope()}generateNodeType(e){return this.node.getNodeType(e)}getFlowContextData(){let e={};return this.traverse(t=>{t.isContextNode===!0&&(e=Nc(e,t.value))}),e}getMemberType(e,t){return this.node.getMemberType(e,t)}analyze(e){if(e.increaseUsage(this)===1){const r=e.addContext(this.value);this.node.build(e,this),e.setContext(r)}}setup(e){const t=e.addContext(this.value);this.node.build(e),e.setContext(t)}generate(e,t){const r=e.addContext(this.value),i=this.node.build(e,t);return e.setContext(r),i}}const cr=(n=null,e={})=>{let t=n;return(t===null||t.isNode!==!0)&&(e=t||e,t=null),new $c(t,e)},ih=n=>cr(n,{uniformFlow:!0}),Kc=(n,e)=>cr(n,{nodeName:e});function oh(n,e,t=null){return cr(t,{getShadow:({light:r,shadowColorNode:i})=>e===r?i.mul(n):i})}function sh(n,e=null){return cr(e,{getAO:(t,{material:r})=>r.transparent===!0?t:t!==null?t.mul(n):n})}function ah(n,e,t=null){const r=n.max(.001);return cr(t,{getAO:(i,{material:o})=>o.transparent===!0?i:i!==null?i.mul(r):r,getGI:(i,{material:o})=>{if(o.transparent===!0)return i;const s=e.div(r);return i!==null?i.add(s):s}})}function ch(n,e){return We('TSL: "label()" has been deprecated. Use "setName()" instead.'),Kc(n,e)}k("context",cr);k("label",ch);k("uniformFlow",ih);k("setName",Kc);k("builtinShadowContext",(n,e,t)=>oh(e,t,n));k("builtinAOContext",(n,e)=>sh(e,n));k("builtinGIContext",(n,e,t)=>ah(e,t,n));class ME extends le{static get type(){return"VarNode"}constructor(e,t=null,r=!1){super(),this.node=e,this.name=t,this.global=!0,this.isVarNode=!0,this.readOnly=r,this.parents=!0,this.assignable=!1}isCacheable(){return!1}setAssignable(e){return this.assignable=e,this}getAssignable(){return this.assignable}getMemberType(e,t){return this.node.getMemberType(e,t)}getElementType(e){return this.node.getElementType(e)}generateNodeType(e){return this.node.getNodeType(e)}getArrayCount(e){return this.node.getArrayCount(e)}_declaresAssignable(){return!1}_isFunctionScope(){return this.readOnly===!1&&this.assignable===!1}build(e,t=null){this._setupInspector(e);const r=this.getShared(e);if(this!==r)return r.build(e,t);const i=e.getDataFromNode(this);return this._updateAssignable(e,i,this.node),this.assignable&&i.forceDeclaration!==!0&&i.assign!==!0?this.node.build(e,t):super.build(e,t)}generate(e){const{node:t,name:r,readOnly:i}=this,o=this.getNodeType(e);if(o=="void")return this.isAssignable(e)!==!0&&He('TSL: ".toVar()" can not be used with void type.',this.stackTrace),t.build(e);const s=e.getVectorType(o),a=t.build(e,s),c=e.getVarFromNode(this,r,s,void 0,i,this.assignable),l=e.getPropertyName(c);let u=l;if(c.readOnly){const d=t.getArrayCount(e);u=e.isDeterministic(t)?e.generateConstStatement(c.type,l,d):e.generateLetStatement(c.type,l,d)}else c.local&&(u=e.generateVarStatement(c.type,l,c.count));return e.addLineFlowCode(`${u} = ${a}`,this),l}}const lh=Je(ME),uh=(n,e=null)=>lh(n,e).toStack(),dh=(n,e=null)=>lh(n,e,!0).toStack();k("toVar",uh);k("toConst",dh);class EE extends le{static get type(){return"SubBuild"}constructor(e,t,r=null){super(r),this.node=e,this.name=t,this.isSubBuildNode=!0}isCacheable(){return!1}generateNodeType(e){if(this.nodeType!==null)return this.nodeType;e.addSubBuild(this.name);const t=this.node.getNodeType(e);return e.removeSubBuild(),t}build(e,...t){this._setupInspector(e),e.addSubBuild(this.name);const r=this.node.build(e,...t);return e.removeSubBuild(),r}}const $i=(n,e,t=null)=>new EE(Oe(n),e,t);class NE extends le{static get type(){return"VaryingNode"}constructor(e,t=null){super(),this.node=$i(e,"VERTEX"),this.name=t,this.isVaryingNode=!0,this.interpolationType=null,this.interpolationSampling=null,this.global=!0}isCacheable(){return!1}setInterpolation(e,t=null){return this.interpolationType=e,this.interpolationSampling=t,this}getHash(e){return this.name||super.getHash(e)}generateNodeType(e){return this.node.getNodeType(e)}setupVarying(e){const t=e.getNodeProperties(this);let r=t.varying;if(r===void 0){const i=this.name,o=this.getNodeType(e),s=this.interpolationType,a=this.interpolationSampling;t.varying=r=e.getVaryingFromNode(this,i,o,s,a),t.node=$i(this.node,"VERTEX")}return r.needsInterpolation||(r.needsInterpolation=e.shaderStage==="fragment"),r}setup(e){if(e.context.inlineVaryings===!0&&e.shaderStage==="fragment"){let t=this.node;for(;t.isSubBuildNode===!0;)t=t.node;if(t.isIndexNode!==!0&&(t.isAttributeNode!==!0||t.getContextAttribute(e)))return this.node}this.setupVarying(e),e.flowNodeFromShaderStage(mi.VERTEX,this.node)}analyze(e){if(e.getNodeProperties(this).outputNode)return super.analyze(e);this.setupVarying(e),e.flowNodeFromShaderStage(mi.VERTEX,this.node)}generate(e){const{outputNode:t}=e.getNodeProperties(this);if(t)return t.build(e,this.getNodeType(e));const r=e.getSubBuildProperty("property",e.currentStack),i=e.getNodeProperties(this),o=this.setupVarying(e),s=e.shaderStage===mi.VERTEX?e.flowBlock:null;if(i[r]!==s){const a=this.getNodeType(e),c=e.getPropertyName(o,mi.VERTEX);if(e.shaderStage===mi.VERTEX){const l=i.node.build(e,a);e.addLineFlowCode(`${c} = ${l}`,this)}else e.flowNodeFromShaderStage(mi.VERTEX,i.node,a,c);i[r]=s}return e.getPropertyName(o)}}const Xr=Je(NE).setParameterLength(1,2),fh=n=>Xr(n);k("toVarying",Xr);k("toVertexStage",fh);const ph=C(([n])=>{const e=n.mul(.9478672986).add(.0521327014).pow(2.4),t=n.mul(.0773993808),r=n.lessThanEqual(.04045);return Xt(e,t,r)},{color:"vec3",return:"vec3"}),hh=C(([n])=>{const e=n.pow(.41666).mul(1.055).sub(.055),t=n.mul(12.92),r=n.lessThanEqual(.0031308);return Xt(e,t,r)},{color:"vec3",return:"vec3"}),Yc="WorkingColorSpace",AE="OutputColorSpace";class jc extends le{static get type(){return"ColorSpaceNode"}constructor(e,t,r){super("vec4"),this.colorNode=e,this.source=t,this.target=r}resolveColorSpace(e,t){return t===Yc?pt.workingColorSpace:t===AE?e.context.outputColorSpace||e.renderer.outputColorSpace:t}setup(e){const{colorNode:t}=this,r=this.resolveColorSpace(e,this.source),i=this.resolveColorSpace(e,this.target);let o=t;return pt.enabled===!1||r===i||!r||!i||(pt.getTransfer(r)===Tt&&(o=Ce(ph(o.rgb),o.a)),pt.getPrimaries(r)!==pt.getPrimaries(i)&&(o=Ce(Sn(pt._getMatrix(new nt,r,i)).mul(o.rgb),o.a)),pt.getTransfer(i)===Tt&&(o=Ce(hh(o.rgb),o.a))),o}}const mh=(n,e)=>new jc(Oe(n),Yc,e),Zc=(n,e)=>new jc(Oe(n),e,Yc),yE=(n,e,t)=>new jc(Oe(n),e,t);k("workingToColorSpace",mh);k("colorSpaceToWorking",Zc);class gh extends ro{static get type(){return"ReferenceElementNode"}constructor(e,t){super(e,t),this.referenceNode=e,this.isReferenceElementNode=!0}generateNodeType(){return this.referenceNode.uniformType}generate(e){const t=super.generate(e),r=this.referenceNode.getNodeType(e),i=this.getNodeType(e);return e.format(t,r,i)}}class _h extends le{static get type(){return"ReferenceBaseNode"}constructor(e,t,r=null,i=null){super(),this.property=e,this.uniformType=t,this.object=r,this.count=i,this.properties=e.split("."),this.reference=r,this.node=null,this.group=null,this.updateType=ot.OBJECT}isCacheable(){return!1}setGroup(e){return this.group=e,this}element(e){return new gh(this,Oe(e))}setNodeType(e){const t=Fe(null,e);this.group!==null&&t.setGroup(this.group),this.node=t}generateNodeType(e){return this.node===null&&(this.updateReference(e),this.updateValue()),this.node.getNodeType(e)}getValueFromReference(e=this.reference){const{properties:t}=this;let r=e[t[0]];for(let i=1;i<t.length;i++)r=r[t[i]];return r}updateReference(e){return this.reference=this.object!==null?this.object:e.object,this.reference}setup(){return this.updateValue(),this.node}update(){this.updateValue()}updateValue(){this.node===null&&this.setNodeType(this.uniformType);const e=this.getValueFromReference();Array.isArray(e)?this.node.array=e:this.node.value=e}}const FP=(n,e,t)=>new _h(n,e,t);class RE extends _h{static get type(){return"RendererReferenceNode"}constructor(e,t,r=null){super(e,t,r),this.renderer=r,this.setGroup(Ve)}updateReference(e){return this.reference=this.renderer!==null?this.renderer:e.renderer,this.reference}}const vh=(n,e,t=null)=>new RE(n,e,t);class bE extends le{static get type(){return"ToneMappingNode"}constructor(e,t=Sh,r=null){super("vec3"),this._toneMapping=e,this.exposureNode=t,this.colorNode=r}customCacheKey(){return Xs(this._toneMapping)}setToneMapping(e){return this._toneMapping=e,this}getToneMapping(){return this._toneMapping}setup(e){const t=this.colorNode||e.context.color,r=this._toneMapping;if(r===Kn)return t;let i=null;const o=e.renderer.library.getToneMappingFunction(r);return o!==null?i=Ce(o(t.rgb,this.exposureNode),t.a):(He("ToneMappingNode: Unsupported Tone Mapping configuration.",r),i=t),i}}const xh=(n,e,t)=>new bE(n,Oe(e),Oe(t)),Sh=vh("toneMappingExposure","float");k("toneMapping",(n,e,t)=>xh(e,t,n));const cd=new WeakMap;function ld(n,e){let t=cd.get(n);return t===void 0&&(t=new pv(n,e),cd.set(n,t)),t}class Or extends Ac{static get type(){return"BufferAttributeNode"}constructor(e,t=null,r=0,i=0){super(e,t),this.isBufferNode=!0,this.bufferType=t,this.bufferStride=r,this.bufferOffset=i,this.usage=xc,this.instanced=!1,this.attribute=null,this.global=!0,e&&e.isBufferAttribute===!0&&e.itemSize<=4?(this.attribute=e,this.usage=e.usage,this.instanced=e.isInstancedBufferAttribute):e&&e.isInterleavedBufferAttribute===!0&&(this.attribute=e,this.usage=e.data.usage)}getHash(e){let t;if(this.bufferStride===0&&this.bufferOffset===0){let r=e.globalCache.getData(this.value);r===void 0&&(r={node:this},e.globalCache.setData(this.value,r)),t=r.node.id}else t=this.id;return String(t)}generateNodeType(e){return this.bufferType===null&&(this.bufferType=e.getTypeFromAttribute(this.attribute)),this.bufferType}setup(e){if(this.attribute!==null)return;const t=this.getNodeType(e),r=e.getTypeLength(t),i=this.value,o=this.bufferStride||r,s=this.bufferOffset;let a;i.isInterleavedBuffer===!0?a=i:i.isBufferAttribute===!0?a=ld(i.array,o):a=ld(i,o);const c=new Sc(a,r,s);a.setUsage(this.usage),this.attribute=c,this.attribute.isInstancedBufferAttribute=this.instanced}generate(e){const t=this.getNodeType(e),r=e.context.nodeName;r!==void 0&&delete e.context.nodeName;const i=e.getBufferAttributeFromNode(this,t,r),o=e.getPropertyName(i);let s=null;if(e.shaderStage==="vertex"||e.shaderStage==="compute")this.name=o,s=o;else{let a;r&&(a=r+"Varying"),s=Xr(this,a).build(e,t)}return s}getInputType(){return"bufferAttribute"}setUsage(e){return this.usage=e,this.attribute&&this.attribute.isBufferAttribute===!0&&(this.attribute.usage=e),this}setInstanced(e){return this.instanced=e,this}getObjectAttribute(){return this.attribute}}function ia(n,e=null,t=0,r=0,i=xc,o=!1){return e==="mat3"||e===null&&n.itemSize===9?Sn(new Or(n,"vec3",9,0).setUsage(i).setInstanced(o),new Or(n,"vec3",9,3).setUsage(i).setInstanced(o),new Or(n,"vec3",9,6).setUsage(i).setInstanced(o)):e==="mat4"||e===null&&n.itemSize===16?Er(new Or(n,"vec4",16,0).setUsage(i).setInstanced(o),new Or(n,"vec4",16,4).setUsage(i).setInstanced(o),new Or(n,"vec4",16,8).setUsage(i).setInstanced(o),new Or(n,"vec4",16,12).setUsage(i).setInstanced(o)):new Or(n,e,t,r).setUsage(i)}const Jc=(n,e=null,t=0,r=0)=>ia(n,e,t,r),CE=(n,e=null,t=0,r=0)=>ia(n,e,t,r,Ji),Qc=(n,e=null,t=0,r=0)=>ia(n,e,t,r,xc,!0),el=(n,e=null,t=0,r=0)=>ia(n,e,t,r,Ji,!0);k("toAttribute",n=>Jc(n.value,n.bufferType));class Ct extends le{static get type(){return"IndexNode"}constructor(e){super("uint"),this.scope=e,this.isIndexNode=!0}isCacheable(){return!1}generate(e){const t=this.getNodeType(e),r=this.scope;let i;if(r===Ct.VERTEX)i=e.getVertexIndex();else if(r===Ct.INSTANCE)i=e.getInstanceIndex();else if(r===Ct.DRAW)i=e.getDrawIndex();else if(r===Ct.INVOCATION_LOCAL)i=e.getInvocationLocalIndex();else if(r===Ct.INVOCATION_SUBGROUP)i=e.getInvocationSubgroupIndex();else if(r===Ct.SUBGROUP)i=e.getSubgroupIndex();else throw new Error("THREE.IndexNode: Unknown scope: "+r);let o;return e.shaderStage==="vertex"||e.shaderStage==="compute"?o=i:o=Xr(this).build(e,t),o}}Ct.VERTEX="vertex";Ct.INSTANCE="instance";Ct.SUBGROUP="subgroup";Ct.INVOCATION_LOCAL="invocationLocal";Ct.INVOCATION_SUBGROUP="invocationSubgroup";Ct.DRAW="draw";const wo=ae(Ct,Ct.VERTEX),Yn=ae(Ct,Ct.INSTANCE),wE=ae(Ct,Ct.SUBGROUP),LE=ae(Ct,Ct.INVOCATION_SUBGROUP),PE=ae(Ct,Ct.INVOCATION_LOCAL),Th=ae(Ct,Ct.DRAW);class IE extends le{static get type(){return"ComputeNode"}constructor(e,t){super("void"),this.isComputeNode=!0,this.computeNode=e,this.workgroupSize=t,this.count=null,this.dispatchSize=null,this.version=1,this.name="",this.onInitFunction=null,this.countNode=null,this.updateBeforeType=ot.FRAME}isCacheable(){return!1}setName(e){return this.name=e,this}label(e){return We('TSL: "label()" has been deprecated. Use "setName()" instead.',new mn),this.setName(e)}onInit(e){return this.onInitFunction=e,this}getUpdateBeforeType(e){return e.compute!==this?this.updateBeforeType:ot.NONE}updateBefore({renderer:e}){e.compute(this)}setup(e){this.count!==null&&this.countNode===null&&(this.countNode=Fe(this.count,"uint").onObjectUpdate(()=>this.count));const t=this.computeNode.build(e);if(t){const r=e.getNodeProperties(this);r.outputComputeNode=t.outputNode,t.outputNode=null}return t}generate(e,t){const{shaderStage:r}=e;if(r==="compute"){const i=this.computeNode.build(e,"void");if(i!==""&&e.addLineFlowCode(i,this),this.count!==null&&e.allowEarlyReturns===!0){const o=this.countNode.build(e,"uint"),s=Yn.build(e,"uint");e.flow.code=`${e.tab}if ( ${s} >= ${o} ) { return; }

${e.flow.code}`}}else{const o=e.getNodeProperties(this).outputComputeNode;if(o)return o.build(e,t)}}}const tl=(n,e=[64])=>{(e.length===0||e.length>3)&&He("TSL: compute() workgroupSize must have 1, 2, or 3 elements",new mn);for(let t=0;t<e.length;t++){const r=e[t];(typeof r!="number"||r<=0||!Number.isInteger(r))&&He(`TSL: compute() workgroupSize element at index [ ${t} ] must be a positive integer`,new mn)}for(;e.length<3;)e.push(1);return new IE(Oe(n),e)},Mh=(n,e,t)=>{const r=tl(n,t);return typeof e=="number"?r.count=e:r.dispatchSize=e,r};k("compute",Mh);k("computeKernel",tl);class DE extends le{static get type(){return"IsolateNode"}constructor(e,t=!0){super(),this.node=e,this.parent=t,this.isIsolateNode=!0}isCacheable(){return!1}generateNodeType(e){const t=e.getCache(),r=e.getCacheFromNode(this,this.parent);e.setCache(r);const i=this.node.getNodeType(e);return e.setCache(t),i}build(e,...t){this._setupInspector(e);const r=e.getCache(),i=e.getCacheFromNode(this,this.parent);e.setCache(i);const o=this.node.build(e,...t);return e.setCache(r),o}setParent(e){return this.parent=e,this}getParent(){return this.parent}}const nl=n=>new DE(Oe(n));function Eh(n,e=!0){return We('TSL: "cache()" has been deprecated. Use "isolate()" instead.'),nl(n).setParent(e)}k("cache",Eh);k("isolate",nl);class UE extends le{static get type(){return"BypassNode"}constructor(e,t){super(),this.isBypassNode=!0,this.outputNode=e,this.callNode=t}isCacheable(){return!1}generateNodeType(e){return this.outputNode.getNodeType(e)}generate(e){const t=this.callNode.build(e,"void");return t!==""&&e.addLineFlowCode(t,this),this.outputNode.build(e)}}const Nh=Je(UE).setParameterLength(2);k("bypass",Nh);const rl=C(([n,e,t,r=T(0),i=T(1),o=Qn(!1)])=>{let s=n.sub(e).div(t.sub(e));return xi(o)&&(s=s.clamp()),s.mul(i.sub(r)).add(r)});function Ah(n,e,t,r=T(0),i=T(1)){return rl(n,e,t,r,i,!0)}k("remap",rl);k("remapClamp",Ah);class OE extends le{static get type(){return"ExpressionNode"}constructor(e="",t="void"){super(t),this.snippet=e}isCacheable(){return!1}generate(e,t){const r=this.getNodeType(e),i=this.snippet;if(r==="void")e.addLineFlowCode(i,this);else return e.format(i,r,t)}}const $n=Je(OE).setParameterLength(1,2),yh=n=>(n?xn(n,$n("discard")):$n("discard")).toStack(),FE=()=>$n("return").toStack();k("discard",yh);const il=C(([n])=>Ce(n.rgb.mul(n.a),n.a),{color:"vec4",return:"vec4"}),Rh=C(([n])=>n.a.equal(0).select(Ce(0),Ce(n.rgb.div(n.a),n.a)),{color:"vec4",return:"vec4"});class VE extends le{static get type(){return"RenderOutputNode"}constructor(e,t,r){super("vec4"),this.colorNode=e,this._toneMapping=t,this.outputColorSpace=r,this.premultipliedAlpha=!0,this.isRenderOutputNode=!0}setToneMapping(e){return this._toneMapping=e,this}getToneMapping(){return this._toneMapping}setup({context:e}){let t=this.colorNode||e.color;t=Ce(t.rgb,t.a.clamp(0,1)),this.premultipliedAlpha===!0&&(t=Rh(t));const r=(this._toneMapping!==null?this._toneMapping:e.toneMapping)||Kn,i=(this.outputColorSpace!==null?this.outputColorSpace:e.outputColorSpace)||Jr;return r!==Kn&&(t=t.toneMapping(r)),i!==Jr&&i!==pt.workingColorSpace&&(t=t.workingToColorSpace(i)),this.premultipliedAlpha===!0&&(t=il(t)),t}}const bh=(n,e=null,t=null)=>new VE(Oe(n),e,t);k("renderOutput",bh);class BE extends le{static get type(){return"DebugNode"}constructor(e,t=null){super(),this.node=e,this.callback=t}generateNodeType(e){return this.node.getNodeType(e)}setup(e){return this.node.build(e)}analyze(e){return this.node.build(e)}generate(e){const t=this.callback,r=this.node.build(e);if(t!==null)t(e,r);else{const i="--- TSL debug - "+e.shaderStage+" shader ---",o="-".repeat(i.length);let s="";s+="// #"+i+`#
`,s+=e.flow.code.replace(/^\t/mg,"")+`
`,s+="/* ... */ "+r+` /* ... */
`,s+="// #"+o+`#
`,Ya(s)}return r}}const Ch=(n,e=null)=>new BE(Oe(n),e).toStack();k("debug",Ch);class GE extends mc{constructor(){super(),this._renderer=null,this.currentFrame=null,this.isRunning=!1,this.enabled=!0}get nodeFrame(){return this._renderer._nodes.nodeFrame}setRenderer(e){return this._renderer=e,this}getRenderer(){return this._renderer}begin(){this.isRunning=!0}finish(){this.isRunning=!1}inspect(){}computeAsync(){}beginCompute(){}finishCompute(){}beginRender(){}finishRender(){}copyTextureToTexture(){}copyFramebufferToTexture(){}dispose(){this.isRunning===!0&&this.finish(),this.dispatchEvent({type:"dispose"})}}class HE extends le{static get type(){return"InspectorNode"}constructor(e,t="",r=null){super(),this.node=e,this.name=t,this.callback=r,this.updateType=ot.FRAME,this.isInspectorNode=!0}getName(){return this.name||this.node.name}update(e){const{renderer:t}=e;t.backend.isWebGPUBackend!==!0&&t.inspector.constructor!==GE&&wn('TSL: ".toInspector()" is only available with WebGPU.'),t.inspector.inspect(this)}generateNodeType(e){return this.node.getNodeType(e)}}function wh(n,e="",t=null){return n=Oe(n),n._inspectorNode=new HE(n,e,t),n}k("toInspector",wh);function zE(n){We("TSL: AddNodeElement has been removed in favor of tree-shaking. Trying add",n)}class Lh extends le{static get type(){return"AttributeNode"}constructor(e,t=null){super(t),this.global=!0,this._attributeName=e}isCacheable(){return!1}getHash(e){return this.getAttributeName(e)}getContextAttribute(e){const t=e.context.getAttribute;return t?t(this.getAttributeName(e),e):null}getShared(e){return this.getContextAttribute(e)||super.getShared(e)}generateNodeType(e){const t=this.getContextAttribute(e);if(t)return t.getNodeType(e);let r=this.nodeType;if(r===null){const i=this.getAttributeName(e);if(e.hasGeometryAttribute(i)){const o=e.geometry.getAttribute(i);r=e.getTypeFromAttribute(o)}else r="float"}return r}setAttributeName(e){return this._attributeName=e,this}getAttributeName(){return this._attributeName}generate(e){const t=this.getAttributeName(e),r=this.getNodeType(e);if(e.hasGeometryAttribute(t)===!0){const o=e.geometry.getAttribute(t),s=e.getTypeFromAttribute(o),a=e.getAttribute(t,s);return e.shaderStage==="vertex"?e.format(a.name,s,r):Xr(this).build(e,r)}else return We(`AttributeNode: Vertex attribute "${t}" not found on geometry.`),e.generateConst(r)}serialize(e){super.serialize(e),e.global=this.global,e._attributeName=this._attributeName}deserialize(e){super.deserialize(e),this.global=e.global,this._attributeName=e._attributeName}}const yi=(n,e=null)=>new Lh(n,e);class Ph extends $c{static get type(){return"OverrideContextNode"}constructor(e,t=null,r=null){const i={overrideNodes:e};r==="fragment"&&(i.inlineVaryings=!0),super(t,i),this.isOverrideContextNode=!0}}function Ih(n,e=null,t=null){if(e&&e.isNode){const r=e;e=()=>r}return new Ph(new Map([[n,e]]),t)}k("overrideNode",(n,e,t)=>Ih(e,t,n));function Dh(n,e=null,t=null){const r=new Map;for(const[i,o]of n){let s=null;o!==null&&(s=typeof o=="function"?o:()=>o,t!==null&&(s=kE(i,s,t))),r.set(i,s)}return new Ph(r,e,t)}k("overrideNodes",(n,e,t)=>Dh(e,n,t));function kE(n,e,t){return r=>r.shaderStage===t?e(r):n}class WE extends dt{static get type(){return"ParameterNode"}constructor(e,t=null){super(e,t),this.isParameterNode=!0}getMemberType(e,t){const r=this.getNodeType(e),i=e.getStructTypeNode(r);let o;return i!==null?o=i.getMemberType(e,t):(He(`TSL: Member "${t}" not found in struct "${r}".`,new mn),o="float"),o}getHash(){return String(this.id)}generate(){return this.name}}const XE=(n,e)=>new WE(n,e),ud=(n,e)=>{if(e.assignable!==!0)return!1;const t=n.getDataFromNode(e);return t.forceDeclaration!==!0&&t.assign!==!0};class qE extends le{static get type(){return"StackNode"}constructor(e=null){super(),this.nodes=[],this.outputNode=null,this.parent=e,this._currentCond=null,this._expressionNode=null,this._currentNode=null,this._nodeDataLibrary=new Map,this.isStackNode=!0}isCacheable(){return!1}getElementType(e){return this.outputNode?this.outputNode.getElementType(e):"void"}generateNodeType(e){return this.outputNode?this.outputNode.getNodeType(e):"void"}getMemberType(e,t){return this.outputNode?this.outputNode.getMemberType(e,t):"void"}addToStack(e,t=-1){if(e.isNode!==!0)return He("TSL: Invalid node added to stack.",new mn),this;if(t===-1)if(this._currentNode){let r=this._nodeDataLibrary.get(this._currentNode);r===void 0&&(r={delta:0},this._nodeDataLibrary.set(this._currentNode,r)),r.delta++,t=this.nodes.indexOf(this._currentNode)+r.delta}else t=this.nodes.length;return this.nodes.splice(t,0,e),this}addToStackBefore(e,t=this._currentNode){const r=t?this.nodes.indexOf(t):0;return this.addToStack(e,r)}If(e,t){const r=new ki(t);return this._currentCond=xn(e,r),this.addToStack(this._currentCond)}ElseIf(e,t){const r=new ki(t),i=xn(e,r);return this._currentCond.elseNode=i,this._currentCond=i,this}Else(e){return this._currentCond.elseNode=new ki(e),this}Switch(e){return this._expressionNode=Oe(e),this}Case(...e){const t=[];if(e.length>=2)for(let a=0;a<e.length-1;a++)t.push(this._expressionNode.equal(Oe(e[a])));else He("TSL: Invalid parameter length. Case() requires at least two parameters.",new mn);const r=e[e.length-1],i=new ki(r);let o=t[0];for(let a=1;a<t.length;a++)o=o.or(t[a]);const s=xn(o,i);return this._currentCond===null?(this._currentCond=s,this.addToStack(this._currentCond)):(this._currentCond.elseNode=s,this._currentCond=s,this)}Default(e){return this.Else(e),this}setup(e){const t=e.getNodeProperties(this);let r=0;for(const i of this.getChildren())ud(e,i)||(t["node"+r++]=i);return t.outputNode||null}build(e,...t){this._setupInspector(e);const r=Hf(),i=e.buildStage;tc(this),e.setActiveStack(this);for(let s=0;s<this.nodes.length;s++){const a=this.nodes[s],c=this._currentNode;if(this._currentNode=a,!ud(e,a)){if(i==="setup")a.build(e);else if(i==="analyze")a.build(e,this);else if(i==="generate"){const l=e.getDataFromNode(a,"any").stages,u=l&&l[e.shaderStage];if(a.isVarNode&&u&&u.length===1&&u[0]&&u[0].isStackNode)continue;a.build(e,"void")}this._currentNode=c}}let o;if(this.outputNode){const s=this.outputNode.build(e,...t);(e.buildStage!=="generate"||this.outputNode.getNodeType(e)!=="void")&&(o=s)}else o=super.build(e,...t);return tc(r),e.removeActiveStack(this),o}}const $E=Je(qE).setParameterLength(0,1);function KE(n){return Object.entries(n).map(([e,t])=>typeof t=="string"?{name:e,type:t,atomic:!1}:{name:e,type:t.type,atomic:t.atomic||!1})}class YE extends le{static get type(){return"StructTypeNode"}constructor(e,t=null){super("struct"),this.membersLayout=KE(e),this.name=t,this.isStructTypeNode=!0}isCacheable(){return!1}getLength(){let e=1,t=0;for(const r of this.membersLayout){const i=r.type,o=Lf(i),s=Pf(i);e=Math.max(e,s);const c=t%e%s;c!==0&&(t+=s-c),t+=o}return Math.ceil(t/e)*e}getMemberType(e,t){const r=this.membersLayout.find(i=>i.name===t);return r?r.type:"void"}generateNodeType(e){return e.getStructTypeFromNode(this,this.membersLayout,this.name).name}setup(e){e.getStructTypeFromNode(this,this.membersLayout,this.name),e.addInclude(this)}generate(e){return this.getNodeType(e)}}class jE extends le{static get type(){return"StructNode"}constructor(e,t){super("vec3"),this.structTypeNode=e,this.values=t,this.isStructNode=!0}isCacheable(){return!1}generateNodeType(e){return this.structTypeNode.getNodeType(e)}getMemberType(e,t){return this.structTypeNode.getMemberType(e,t)}_getChildren(){const e=super._getChildren(),t=e.find(r=>r.childNode===this.structTypeNode);return e.splice(e.indexOf(t),1),e.push(t),e}generate(e){const t=e.getVarFromNode(this),r=t.type,i=e.getPropertyName(t);return e.addLineFlowCode(`${i} = ${e.generateStruct(r,this.structTypeNode.membersLayout,this.values)}`,this),t.name}}const ZE=(n,e=null)=>{const t=new YE(n,e);return bc((...i)=>{let o=null;if(i.length>0)if(Ks(i)){o={};const s=Object.keys(n);for(let a=0;a<i.length;a++)o[s[a]]=Oe(i[a])}else o=i[0];return new jE(t,o)},t)};class Uh extends le{static get type(){return"OutputStructNode"}constructor(...e){super(),this.members=e,this.isOutputStructNode=!0}isCacheable(){return!1}generateNodeType(){return"OutputType"}generate(e){const t=e.getDataFromNode(this);if(t.membersLayout===void 0){const s=this.members,a=[];for(let c=0;c<s.length;c++){const l="m"+c,u=s[c].getNodeType(e);a.push({name:l,type:u,index:c})}t.membersLayout=a,t.structType=e.getOutputStructTypeFromNode(this,t.membersLayout)}const r=e.getOutputStructName(),i=this.members,o=r!==""?r+".":"";for(let s=0;s<i.length;s++){const a=i[s].build(e,t.membersLayout[s].type);e.addLineFlowCode(`${o}m${s} = ${a}`,this)}return r}}const JE=Je(Uh);class Oh{constructor(e=So){this.blending=e,this.blendSrc=zd,this.blendDst=Hd,this.blendEquation=Gi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.premultiplyAlpha=!1}copy(e){return this.blending=e.blending,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.premultiplyAlpha=e.premultiplyAlpha,this}clone(){return new this.constructor().copy(this)}}class QE extends vt{constructor(e,t,r,i=1){super(e,t,r),this.a=i}set(e,t,r,i=1){return this.a=i,super.set(e,t,r)}copy(e){return e.a!==void 0&&(this.a=e.a),super.copy(e)}clone(){return new this.constructor(this.r,this.g,this.b,this.a)}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b,yield this.a}}const eN=new Oh(Mr),tN=new Oh(mv);function Fh(n,e){for(let t=0;t<n.length;t++)if(n[t].name===e)return t;return-1}class nN extends Uh{static get type(){return"MRTNode"}constructor(e){super(),this.outputNodes=e,this.blendModes={output:tN},this.clearColors={},this.isMRTNode=!0}setBlendMode(e,t){return this.blendModes[e]=t,this}getBlendMode(e){return this.blendModes[e]||eN}setClearColor(e,t,r=1){const i=this.clearColors[e]||(this.clearColors[e]=new QE);return i.set(t),i.a=r,this}getClearColor(e){return this.clearColors[e]||null}has(e){return this.outputNodes[e]!==void 0}get(e){return this.outputNodes[e]}merge(e){const t={...this.outputNodes,...e.outputNodes},r={...this.blendModes,...e.blendModes},i={...this.clearColors,...e.clearColors},o=Vh(t);return o.blendModes=r,o.clearColors=i,o}setup(e){const t=this.outputNodes,r=e.renderer.getRenderTarget(),i=[],o=r.textures;for(const s in t){const a=Fh(o,s);if(a===-1)continue;const c=e.getOutputType(a);i[a]=t[s].convert(c)}return this.members=i,super.setup(e)}}const Vh=Je(nN);class Xo extends le{static get type(){return"BitcastNode"}constructor(e,t,r=null){super(),this.valueNode=e,this.conversionType=t,this.inputType=r,this.isBitcastNode=!0}generateNodeType(e){if(this.inputType!==null){const t=this.valueNode.getNodeType(e),r=e.getTypeLength(t);return e.getTypeFromLength(r,this.conversionType)}return this.conversionType}generate(e){const t=this.getNodeType(e);let r="";if(this.inputType!==null){const i=this.valueNode.getNodeType(e);r=e.getTypeLength(i)===1?this.inputType:e.changeComponentType(i,this.inputType)}else r=this.valueNode.getNodeType(e);return`${e.getBitcastMethod(t,r)}( ${this.valueNode.build(e,r)} )`}}const Bh=Q(Xo).setParameterLength(2),rN=n=>new Xo(n,"int","float"),Gh=n=>new Xo(n,"uint","float"),iN=n=>new Xo(n,"float","int"),oN=n=>new Xo(n,"float","uint"),os={};class Nr extends R{static get type(){return"BitcountNode"}constructor(e,t){super(e,t),this.isBitcountNode=!0}_resolveElementType(e,t,r){r==="int"?t.assign(Bh(e,"uint")):t.assign(e)}_returnDataNode(e){switch(e){case"uint":return B;case"int":return A;case"uvec2":return Cc;case"uvec3":return Bn;case"uvec4":return Ai;case"ivec2":return Pt;case"ivec3":return wc;case"ivec4":return Qi}}_createTrailingZerosBaseLayout(e){const t=this._returnDataNode(e);return C(([i])=>{ze(i.equal(B(0)),()=>t(32));const o=B(0);this._resolveElementType(i,o,e);const s=T(o.bitAnd(Vc(o))),c=Gh(s).shiftRight(23).sub(127);return t(c)},{value:e,return:e})}_createLeadingZerosBaseLayout(e){const t=this._returnDataNode(e);return C(([i])=>{ze(i.equal(B(0)),()=>t(32));const o=B(0),s=B(0);return this._resolveElementType(i,o,e),ze(o.shiftRight(16).equal(0),()=>{s.addAssign(16),o.shiftLeftAssign(16)}),ze(o.shiftRight(24).equal(0),()=>{s.addAssign(8),o.shiftLeftAssign(8)}),ze(o.shiftRight(28).equal(0),()=>{s.addAssign(4),o.shiftLeftAssign(4)}),ze(o.shiftRight(30).equal(0),()=>{s.addAssign(2),o.shiftLeftAssign(2)}),ze(o.shiftRight(31).equal(0),()=>{s.addAssign(1)}),t(s)},{value:e,return:e})}_createOneBitsBaseLayout(e){const t=this._returnDataNode(e);return C(([i])=>{const o=B(0);this._resolveElementType(i,o,e),o.assign(o.sub(o.shiftRight(B(1)).bitAnd(B(1431655765)))),o.assign(o.bitAnd(B(858993459)).add(o.shiftRight(B(2)).bitAnd(B(858993459))));const s=o.add(o.shiftRight(B(4))).bitAnd(B(252645135)).mul(B(16843009)).shiftRight(B(24));return t(s)},{value:e,return:e})}_createMainLayout(e,t,r){const i=this._returnDataNode(e);return C(([s])=>{if(t===1)return i(r(s));{const a=i(0),c=["x","y","z","w"];for(let l=0;l<t;l++){const u=c[l];a[u].assign(r(s[u]))}return a}},{value:e,return:e})}setup(e){const{method:t,aNode:r}=this,{renderer:i}=e;if(i.backend.isWebGPUBackend)return super.setup(e);const o=this.getInputType(e),s=e.getElementType(o),a=e.getTypeLength(o),c=`${t}_base_${s}`,l=`${t}_${o}`;let u=os[c];if(u===void 0){switch(t){case Nr.COUNT_LEADING_ZEROS:{u=this._createLeadingZerosBaseLayout(s);break}case Nr.COUNT_TRAILING_ZEROS:{u=this._createTrailingZerosBaseLayout(s);break}case Nr.COUNT_ONE_BITS:{u=this._createOneBitsBaseLayout(s);break}}os[c]=u}let d=os[l];return d===void 0&&(d=this._createMainLayout(o,a,u),os[l]=d),C(()=>d(r))()}static get COUNT_TRAILING_ZEROS(){return"countTrailingZeros"}static get COUNT_LEADING_ZEROS(){return"countLeadingZeros"}static get COUNT_ONE_BITS(){return"countOneBits"}}const sN=Q(Nr,Nr.COUNT_TRAILING_ZEROS).setParameterLength(1),aN=Q(Nr,Nr.COUNT_LEADING_ZEROS).setParameterLength(1),cN=Q(Nr,Nr.COUNT_ONE_BITS).setParameterLength(1),_o=C(([n])=>{const e=n.toUint().mul(747796405).add(2891336453),t=e.shiftRight(e.shiftRight(28).add(4)).bitXor(e).mul(277803737);return t.shiftRight(22).bitXor(t).toFloat().mul(1/2**32)},{seed:"uint",return:"float"}),lN=(n,e)=>bn(Ie(4,n.mul(Ze(1,n))),e),uN=(n,e)=>xn(n.lessThan(.5),bn(Ie(2,n),e).mul(.5),Ze(1,bn(Ie(2,Ze(1,n)),e).mul(.5))),dN=(n,e,t)=>bn(Pn(bn(n,e),mt(bn(n,e),bn(Ze(1,n),t))),Pn(1,e)),fN=(n,e)=>{const t=yt(Dc.mul(e.mul(n).sub(1))).max(ii).toConst();return Zt(t).div(t)};class qo extends le{static get type(){return"PackFloatNode"}constructor(e,t){super(),this.vectorNode=t,this.encoding=e,this.layout="2x16",this.isPackFloatNode=!0}generateNodeType(){return"uint"}generate(e){const t=this.vectorNode.getNodeType(e);return`${e.getFloatPackingMethod(this.encoding,this.layout)}(${this.vectorNode.build(e,t)})`}}const pN=Q(qo,"snorm").setParameterLength(1),hN=Q(qo,"unorm").setParameterLength(1),mN=Q(qo,"float16").setParameterLength(1),gN=Q(qo,"snorm",null,{layout:"4x8"}).setParameterLength(1),_N=Q(qo,"unorm",null,{layout:"4x8"}).setParameterLength(1);class gt extends le{static get type(){return"Packed4x8IntegerNode"}constructor(e,t,r=null){super(),this.method=e,this.aNode=t,this.bNode=r,this.isPacked4x8IntegerNode=!0}getInputType(){const e=this.method;return e===gt.PACK4X_I8||e===gt.PACK4X_I8_CLAMP?"ivec4":e===gt.PACK4X_U8||e===gt.PACK4X_U8_CLAMP?"uvec4":"uint"}generateNodeType(){const e=this.method;return e===gt.DOT4_I8_PACKED?"int":e===gt.UNPACK4X_I8?"ivec4":e===gt.UNPACK4X_U8?"uvec4":"uint"}_getEmulatedFn(){switch(this.method){case gt.DOT4_U8_PACKED:return SN;case gt.DOT4_I8_PACKED:return TN;case gt.PACK4X_I8:return Hh;case gt.PACK4X_U8:return ol;case gt.PACK4X_I8_CLAMP:return xN;case gt.PACK4X_U8_CLAMP:return vN;case gt.UNPACK4X_I8:return oc;case gt.UNPACK4X_U8:return ic}}setup(e){if(e.renderer.backend.isWebGPUBackend===!0&&typeof navigator<"u"&&navigator.gpu!==void 0&&navigator.gpu.wgslLanguageFeatures!==void 0&&navigator.gpu.wgslLanguageFeatures.has("packed_4x8_integer_dot_product"))return super.setup(e);const{aNode:t,bNode:r}=this,i=this._getEmulatedFn();return r!==null?i(t,r):i(t)}generate(e,t){if(e.getNodeProperties(this).outputNode)return super.generate(e,t);const i=this.getNodeType(e),o=this.getInputType(),s=[this.aNode.build(e,o)];return this.bNode!==null&&s.push(this.bNode.build(e,o)),e.format(`${this.method}( ${s.join(", ")} )`,i,t)}serialize(e){super.serialize(e),e.method=this.method}deserialize(e){super.deserialize(e),this.method=e.method}static get DOT4_U8_PACKED(){return"dot4U8Packed"}static get DOT4_I8_PACKED(){return"dot4I8Packed"}static get PACK4X_I8(){return"pack4xI8"}static get PACK4X_U8(){return"pack4xU8"}static get PACK4X_I8_CLAMP(){return"pack4xI8Clamp"}static get PACK4X_U8_CLAMP(){return"pack4xU8Clamp"}static get UNPACK4X_I8(){return"unpack4xI8"}static get UNPACK4X_U8(){return"unpack4xU8"}}const ol=C(([n])=>{const e=n.x.bitAnd(B(255)),t=n.y.bitAnd(B(255)),r=n.z.bitAnd(B(255)),i=n.w.bitAnd(B(255));return e.bitOr(t.shiftLeft(B(8))).bitOr(r.shiftLeft(B(16))).bitOr(i.shiftLeft(B(24)))},{v:"uvec4",return:"uint"}),Hh=C(([n])=>ol(Ai(n)),{v:"ivec4",return:"uint"}),vN=C(([n])=>ol(er(n,Ai(0),Ai(255))),{v:"uvec4",return:"uint"}),xN=C(([n])=>Hh(er(n,Qi(-128),Qi(127))),{v:"ivec4",return:"uint"}),ic=C(([n])=>Ai(n.bitAnd(B(255)),n.shiftRight(B(8)).bitAnd(B(255)),n.shiftRight(B(16)).bitAnd(B(255)),n.shiftRight(B(24)).bitAnd(B(255))),{v:"uint",return:"uvec4"});function ss(n,e){return A(n.shiftLeft(B(24-e))).shiftRight(A(24))}const oc=C(([n])=>Qi(ss(n,0),ss(n,8),ss(n,16),ss(n,24)),{v:"uint",return:"ivec4"}),SN=C(([n,e])=>{const t=ic(n),r=ic(e);return t.x.mul(r.x).add(t.y.mul(r.y)).add(t.z.mul(r.z)).add(t.w.mul(r.w))},{a:"uint",b:"uint",return:"uint"}),TN=C(([n,e])=>{const t=oc(n),r=oc(e);return t.x.mul(r.x).add(t.y.mul(r.y)).add(t.z.mul(r.z)).add(t.w.mul(r.w))},{a:"uint",b:"uint",return:"int"}),MN=Q(gt,gt.DOT4_U8_PACKED).setParameterLength(2),EN=Q(gt,gt.DOT4_I8_PACKED).setParameterLength(2),NN=Q(gt,gt.PACK4X_I8).setParameterLength(1),AN=Q(gt,gt.PACK4X_U8).setParameterLength(1),yN=Q(gt,gt.PACK4X_I8_CLAMP).setParameterLength(1),RN=Q(gt,gt.PACK4X_U8_CLAMP).setParameterLength(1),bN=Q(gt,gt.UNPACK4X_I8).setParameterLength(1),CN=Q(gt,gt.UNPACK4X_U8).setParameterLength(1);class $o extends le{static get type(){return"UnpackFloatNode"}constructor(e,t){super(),this.uintNode=t,this.encoding=e,this.layout="2x16",this.isUnpackFloatNode=!0}generateNodeType(){return this.layout==="4x8"?"vec4":"vec2"}generate(e){const t=this.uintNode.getNodeType(e);return`${e.getFloatUnpackingMethod(this.encoding,this.layout)}(${this.uintNode.build(e,t)})`}}const wN=Q($o,"snorm").setParameterLength(1),LN=Q($o,"unorm").setParameterLength(1),PN=Q($o,"float16").setParameterLength(1),IN=Q($o,"snorm",null,{layout:"4x8"}).setParameterLength(1),DN=Q($o,"unorm",null,{layout:"4x8"}).setParameterLength(1);class UN extends le{static get type(){return"LoopNode"}constructor(e=[]){super("void"),this.params=e}isCacheable(){return!1}getVarName(e){return String.fromCharCode(105+e)}getProperties(e){const t=e.getNodeProperties(this);if(t.stackNode!==void 0)return t;const r={},i=this._getInternalParams();for(let c=0,l=i.length-1;c<l;c++){const u=i[c],d=u.isNode!==!0&&u.name||this.getVarName(c),f=u.isNode!==!0&&u.type||"int";r[d]=$n(d,f)}const o=e.addStack(),s=i[i.length-1](r);t.returnsNode=s.context({nodeLoop:this,nodeBlock:e.createBlock()}),t.stackNode=o;const a=i[0];if(a.isNode!==!0&&typeof a.update=="function"){const c=C(a.update)(r);t.updateNode=c.context({nodeLoop:this})}return e.removeStack(),t}_getInternalParams(){const e=this.params;return typeof e[0]=="function"?[Qn(!0),e[0]]:e}setup(e){this.getProperties(e)}generate(e){const t=this.getProperties(e),r=this._getInternalParams(),i=t.stackNode;for(let a=0,c=r.length-1;a<c;a++){const l=r[a];let u=!1,d=null,f=null,m=null,x=null,S=null,p=null;l.isNode?l.getNodeType(e)==="bool"?(u=!0,x="bool",f=l.build(e,x)):(x="int",m=this.getVarName(a),d="0",f=l.build(e,x),S="<"):(x=l.type||"int",m=l.name||this.getVarName(a),d=l.start,f=l.end,S=l.condition,p=l.update,typeof d=="number"?d=e.generateConst(x,d):d&&d.isNode&&(d=d.build(e,x)),typeof f=="number"?f=e.generateConst(x,f):f&&f.isNode&&(f=f.build(e,x)),d!==void 0&&f===void 0?(d=d+" - 1",f="0",S=">="):f!==void 0&&d===void 0&&(d="0",S="<"),S===void 0&&(Number(d)>Number(f)?S=">=":S="<"));let h;if(u)h=`while ( ${f} )`;else{const E={start:d,end:f},w=E.start,y=E.end;let D;const b=()=>S.includes("<")?"+=":"-=";if(p!=null)switch(typeof p){case"function":D=e.flowStagesNode(t.updateNode,"void").code.replace(/\t|;/g,"");break;case"number":D=m+" "+b()+" "+e.generateConst(x,p);break;case"string":D=m+" "+p;break;default:p.isNode?D=m+" "+b()+" "+p.build(e):(He("TSL: 'Loop( { update: ... } )' is not a function, string or number.",this.stackTrace),D="break /* invalid update */")}else x==="int"||x==="uint"?p=S.includes("<")?"++":"--":p=b()+" 1.",D=m+" "+p;const g=e.getVar(x,m)+" = "+w,M=m+" "+S+" "+y;h=`for ( ${g}; ${M}; ${D} )`}e.addFlowCode((a===0?`
`:"")+e.tab+h+` {

`).addFlowTab()}const o=e.flowBlock;e.flowBlock={parent:o};const s=i.build(e,"void");t.returnsNode.build(e,"void"),e.flowBlock=o,e.removeFlowTab().addFlowCode(`
`+e.tab+s);for(let a=0,c=r.length-1;a<c;a++)e.addFlowCode((a===0?"":e.tab)+`}

`).removeFlowTab();e.addFlowTab()}}const rt=(...n)=>new UN(Si(n,"int")).toStack(),ON=()=>$n("continue").toStack(),FN=()=>$n("break").toStack(),Fr=C(([n])=>n.fract().sub(.5).abs(),{x:"float",return:"float"}),VN=C(([n])=>P(Fr(n.z.add(Fr(n.y.mul(1)))),Fr(n.z.add(Fr(n.x.mul(1)))),Fr(n.y.add(Fr(n.x.mul(1))))),{p:"vec3",return:"vec3"}),BN=C(([n,e,t])=>{const r=P(n).toVar(),i=T(1.4).toVar(),o=T(0).toVar(),s=P(r).toVar();return rt({start:T(0),end:T(3),type:"float",condition:"<="},()=>{const a=P(VN(s.mul(2))).toVar();r.addAssign(a.add(t.mul(T(.1).mul(e)))),s.mulAssign(1.8),i.mulAssign(1.5),r.mulAssign(1.2);const c=T(Fr(r.z.add(Fr(r.x.add(Fr(r.y)))))).toVar();o.addAssign(c.div(i)),s.addAssign(.14)}),o},{position:"vec3",speed:"float",time:"float",return:"float"}),dd=new dv;class it extends le{static get type(){return"Object3DNode"}constructor(e,t=null){super(),this.scope=e,this.object3d=t,this.updateType=ot.OBJECT,this.uniformNode=new Wo(null)}isCacheable(){return!1}generateNodeType(){const e=this.scope;if(e===it.WORLD_MATRIX)return"mat4";if(e===it.POSITION||e===it.VIEW_POSITION||e===it.DIRECTION||e===it.SCALE)return"vec3";if(e===it.RADIUS)return"float"}update(e){const t=this.object3d,r=this.uniformNode,i=this.scope;if(i===it.WORLD_MATRIX)r.value=t.matrixWorld;else if(i===it.POSITION)r.value=r.value||new Ae,r.value.setFromMatrixPosition(t.matrixWorld);else if(i===it.SCALE)r.value=r.value||new Ae,r.value.setFromMatrixScale(t.matrixWorld);else if(i===it.DIRECTION)r.value=r.value||new Ae,t.getWorldDirection(r.value);else if(i===it.VIEW_POSITION){const o=e.camera;r.value=r.value||new Ae,r.value.setFromMatrixPosition(t.matrixWorld),r.value.applyMatrix4(o.matrixWorldInverse)}else if(i===it.RADIUS){const o=e.object.geometry;o.boundingSphere===null&&o.computeBoundingSphere(),dd.copy(o.boundingSphere).applyMatrix4(t.matrixWorld),r.value=dd.radius}}generate(e){const t=this.scope;return t===it.WORLD_MATRIX?this.uniformNode.nodeType="mat4":t===it.POSITION||t===it.VIEW_POSITION||t===it.DIRECTION||t===it.SCALE?this.uniformNode.nodeType="vec3":t===it.RADIUS&&(this.uniformNode.nodeType="float"),this.uniformNode.build(e)}serialize(e){super.serialize(e),e.scope=this.scope}deserialize(e){super.deserialize(e),this.scope=e.scope}}it.WORLD_MATRIX="worldMatrix";it.POSITION="position";it.SCALE="scale";it.VIEW_POSITION="viewPosition";it.DIRECTION="direction";it.RADIUS="radius";const GN=Je(it,it.DIRECTION).setParameterLength(1),HN=Je(it,it.WORLD_MATRIX).setParameterLength(1),zN=Je(it,it.POSITION).setParameterLength(1),kN=Je(it,it.SCALE).setParameterLength(1),WN=Je(it,it.VIEW_POSITION).setParameterLength(1),XN=Je(it,it.RADIUS).setParameterLength(1);class qN extends le{constructor(e){super("float"),this.name=e,this.isBuiltinNode=!0}isCacheable(){return!1}generate(){return this.name}}const Lr=Je(qN).setParameterLength(1);class sl extends Wo{static get type(){return"BufferNode"}constructor(e,t,r=0){super(e,t),this.isBufferNode=!0,this.bufferType=t,this.bufferCount=r,this.updateRanges=[]}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}getElementType(e){return this.getNodeType(e)}getInputType(){return"buffer"}}const Lo=(n,e,t)=>new sl(n,e,t);class $N extends ro{static get type(){return"UniformArrayElementNode"}constructor(e,t){super(e,t),this.isArrayBufferElementNode=!0}generate(e){const t=super.generate(e),r=this.getNodeType(e),i=this.node.getPaddedType(e);return e.format(t,i,r)}}class KN extends sl{static get type(){return"UniformArrayNode"}constructor(e,t=null){super(null),this.array=e,this.elementType=t===null?Hr(e[0]):t,this.updateType=ot.RENDER,this.isArrayBufferNode=!0}generateNodeType(e){return this.getPaddedType(e)}getElementType(){return this.elementType}getPaddedType(e){const t=this.elementType;let r="vec4";return t==="mat2"?r=e.renderer.backend.isWebGLBackend===!0?"vec4":"mat2":/mat/.test(t)===!0?r="mat4":t.charAt(0)==="i"?r="ivec4":t.charAt(0)==="u"&&(r="uvec4"),r}update(){this.updateBuffer()}onUpdate(e,t){return e=e.bind(this),super.onUpdate((r,i)=>{e(r,i),this.updateBuffer()},t)}updateBuffer(){const{array:e,value:t}=this,r=this.elementType;if(r==="float"||r==="int"||r==="uint")for(let i=0;i<e.length;i++){const o=i*4;t[o]=e[i]}else if(r==="color")for(let i=0;i<e.length;i++){const o=i*4,s=e[i];t[o]=s.r,t[o+1]=s.g,t[o+2]=s.b||0}else if(r==="mat2")for(let i=0;i<e.length;i++){const o=i*4,s=e[i];t[o]=s.elements[0],t[o+1]=s.elements[1],t[o+2]=s.elements[2],t[o+3]=s.elements[3]}else if(r==="mat3")for(let i=0;i<e.length;i++){const o=i*16,s=e[i];t[o]=s.elements[0],t[o+1]=s.elements[1],t[o+2]=s.elements[2],t[o+4]=s.elements[3],t[o+5]=s.elements[4],t[o+6]=s.elements[5],t[o+8]=s.elements[6],t[o+9]=s.elements[7],t[o+10]=s.elements[8],t[o+15]=1}else if(r==="mat4")for(let i=0;i<e.length;i++){const o=i*16,s=e[i];for(let a=0;a<s.elements.length;a++)t[o+a]=s.elements[a]}else for(let i=0;i<e.length;i++){const o=i*4,s=e[i];t[o]=s.x,t[o+1]=s.y,t[o+2]=s.z||0,t[o+3]=s.w||0}}setup(e){const t=this.array.length,r=this.elementType;let i=Float32Array;const o=this.getPaddedType(e),s=e.getTypeLength(o);return r.charAt(0)==="i"&&(i=Int32Array),r.charAt(0)==="u"&&(i=Uint32Array),this.value=new i(t*s),this.bufferCount=t,this.bufferType=o,this.updateBuffer(),super.setup(e)}element(e){return new $N(this,Oe(e))}}const fn=(n,e)=>new KN(n,e);let lo,uo;class Wt extends le{static get type(){return"ScreenNode"}constructor(e){super(),this.scope=e,this.isViewportNode=!0}isCacheable(){return!1}generateNodeType(){return this.scope===Wt.VIEWPORT?"vec4":"vec2"}update({renderer:e}){const t=e.getRenderTarget();this.scope===Wt.VIEWPORT?t!==null?uo.copy(t.viewport):(e.getViewport(uo),uo.multiplyScalar(e.getPixelRatio())):t!==null?(lo.width=t.width,lo.height=t.height):e.getDrawingBufferSize(lo)}setup(){const e=this.scope;let t=null;e===Wt.SIZE?t=Fe(lo||(lo=new Gt)).setGroup(Ve):e===Wt.VIEWPORT?t=Fe(uo||(uo=new Dt)).setGroup(Ve):t=he(Li.div(Po));let r=ot.NONE;return(this.scope===Wt.SIZE||this.scope===Wt.VIEWPORT)&&(r=ot.RENDER),this.updateType=r,t}generate(e){if(this.scope===Wt.COORDINATE){let t=e.getFragCoord();if(e.isFlipY()){const r=e.getNodeProperties(Po).outputNode.build(e);t=`${e.getType("vec2")}( ${t}.x, ${r}.y - ${t}.y )`}return t}return super.generate(e)}}Wt.COORDINATE="coordinate";Wt.VIEWPORT="viewport";Wt.SIZE="size";Wt.UV="uv";const YN=Fe(1).setGroup(Ve).onRenderUpdate(({renderer:n})=>n.getPixelRatio()),wi=ae(Wt,Wt.UV),Po=ae(Wt,Wt.SIZE),Li=ae(Wt,Wt.COORDINATE),al=ae(Wt,Wt.VIEWPORT),zh=al.zw,kh=Li.sub(al.xy),jN=kh.div(zh),fd=new WeakMap;function Pi(n,e,t,r){let i=fd.get(n);i===void 0&&(i=new Map,fd.set(n,i));const o=t+":"+e.cameras.length;let s=i.get(o);return s===void 0&&(s=r(e),i.set(o,s)),s}let Pa=null,Ia=null,Da=null,Ua=null,Oa=null,Fa=null,Va=null;const Pr=Fe(0,"uint").setName("u_cameraIndex").setGroup(Qs("cameraIndex")).toVarying("v_cameraIndex"),Qr=Fe("float").setName("cameraNear").setGroup(Ve).onRenderUpdate(({camera:n})=>n.near),ei=Fe("float").setName("cameraFar").setGroup(Ve).onRenderUpdate(({camera:n})=>n.far),oa=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraProjectionMatrices",i=>{const o=i.cameras.map(s=>s.projectionMatrix);return fn(o).setGroup(Ve).setName("cameraProjectionMatrices").onRenderUpdate(({camera:s},a)=>{for(let c=0;c<s.cameras.length;c++)a.array[c]=s.cameras[c].projectionMatrix})}).element(n.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr):(Pa===null&&(Pa=Fe(n.projectionMatrix).setName("cameraProjectionMatrix").setGroup(Ve).onRenderUpdate(({camera:r})=>r.projectionMatrix)),t=Pa),t}).once()(),Wh=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraProjectionMatricesInverse",i=>{const o=i.cameras.map(s=>s.projectionMatrixInverse);return fn(o).setGroup(Ve).setName("cameraProjectionMatricesInverse").onRenderUpdate(({camera:s},a)=>{for(let c=0;c<s.cameras.length;c++)a.array[c]=s.cameras[c].projectionMatrixInverse})}).element(n.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr):(Ia===null&&(Ia=Fe(n.projectionMatrixInverse).setName("cameraProjectionMatrixInverse").setGroup(Ve).onRenderUpdate(({camera:r})=>r.projectionMatrixInverse)),t=Ia),t}).once()(),or=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraViewMatrices",i=>{const o=i.cameras.map(s=>s.matrixWorldInverse);return fn(o).setGroup(Ve).setName("cameraViewMatrices").onRenderUpdate(({camera:s},a)=>{for(let c=0;c<s.cameras.length;c++)a.array[c]=s.cameras[c].matrixWorldInverse})}).element(n.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr):(Da===null&&(Da=Fe(n.matrixWorldInverse).setName("cameraViewMatrix").setGroup(Ve).onRenderUpdate(({camera:r})=>r.matrixWorldInverse)),t=Da),t}).once()(),Ko=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraWorldMatrices",i=>{const o=i.cameras.map(s=>s.matrixWorld);return fn(o).setGroup(Ve).setName("cameraWorldMatrices").onRenderUpdate(({camera:s},a)=>{for(let c=0;c<s.cameras.length;c++)a.array[c]=s.cameras[c].matrixWorld})}).element(n.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr):(Ua===null&&(Ua=Fe(n.matrixWorld).setName("cameraWorldMatrix").setGroup(Ve).onRenderUpdate(({camera:r})=>r.matrixWorld)),t=Ua),t}).once()(),ZN=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraNormalMatrices",i=>{const o=i.cameras.map(s=>s.normalMatrix);return fn(o).setGroup(Ve).setName("cameraNormalMatrices").onRenderUpdate(({camera:s},a)=>{for(let c=0;c<s.cameras.length;c++)a.array[c]=s.cameras[c].normalMatrix})}).element(n.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr):(Oa===null&&(Oa=Fe(n.normalMatrix).setName("cameraNormalMatrix").setGroup(Ve).onRenderUpdate(({camera:r})=>r.normalMatrix)),t=Oa),t}).once()(),Xh=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraPositions",i=>{const o=[];for(let s=0,a=i.cameras.length;s<a;s++)o.push(new Ae);return fn(o).setGroup(Ve).setName("cameraPositions").onRenderUpdate(({camera:s},a)=>{const c=s.cameras,l=a.array;for(let u=0,d=c.length;u<d;u++)l[u].setFromMatrixPosition(c[u].matrixWorld)})}).element(n.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr):(Fa===null&&(Fa=Fe(new Ae).setName("cameraPosition").setGroup(Ve).onRenderUpdate(({camera:r},i)=>i.value.setFromMatrixPosition(r.matrixWorld))),t=Fa),t}).once()(),JN=C(({camera:n,renderer:e})=>{let t;return n.isArrayCamera&&n.cameras.length>0?t=Pi(e,n,"cameraViewports",i=>{const o=i.cameras.map(s=>s.viewport);return fn(o,"vec4").setGroup(Ve).setName("cameraViewports").onRenderUpdate(({camera:s},a)=>{for(let c=0;c<s.cameras.length;c++)a.array[c]=s.cameras[c].viewport})}).element(Pr):(Va===null&&(Va=Ce(0,0,Po.x,Po.y).toConst("cameraViewport")),t=Va),t}).once()(),pd=new bt;class tr extends it{static get type(){return"ModelNode"}constructor(e){super(e)}update(e){this.object3d=e.object,super.update(e)}}const QN=ae(tr,tr.DIRECTION),xr=ae(tr,tr.WORLD_MATRIX),eA=ae(tr,tr.POSITION),tA=ae(tr,tr.SCALE),nA=ae(tr,tr.VIEW_POSITION),rA=ae(tr,tr.RADIUS),qh=Fe(new nt).onObjectUpdate(({object:n},e)=>e.value.getNormalMatrix(n.matrixWorld)),iA=Fe(new bt).onObjectUpdate(({object:n},e)=>e.value.copy(n.matrixWorld).invert()),Yo=C(n=>n.context.modelViewMatrix||$h).once()().toVar("modelViewMatrix"),$h=or.mul(xr),oA=C(n=>{n.context.isHighPrecisionModelViewMatrix=!0;const e=n.camera;let t;if(e.isArrayCamera&&e.cameras.length>0){const r=[];for(let o=0;o<e.cameras.length;o++)r.push(new bt);t=fn(r).onObjectUpdate(({object:o,camera:s},a)=>{const c=s.cameras,l=a.array;for(let u=0,d=c.length;u<d;u++)l[u].multiplyMatrices(c[u].matrixWorldInverse,o.matrixWorld)}).element(e.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr)}else t=Fe("mat4").onObjectUpdate(({object:r,camera:i})=>r.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,r.matrixWorld));return t}).once()().toVar("highpModelViewMatrix"),sA=C(n=>{const e=n.context.isHighPrecisionModelViewMatrix,t=n.camera;let r;if(t.isArrayCamera&&t.cameras.length>0){const i=[];for(let s=0;s<t.cameras.length;s++)i.push(new nt);r=fn(i).onObjectUpdate(({object:s,camera:a},c)=>{const l=a.cameras,u=c.array;for(let d=0,f=l.length;d<f;d++)pd.multiplyMatrices(l[d].matrixWorldInverse,s.matrixWorld),u[d].getNormalMatrix(pd)}).element(t.isMultiViewCamera?Lr("gl_ViewID_OVR"):Pr)}else r=Fe("mat3").onObjectUpdate(({object:i,camera:o})=>(e!==!0&&i.modelViewMatrix.multiplyMatrices(o.matrixWorldInverse,i.matrixWorld),i.normalMatrix.getNormalMatrix(i.modelViewMatrix)));return r}).once()().toVar("highpModelNormalViewMatrix"),Kh=C(n=>n.shaderStage!=="fragment"?(wn("TSL: `clipSpace` is only available in fragment stage."),Ce()):n.context.clipSpace.toVarying("v_clipSpace")).once()(),Io=yi("position","vec3"),zt=Io.toVarying("positionLocal"),wr=Io.toVarying("positionPrevious"),Ri=C(n=>xr.mul(zt).xyz.toVarying(n.getSubBuildProperty("v_positionWorld")),"vec3").once(["POSITION"])(),ci=C(()=>zt.transformDirection(xr).toVarying("v_positionWorldDirection").normalize().toVar("positionWorldDirection"),"vec3").once(["POSITION"])(),hn=C(n=>{if(n.shaderStage==="fragment"&&n.material.vertexNode){const e=Wh.mul(Kh);return e.xyz.div(e.w).toVar("positionView")}return n.context.setupPositionView().toVarying("v_positionView")},"vec3").once(["POSITION","VERTEX"])(),jn=C(n=>{let e;return n.camera.isOrthographicCamera?e=P(0,0,1):e=hn.negate().toVarying("v_positionViewDirection").normalize(),e.toVar("positionViewDirection")},"vec3").once(["POSITION"])(),ft=(n=0)=>yi("uv"+(n>0?n:""),"vec2"),Wi=C(([n=ci])=>{const e=n.z.atan(n.x).mul(1/(Math.PI*2)).add(.5),t=n.y.clamp(-1,1).asin().mul(1/Math.PI).add(.5);return he(e,t)}),sc=C(([n=ft()])=>{const e=n.x.sub(.5).mul(Math.PI*2),t=n.y.sub(.5).mul(Math.PI),r=t.cos(),i=r.mul(e.cos()),o=t.sin(),s=r.mul(e.sin());return P(i,o,s)});class aA extends le{static get type(){return"FunctionOverloadingNode"}constructor(e=[],...t){super(),this.functionNodes=e,this.parametersNodes=t,this._candidateFn=null,this.global=!0}isCacheable(){return!1}generateNodeType(e){return this.getCandidateFn(e).shaderNode.layout.type}getCandidateFn(e){const t=this.parametersNodes;let r=this._candidateFn;if(r===null){let i=null,o=-1;for(const s of this.functionNodes){const c=s.shaderNode.layout;if(c===null)throw new Error("THREE.FunctionOverloadingNode: FunctionNode must be a layout.");const l=c.inputs;if(t.length===l.length){let u=0;for(let d=0;d<t.length;d++){const f=t[d],m=l[d];e.getVectorType(f.getNodeType(e))===m.type&&u++}u>o&&(i=s,o=u)}}this._candidateFn=r=i}return r}setup(e){return this.getCandidateFn(e)(...this.parametersNodes)}}const cA=Je(aA),ln=n=>(...e)=>cA(n,...e);class lA extends le{static get type(){return"FrontFacingNode"}constructor(){super("bool"),this.isFrontFacingNode=!0}isCacheable(){return!1}generate(e){if(e.shaderStage!=="fragment")return"true";const{material:t}=e;return t.side===cn?"false":e.getFrontFacing()}}const Yh=ae(lA),cl=T(Yh).mul(2).sub(1),io=C(([n],{material:e})=>{const t=e.side;return t===cn?n=n.mul(-1):t===vr&&(n=n.mul(cl)),n}),uA=n=>(wn('TSL: "directionToFaceDirection()" has been renamed to "negateOnBackSide()".'),io(n)),ll=yi("normal","vec3"),Tn=C(n=>n.geometry.hasAttribute("normal")===!1?(We('TSL: Vertex attribute "normal" not found on geometry.'),P(0,1,0)):ll,"vec3").once()().toVar("normalLocal"),jh=hn.dFdx().cross(hn.dFdy()).normalize().toVar("normalFlat"),Do=C(n=>{let e;return n.isFlatShading()?e=jh:e=fl(Tn).toVarying("v_normalViewGeometry").normalize(),e},"vec3").once()().toVar("normalViewGeometry"),dA=C(n=>{let e=Do.transformNormalByInverseViewMatrix(or);return n.isFlatShading()!==!0&&(e=e.toVarying("v_normalWorldGeometry")),e.normalize().toVar("normalWorldGeometry")},"vec3").once()(),qt=C(n=>{let e;return n.subBuildFn==="NORMAL"||n.subBuildFn==="VERTEX"?(e=Do,n.isFlatShading()!==!0&&(e=io(e))):e=n.context.setupNormal().context({getUV:null,getTextureLevel:null}),e},"vec3").once(["NORMAL","VERTEX"])().toVar("normalView"),ul=qt.transformNormalByInverseViewMatrix(or).toVar("normalWorld"),fA=C(({subBuildFn:n,context:e})=>{let t;return n==="NORMAL"||n==="VERTEX"?t=qt:t=e.setupClearcoatNormal().context({getUV:null,getTextureLevel:null}),t},"vec3").once(["NORMAL","VERTEX"])().toVar("clearcoatNormalView"),dl=C(([n,e=xr])=>Sn(e).inverse().transpose().mul(n).normalize());k("transformNormal",dl);const fl=C(([n],e)=>{const t=e.context.modelNormalViewMatrix;return t?n.transformNormalByViewMatrix(t):qh.mul(n).transformNormalByViewMatrix(or)}),pA=C(()=>{const n=P(jn.z,0,jn.x.negate()).normalize(),e=jn.cross(n);return he(n.dot(qt),e.dot(qt)).mul(.495).add(.5)}).once(["NORMAL","VERTEX"])().toVar("matcapUV");class hA extends Wo{static get type(){return"MaxMipLevelNode"}constructor(e){super(0),this._textureNode=e,this.updateType=ot.FRAME}get textureNode(){return this._textureNode}get texture(){return this._textureNode.value}update(){const e=this.texture,t=e.images,r=t&&t.length>0?t[0]&&t[0].image||t[0]:e.image;if(r&&r.width!==void 0){const{width:i,height:o}=r;this.value=Math.log2(Math.max(i,o))}}}const pl=Je(hA).setParameterLength(1),oo=Fe(0).setGroup(Ve).onRenderUpdate(n=>n.time),mA=Fe(0).setGroup(Ve).onRenderUpdate(n=>n.deltaTime),Zh=Fe(0,"uint").setGroup(Ve).onRenderUpdate(n=>n.frameId),gA=(n=oo)=>n.add(.75).mul(Math.PI*2).sin().mul(.5).add(.5),_A=(n=oo)=>n.fract().round(),vA=(n=oo)=>n.add(.5).fract().mul(2).sub(1).abs(),xA=(n=oo)=>n.fract(),Jh=n=>Oe(n).mul(.5).add(.5),Qh=n=>Oe(n).mul(2).sub(1),ac=n=>P(n,Dn(Wc(T(1).sub(In(n,n))))),SA=n=>(wn('TSL: "directionToColor()" has been renamed to "packNormalToRGB()".'),Jh(n)),TA=n=>(wn('TSL: "colorToDirection()" has been renamed to "unpackRGBToNormal()".'),Qh(n));class MA extends le{static get type(){return"RotateNode"}constructor(e,t,r="XYZ"){super(),this.positionNode=e,this.rotationNode=t,this._order=r}customCacheKey(){return zo(this._order)}setOrder(e){return this._order=e,this}getOrder(){return this._order}generateNodeType(e){return this.positionNode.getNodeType(e)}setup(e){const{rotationNode:t,positionNode:r}=this;if(this.getNodeType(e)==="vec2"){const o=t.cos(),s=t.sin();return Js(o,s,s.negate(),o).mul(r)}else{const o=t,s=this._order,a=Er(Ce(1,0,0,0),Ce(0,Rn(o.x),Zt(o.x),0),Ce(0,Zt(o.x).negate(),Rn(o.x),0),Ce(0,0,0,1)),c=Er(Ce(Rn(o.y),0,Zt(o.y).negate(),0),Ce(0,1,0,0),Ce(Zt(o.y),0,Rn(o.y),0),Ce(0,0,0,1)),l=Er(Ce(Rn(o.z),Zt(o.z),0,0),Ce(Zt(o.z).negate(),Rn(o.z),0,0),Ce(0,0,1,0),Ce(0,0,0,1)),u={X:a,Y:c,Z:l};return u[s.charAt(0)].mul(u[s.charAt(1)]).mul(u[s.charAt(2)]).mul(Ce(r,1)).xyz}}serialize(e){super.serialize(e),e.order=this._order}deserialize(e){super.deserialize(e),this._order=e.order}}const em=Je(MA).setParameterLength(2,3);function EA(n,e=null){return cr(e,{getUV:typeof n=="function"?n:()=>n})}const NA=C(([n,e,t=he(.5)])=>em(n.sub(t),e).add(t),{uv:"vec2",rotation:"float",center:"vec2",return:"vec2"}),AA=C(([n,e,t=he(.5)])=>{const r=n.sub(t),i=r.dot(r),s=i.mul(i).mul(e);return n.add(r.mul(s))},{uv:"vec2",strength:"float",center:"vec2",return:"vec2"}),yA=C(({position:n=null,horizontal:e=!0,vertical:t=!1,horizontalRotation:r=!1})=>{let i;n!==null?i=Oe(n):i=Ri.sub(xr.mul(Ce(Io,0)).xyz);const o=xr.toVar();o[3][0]=i.x,o[3][1]=i.y,o[3][2]=i.z;const s=or.mul(o),a=xr[0].length(),c=xr[1].length(),l=xr[2].length();let u,d,f;if(xi(r)){const m=o[3].xyz,x=Xh.sub(m),S=P(x.x,0,x.z).normalize(),p=P(S.z,0,S.x.negate());u=or.mul(Ce(p,0)).xyz.mul(a),d=or[1].xyz.mul(c),f=or.mul(Ce(S,0)).xyz.mul(l)}else xi(e)&&(u=P(a,0,0)),xi(t)&&(d=P(0,c,0)),f=P(0,0,1);return u&&(s[0][0]=u.x,s[0][1]=u.y,s[0][2]=u.z),d&&(s[1][0]=d.x,s[1][1]=d.y,s[1][2]=d.z),f&&(s[2][0]=f.x,s[2][1]=f.y,s[2][2]=f.z),oa.mul(s).mul(Io)});class RA extends le{static get type(){return"TextureSizeNode"}constructor(e,t=null){super("uvec2"),this.isTextureSizeNode=!0,this.textureNode=e,this.levelNode=t}isCacheable(){return!1}generate(e){const t=this.textureNode.build(e,"property"),r=this.levelNode===null?"0":this.levelNode.build(e,"int"),i=e.generateTextureSize(this.textureNode.value,t,r);return e.format(i,this.getNodeType(e))}}const si=Je(RA).setParameterLength(1,2),hl=new hf;class qr extends Wo{static get type(){return"TextureNode"}constructor(e=hl,t=null,r=null,i=null){super(e),this.isTextureNode=!0,this.uvNode=t,this.levelNode=r,this.biasNode=i,this.compareNode=null,this.depthNode=null,this.gradNode=null,this.gatherNode=null,this.offsetNode=null,this.sampler=!0,this.updateMatrix=!1,this.referenceNode=null,this._mergeable=!0,this._value=e,this._matrixUniform=null,this._flipYUniform=null,this._samplerComparison=!1,this.setUpdateMatrix(t===null)}set mergeable(e){this.referenceNode?this.referenceNode.mergeable=e:this._mergeable=e}get mergeable(){return this.referenceNode?this.referenceNode.mergeable:this._mergeable}set value(e){this.referenceNode?this.referenceNode.value=e:this._value=e}get value(){return this.referenceNode?this.referenceNode.value:this._value}getUniformHash(e){return this.referenceNode&&!this.referenceNode.mergeable?this.referenceNode.getHash(e):this._mergeable?this.value.uuid:this.getHash(e)}customCacheKey(){const{type:e,minFilter:t,magFilter:r}=this.value;return Xs(this.id,e,t,r)}generateNodeType(){return this.gatherNode!==null?"vec4":If(this.value)}getInputType(){return"texture"}getDefaultUV(){return ft(this.value.channel)}updateReference(){return this.value}getTransformedUV(e){return this._getMatrixUniform().mul(P(e,1)).xy}_getTransformedGradient(e){return this._getMatrixUniform().mul(P(e,0)).xy}_getMatrixUniform(){const e=this.getBase();return e._matrixUniform===null&&(e._matrixUniform=Fe(e.value.matrix).onObjectUpdate(()=>{const t=e.value;return t.matrixAutoUpdate===!0&&t.updateMatrix(),t.matrix})),e._matrixUniform}setUpdateMatrix(e){return this.updateMatrix=e,this}setupUV(e,t){if(e.isFlipY()){const r=this.getBase();r._flipYUniform===null&&(r._flipYUniform=Fe(!1).onObjectUpdate(()=>{const i=r.value;return i.image instanceof ImageBitmap&&i.flipY===!0||i.isRenderTargetTexture===!0||i.isFramebufferTexture===!0||i.isDepthTexture===!0})),t=t.toVar(),this.sampler?t=r._flipYUniform.select(t.flipY(),t):t=r._flipYUniform.select(t.setY(A(si(this,this.levelNode).y).sub(A(t.y)).sub(1)),t)}return t}setup(e){const t=e.getNodeProperties(this);t.referenceNode=this.referenceNode;const r=this.value;if(!r||r.isTexture!==!0)throw new qc("THREE.TSL: `texture( value )` function expects a valid instance of THREE.Texture().",this.stackTrace);const i=C(()=>{let l=this.uvNode;return(l===null||e.context.forceUVContext===!0)&&e.context.getUV&&(l=e.context.getUV(this,e)),l||(l=this.getDefaultUV()),this.updateMatrix===!0&&(l=this.getTransformedUV(l)),l=this.setupUV(e,l),l})();let o=this.levelNode;o===null&&e.context.getTextureLevel&&(o=e.context.getTextureLevel(this));let s=null,a=null;if(this.compareNode!==null)if(e.renderer.hasCompatibility(gf.TEXTURE_COMPARE))s=this.compareNode;else{const l=r.compareFunction;l===null||l===kd||l===Oo||l===ja||l===Ki?a=this.compareNode:(s=this.compareNode,wn('TSL: Only "LessCompare", "LessEqualCompare", "GreaterCompare" and "GreaterEqualCompare" are supported for depth texture comparison fallback.'))}let c=this.gradNode;if(c===null&&this.uvNode===null&&o===null&&this.biasNode===null&&this.sampler===!0&&e.context.getTextureGradient){const l=e.context.getTextureGradient(this,e);l&&(c=this.updateMatrix===!0?l.map(u=>this._getTransformedGradient(u)):l)}t.uvNode=i,t.levelNode=o,t.biasNode=this.biasNode,t.compareNode=s,t.compareStepNode=a,t.gradNode=c,t.gatherNode=this.gatherNode,t.depthNode=this.depthNode,t.offsetNode=this.offsetNode}generateUV(e,t){return t.build(e,this.sampler===!0?"vec2":"ivec2")}generateOffset(e,t){return t.build(e,"ivec2")}generateSnippet(e,t,r,i,o,s,a,c,l,u,d){const f=this.value;let m;return o?m=e.generateTextureBias(f,t,r,o,s,u):c?m=e.generateTextureGrad(f,t,r,c,s,u):l?a?m=e.generateTextureGatherCompare(f,t,r,a,s,u,d):m=e.generateTextureGather(f,t,r,l,s,u,d):a?m=e.generateTextureCompare(f,t,r,a,s,u):this.sampler===!1?m=e.generateTextureLoad(f,t,r,i,s,u):i?m=e.generateTextureLevel(f,t,r,i,s,u):m=e.generateTexture(f,t,r,s,u),m}generate(e,t){const r=this.value,i=e.getNodeProperties(this),o=super.generate(e,"property");if((t==="samplerComparison"||i.compareNode!==null)&&(this.getSharedNode(e)._samplerComparison=!0),/^sampler/.test(t))return o+"_sampler";if(e.isReference(t))return o;{const s=e.getDataFromNode(this),a=this.getNodeType(e);let c=s.propertyName;if(c===void 0){const{uvNode:u,levelNode:d,biasNode:f,compareNode:m,compareStepNode:x,depthNode:S,gradNode:p,gatherNode:h,offsetNode:E}=i,w=this.generateUV(e,u),y=d?d.build(e,"float"):null,D=f?f.build(e,"float"):null,b=S?S.build(e,"int"):null,g=m?m.build(e,"float"):null,M=x?x.build(e,"float"):null,j=p?[p[0].build(e,"vec2"),p[1].build(e,"vec2")]:null,F=h?h.build(e,"int"):null,z=E?this.generateOffset(e,E):null,K=this.getBase()._flipYUniform,ie=K?K.build(e,"bool"):null;let O=b;O===null&&r.isArrayTexture&&this.isTexture3DNode!==!0&&(O="0");const oe=e.getVarFromNode(this);c=e.getPropertyName(oe);let J=this.generateSnippet(e,o,w,y,D,O,g,j,F,z,ie),$;if(r.isDepthTexture===!0&&F===null?$="float":$=r.type===Wr?"uvec4":r.type===Gs?"ivec4":"vec4",J=e.format(J,$,a),M!==null){const ve=r.compareFunction;ve===ja||ve===Ki?J=br($n(J,a),$n(M,"float")).build(e,a):J=br($n(M,"float"),$n(J,a)).build(e,a)}e.addLineFlowCode(`${c} = ${J}`,this),s.snippet=J,s.propertyName=c}let l=c;return e.needsToWorkingColorSpace(r)&&(l=Zc($n(l,a),r.colorSpace).setup(e).build(e,a)),e.format(l,a,t)}}setSampler(e){return this.sampler=e,this}getSampler(){return this.sampler}sample(e){const t=this.clone();return t.uvNode=Oe(e),t.referenceNode=this.getBase(),t}load(e){return this.sample(e).setSampler(!1)}blur(e){const t=this.clone();t.biasNode=Oe(e).mul(pl(t)),t.referenceNode=this.getBase();const r=t.value;return t.generateMipmaps===!1&&(r&&r.generateMipmaps===!1||r.minFilter===rr||r.magFilter===rr)&&(We("TSL: texture().blur() requires mipmaps and sampling. Use .generateMipmaps=true and .minFilter/.magFilter=THREE.LinearFilter in the Texture."),t.biasNode=null),t}level(e){const t=this.clone();return t.levelNode=Oe(e),t.referenceNode=this.getBase(),t}size(e){return si(this,e)}bias(e){const t=this.clone();return t.biasNode=Oe(e),t.referenceNode=this.getBase(),t}getBase(){return this.referenceNode?this.referenceNode.getBase():this}compare(e){const t=this.clone();return t.compareNode=Oe(e),t.referenceNode=this.getBase(),t}grad(e,t){const r=this.clone();return r.gradNode=[Oe(e),Oe(t)],r.referenceNode=this.getBase(),r}gather(e=0){const t=this.clone();return t.gatherNode=Oe(e),t.referenceNode=this.getBase(),t}isSampleCompare(){return this.compareNode!==null||this._samplerComparison===!0}depth(e){const t=this.clone();return t.depthNode=Oe(e),t.referenceNode=this.getBase(),t}offset(e){const t=this.clone();return t.offsetNode=Oe(e),t.referenceNode=this.getBase(),t}serialize(e){super.serialize(e),e.value=this.value.toJSON(e.meta).uuid,e.sampler=this.sampler,e.updateMatrix=this.updateMatrix}deserialize(e){super.deserialize(e),this.value=e.meta.textures[e.value],this.sampler=e.sampler,this.updateMatrix=e.updateMatrix}clone(){const e=new this.constructor(this.value,this.uvNode,this.levelNode,this.biasNode);return e.sampler=this.sampler,e.depthNode=this.depthNode,e.compareNode=this.compareNode,e.gradNode=this.gradNode,e.gatherNode=this.gatherNode,e.offsetNode=this.offsetNode,e}}const bA=Je(qr).setParameterLength(1,4).setName("texture"),Vt=(n=hl,e=null,t=null,r=null)=>{let i;return n&&n.isTextureNode===!0?(i=n.clone(),i.referenceNode=n.getBase(),e!==null&&(i.uvNode=Oe(e)),t!==null&&(i.levelNode=Oe(t)),r!==null&&(i.biasNode=Oe(r))):i=bA(n,e,t,r),i},CA=(n=hl)=>{const e=Vt(n);return e.mergeable=!1,e},Bt=(...n)=>Vt(...n).setSampler(!1),wA=(n,e,t)=>Vt(n,e).level(t),LA=n=>(n.isNode===!0?n:Vt(n)).convert("sampler"),PA=n=>(n.isNode===!0?n:Vt(n)).convert("samplerComparison"),fi=new Gt;class sa extends qr{static get type(){return"ViewportTextureNode"}constructor(e=wi,t=null,r=null){let i=null;r===null?(i=new _f,i.minFilter=Sr,r=i):i=r,super(r,e,t),this.generateMipmaps=!1,this.defaultFramebuffer=i,this.isOutputTextureNode=!0,this.updateBeforeType=ot.RENDER,this._cacheTextures=new WeakMap}getTextureForReference(e=null){let t,r;if(this.referenceNode?(t=this.referenceNode.defaultFramebuffer,r=this.referenceNode._cacheTextures):(t=this.defaultFramebuffer,r=this._cacheTextures),e===null)return t;if(r.has(e)===!1){const i=t.clone();r.set(e,i)}return r.get(e)}updateReference(e){const t=e.renderer,r=t.getRenderTarget(),i=t.getCanvasTarget(),o=r||i;return this.value=this.getTextureForReference(o),this.value}updateBefore(e){const t=e.renderer,r=t.getRenderTarget(),i=t.getCanvasTarget(),o=r||i;o===null?t.getDrawingBufferSize(fi):o.getDrawingBufferSize?o.getDrawingBufferSize(fi):fi.set(o.width,o.height);const s=this.getTextureForReference(o);(s.image.width!==fi.width||s.image.height!==fi.height)&&(s.image.width=fi.width,s.image.height=fi.height,s.needsUpdate=!0);const a=s.generateMipmaps;s.generateMipmaps=this.generateMipmaps,t.copyFramebufferToTexture(s),s.generateMipmaps=a}clone(){const e=new this.constructor(this.uvNode,this.levelNode,this.value);return e.generateMipmaps=this.generateMipmaps,e}}const IA=Je(sa).setParameterLength(0,3),tm=Je(sa,null,null,{generateMipmaps:!0}).setParameterLength(0,3),DA=tm(),UA=(n=wi,e=null)=>DA.sample(n,e);let Ba=null;class OA extends sa{static get type(){return"ViewportDepthTextureNode"}constructor(e=wi,t=null,r=null){r===null&&(Ba===null&&(Ba=new Rr),r=Ba),super(e,t,r)}}const ml=Je(OA).setParameterLength(0,3);class Cn extends le{static get type(){return"ViewportDepthNode"}constructor(e,t=null){super("float"),this.scope=e,this.valueNode=t,this.isViewportDepthNode=!0}isCacheable(){return!1}generate(e){const{scope:t}=this;return t===Cn.DEPTH_BASE?e.getFragDepth():super.generate(e)}setup({camera:e}){const{scope:t}=this,r=this.valueNode;let i=null;if(t===Cn.DEPTH_BASE)r!==null&&(i=im().assign(r));else if(t===Cn.DEPTH)e.isOrthographicCamera!==!0?i=gl(hn.z,Qr,ei):i=Ti(hn.z,Qr,ei);else if(t===Cn.LINEAR_DEPTH)if(r!==null)if(e.isOrthographicCamera!==!0){const o=aa(r,Qr,ei);i=Ti(o,Qr,ei)}else i=r;else i=Ti(hn.z,Qr,ei);return i}}Cn.DEPTH_BASE="depthBase";Cn.DEPTH="depth";Cn.LINEAR_DEPTH="linearDepth";const Ti=(n,e,t)=>n.add(e).div(e.sub(t)),FA=(n,e,t)=>n.add(t).div(t.sub(e)),nm=C(([n,e,t],r)=>r.renderer.reversedDepthBuffer===!0?t.sub(e).mul(n).sub(t):e.sub(t).mul(n).sub(e)),gl=(n,e,t)=>e.add(n).mul(t).div(t.sub(e).mul(n)),VA=(n,e,t)=>e.mul(n.add(t)).div(n.mul(e.sub(t))),aa=C(([n,e,t],r)=>r.renderer.reversedDepthBuffer===!0?e.mul(t).div(e.sub(t).mul(n).sub(e)):e.mul(t).div(t.sub(e).mul(n).sub(t))),ca=(n,e,t)=>{e=e.max(ii).toVar();const r=zr(n.negate().div(e)),i=zr(t.div(e));return r.div(i)},rm=(n,e,t)=>{const r=n.mul(ta(t.div(e)));return T(Math.E).pow(r).mul(e).negate()},BA=C(([n,e,t],r)=>{if(r.renderer.logarithmicDepthBuffer===!0){const i=rm(n,e,t);return gl(i,e,t)}return n}),im=Je(Cn,Cn.DEPTH_BASE),_l=ae(Cn,Cn.DEPTH),ys=Je(Cn,Cn.LINEAR_DEPTH).setParameterLength(0,1),GA=ys(ml());_l.assign=n=>im(n);const HA=C(([n=null])=>{const e=ys();return ys(ml(n)).sub(e).lessThan(0).select(wi,n)}),zA=C(([n,e=ft(),t=T(0)])=>{const r=n.x,i=n.y,o=t.mod(r.mul(i)).floor(),s=o.mod(r),a=i.sub(o.add(1).div(r).ceil()),c=n.reciprocal(),l=he(s,a);return e.add(l).mul(c)}),om=C(([n,e=null,t=null,r=T(1),i=zt,o=Tn])=>{let s=o.abs().normalize();s=s.div(s.dot(P(1)));const a=i.yz.mul(r),c=i.zx.mul(r),l=i.xy.mul(r),u=n.value,d=e!==null?e.value:u,f=t!==null?t.value:u,m=Vt(u,a).mul(s.x),x=Vt(d,c).mul(s.y),S=Vt(f,l).mul(s.z);return mt(m,x,S)}),kA=(...n)=>om(...n),Oi=new Xd,pi=new Ae,Fi=new Ae,Ga=new Ae,fo=new bt,as=new Ae(0,0,-1),hr=new Dt,po=new Ae,cs=new Ae,ho=new Dt,ls=new Gt,Rs=new Bo,WA=wi.flipX();Rs.depthTexture=new Rr(1,1);let us=!1;class vl extends qr{static get type(){return"ReflectorNode"}constructor(e={}){super(e.defaultTexture||Rs.texture,WA),this._reflectorBaseNode=e.reflector||new XA(this,e),this._depthNode=null,this.setUpdateMatrix(!1)}get reflector(){return this._reflectorBaseNode}get target(){return this._reflectorBaseNode.target}getDepthNode(){if(this._depthNode===null){if(this._reflectorBaseNode.depth!==!0)throw new Error("THREE.ReflectorNode: Depth node can only be requested when the reflector is created with { depth: true }. ");this._depthNode=new vl({defaultTexture:Rs.depthTexture,reflector:this._reflectorBaseNode})}return this._depthNode}setup(e){return e.object.isQuadMesh||this._reflectorBaseNode.build(e),super.setup(e)}clone(){const e=new this.constructor(this.reflectorNode);return e.uvNode=this.uvNode,e.levelNode=this.levelNode,e.biasNode=this.biasNode,e.sampler=this.sampler,e.depthNode=this.depthNode,e.compareNode=this.compareNode,e.gradNode=this.gradNode,e.gatherNode=this.gatherNode,e.offsetNode=this.offsetNode,e._reflectorBaseNode=this._reflectorBaseNode,e}dispose(){super.dispose(),this._reflectorBaseNode.dispose()}}class XA extends le{static get type(){return"ReflectorBaseNode"}constructor(e,t={}){super();const{target:r=new gv,resolutionScale:i=1,generateMipmaps:o=!1,bounces:s=!0,depth:a=!1,samples:c=0}=t;this.textureNode=e,this.target=r,this.resolutionScale=i,t.resolution!==void 0&&(wn('ReflectorNode: The "resolution" parameter has been renamed to "resolutionScale".'),this.resolutionScale=t.resolution),this.generateMipmaps=o,this.bounces=s,this.depth=a,this.samples=c,this.updateBeforeType=s?ot.RENDER:ot.FRAME,this.virtualCameras=new WeakMap,this.renderTargets=new Map,this.forceUpdate=!1,this.hasOutput=!1}isCacheable(){return!1}_updateResolution(e,t){const r=this.resolutionScale;t.getDrawingBufferSize(ls),e.setSize(Math.round(ls.width*r),Math.round(ls.height*r))}setup(e){return this._updateResolution(Rs,e.renderer),super.setup(e)}dispose(){super.dispose();for(const e of this.renderTargets.values())e.dispose()}getVirtualCamera(e){let t=this.virtualCameras.get(e);return t===void 0&&(t=e.clone(),this.virtualCameras.set(e,t)),t}getRenderTarget(e){let t=this.renderTargets.get(e);return t===void 0&&(t=new Bo(1,1,{type:sn,samples:this.samples}),this.generateMipmaps===!0&&(t.texture.minFilter=_v,t.texture.generateMipmaps=!0),this.depth===!0&&(t.depthTexture=new Rr),this.renderTargets.set(e,t)),t}updateReference(e){return this.getVirtualCamera(e.camera)}updateBefore(e){if(this.bounces===!1&&us)return!1;us=!0;const{scene:t,camera:r,renderer:i,material:o}=e,{target:s}=this,a=this.getVirtualCamera(r),c=this.getRenderTarget(a);i.getDrawingBufferSize(ls),this._updateResolution(c,i),Fi.setFromMatrixPosition(s.matrixWorld),Ga.setFromMatrixPosition(r.matrixWorld),fo.extractRotation(s.matrixWorld),pi.set(0,0,1),pi.applyMatrix4(fo),po.subVectors(Fi,Ga);const l=po.dot(pi)>0;let u=!1;if(l===!0&&this.forceUpdate===!1){if(this.hasOutput===!1){us=!1;return}u=!0}po.reflect(pi).negate(),po.add(Fi),fo.extractRotation(r.matrixWorld),as.set(0,0,-1),as.applyMatrix4(fo),as.add(Ga),cs.subVectors(Fi,as),cs.reflect(pi).negate(),cs.add(Fi),a.coordinateSystem=r.coordinateSystem,a.position.copy(po),a.up.set(0,1,0),a.up.applyMatrix4(fo),a.up.reflect(pi),a.lookAt(cs),a.near=r.near,a.far=r.far,a.updateMatrixWorld(),a.projectionMatrix.copy(r.projectionMatrix),a.projectionMatrix.elements[8]*=-1,a.projectionMatrix.elements[12]*=-1,Oi.setFromNormalAndCoplanarPoint(pi,Fi),Oi.applyMatrix4(a.matrixWorldInverse),hr.set(Oi.normal.x,Oi.normal.y,Oi.normal.z,Oi.constant);const d=a.projectionMatrix;ho.x=(Math.sign(hr.x)+d.elements[8])/d.elements[0],ho.y=(Math.sign(hr.y)+d.elements[9])/d.elements[5],ho.z=-1,ho.w=(1+d.elements[10])/d.elements[14],hr.multiplyScalar(1/hr.dot(ho));const f=0;d.elements[2]=hr.x,d.elements[6]=hr.y,d.elements[10]=i.coordinateSystem===Go?hr.z-f:hr.z+1-f,d.elements[14]=hr.w,this.textureNode.value=c.texture,this.depth===!0&&(this.textureNode.getDepthNode().value=c.depthTexture),o.visible=!1;const m=i.getRenderTarget(),x=i.getMRT(),S=i.autoClear;i.setMRT(null),i.setRenderTarget(c),i.autoClear=!0;const p=t.name;t.name=(t.name||"Scene")+" [ Reflector ]",u?(i.clear(),this.hasOutput=!1):(i.render(t,a),this.hasOutput=!0),t.name=p,i.setMRT(x),i.setRenderTarget(m),i.autoClear=S,o.visible=!0,us=!1,this.forceUpdate=!1}get resolution(){return wn('ReflectorNode: The "resolution" property has been renamed to "resolutionScale".'),this.resolutionScale}set resolution(e){wn('ReflectorNode: The "resolution" property has been renamed to "resolutionScale".'),this.resolutionScale=e}}const qA=n=>new vl(n),Ha=new bt,sm=Fe(0).onReference(({material:n})=>n).onObjectUpdate(({material:n})=>n.refractionRatio),$A=Fe(1).onReference(({material:n})=>n).onObjectUpdate(function({material:n,scene:e}){return n.envMap?n.envMapIntensity:e.environmentIntensity}),am=Fe(new bt).onReference(function(n){return n.material}).onObjectUpdate(function({material:n,scene:e}){const r=(e.environment!==null||e.environmentNode&&e.environmentNode.isNode)&&n.envMap===null?e.environmentRotation:n.envMapRotation;return r?Ha.makeRotationFromEuler(r).transpose():Ha.identity(),Ha}),cm=jn.negate().reflect(qt),lm=jn.negate().refract(qt,sm),um=cm.transformDirection(Ko).toVar("reflectVector"),dm=lm.transformDirection(Ko).toVar("refractVector"),fm=new Vo;class KA extends qr{static get type(){return"CubeTextureNode"}constructor(e,t=null,r=null,i=null){super(e,t,r,i),this.isCubeTextureNode=!0}getInputType(){return this.value.isDepthTexture===!0?"cubeDepthTexture":"cubeTexture"}getDefaultUV(){const e=this.value;return e.mapping===Ni?um:e.mapping===ni?dm:(He('CubeTextureNode: Mapping "%s" not supported.',e.mapping),P(0,0,0))}setUpdateMatrix(){}setupUV(e,t){const r=this.value;return(e.renderer.coordinateSystem===Go||!r.isRenderTargetTexture&&!r.isDepthTexture)&&(t=P(t.x.negate(),t.yz)),t}generateUV(e,t){return t.build(e,this.sampler===!0?"vec3":"ivec3")}}const xl=Je(KA).setParameterLength(1,4).setName("cubeTexture"),Zn=(n=fm,e=null,t=null,r=null)=>{let i;return n&&n.isCubeTextureNode===!0?(i=n.clone(),i.referenceNode=n,e!==null&&(i.uvNode=Oe(e)),t!==null&&(i.levelNode=Oe(t)),r!==null&&(i.biasNode=Oe(r))):i=xl(n,e,t,r),i},YA=(n=fm)=>{const e=xl(n);return e.mergeable=!1,e};class la extends le{static get type(){return"ReferenceNode"}constructor(e,t,r=null,i=null){super(),this.property=e,this.uniformType=t,this.object=r,this.count=i,this.properties=e.split("."),this.reference=r,this.node=null,this.group=null,this.name=null,this.updateType=ot.OBJECT}isCacheable(){return!1}element(e){return new gh(this,Oe(e))}setGroup(e){return this.group=e,this}setName(e){return this.name=e,this}label(e){return We('TSL: "label()" has been deprecated. Use "setName()" instead.'),this.setName(e)}setNodeType(e){let t=null;this.count!==null?t=Lo(null,e,this.count):Array.isArray(this.getValueFromReference())?(t=fn(null,e),t.updateType=ot.OBJECT):e==="texture"?t=Vt(null):e==="cubeTexture"?t=Zn(null):t=Fe(null,e),this.group!==null&&t.setGroup(this.group),this.name!==null&&t.setName(this.name),this.node=t}generateNodeType(e){return this.node===null&&(this.updateReference(e),this.updateValue()),this.node.getNodeType(e)}getValueFromReference(e=this.reference){const{properties:t}=this;let r=e[t[0]];for(let i=1;i<t.length;i++)r=r[t[i]];return r}updateReference(e){return this.reference=this.object!==null?this.object:e.object,this.reference}setup(){return this.updateValue(),this.node}update(){this.updateValue()}updateValue(){this.node===null&&this.setNodeType(this.uniformType);const e=this.getValueFromReference();Array.isArray(e)?this.node.array=e:this.node.value=e}}const Ht=(n,e,t)=>new la(n,e,t),Sl=(n,e,t,r)=>new la(n,e,r,t);class jA extends la{static get type(){return"MaterialReferenceNode"}constructor(e,t,r=null){super(e,t,r),this.material=r,this.isMaterialReferenceNode=!0}updateReference(e){return this.reference=this.material!==null?this.material:e.material,this.reference}}const gi=(n,e,t=null)=>new jA(n,e,t),pm=ft(),ZA=hn.dFdx(),JA=hn.dFdy(),hm=pm.dFdx(),mm=pm.dFdy(),gm=qt,_m=JA.cross(gm),vm=gm.cross(ZA),cc=_m.mul(hm.x).add(vm.mul(mm.x)),lc=_m.mul(hm.y).add(vm.mul(mm.y)),hd=cc.dot(cc).max(lc.dot(lc)),xm=hd.equal(0).select(0,hd.inverseSqrt()),Sm=cc.mul(xm).toVar("tangentViewFrame"),Tm=lc.mul(xm).toVar("bitangentViewFrame"),ua=yi("tangent","vec4"),ai=ua.xyz.toVar("tangentLocal"),da=C(n=>{let e;return n.subBuildFn==="VERTEX"||n.geometry.hasAttribute("tangent")?e=Yo.mul(Ce(ai,0)).xyz.toVarying("v_tangentView").normalize():e=Sm,n.isFlatShading()!==!0&&(e=io(e)),e},"vec3").once(["NORMAL","VERTEX"])().toVar("tangentView"),Mm=da.transformDirection(Ko).toVarying("v_tangentWorld").normalize().toVar("tangentWorld"),fa=C(([n,e],t)=>{let r=n.mul(ua.w).xyz;return t.subBuildFn==="NORMAL"&&t.isFlatShading()!==!0&&(r=r.toVarying(e)),r}).once(["NORMAL"]),QA=fa(ll.cross(ua),"v_bitangentGeometry").normalize().toVar("bitangentGeometry"),ey=fa(Tn.cross(ai),"v_bitangentLocal").normalize().toVar("bitangentLocal"),Em=C(n=>{let e;return n.subBuildFn==="VERTEX"||n.geometry.hasAttribute("tangent")?e=fa(qt.cross(da),"v_bitangentView").normalize():e=Tm,n.isFlatShading()!==!0&&(e=io(e)),e},"vec3").once(["NORMAL","VERTEX"])().toVar("bitangentView"),ty=fa(ul.cross(Mm),"v_bitangentWorld").normalize().toVar("bitangentWorld"),Tl=Sn(da,Em,qt).toVar("TBNViewMatrix"),Nm=jn.mul(Tl),ny=(n,e)=>n.sub(Nm.mul(e)),ry=C(()=>{let n=Xi.cross(jn);return n=n.cross(Xi).normalize(),n=Xt(n,qt,rp.mul(Jf.oneMinus()).oneMinus().pow2().pow2()).normalize(),n}).once()();class iy extends le{static get type(){return"NormalMapNode"}constructor(e,t=null){super("vec3"),this.node=e,this.scaleNode=t,this.normalMapType=To,this.unpackNormalMode=Ca}setup(e){const{normalMapType:t,scaleNode:r,unpackNormalMode:i}=this;let o=this.node.mul(2).sub(1);if(t===To?i===mf?o=ac(o.xy):i===uv?o=ac(o.yw):i!==Ca&&He(`THREE.NodeMaterial: Unexpected unpack normal mode: ${i}`):i!==Ca&&He(`THREE.NodeMaterial: Normal map type '${t}' is not compatible with unpack normal mode '${i}'`),r!==null){let a=r;e.isFlatShading()===!0&&(a=io(a)),o=P(o.xy.mul(a),o.z)}let s=null;return t===Zd?s=fl(o):t===To?s=Tl.mul(o).normalize():(He(`NodeMaterial: Unsupported normal map type: ${t}`),s=qt),s}}const uc=Je(iy).setParameterLength(1,2),oy=C(({textureNode:n,bumpScale:e})=>{const t=i=>n.isolate().context({getUV:o=>i(o.uvNode||ft()),forceUVContext:!0}),r=T(t(i=>i));return he(T(t(i=>i.add(i.dFdx()))).sub(r),T(t(i=>i.add(i.dFdy()))).sub(r)).mul(e)}),sy=C(n=>{const{surf_pos:e,surf_norm:t,dHdxy:r}=n,i=e.dFdx().normalize(),o=e.dFdy().normalize(),s=t,a=o.cross(s),c=s.cross(i),l=i.dot(a).mul(cl),u=l.sign().mul(r.x.mul(a).add(r.y.mul(c)));return l.abs().mul(t).sub(u).normalize()});class ay extends le{static get type(){return"BumpMapNode"}constructor(e,t=null,r=qt){super("vec3"),this.textureNode=e,this.scaleNode=t,this.normalNode=r}setup(e){if(e.material.wireframe===!0)return this.normalNode;const t=this.scaleNode!==null?this.scaleNode:1,r=oy({textureNode:this.textureNode,bumpScale:t});return sy({surf_pos:hn,surf_norm:this.normalNode,dHdxy:r})}}const Am=Je(ay).setParameterLength(1,3),md=new Map;class X extends le{static get type(){return"MaterialNode"}constructor(e){super(),this.scope=e}isCacheable(){return!1}getCache(e,t){let r=md.get(e);return r===void 0&&(r=gi(e,t),md.set(e,r)),r}getFloat(e){return this.getCache(e,"float")}getColor(e){return this.getCache(e,"color")}getTexture(e){return this.getCache(e==="map"?"map":e+"Map","texture")}setup(e){const t=e.context.material,r=this.scope;let i=null;if(r===X.COLOR){const o=t.color!==void 0?this.getColor(r):P();t.map&&t.map.isTexture===!0?i=o.mul(this.getTexture("map")):i=o}else if(r===X.OPACITY){const o=this.getFloat(r);t.alphaMap&&t.alphaMap.isTexture===!0?i=o.mul(this.getTexture("alpha")):i=o}else if(r===X.SPECULAR_STRENGTH)t.specularMap&&t.specularMap.isTexture===!0?i=this.getTexture("specular").r:i=T(1);else if(r===X.SPECULAR_INTENSITY){const o=this.getFloat(r);t.specularIntensityMap&&t.specularIntensityMap.isTexture===!0?i=o.mul(this.getTexture(r).a):i=o}else if(r===X.SPECULAR_COLOR){const o=this.getColor(r);t.specularColorMap&&t.specularColorMap.isTexture===!0?i=o.mul(this.getTexture(r).rgb):i=o}else if(r===X.ROUGHNESS){const o=this.getFloat(r);t.roughnessMap&&t.roughnessMap.isTexture===!0?i=o.mul(this.getTexture(r).g):i=o}else if(r===X.DIFFUSE_ROUGHNESS){const o=this.getFloat(r);t.diffuseRoughnessMap&&t.diffuseRoughnessMap.isTexture===!0?i=o.mul(this.getTexture(r).r):i=o}else if(r===X.METALNESS){const o=this.getFloat(r);t.metalnessMap&&t.metalnessMap.isTexture===!0?i=o.mul(this.getTexture(r).b):i=o}else if(r===X.EMISSIVE){const o=this.getFloat("emissiveIntensity"),s=this.getColor(r).mul(o);t.emissiveMap&&t.emissiveMap.isTexture===!0?i=s.mul(this.getTexture(r)):i=s}else if(r===X.NORMAL)t.normalMap?(i=uc(this.getTexture("normal"),this.getCache("normalScale","vec2")),i.normalMapType=t.normalMapType,(t.normalMap.format==Fn||t.normalMap.format==Ts||t.normalMap.format==Ss)&&(i.unpackNormalMode=mf)):t.bumpMap?i=Am(this.getTexture("bump").r,this.getFloat("bumpScale")):i=qt;else if(r===X.CLEARCOAT){const o=this.getFloat(r);t.clearcoatMap&&t.clearcoatMap.isTexture===!0?i=o.mul(this.getTexture(r).r):i=o}else if(r===X.CLEARCOAT_ROUGHNESS){const o=this.getFloat(r);t.clearcoatRoughnessMap&&t.clearcoatRoughnessMap.isTexture===!0?i=o.mul(this.getTexture(r).g):i=o}else if(r===X.CLEARCOAT_NORMAL)t.clearcoatNormalMap?i=uc(this.getTexture(r),this.getCache(r+"Scale","vec2")):i=qt;else if(r===X.SHEEN){const o=this.getColor("sheenColor").mul(this.getFloat("sheen"));t.sheenColorMap&&t.sheenColorMap.isTexture===!0?i=o.mul(this.getTexture("sheenColor").rgb):i=o}else if(r===X.SHEEN_ROUGHNESS){const o=this.getFloat(r);t.sheenRoughnessMap&&t.sheenRoughnessMap.isTexture===!0?i=o.mul(this.getTexture(r).a):i=o,i=i.clamp(1e-4,1)}else if(r===X.ANISOTROPY)if(t.anisotropyMap&&t.anisotropyMap.isTexture===!0){const o=this.getTexture(r);i=Js(Hi.x,Hi.y,Hi.y.negate(),Hi.x).mul(o.rg.mul(2).sub(he(1)).normalize().mul(o.b))}else i=Hi;else if(r===X.IRIDESCENCE_THICKNESS){const o=this.getFloat("iridescenceThicknessMaximum");if(t.iridescenceThicknessMap){const s=this.getFloat("iridescenceThicknessMinimum");i=o.sub(s).mul(this.getTexture(r).g).add(s)}else i=o}else if(r===X.TRANSMISSION){const o=this.getFloat(r);t.transmissionMap?i=o.mul(this.getTexture(r).r):i=o}else if(r===X.THICKNESS){const o=this.getFloat(r);t.thicknessMap?i=o.mul(this.getTexture(r).g):i=o}else if(r===X.IOR)i=this.getFloat(r);else if(r===X.LIGHT_MAP)t.lightMap?i=this.getTexture(r).rgb.mul(this.getFloat("lightMapIntensity")):i=P(0);else if(r===X.AO)t.aoMap?i=this.getTexture(r).r.sub(1).mul(this.getFloat("aoMapIntensity")).add(1):i=T(1);else if(r===X.LINE_DASH_OFFSET)i=t.dashOffset?this.getFloat(r):T(0);else{const o=this.getNodeType(e);i=this.getCache(r,o)}return i}}X.ALPHA_TEST="alphaTest";X.COLOR="color";X.OPACITY="opacity";X.SHININESS="shininess";X.SPECULAR="specular";X.SPECULAR_STRENGTH="specularStrength";X.SPECULAR_INTENSITY="specularIntensity";X.SPECULAR_COLOR="specularColor";X.REFLECTIVITY="reflectivity";X.ROUGHNESS="roughness";X.DIFFUSE_ROUGHNESS="diffuseRoughness";X.METALNESS="metalness";X.NORMAL="normal";X.CLEARCOAT="clearcoat";X.CLEARCOAT_ROUGHNESS="clearcoatRoughness";X.CLEARCOAT_NORMAL="clearcoatNormal";X.EMISSIVE="emissive";X.ROTATION="rotation";X.SHEEN="sheen";X.SHEEN_ROUGHNESS="sheenRoughness";X.ANISOTROPY="anisotropy";X.IRIDESCENCE="iridescence";X.IRIDESCENCE_IOR="iridescenceIOR";X.IRIDESCENCE_THICKNESS="iridescenceThickness";X.IOR="ior";X.TRANSMISSION="transmission";X.THICKNESS="thickness";X.ATTENUATION_DISTANCE="attenuationDistance";X.ATTENUATION_COLOR="attenuationColor";X.LINE_SCALE="scale";X.LINE_DASH_SIZE="dashSize";X.LINE_GAP_SIZE="gapSize";X.LINE_WIDTH="linewidth";X.LINE_DASH_OFFSET="dashOffset";X.POINT_SIZE="size";X.DISPERSION="dispersion";X.RETROREFLECTIVITY="retroreflectivity";X.LIGHT_MAP="light";X.AO="ao";const ym=ae(X,X.ALPHA_TEST),Rm=ae(X,X.COLOR),cy=ae(X,X.SHININESS),bm=ae(X,X.EMISSIVE),Cm=ae(X,X.OPACITY),ly=ae(X,X.SPECULAR),uy=ae(X,X.SPECULAR_INTENSITY),dy=ae(X,X.SPECULAR_COLOR),fy=ae(X,X.SPECULAR_STRENGTH),py=ae(X,X.REFLECTIVITY),hy=ae(X,X.ROUGHNESS),my=ae(X,X.DIFFUSE_ROUGHNESS),gy=ae(X,X.METALNESS),wm=ae(X,X.NORMAL),_y=ae(X,X.CLEARCOAT),vy=ae(X,X.CLEARCOAT_ROUGHNESS),xy=ae(X,X.CLEARCOAT_NORMAL),Sy=ae(X,X.ROTATION),Ty=ae(X,X.SHEEN),My=ae(X,X.SHEEN_ROUGHNESS),Ey=ae(X,X.ANISOTROPY),Ny=ae(X,X.IRIDESCENCE),Ay=ae(X,X.IRIDESCENCE_IOR),yy=ae(X,X.IRIDESCENCE_THICKNESS),Ry=ae(X,X.TRANSMISSION),by=ae(X,X.THICKNESS),Cy=ae(X,X.IOR),wy=ae(X,X.ATTENUATION_DISTANCE),Ly=ae(X,X.ATTENUATION_COLOR),Py=ae(X,X.LINE_SCALE),Iy=ae(X,X.LINE_DASH_SIZE),Dy=ae(X,X.LINE_GAP_SIZE),Uy=ae(X,X.LINE_WIDTH),Oy=ae(X,X.LINE_DASH_OFFSET),Fy=ae(X,X.POINT_SIZE),Vy=ae(X,X.DISPERSION),By=ae(X,X.RETROREFLECTIVITY),Lm=ae(X,X.LIGHT_MAP),Pm=ae(X,X.AO),Hi=Fe(new Gt).onReference(function(n){return n.material}).onRenderUpdate(function({material:n}){this.value.set(n.anisotropy*Math.cos(n.anisotropyRotation),n.anisotropy*Math.sin(n.anisotropyRotation))}),Im=C(n=>n.context.setupModelViewProjection(),"vec4").once()().toVarying("v_modelViewProjection");class St extends le{static get type(){return"EventNode"}constructor(e,t){super("void"),this.eventType=e,this.callback=t,e===St.OBJECT?this.updateType=ot.OBJECT:e===St.MATERIAL?this.updateType=ot.RENDER:e===St.FRAME?this.updateType=ot.FRAME:e===St.AFTER_OBJECT?this.updateAfterType=ot.OBJECT:e===St.BEFORE_OBJECT?this.updateBeforeType=ot.OBJECT:e===St.BEFORE_MATERIAL?this.updateBeforeType=ot.RENDER:e===St.BEFORE_FRAME&&(this.updateBeforeType=ot.FRAME)}isCacheable(){return!1}setup(e){const{eventType:t,callback:r}=this;if(t===St.BEFORE_RENDER_PIPELINE){const i=e.context.onBeforePipelineCallbacks;i&&i.push(r)}else if(t===St.AFTER_RENDER_PIPELINE){const i=e.context.onAfterPipelineCallbacks;i&&i.push(r)}return super.setup(e)}update(e){this.callback(e)}updateBefore(e){this.callback(e)}updateAfter(e){this.callback(e)}}St.OBJECT="object";St.MATERIAL="material";St.FRAME="frame";St.AFTER_OBJECT="afterObject";St.BEFORE_OBJECT="beforeObject";St.BEFORE_MATERIAL="beforeMaterial";St.BEFORE_FRAME="beforeFrame";St.BEFORE_RENDER_PIPELINE="beforeRenderPipeline";St.AFTER_RENDER_PIPELINE="afterRenderPipeline";const Kr=(n,e)=>new St(n,e).toStack(),Ii=n=>Kr(St.OBJECT,n),Gy=n=>Kr(St.MATERIAL,n),Hy=n=>Kr(St.FRAME,n),pa=n=>Kr(St.AFTER_OBJECT,n),zy=n=>Kr(St.BEFORE_OBJECT,n),ky=n=>Kr(St.BEFORE_MATERIAL,n),Wy=n=>Kr(St.BEFORE_FRAME,n),Xy=n=>Kr(St.BEFORE_RENDER_PIPELINE,n),qy=n=>Kr(St.AFTER_RENDER_PIPELINE,n);class $y extends ro{static get type(){return"StorageArrayElementNode"}constructor(e,t){super(e,t),this.isStorageArrayElementNode=!0}set storageBufferNode(e){this.node=e}get storageBufferNode(){return this.node}getMemberType(e,t){const r=this.storageBufferNode.structTypeNode;return r?r.getMemberType(e,t):"void"}setup(e){return e.isAvailable("storageBuffer")===!1&&this.node.isPBO===!0&&e.setupPBO(this.node),super.setup(e)}generate(e,t){let r;const i=e.isContextAssign();if(e.isAvailable("storageBuffer")===!1?this.node.isPBO===!0&&i!==!0&&(this.node.value.isInstancedBufferAttribute||e.shaderStage!=="compute")?r=e.generatePBO(this):r=this.node.build(e):r=super.generate(e),i!==!0){const o=this.getNodeType(e);r=e.format(r,o,t)}return r}}const Dm=Je($y).setParameterLength(2);class Ky extends sl{static get type(){return"StorageBufferNode"}constructor(e,t=null,r=0){let i,o=null;t&&t.isStructTypeNode?(i="struct",o=t,(e.isStorageBufferAttribute||e.isStorageInstancedBufferAttribute)&&(r=e.count)):t===null&&(e.isStorageBufferAttribute||e.isStorageInstancedBufferAttribute)?(i=Ec(e.itemSize),r=e.count):i=t,super(e,i,r),this.isStorageBufferNode=!0,this.structTypeNode=o,this.access=vi.READ_WRITE,this.isAtomic=!1,this.isPBO=!1,this._attribute=null,this._varying=null,this.global=!0,e.isStorageBufferAttribute!==!0&&e.isStorageInstancedBufferAttribute!==!0&&(e.isInstancedBufferAttribute?e.isStorageInstancedBufferAttribute=!0:e.isStorageBufferAttribute=!0)}getHash(e){let t;if(this.bufferCount===0){let r=e.globalCache.getData(this.value);r===void 0&&(r={node:this},e.globalCache.setData(this.value,r)),t=r.node.id}else t=this.id;return String(t)}getInputType(){return this.value.isIndirectStorageBufferAttribute?"indirectStorageBuffer":"storageBuffer"}element(e){return Dm(this,e)}setPBO(e){return this.isPBO=e,this}getPBO(){return this.isPBO}setAccess(e){return this.access=e,this}toReadOnly(){return this.setAccess(vi.READ_ONLY)}setAtomic(e){return this.isAtomic=e,this}toAtomic(){return this.setAtomic(!0)}getAttributeData(){return this._attribute===null&&(this._attribute=Jc(this.value),this._varying=Xr(this._attribute)),{attribute:this._attribute,varying:this._varying}}generateNodeType(e){return this.structTypeNode!==null?this.structTypeNode.getNodeType(e):super.generateNodeType(e)}getMemberType(e,t){return this.structTypeNode!==null?this.structTypeNode.getMemberType(e,t):"void"}generate(e){if(this.structTypeNode!==null&&this.structTypeNode.build(e),e.isAvailable("storageBuffer")||e.isAvailable("indirectStorageBuffer"))return super.generate(e);const{attribute:t,varying:r}=this.getAttributeData(),i=r.build(e);return e.registerTransform(i,t),e.format(i,t.getNodeType(e),this.getNodeType(e))}}const kr=(n,e=null,t=0)=>new Ky(n,e,t),gd=new WeakMap;function Yy(n,e,t){let r=gd.get(n);return r===void 0&&(r=[],gd.set(n,r)),r[t]||(r[t]=new Sc(n,qs(e),t))}class za extends Or{static get type(){return"ReferenceBufferAttributeNode"}constructor(e,t,r=0,i=0){super(null,t,r,i),this.referenceNode=e,this.isReferenceBufferAttributeNode=!0}getHash(){return String(this.id)}getObjectAttribute(e){const t=this.referenceNode.getAttribute(e);return!t||this.bufferStride===0?t:Yy(t,this.bufferType,this.bufferOffset)}setup(e){this.attribute=this.getObjectAttribute(e.object)}}class Um extends le{static get type(){return"ReferenceAttributeNode"}constructor(e,t=null,r=null){super(t),this.property=e,this.properties=e.split("."),this.object=r}getValueFromReference(e){let t=e;for(const r of this.properties){if(t==null)break;t=t[r]}return t}getAttribute(e){return this.getValueFromReference(this.object!==null?this.object:e)}generateNodeType(e){if(this.nodeType!==null)return this.nodeType;const t=this.getAttribute(e.object);return t?e.getTypeFromAttribute(t):"float"}setup(e){const t=this.getAttribute(e.object);if(!t)throw new Error(`THREE.ReferenceAttributeNode: Attribute "${this.property}" not found.`);const r=this.getNodeType(e);if(t.isStorageBufferAttribute===!0||t.isStorageInstancedBufferAttribute===!0){const i=t.isStorageInstancedBufferAttribute===!0?Yn:wo;return kr(t,r,Math.max(t.count,1)).onObjectUpdate(({object:o})=>this.getAttribute(o)).element(i)}return r==="mat4"?Er(...[0,4,8,12].map(i=>new za(this,"vec4",16,i))):r==="mat3"?Sn(...[0,3,6].map(i=>new za(this,"vec3",9,i))):new za(this,r)}}const dc=(n,e=null,t=null)=>new Um(n,e,t),bs=new WeakMap,Cs=new WeakMap,jy=8;function Om(n,e){let t;const r=Math.max(e.count,1);if(e.isStorageInstancedBufferAttribute===!0)t=kr(e,"mat4",r).element(Yn);else if(r*16*4<=n.getUniformBufferLimit())t=Lo(e.array,"mat4",r).element(Yn);else{const s=e.usage===Ji?el:Qc,a=[0,4,8,12].map(c=>s(new Sc(e,4,c)));t=Er(...a)}return t}function Zy(n,e,t){let r=bs.get(n);if(r===void 0){const i=e.clone();r={previousInstanceMatrix:i,node:Om(t,i)},bs.set(n,r),n.addEventListener("dispose",Jy)}return r.node}function Jy({target:n}){bs.get(n).previousInstanceMatrix.dispose()}function Fm(n){const e=n.instanceMatrix;let t=Cs.get(n);return(t===void 0||t.count!==e.count)&&(t===void 0?n.addEventListener("dispose",Vm):t.dispose(),t=e.clone(),Cs.set(n,t)),t}function Vm({target:n}){n.removeEventListener("dispose",Vm),Cs.get(n).dispose(),Cs.delete(n)}class Qy extends Um{static get type(){return"PreviousInstanceMatrixNode"}constructor(){super("previousInstanceMatrix","mat4")}getValueFromReference(e){return Fm(e)}}function eR(n,e){if(e.renderer.isRenderer!==!0)return!1;const t=1+(n.instanceColor!==null?1:0)+(e.needsPreviousData()?1:0);return Object.keys(n.geometry.attributes).length+t<=jy}function Bm(n,e,t){const r=e.mul(zt).xyz;if(zt.assign(r),t!==null&&wr.assign(t.mul(wr).xyz),n.hasGeometryAttribute("normal")){const i=dl(Tn,e);Tn.assign(i)}}const Uo=ea("vec3","vInstanceColor"),Gm=C(([n,e=null],t)=>{const r=e&&e.isStorageInstancedBufferAttribute===!0,i=Om(t,n);let o=null;if(e)if(r)o=kr(e,"vec3",Math.max(e.count,1)).element(Yn);else{const a=e.usage===Ji?el:Qc;o=P(a(e))}let s=null;if(t.needsPreviousData()){const a=t.object;pa(({object:c})=>{const{previousInstanceMatrix:l}=bs.get(c);l.array.set(n.array),l.version=n.version}),s=Zy(a,n,t)}Bm(t,i,s),o!==null&&Uo.assign(o)},"void"),Hm=C(([n],e)=>{if(eR(n,e)){let t=null;e.needsPreviousData()&&(pa(({object:r})=>{const i=Fm(r);i.array.set(r.instanceMatrix.array),i.version=r.instanceMatrix.version}),t=new Qy),Bm(e,dc("instanceMatrix","mat4"),t),n.instanceColor!==null&&Uo.assign(dc("instanceColor","vec3"))}else e.objectSpecific=!0,Gm(n.instanceMatrix,n.instanceColor)},"void"),tR=C(([n,e])=>{const t=A(si(Bt(n),0).x).toConst(),r=A(e),i=r.mod(t).toConst(),o=r.div(t).toConst();return Bt(n,Pt(i,o))}),nR=C(([n,e])=>{const t=A(si(Bt(n),0).x).toConst(),r=A(e).mod(t).toConst(),i=A(e).div(t).toConst();return Bt(n,Pt(r,i)).x});function _d(n,e){const t=A(si(Bt(n),0).x).toConst(),r=T(e).mul(4).toInt().toConst(),i=r.mod(t).toConst(),o=r.div(t).toConst();return Er(Bt(n,Pt(i,o)),Bt(n,Pt(i.add(1),o)),Bt(n,Pt(i.add(2),o)),Bt(n,Pt(i.add(3),o)))}function vd(n){let e=n._previousMatricesTexture;if(e===null){const{image:t,format:r,type:i,version:o}=n._matricesTexture;e=new Bs(t.data.slice(),t.width,t.height,r,i),e.version=o,n._previousMatricesTexture=e}return e}const ws=ea("vec4","vBatchColor"),zm=ea("uint","vBatchIndirectId"),km=C(([n],e)=>{const t=e.getDrawIndex()===null?Yn:Th,r=nR(n._indirectTexture,A(t));zm.assign(r);const i=_d(n._matricesTexture,r),o=n._colorsTexture;if(o!==null){const u=tR(o,r);ws.assign(u)}const s=Sn(i);if(zt.assign(i.mul(zt)),e.needsPreviousData()){pa(({object:d})=>{const f=vd(d),m=d._matricesTexture;f.version!==m.version&&(f.image.data.set(m.image.data),f.version=m.version)});const u=_d(vd(n),r);wr.assign(u.mul(wr).xyz)}const a=Tn.div(P(s[0].dot(s[0]),s[1].dot(s[1]),s[2].dot(s[2]))),c=s.mul(a).xyz;Tn.assign(c),e.hasGeometryAttribute("tangent")&&ai.mulAssign(s);const l=e.renderer.backend.isWebGPUBackend===!0?"merged":"multiDraw";Ii(({object:u,camera:d,material:f})=>{u._updateDrawParameters(d,u.geometry,f,l)})},"void"),Ls=new WeakMap;function Wm(n){return{element:e=>{const t=A(si(n).x).toConst(),r=A(e).mul(4).toConst(),i=r.div(t).toConst(),o=r.sub(i.mul(t)).toConst();return Er(n.load(Pt(o,i)),n.load(Pt(o.add(1),i)),n.load(Pt(o.add(2),i)),n.load(Pt(o.add(3),i)))}}}function rR(n,e){let t;if(e.bones.length*16*4<=n.getUniformBufferLimit())t=Sl("skeleton.boneMatrices","mat4",e.bones.length);else{e.boneTexture===null&&e.computeBoneTexture();const i=Vt(e.boneTexture);Ii(({object:o})=>{const s=o.skeleton;s.boneTexture===null&&s.computeBoneTexture(),i.value=s.boneTexture}),t=Wm(i)}return t}function Ps(n,e,t,r,i,o){const s=n.element(i.x),a=n.element(i.y),c=n.element(i.z),l=n.element(i.w),u=t.mul(e),d=mt(s.mul(o.x).mul(u),a.mul(o.y).mul(u),c.mul(o.z).mul(u),l.mul(o.w).mul(u));return r.mul(d).xyz}function Xm(n,e,t,r,i,o,s){const a=n.element(o.x),c=n.element(o.y),l=n.element(o.z),u=n.element(o.w);let d=mt(s.x.mul(a),s.y.mul(c),s.z.mul(l),s.w.mul(u));d=i.mul(d).mul(r);const f=Sn(d),m=f.mul(e),x=f.mul(t);return{skinNormal:m,skinTangent:x}}function Ml(n){if(n.previousBoneMatrices===null&&(n.update(),n.previousBoneMatrices=new Float32Array(n.boneMatrices)),n.previousBoneTexture===null&&n.boneTexture!==null){const{width:e,height:t}=n.boneTexture.image;n.previousBoneTexture=new Bs(n.previousBoneMatrices,e,t,Gr,ir),n.previousBoneTexture.needsUpdate=!0}}function iR(n,e){let t;if(Ml(e),e.bones.length*16*4<=n.getUniformBufferLimit())t=Sl("skeleton.previousBoneMatrices","mat4",e.bones.length);else{const i=Vt(e.previousBoneTexture);Ii(({object:o})=>{i.value=o.skeleton.previousBoneTexture}),t=Wm(i)}return t}const qm=C(([n],e)=>{const t=yi("skinIndex","uvec4"),r=yi("skinWeight","vec4"),i=Ht("bindMatrix","mat4"),o=Ht("bindMatrixInverse","mat4"),s=rR(e,n.skeleton),a=e.needsPreviousData();if(Ii(({object:l,frameId:u})=>{const d=l.skeleton;a&&Ml(d),Ls.get(d)!==u&&(Ls.set(d,u),d.previousBoneMatrices!==null&&(d.previousBoneMatrices.set(d.boneMatrices),d.previousBoneTexture!==null&&(d.previousBoneTexture.needsUpdate=!0)),d.update())}),a){const l=iR(e,n.skeleton),u=Ps(l,wr,i,o,t,r);wr.assign(u)}const c=Ps(s,zt,i,o,t,r);if(zt.assign(c),e.hasGeometryAttribute("normal")){const{skinNormal:l,skinTangent:u}=Xm(s,Tn,ai,i,o,t,r);Tn.assign(l),e.hasGeometryAttribute("tangent")&&ai.assign(u)}},"void"),oR=C(([n,e=null],t)=>{const r=kr(new ms(n.geometry.getAttribute("position").array,3),"vec3").setPBO(!0).toReadOnly().element(Yn).toVar(),i=kr(new ms(new Uint32Array(n.geometry.getAttribute("skinIndex").array),4),"uvec4").setPBO(!0).toReadOnly().element(Yn).toVar(),o=kr(new ms(n.geometry.getAttribute("skinWeight").array,4),"vec4").setPBO(!0).toReadOnly().element(Yn).toVar(),s=Fe(n.bindMatrix,"mat4"),a=Fe(n.bindMatrixInverse,"mat4"),c=Lo(n.skeleton.boneMatrices,"mat4",n.skeleton.bones.length),l=n.skeleton;if(Ii(({frameId:d})=>{Ls.get(l)!==d&&(Ls.set(l,d),l.previousBoneMatrices!==null&&(l.previousBoneMatrices.set(l.boneMatrices),l.previousBoneTexture!==null&&(l.previousBoneTexture.needsUpdate=!0)),l.update())}),t.needsPreviousData()){Ml(l);const d=Lo(l.previousBoneMatrices,"mat4",l.bones.length),f=Ps(d,wr,s,a,i,o);wr.assign(f)}const u=Ps(c,r,s,a,i,o);if(e!==null&&e.assign(u),t.hasGeometryAttribute("normal")){const{skinNormal:d,skinTangent:f}=Xm(c,Tn,ai,s,a,i,o);Tn.assign(d),t.hasGeometryAttribute("tangent")&&ai.assign(f)}return u}),ka=new WeakMap,Un=new Dt,xd=new WeakMap,Wa=C(({bufferMap:n,influence:e,stride:t,width:r,depth:i,offset:o})=>{const s=A(wo).mul(t).add(o),a=s.div(r),c=s.sub(a.mul(r));return Bt(n,Pt(c,a)).depth(i).mul(e)}),Is=Fe(1).onObjectUpdate(({object:n})=>n.geometry.morphTargetsRelative?1:1-n.morphTargetInfluences.reduce((e,t)=>e+t,0)),Eo=Ci("vec4","morphColorSum"),$m=C(([n],{geometry:e})=>e.morphAttributes.color[0].itemSize===4?Xr(n.mul(Is).add(Eo)):Xr(Ce(n.rgb.mul(Is).add(Eo.rgb),n.a)));function sR(n){const e=n.morphAttributes.position!==void 0,t=n.morphAttributes.normal!==void 0,r=n.morphAttributes.color!==void 0,i=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,o=i!==void 0?i.length:0;let s=ka.get(n);if(s===void 0||s.count!==o){let h=function(){S.dispose(),ka.delete(n),n.removeEventListener("dispose",h)};s!==void 0&&s.texture.dispose();const a=n.morphAttributes.position||[],c=n.morphAttributes.normal||[],l=n.morphAttributes.color||[];let u=0;e===!0&&(u=1),t===!0&&(u=2),r===!0&&(u=3);let d=n.attributes.position.count*u,f=1;const m=4096;d>m&&(f=Math.ceil(d/m),d=m);const x=new Float32Array(d*f*4*o),S=new vc(x,d,f,o);S.type=ir,S.needsUpdate=!0;const p=u*4;for(let E=0;E<o;E++){const w=a[E],y=c[E],D=l[E],b=d*f*4*E;for(let g=0;g<w.count;g++){const M=g*p;e===!0&&(Un.fromBufferAttribute(w,g),x[b+M+0]=Un.x,x[b+M+1]=Un.y,x[b+M+2]=Un.z,x[b+M+3]=0),t===!0&&(Un.fromBufferAttribute(y,g),x[b+M+4]=Un.x,x[b+M+5]=Un.y,x[b+M+6]=Un.z,x[b+M+7]=0),r===!0&&(Un.fromBufferAttribute(D,g),x[b+M+8]=Un.x,x[b+M+9]=Un.y,x[b+M+10]=Un.z,x[b+M+11]=D.itemSize===4?Un.w:1)}}s={count:o,texture:S,stride:u,size:new Gt(d,f)},ka.set(n,s),n.addEventListener("dispose",h)}return s}const Km=C(([n],e)=>{const{geometry:t}=n,r=t.morphAttributes.position!==void 0,i=t.hasAttribute("normal")&&t.morphAttributes.normal!==void 0,o=e.material.vertexColors===!0&&t.morphAttributes.color!==void 0,s=o===!0&&t.morphAttributes.color[0].itemSize===4,a=t.morphAttributes.position||t.morphAttributes.normal||t.morphAttributes.color,c=a!==void 0?a.length:0;if(c===0)return;n.morphTexture&&(e.objectSpecific=!0);let l=xd.get(n);(l===void 0||l.count!==c)&&(l={influences:n.morphTargetInfluences?fn(n.morphTargetInfluences,"float"):null,count:c},xd.set(n,l));const{influences:u}=l,{texture:d,stride:f,size:m}=sR(t);r===!0&&zt.mulAssign(Is),i===!0&&Tn.mulAssign(Is),o===!0&&Eo.assign(0);const x=A(m.width);rt(c,({i:S})=>{const p=T(0).toVar();n.count>1&&n.morphTexture!==null&&n.morphTexture!==void 0?p.assign(Bt(n.morphTexture,Pt(A(S).add(1),A(Yn))).r):p.assign(u.element(S).toVar()),ze(p.notEqual(0),()=>{if(r===!0&&zt.addAssign(Wa({bufferMap:d,influence:p,stride:f,width:x,depth:S,offset:A(0)}).xyz),i===!0&&Tn.addAssign(Wa({bufferMap:d,influence:p,stride:f,width:x,depth:S,offset:A(1)}).xyz),o===!0){const h=Wa({bufferMap:d,influence:p,stride:f,width:x,depth:S,offset:A(2)});s===!0?Eo.addAssign(h):Eo.rgb.addAssign(h.rgb)}})}),Ii(({object:S})=>{const{influences:p}=l;p&&(p.array=S.morphTargetInfluences,p.update())})},"void");class El extends le{static get type(){return"LightingNode"}constructor(){super("vec3"),this.isLightingNode=!0}isCacheable(){return!1}}class aR extends El{static get type(){return"AONode"}constructor(e=null){super(),this.aoNode=e}setup(e){e.context.ambientOcclusion.mulAssign(this.aoNode)}}class cR extends $c{static get type(){return"LightingContextNode"}constructor(e,t=null,r=[],i=null,o=null){super(e),this.lightingModel=t,this.materialLightings=r,this.backdropNode=i,this.backdropAlphaNode=o,this._value=null}getContext(){const{materialLightings:e,backdropNode:t,backdropAlphaNode:r}=this,i=P().toVar("directDiffuse"),o=P().toVar("directSpecular"),s=P().toVar("indirectDiffuse"),a=P().toVar("indirectSpecular"),c={directDiffuse:i,directSpecular:o,indirectDiffuse:s,indirectSpecular:a};return{radiance:P().toVar("radiance"),irradiance:P().toVar("irradiance"),iblIrradiance:P().toVar("iblIrradiance"),ambientOcclusion:T(1).toVar("ambientOcclusion"),reflectedLight:c,materialLightings:e,backdrop:t,backdropAlpha:r}}setup(e){return this.value=this._value||(this._value=this.getContext()),this.value.lightingModel=this.lightingModel||e.context.lightingModel,super.setup(e)}}const Ym=Je(cR);class Sd extends El{static get type(){return"IrradianceNode"}constructor(e){super(),this.node=e}setup(e){e.context.irradiance.addAssign(this.node)}}class Jn extends le{static get type(){return"ClippingNode"}constructor(e=Jn.DEFAULT){super(),this.scope=e}isCacheable(){return!1}setup(e){super.setup(e);const t=e.clippingContext,{intersectionPlanes:r,unionPlanes:i}=t;return this.hardwareClipping=e.hardwareClipping,this.position=e.camera.isArrayCamera===!0?Ko.mul(Ce(hn,1)).xyz:hn,this.scope===Jn.ALPHA_TO_COVERAGE?this.setupAlphaToCoverage(r,i):this.scope===Jn.HARDWARE?this.setupHardwareClipping(i,e):this.setupDefault(r,i)}setupAlphaToCoverage(e,t){return C(()=>{const r=T().toVar("distanceToPlane"),i=T().toVar("distanceToGradient"),o=T(1).toVar("clipOpacity"),s=t.length;if(this.hardwareClipping===!1&&s>0){const c=fn(t).setGroup(Ve);rt(s,({i:l})=>{const u=c.element(l);r.assign(this.position.dot(u.xyz).negate().add(u.w)),i.assign(r.fwidth().div(2)),o.mulAssign(oi(i.negate(),i,r))})}const a=e.length;if(a>0){const c=fn(e).setGroup(Ve),l=T(1).toVar("intersectionClipOpacity");rt(a,({i:u})=>{const d=c.element(u);r.assign(this.position.dot(d.xyz).negate().add(d.w)),i.assign(r.fwidth().div(2)),l.mulAssign(oi(i.negate(),i,r).oneMinus())}),o.mulAssign(l.oneMinus())}En.a.mulAssign(o),En.a.equal(0).discard()})()}setupDefault(e,t){return C(()=>{const r=t.length;if(this.hardwareClipping===!1&&r>0){const o=fn(t).setGroup(Ve);rt(r,({i:s})=>{const a=o.element(s);this.position.dot(a.xyz).greaterThan(a.w).discard()})}const i=e.length;if(i>0){const o=fn(e).setGroup(Ve),s=Qn(!0).toVar("clipped");rt(i,({i:a})=>{const c=o.element(a);s.assign(this.position.dot(c.xyz).greaterThan(c.w).and(s))}),s.discard()}})()}setupHardwareClipping(e,t){const r=e.length;return t.enableHardwareClipping(r),C(()=>{const i=fn(e).setGroup(Ve),o=Lr(t.getClipDistance());rt(r,({i:s})=>{const a=i.element(s),c=this.position.dot(a.xyz).sub(a.w).negate();o.element(s).assign(c)})})()}}Jn.ALPHA_TO_COVERAGE="alphaToCoverage";Jn.DEFAULT="default";Jn.HARDWARE="hardware";const jm=()=>new Jn,Zm=()=>new Jn(Jn.ALPHA_TO_COVERAGE),Jm=()=>new Jn(Jn.HARDWARE),lR=["alphaMap","alphaTest","anisotropy","anisotropyMap","anisotropyRotation","aoMap","aoMapIntensity","attenuationColor","attenuationDistance","bumpMap","bumpScale","clearcoat","clearcoatMap","clearcoatNormalMap","clearcoatNormalScale","clearcoatRoughness","clearcoatRoughnessMap","color","dashOffset","dashSize","diffuseRoughness","diffuseRoughnessMap","dispersion","displacementBias","displacementMap","displacementScale","emissive","emissiveIntensity","emissiveMap","envMap","envMapIntensity","envMapRotation","gapSize","gradientMap","ior","iridescence","iridescenceIOR","iridescenceMap","iridescenceThicknessMap","iridescenceThicknessMaximum","iridescenceThicknessMinimum","lightMap","lightMapIntensity","linewidth","map","matcap","metalness","metalnessMap","normalMap","normalScale","opacity","reflectivity","refractionRatio","retroreflectivity","rotation","roughness","roughnessMap","scale","sheen","sheenColor","sheenColorMap","sheenRoughness","sheenRoughnessMap","shininess","size","specular","specularColor","specularColorMap","specularIntensity","specularIntensityMap","specularMap","steps","thickness","thicknessMap","transmission","transmissionMap","wireframe"],Td=new WeakMap,Md=new WeakMap,Ed=new WeakMap,Nd=new WeakMap,Ad=new WeakMap;class uR{constructor(e){this.renderObjects=new WeakMap,this.hasNode=this.containsNode(e),this.hasAnimation=e.object.isSkinnedMesh===!0,this.refreshUniforms=lR,this.renderId=0}firstInitialization(e){return this.renderObjects.has(e)===!1?(this.getRenderObjectData(e),!0):!1}hasDynamicInstancing(e){return e.isInstancedMesh===!0&&(e.instanceMatrix.usage===Ji||e.instanceColor!==null&&e.instanceColor.usage===Ji)}needsVelocity(e){const t=e.getMRT();return t!==null&&t.has("velocity")}getRenderObjectData(e){let t=this.renderObjects.get(e);if(t===void 0){const{geometry:r,object:i}=e;t={geometryId:r.id,geometryVersion:this.getGeometryData(r)._version,materialVersion:this.getMaterialData(e.material)._version,attributesDisposeVersion:e._geometries.attributes.disposeVersion,worldMatrix:i.matrixWorld.clone()},i.center&&(t.center=i.center.clone()),i.morphTargetInfluences&&(t.morphTargetInfluences=i.morphTargetInfluences.slice()),i.isInstancedMesh===!0&&(t.instanceMatrix=i.instanceMatrix,t.instanceMatrixVersion=i.instanceMatrix.version,t.instanceColor=i.instanceColor,t.instanceColorVersion=i.instanceColor!==null?i.instanceColor.version:null,t.morphTextureVersion=i.morphTexture!==null?i.morphTexture.version:null),i.isBatchedMesh===!0&&(t.matricesTextureVersion=i._matricesTexture.version,t.colorsTextureVersion=i._colorsTexture!==null?i._colorsTexture.version:null,t.indirectTextureVersion=i._indirectTexture.version),e.bundle!==null&&(t.version=e.bundle.version),t.outputTarget=this.getOutputTarget(e.renderer),t.outputTargetVersion=this.getOutputTargetData(t.outputTarget,e.context)._version;const{environment:o,environmentIntensity:s,environmentRotation:a}=e.scene;t.environmentIntensity=s,t.environmentRotation=a.clone(),t.environmentVersion=o!==null?this.getTextureData(o)._version:null,t.lights=this.getLightsData(e.lightsNode.getBuiltinLights(),[]),this.renderObjects.set(e,t)}return t}getOutputTarget(e){const t=e.getRenderTarget();return t!==null?t:e.getOutputRenderTarget()||e.getCanvasTarget()}getOutputTargetData(e,t){const{width:r,height:i}=t;let o=Ad.get(e);return o===void 0?(o={_version:0,width:r,height:i},Ad.set(e,o)):(o.width!==r||o.height!==i)&&(o.width=r,o.height=i,o._version++),o}getAttributesData(e){const t={};for(const r in e){const i=e[r];t[r]={id:i.isInterleavedBufferAttribute?i.data.uuid:i.id,version:i.isInterleavedBufferAttribute?i.data.version:i.version}}return t}containsNode(e){const t=e.material;for(const r in t)if(t[r]&&t[r].isNode)return!0;return!!(e.context.modelViewMatrix||e.context.modelNormalViewMatrix||e.context.getAO||e.context.getShadow||e.context.getGI)}getGeometryData(e){let t=Ed.get(e);return t===void 0&&(t={_renderId:-1,_version:0,attributes:this.getAttributesData(e.attributes),indexId:e.index?e.index.id:null,indexVersion:e.index?e.index.version:null,drawRange:{start:e.drawRange.start,count:e.drawRange.count}},e.addEventListener("dispose",()=>{t._version++}),Ed.set(e,t)),t}getTextureData(e){let t=Nd.get(e);if(t===void 0){t={_version:0};const r=()=>{t._version++};e.renderTarget!==null?e.renderTarget.addEventListener("dispose",r):e.addEventListener("dispose",r),Nd.set(e,t)}return t}getTextureTransformData(e){return{offset:e.offset.clone(),repeat:e.repeat.clone(),center:e.center.clone(),rotation:e.rotation,matrix:e.matrix.clone()}}equalsTextureTransform(e,t){return t.matrixAutoUpdate===!0?e.rotation===t.rotation&&e.offset.equals(t.offset)&&e.repeat.equals(t.repeat)&&e.center.equals(t.center):e.matrix.equals(t.matrix)}getMaterialData(e){let t=Md.get(e);if(t===void 0){t={_renderId:-1,_version:0};for(const r of this.refreshUniforms){const i=e[r];i!==void 0&&(i===null?t[r]=null:typeof i=="object"&&i.clone!==void 0?i.isTexture===!0?t[r]={id:i.id,version:0,cacheVersion:this.getTextureData(i)._version,transform:this.getTextureTransformData(i)}:t[r]=i.clone():t[r]=i)}Md.set(e,t)}return t}equals(e,t,r){const{object:i,material:o,geometry:s}=e,a=this.getRenderObjectData(e);if(a.worldMatrix.equals(i.matrixWorld)!==!0)return a.worldMatrix.copy(i.matrixWorld),!1;const c=this.getMaterialData(e.material);if(c._renderId!==r){c._renderId=r;let f=!1;for(const m in c){const x=c[m],S=o[m];if(m!=="_renderId"&&m!=="_version")if(x===null||S===null||S===void 0)x!==(S===void 0?null:S)&&(S==null?c[m]=null:S.isTexture===!0?c[m]={id:S.id,version:S.version,cacheVersion:this.getTextureData(S)._version,transform:this.getTextureTransformData(S)}:typeof S=="object"&&S.clone!==void 0?c[m]=S.clone():c[m]=S,f=!0);else if(x.equals!==void 0)x.equals(S)===!1&&(x.copy(S),f=!0);else if(S.isTexture===!0){const p=this.getTextureData(S);(x.id!==S.id||x.version!==S.version||x.cacheVersion!==p._version||this.equalsTextureTransform(x.transform,S)===!1)&&(x.id=S.id,x.version=S.version,x.cacheVersion=p._version,x.transform.offset.copy(S.offset),x.transform.repeat.copy(S.repeat),x.transform.center.copy(S.center),x.transform.rotation=S.rotation,x.transform.matrix.copy(S.matrix),f=!0)}else x!==S&&(c[m]=S,f=!0)}f===!0&&c._version++}if(a.materialVersion!==c._version)return a.materialVersion=c._version,!1;const l=this.getOutputTargetData(a.outputTarget,e.context);if(a.outputTargetVersion!==l._version)return a.outputTargetVersion=l._version,!1;if(a.geometryId!==s.id)return a.geometryId=s.id,a.geometryVersion=this.getGeometryData(s)._version,!1;const u=this.getGeometryData(e.geometry);if(u._renderId!==r){u._renderId=r;let f=!1;const m=s.attributes,x=u.attributes;let S=0,p=0;for(const y in m)S++;for(const y in x){p++;const D=x[y],b=m[y];if(b===void 0){delete x[y],f=!0;continue}const g=b.isInterleavedBufferAttribute?b.data.uuid:b.id,M=b.isInterleavedBufferAttribute?b.data.version:b.version;(D.id!==g||D.version!==M)&&(D.id=g,D.version=M,f=!0)}p!==S&&(u.attributes=this.getAttributesData(m),f=!0);const h=s.index,E=h?h.id:null,w=h?h.version:null;(u.indexId!==E||u.indexVersion!==w)&&(u.indexId=E,u.indexVersion=w,f=!0),(u.drawRange.start!==s.drawRange.start||u.drawRange.count!==s.drawRange.count)&&(u.drawRange.start=s.drawRange.start,u.drawRange.count=s.drawRange.count,f=!0),f===!0&&u._version++}if(a.geometryVersion!==u._version)return a.geometryVersion=u._version,!1;if(a.morphTargetInfluences){let f=!1;for(let m=0;m<a.morphTargetInfluences.length;m++)a.morphTargetInfluences[m]!==i.morphTargetInfluences[m]&&(a.morphTargetInfluences[m]=i.morphTargetInfluences[m],f=!0);if(f)return!1}if(i.isInstancedMesh===!0){const f=i.instanceColor!==null?i.instanceColor.version:null,m=i.morphTexture!==null?i.morphTexture.version:null;if(a.instanceMatrix!==i.instanceMatrix||a.instanceMatrixVersion!==i.instanceMatrix.version||a.instanceColor!==i.instanceColor||a.instanceColorVersion!==f||a.morphTextureVersion!==m)return a.instanceMatrix=i.instanceMatrix,a.instanceMatrixVersion=i.instanceMatrix.version,a.instanceColor=i.instanceColor,a.instanceColorVersion=f,a.morphTextureVersion=m,!1}if(i.isBatchedMesh===!0){const f=i._colorsTexture!==null?i._colorsTexture.version:null;if(a.matricesTextureVersion!==i._matricesTexture.version||a.colorsTextureVersion!==f||a.indirectTextureVersion!==i._indirectTexture.version)return a.matricesTextureVersion=i._matricesTexture.version,a.colorsTextureVersion=f,a.indirectTextureVersion=i._indirectTexture.version,!1}if(a.lights)for(let f=0;f<t.length;f++){const m=a.lights[f],x=t[f];if(m.map!==x.map||m.cacheVersion!==x.cacheVersion||m.shadowMapWidth!==x.shadowMapWidth||m.shadowMapHeight!==x.shadowMapHeight)return m.map=x.map,m.cacheVersion=x.cacheVersion,m.shadowMapWidth=x.shadowMapWidth,m.shadowMapHeight=x.shadowMapHeight,!1}const d=e.scene;if(d.environment!==null&&o.envMap===null){const f=this.getTextureData(d.environment)._version;if(a.environmentIntensity!==d.environmentIntensity||a.environmentRotation.equals(d.environmentRotation)===!1||a.environmentVersion!==f)return a.environmentIntensity=d.environmentIntensity,a.environmentRotation.copy(d.environmentRotation),a.environmentVersion=f,!1}return a.center&&a.center.equals(i.center)===!1?(a.center.copy(i.center),!1):(e.bundle!==null&&(a.version=e.bundle.version),!0)}getLightsData(e,t){t.length=0;for(const r of e){let i=null;r.isSpotLight===!0&&r.map!==null&&(i={map:r.map.version,cacheVersion:this.getTextureData(r.map)._version}),r.castShadow===!0&&r.shadow!==void 0&&(i===null&&(i={}),i.shadowMapWidth=r.shadow.mapSize.width,i.shadowMapHeight=r.shadow.mapSize.height),i!==null&&t.push(i)}return t}getLights(e,t){let r=Td.get(e);return r===void 0&&(r={renderId:-1,lightsData:[]},Td.set(e,r)),r.renderId===t||(r.renderId=t,this.getLightsData(e.getBuiltinLights(),r.lightsData)),r.lightsData}hasDisposedAttributes(e,t){const r=e._geometries.attributes;for(const o of e.getVertexBuffers())if(r.has(o)===!1)return!0;const i=e.getIndex();return i!==null&&r.has(i)===!1?!0:(t.attributesDisposeVersion=r.disposeVersion,!1)}needsRefresh(e,t){if(this.hasNode||this.hasAnimation||this.hasDynamicInstancing(e.object)||this.firstInitialization(e)||this.needsVelocity(t.renderer))return Ui.FULL;const{renderId:r}=t;let i=Ui.NONE;this.renderId!==r&&(this.renderId=r,i=Ui.SHARED);const o=this.getRenderObjectData(e),s=this.getOutputTarget(t.renderer);o.outputTarget!==s&&(o.outputTarget=s,i=Ui.FULL);const a=e._geometries.attributes;o.attributesDisposeVersion!==a.disposeVersion&&this.hasDisposedAttributes(e,o)&&(i=Ui.FULL);const c=e.object.static===!0,l=e.bundle!==null&&e.bundle.static===!0&&o.version===e.bundle.version;if(c||l)return i;const u=this.getLights(e.lightsNode,r);return this.equals(e,u,r)===!1&&(i=Ui.FULL),i}}const dR=.05,yd=C(([n])=>sr(Ie(1e4,Zt(Ie(17,n.x).add(Ie(.1,n.y)))).mul(mt(.1,yt(Zt(Ie(13,n.y).add(n.x)))))),{value:"vec2",return:"float"}),Rd=C(([n])=>yd(he(yd(n.xy),n.z)),{value:"vec3",return:"float"}),fR=C(([n])=>{const e=$t(As(Bc(n.xyz)),As(Gc(n.xyz))),t=T(1).div(T(dR).mul(e)).toVar("pixScale"),r=he(Ns(pn(zr(t))),Ns(ra(zr(t)))),i=he(Rd(pn(r.x.mul(n.xyz))),Rd(pn(r.y.mul(n.xyz)))),o=sr(zr(t)),s=mt(Ie(o.oneMinus(),i.x),Ie(o,i.y)),a=ar(o,o.oneMinus()),c=P(s.mul(s).div(Ie(2,a).mul(Ze(1,a))),s.sub(Ie(.5,a)).div(Ze(1,a)),Ze(1,Ze(1,s).mul(Ze(1,s)).div(Ie(2,a).mul(Ze(1,a))))),l=s.lessThan(a.oneMinus()).select(s.lessThan(a).select(c.x,c.y),c.z);return er(l,1e-6,1)},{position:"vec3",return:"float"});class pR extends Lh{static get type(){return"VertexColorNode"}constructor(e){super(null,"vec4"),this.isVertexColorNode=!0,this.index=e}getAttributeName(){const e=this.index;return"color"+(e>0?e:"")}generate(e){const t=this.getAttributeName(e),r=e.hasGeometryAttribute(t);let i;return r===!0?i=super.generate(e):i=e.generateConst(this.nodeType,new Dt(1,1,1,1)),i}serialize(e){super.serialize(e),e.index=this.index}deserialize(e){super.deserialize(e),this.index=e.index}}const Qm=(n=0)=>new pR(n);class bi extends Iu{static get type(){return"NodeMaterial"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isNodeMaterial=!0,this.fog=!0,this.lights=!1,this.lightsNode=null,this.envNode=null,this.aoNode=null,this.colorNode=null,this.normalNode=null,this.opacityNode=null,this.backdropNode=null,this.backdropAlphaNode=null,this.alphaTestNode=null,this.maskNode=null,this.maskShadowNode=null,this.positionNode=null,this.geometryNode=null,this.depthNode=null,this.receivedShadowPositionNode=null,this.castShadowPositionNode=null,this.receivedShadowNode=null,this.castShadowNode=null,this.outputNode=null,this.mrtNode=null,this.fragmentNode=null,this.vertexNode=null,this.contextNode=null}_getNodeChildren(){const e=[];for(const t of Object.getOwnPropertyNames(this)){if(t.startsWith("_")===!0)continue;const r=this[t];r&&r.isNode===!0&&e.push({property:t,childNode:r})}return e}customProgramCacheKey(){const e=[];for(const{property:t,childNode:r}of this._getNodeChildren())e.push(zo(t.slice(0,-4)),r.getCacheKey(!0));return this.type+Ws(e)}build(e){this.setup(e)}setupObserver(e){return new uR(e)}setup(e){e.context.setupNormal=()=>$i(this.setupNormal(e),"NORMAL","vec3"),e.context.setupPositionView=()=>this.setupPositionView(e),e.context.setupModelViewProjection=()=>this.setupModelViewProjection(e);const t=e.renderer,r=t.getRenderTarget();e.addStack();const i=this.setupVertex(e),o=$i(this.vertexNode||i,"VERTEX");e.context.clipSpace=o,e.stack.outputNode=o,this.setupHardwareClipping(e),this.geometryNode!==null&&(e.stack.outputNode=e.stack.outputNode.bypass(this.geometryNode)),e.addFlow("vertex",e.removeStack()),e.addStack();let s;const a=this.setupClipping(e);if((this.depthWrite===!0||this.depthTest===!0)&&(r!==null?r.depthBuffer===!0&&this.setupDepth(e):t.depth===!0&&this.setupDepth(e)),this.fragmentNode===null){this.setupDiffuseColor(e),this.setupAmbientOcclusion(e),this.setupVariants(e);const c=this.setupLighting(e);a!==null&&e.stack.addToStack(a);const l=Ce(c,En.a).max(0);s=this.setupOutput(e,l),qi.assign(s);const u=this.outputNode!==null;if(u&&(s=this.outputNode),e.context.getOutput&&(s=e.context.getOutput(s,e)),r!==null){const d=t.getMRT(),f=this.mrtNode;d!==null?(u&&qi.assign(s),s=d,f!==null&&(s=d.merge(f))):f!==null&&(s=f)}}else{let c=this.fragmentNode;c.isOutputStructNode!==!0&&(c=c.convert(e.getOutputType())),s=this.setupOutput(e,c)}e.stack.outputNode=s,e.addFlow("fragment",e.removeStack()),e.observer=this.setupObserver(e)}setupClipping(e){if(e.clippingContext===null)return null;const{unionPlanes:t,intersectionPlanes:r}=e.clippingContext;let i=null;if(t.length>0||r.length>0){const o=e.renderer.currentSamples;this.alphaToCoverage&&o>1?i=Zm():e.stack.addToStack(jm())}return i}setupHardwareClipping(e){if(e.hardwareClipping=!1,e.clippingContext===null)return;const t=e.clippingContext.unionPlanes.length;t>0&&t<=8&&e.isAvailable("clipDistance")&&(e.stack.addToStack(Jm()),e.hardwareClipping=!0)}setupDepth(e){const{renderer:t,camera:r}=e;let i=this.depthNode;if(i===null){const o=t.getMRT();o&&o.has("depth")?i=o.get("depth"):t.logarithmicDepthBuffer===!0&&(r.isOrthographicCamera!==!0?i=ca(hn.z,Qr,ei):i=Ti(hn.z,Qr,ei))}i!==null&&_l.assign(i).toStack()}setupPositionView(){return Yo.mul(zt).xyz}setupModelViewProjection(){return oa.mul(hn)}setupVertex(e){return e.addStack(),this.setupPosition(e),e.context.position=e.removeStack(),Im}setupPosition(e){const{object:t,geometry:r}=e;if((r.morphAttributes.position||r.morphAttributes.normal||r.morphAttributes.color)&&Km(t),t.isSkinnedMesh===!0&&qm(t),this.displacementMap){const i=gi("displacementMap","texture"),o=gi("displacementScale","float"),s=gi("displacementBias","float");zt.addAssign(Tn.normalize().mul(i.x.mul(o).add(s)))}return t.isBatchedMesh&&km(t),t.isInstancedMesh&&t.instanceMatrix&&t.instanceMatrix.isInstancedBufferAttribute===!0&&Hm(t),this.positionNode!==null&&zt.assign($i(this.positionNode,"POSITION","vec3")),zt}setupDiffuseColor(e){const{object:t,geometry:r}=e;this.maskNode!==null&&Qn(this.maskNode).not().discard();let i=this.colorNode?Ce(this.colorNode):Rm,o=null;this.vertexColors===!0&&r.hasAttribute("color")&&(o=Qm()),t.instanceColor&&(o=o!==null?o.mul(Uo):Uo),t.isBatchedMesh&&t._colorsTexture&&(o=o!==null?o.mul(ws):ws),this.vertexColors===!0&&r.morphAttributes.color!==void 0&&(o=$m(Ce(o!==null?o:1))),o!==null&&(i=i.mul(o)),En.assign(i);const s=this.opacityNode?T(this.opacityNode):Cm;En.a.assign(En.a.mul(s));let a=null;(this.alphaTestNode!==null||this.alphaTest>0)&&(a=this.alphaTestNode!==null?T(this.alphaTestNode):ym,this.alphaToCoverage===!0?(En.a=oi(a,a.add(zc(En.a)),En.a),En.a.lessThanEqual(0).discard()):En.a.lessThanEqual(a).discard()),this.alphaHash===!0&&En.a.lessThan(fR(zt)).discard(),e.isOpaque()&&En.a.assign(1)}setupVariants(){}setupOutgoingLight(){return this.lights===!0?P(0):En.rgb}setupNormal(){return this.normalNode?P(this.normalNode):wm}setupEnvironment(){let e=null;return this.envNode?e=this.envNode:this.envMap&&(e=this.envMap.isCubeTexture?gi("envMap","cubeTexture"):gi("envMap","texture")),e}setupLightMap(e){let t=null;return e.material.lightMap&&(t=new Sd(Lm)),t}setupMaterialLightings(e){const t=[],r=this.setupEnvironment(e);r&&r.isLightingNode&&t.push(r);const i=this.setupLightMap(e);if(i&&i.isLightingNode&&t.push(i),e.context.ambientOcclusion&&t.push(new aR(e.context.ambientOcclusion)),e.context.getGI){const o=e.context.getGI(null,e);o!==null&&t.push(new Sd(o))}return t}setupAmbientOcclusion(e){let t=this.aoNode;t===null&&e.material.aoMap&&(t=Pm),e.context.getAO&&(t=e.context.getAO(t,e)),t!==null&&(rc.assign(t),e.context.ambientOcclusion=rc)}setupLightingModel(){}setupLighting(e){const{material:t}=e,{backdropNode:r,backdropAlphaNode:i,emissiveNode:o}=this,s=this.lights===!0&&e.renderer.lighting.enabled,a=s||this.lightsNode!==null,c=s?this.setupMaterialLightings(e):[],l=a?this.lightsNode||e.lightsNode:null;let u=this.setupOutgoingLight(e);if(l&&(c.length>0||l.getScope().hasLights)){const d=this.setupLightingModel(e)||null;u=Ym(l,d,c,r,i)}else r!==null&&(u=P(i!==null?Xt(u,r,i):r));return(o&&o.isNode===!0||t.emissive&&t.emissive.isColor===!0)&&(nc.assign(P(o||bm)),u=u.add(nc)),u}setupFog(e,t){const r=e.fogNode;return r&&(qi.assign(t),t=Ce(r.toVar())),t}setupPremultipliedAlpha(e,t){return il(t)}setupOutput(e,t){return this.fog===!0&&(t=this.setupFog(e,t)),this.premultipliedAlpha===!0&&(t=this.setupPremultipliedAlpha(e,t)),t}setDefaultValues(e){for(const r in e){const i=e[r];this[r]===void 0&&(this[r]=i,i&&i.clone&&(this[r]=i.clone()))}const t=Object.getOwnPropertyDescriptors(e.constructor.prototype);for(const r in t)Object.getOwnPropertyDescriptor(this.constructor.prototype,r)===void 0&&t[r].get!==void 0&&Object.defineProperty(this.constructor.prototype,r,t[r])}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{},nodes:{}});const r=Iu.prototype.toJSON.call(this,e);r.inputNodes={};for(const{property:o,childNode:s}of this._getNodeChildren())r.inputNodes[o]=s.toJSON(e).uuid;function i(o){const s=[];for(const a in o){const c=o[a];delete c.metadata,s.push(c)}return s}if(t){const o=i(e.textures),s=i(e.images),a=i(e.nodes);o.length>0&&(r.textures=o),s.length>0&&(r.images=s),a.length>0&&(r.nodes=a)}return r}copy(e){for(let t=Object.getPrototypeOf(this);t!==Object.prototype;t=Object.getPrototypeOf(t)){const r=Object.getOwnPropertyDescriptors(t);for(const i in r)if(r[i].set!==void 0&&e[i]!==void 0){const o=e[i];this[i]&&this[i].copy!==void 0?this[i].copy(o):this[i]=o}}for(const t in this)if(!/^(?:is[A-Z]|_)|^(?:id|uuid|version|type|userData|clippingPlanes)$/.test(t)&&this[t]!==void 0&&e[t]!==void 0){const r=e[t];this[t]&&this[t].copy!==void 0?this[t].copy(r):this[t]=r}return this.clippingPlanes=e.clippingPlanes?e.clippingPlanes.map(t=>t.clone()):null,this.userData=JSON.parse(JSON.stringify(e.userData)),this}}const Xa=new $d(-1,1,1,-1,0,1);class hR extends pc{constructor(e=!1){super();const t=e===!1?[0,-1,0,1,2,1]:[0,2,0,0,2,0];this.setAttribute("position",new vs([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new vs(t,2))}}const mR=new hR,gR=Ce(Es([-1,-1,3]).element(wo),Es([3,-1,-1]).element(wo),0,1);class eg extends yr{constructor(e){super(mR,e),this.camera=Xa,this.isQuadMesh=!0}async renderAsync(e){wn('QuadMesh: "renderAsync()" has been deprecated. Use "render()" and "await renderer.init();" when creating the renderer.'),await e.init(),e.render(this,Xa)}render(e){const t=this.material.vertexNode;this.material.vertexNode=gR,e.render(this,Xa),this.material.vertexNode=t}}function Nl(n,e={}){return e.toneMapping=n.toneMapping,e.toneMappingExposure=n.toneMappingExposure,e.outputColorSpace=n.outputColorSpace,e.renderTarget=n.getRenderTarget(),e.activeCubeFace=n.getActiveCubeFace(),e.activeMipmapLevel=n.getActiveMipmapLevel(),e.renderObjectFunction=n.getRenderObjectFunction(),e.pixelRatio=n.getPixelRatio(),e.mrt=n.getMRT(),e.clearColor=n.getClearColor(e.clearColor||new vt),e.clearAlpha=n.getClearAlpha(),e.autoClear=n.autoClear,e.autoClearColor=n.autoClearColor,e.autoClearDepth=n.autoClearDepth,e.autoClearStencil=n.autoClearStencil,e.opaque=n.opaque,e.transparent=n.transparent,e.scissorTest=n.getScissorTest(),e}function Al(n,e){return e=Nl(n,e),n.setMRT(null),n.setRenderObjectFunction(null),n.setClearColor(0,1),n.autoClear=!0,n.autoClearColor=!0,n.autoClearDepth=!0,n.autoClearStencil=!0,n.opaque=!0,n.transparent=!0,e}function yl(n,e){n.toneMapping=e.toneMapping,n.toneMappingExposure=e.toneMappingExposure,n.outputColorSpace=e.outputColorSpace,n.setRenderTarget(e.renderTarget,e.activeCubeFace,e.activeMipmapLevel),n.setRenderObjectFunction(e.renderObjectFunction),n.setPixelRatio(e.pixelRatio),n.setMRT(e.mrt),n.setClearColor(e.clearColor,e.clearAlpha),n.autoClear=e.autoClear,n.autoClearColor=e.autoClearColor,n.autoClearDepth=e.autoClearDepth,n.autoClearStencil=e.autoClearStencil,n.opaque=e.opaque,n.transparent=e.transparent,n.setScissorTest(e.scissorTest)}function Rl(n,e={}){return e.background=n.background,e.backgroundNode=n.backgroundNode,e.overrideMaterial=n.overrideMaterial,e}function tg(n,e){return e=Rl(n,e),n.background=null,n.backgroundNode=null,n.overrideMaterial=null,e}function ng(n,e){n.background=e.background,n.backgroundNode=e.backgroundNode,n.overrideMaterial=e.overrideMaterial}function _R(n,e,t={}){return t=Nl(n,t),t=Rl(e,t),t}function rg(n,e,t){return t=Al(n,t),t=tg(e,t),t}function ig(n,e,t){yl(n,t),ng(e,t)}var VP=Object.freeze({__proto__:null,resetRendererAndSceneState:rg,resetRendererState:Al,resetSceneState:tg,restoreRendererAndSceneState:ig,restoreRendererState:yl,restoreSceneState:ng,saveRendererAndSceneState:_R,saveRendererState:Nl,saveSceneState:Rl});const vR=new Gt;class xR extends qr{static get type(){return"RTTNode"}constructor(e,t=null,r=null,i={}){const{autoUpdate:o=!0,resolutionScale:s=1}=i,a=new Bo(t??1,r??1,{type:sn,...i});super(a.texture,ft()),this.isRTTNode=!0,this.node=e,this.width=t,this.height=r,this.renderTarget=a,this.textureNeedsUpdate=!0,this.autoUpdate=o,this._resolutionScale=s,this._quadMesh=new eg(new bi),this._rendererState={},this.updateBeforeType=ot.FRAME}get autoResize(){return this.width===null}setup(e){return this._quadMesh.material.contextNode=cr(e.getSharedContext()),this._quadMesh.material.fragmentNode=this.node,this._quadMesh.material.name="RTT",this._quadMesh.material.needsUpdate=!0,super.setup(e)}setSize(e,t){const r=Math.floor(e*this._resolutionScale),i=Math.floor(t*this._resolutionScale);this.renderTarget.setSize(r,i),this.textureNeedsUpdate=!0}setResolutionScale(e){return this._resolutionScale=e,this.autoResize===!1&&this.setSize(this.width,this.height),this}getResolutionScale(){return this._resolutionScale}set value(e){this.renderTarget&&e!==this.renderTarget.texture&&He('TSL: "rtt()" does not allow overwriting the value.')}get value(){return this.renderTarget?this.renderTarget.texture:null}updateBefore(e){const{renderer:t}=e;if(this.textureNeedsUpdate===!1&&this.autoUpdate===!1)return;if(this.textureNeedsUpdate=!1,this.autoResize===!0){const o=t.getDrawingBufferSize(vR),s=Math.floor(o.width*this._resolutionScale),a=Math.floor(o.height*this._resolutionScale);(s!==this.renderTarget.width||a!==this.renderTarget.height)&&(this.renderTarget.setSize(s,a),this.textureNeedsUpdate=!0)}let r="RTT";const i=this.name||this.node.name;i&&(r=i+" [ "+r+" ]"),this._quadMesh.name=r,Al(t,this._rendererState),t.setClearColor(this._rendererState.clearColor,this._rendererState.clearAlpha),t.setRenderTarget(this.renderTarget),this._quadMesh.render(t),yl(t,this._rendererState)}clone(){const e=new qr(this.value,this.uvNode,this.levelNode);return e.sampler=this.sampler,e.referenceNode=this,e}dispose(){this.renderTarget.dispose(),this._quadMesh.material.dispose(),super.dispose()}}const og=(n,...e)=>new xR(Oe(n),...e),SR=(n,...e)=>n.isSampleNode||n.isTextureNode?n:n.isPassNode?n.getTextureNode():og(n,...e),TR=C(([n],e)=>e.renderer.reversedDepthBuffer===!0?n.lessThanEqual(0):n.greaterThanEqual(1)),zi=C(([n,e,t],r)=>{let i;r.renderer.coordinateSystem===Go||r.renderer.reversedDepthBuffer===!0?(n=he(n.x,n.y.oneMinus()).mul(2).sub(1),i=Ce(P(n,e),1)):i=Ce(P(n.x,n.y.oneMinus(),e).mul(2).sub(1),1);const o=Ce(t.mul(i));return o.xyz.div(o.w)}),MR=C(([n,e])=>{const t=e.mul(Ce(n,1)),r=t.xy.div(t.w).mul(.5).add(.5).toVar();return he(r.x,r.y.oneMinus())},{viewPosition:"vec3",projectionMatrix:"mat4",return:"vec2"}),ER=C(([n])=>{const e=n.xy.div(n.w).mul(.5).add(.5).toVar();return he(e.x,e.y.oneMinus())},{clipPosition:"vec4",return:"vec2"}),NR=C(([n,e,t])=>{const r=si(Bt(e)),i=Pt(n.mul(r)).toVar(),o=Bt(e,i).toVar(),s=Bt(e,i.sub(Pt(2,0))).toVar(),a=Bt(e,i.sub(Pt(1,0))).toVar(),c=Bt(e,i.add(Pt(1,0))).toVar(),l=Bt(e,i.add(Pt(2,0))).toVar(),u=Bt(e,i.add(Pt(0,2))).toVar(),d=Bt(e,i.add(Pt(0,1))).toVar(),f=Bt(e,i.sub(Pt(0,1))).toVar(),m=Bt(e,i.sub(Pt(0,2))).toVar(),x=yt(Ze(T(2).mul(a).sub(s),o)).toVar(),S=yt(Ze(T(2).mul(c).sub(l),o)).toVar(),p=yt(Ze(T(2).mul(d).sub(u),o)).toVar(),h=yt(Ze(T(2).mul(f).sub(m),o)).toVar(),E=zi(n,o,t).toVar(),w=x.lessThan(S).select(E.sub(zi(n.sub(he(T(1).div(r.x),0)),a,t)),E.negate().add(zi(n.add(he(T(1).div(r.x),0)),c,t))),y=p.lessThan(h).select(E.sub(zi(n.add(he(0,T(1).div(r.y))),d,t)),E.negate().add(zi(n.sub(he(0,T(1).div(r.y))),f,t)));return Gn(Cr(w,y))}),bl=C(([n])=>sr(T(52.9829189).mul(sr(In(n,he(.06711056,.00583715))))),{position:"vec2",return:"float"}),_i=C(([n,e,t])=>{const r=T(2.399963229728653),i=Dn(T(n).add(.5).div(T(e))),o=T(n).mul(r).add(t);return he(Rn(o),Zt(o)).mul(i)},{sampleIndex:"int",samplesCount:"int",phi:"float",return:"vec2"});class AR extends le{static get type(){return"SampleNode"}constructor(e,t=null){super(),this.callback=e,this.uvNode=t,this.isSampleNode=!0}isCacheable(){return!1}setup(){return this.sample(ft())}sample(e){return this.callback(e)}}const yR=(n,e=null)=>new AR(n,Oe(e));class RR extends ms{constructor(e,t,r=Float32Array){const i=ArrayBuffer.isView(e)?e:new r(e*t);super(i,t),this.isStorageInstancedBufferAttribute=!0}}class bR extends qd{constructor(e,t,r=Float32Array){const i=ArrayBuffer.isView(e)?e:new r(e*t);super(i,t),this.isStorageBufferAttribute=!0}}const CR=(n,e="float")=>{let t,r;e.isStructTypeNode===!0?(t=e.getLength(),r=bo("float")):(t=qs(e),r=bo(e));const i=new bR(n,t,r);return kr(i,e,i.count)},wR=(n,e="float")=>{let t,r;e.isStructTypeNode===!0?(t=e.getLength(),r=bo("float")):(t=qs(e),r=bo(e));const i=new RR(n,t,r);return kr(i,e,i.count)},ha=1/6,LR=n=>Ie(ha,Ie(n,Ie(n,n.negate().add(3)).sub(3)).add(1)),PR=n=>Ie(ha,Ie(n,Ie(n,Ie(3,n).sub(6))).add(4)),IR=n=>Ie(ha,Ie(n,Ie(n,Ie(-3,n).add(3)).add(3)).add(1)),DR=n=>Ie(ha,bn(n,3)),UR=n=>{const e=LR(n),t=PR(n),r=IR(n),i=DR(n),o=e.add(t),s=r.add(i),a=mt(-1,t.div(o)),c=mt(1,i.div(s));return{g0:o,g1:s,h0:a,h1:c}},bd=(n,e,t,r,i,o)=>{const s=he(t.x,e.y),a=he(e.x,t.y),c=r.y.mul(mt(r.x.mul(n.sample(e).level(o)),i.x.mul(n.sample(s).level(o)))),l=i.y.mul(mt(r.x.mul(n.sample(a).level(o)),i.x.mul(n.sample(t).level(o))));return c.add(l)},sg=C(([n,e])=>{const t=he(n.size(A(e))),r=he(n.size(A(e.add(1)))),i=Ce(t,r),o=Pn(1,i),s=n.uvNode.xyxy.mul(i).add(.5),a=pn(s),c=sr(s),{g0:l,g1:u,h0:d,h1:f}=UR(c),m=a.add(d).sub(.5).mul(o),x=a.add(f).sub(.5).mul(o),S=bd(n,m.xy,x.xy,l.xy,u.xy,pn(e)),p=bd(n,m.zw,x.zw,l.zw,u.zw,ra(e));return sr(e).mix(S,p)}),OR=C(([n,e])=>{const t=e.mul(pl(n));return sg(n,t)});class FR extends le{static get type(){return"PointUVNode"}constructor(){super("vec2"),this.isPointUVNode=!0}isCacheable(){return!1}generate(){return"vec2( gl_PointCoord.x, 1.0 - gl_PointCoord.y )"}}const VR=ae(FR),qa=new bt,BR=Fe(0).setGroup(Ve).onRenderUpdate(({scene:n})=>n.backgroundBlurriness),GR=Fe(1).setGroup(Ve).onRenderUpdate(({scene:n})=>n.backgroundIntensity),HR=Fe(new bt).setGroup(Ve).onRenderUpdate(({scene:n})=>{const e=n.background;return e!==null&&e.isTexture&&e.mapping!==vv||n.backgroundNode&&n.backgroundNode.isNode?qa.makeRotationFromEuler(n.backgroundRotation).transpose():qa.identity(),qa});class ag extends qr{static get type(){return"StorageTextureNode"}constructor(e,t,r=null){super(e,t),this.storeNode=r,this.mipLevel=0,this.isStorageTextureNode=!0,this.access=vi.WRITE_ONLY}getInputType(){return"storageTexture"}getTransformedUV(e){return e}setup(e){super.setup(e);const t=e.getNodeProperties(this);return t.storeNode=this.storeNode,t}setAccess(e){return this.access=e,this}setMipLevel(e){return this.mipLevel=e,this}generate(e,t){return this.storeNode!==null?(this.generateStore(e),""):super.generate(e,t)}generateSnippet(e,t,r,i,o,s,a,c,l){const u=this.value;return e.generateStorageTextureLoad(u,t,r,i,s,l)}toReadWrite(){return this.setAccess(vi.READ_WRITE)}toReadOnly(){return this.setAccess(vi.READ_ONLY)}toWriteOnly(){return this.setAccess(vi.WRITE_ONLY)}store(e,t){const r=this.clone();return r.referenceNode=this.getBase(),r.uvNode=e,r.storeNode=t,t!==null&&r.toStack(),r}generateStore(e){const t=e.getNodeProperties(this),{uvNode:r,storeNode:i,depthNode:o}=t,s=super.generate(e,"property"),a=r.build(e,this.value.is3DTexture===!0?"uvec3":"uvec2"),c=e.getTypeFromLength(4,e.getComponentTypeFromTexture(this.value)),l=i.build(e,c),u=o?o.build(e,"int"):null,d=e.generateTextureStore(this.value,s,a,u,l);e.addLineFlowCode(d,this)}clone(){const e=super.clone();return e.storeNode=this.storeNode,e.mipLevel=this.mipLevel,e.access=this.access,e}}const cg=Je(ag).setParameterLength(1,3),zR=(n,e,t)=>{let r;return n.isStorageTextureNode===!0?r=n.store(e,t):(r=cg(n,e,t),t!==null&&r.toStack()),r};class kR extends ag{static get type(){return"StorageTexture3DNode"}constructor(e,t,r=null){super(e,t,r),this.isStorageTexture3DNode=!0}getDefaultUV(){return P(.5,.5,.5)}setUpdateMatrix(){}generateUV(e,t){return t.build(e,this.sampler===!0?"vec3":"ivec3")}generateOffset(e,t){return t.build(e,"ivec3")}}const WR=Je(kR).setParameterLength(1,3),XR=C(({texture:n,uv:e})=>{const r=P().toVar();return ze(e.x.lessThan(1e-4),()=>{r.assign(P(1,0,0))}).ElseIf(e.y.lessThan(1e-4),()=>{r.assign(P(0,1,0))}).ElseIf(e.z.lessThan(1e-4),()=>{r.assign(P(0,0,1))}).ElseIf(e.x.greaterThan(1-1e-4),()=>{r.assign(P(-1,0,0))}).ElseIf(e.y.greaterThan(1-1e-4),()=>{r.assign(P(0,-1,0))}).ElseIf(e.z.greaterThan(1-1e-4),()=>{r.assign(P(0,0,-1))}).Else(()=>{const o=n.sample(e.add(P(-.01,0,0))).r.sub(n.sample(e.add(P(.01,0,0))).r),s=n.sample(e.add(P(0,-.01,0))).r.sub(n.sample(e.add(P(0,.01,0))).r),a=n.sample(e.add(P(0,0,-.01))).r.sub(n.sample(e.add(P(0,0,.01))).r);r.assign(P(o,s,a))}),r.normalize()});class qR extends qr{static get type(){return"Texture3DNode"}constructor(e,t=null,r=null){super(e,t,r),this.isTexture3DNode=!0}getInputType(){return"texture3D"}getDefaultUV(){return P(.5,.5,.5)}setUpdateMatrix(){}generateUV(e,t){return t.build(e,this.sampler===!0?"vec3":"ivec3")}generateOffset(e,t){return t.build(e,"ivec3")}normal(e){return XR({texture:this,uv:e})}}const Cl=Je(qR).setParameterLength(1,3),$R=(...n)=>Cl(...n).setSampler(!1),KR=(n,e,t)=>Cl(n,e).level(t);class YR extends la{static get type(){return"UserDataNode"}constructor(e,t,r=null){super(e,t,r),this.userData=r}updateReference(e){return this.reference=this.userData!==null?this.userData:e.object.userData,this.reference}}const jR=(n,e,t)=>new YR(n,e,t),Cd=new WeakMap;class ZR extends le{static get type(){return"VelocityNode"}constructor(){super("vec2"),this.projectionMatrix=null,this.updateType=ot.OBJECT,this.updateAfterType=ot.OBJECT,this.previousModelWorldMatrix=Fe(new bt),this.currentProjectionMatrix=Fe(new bt).setGroup(Ve),this.previousProjectionMatrix=Fe(new bt).setGroup(Ve),this.previousCameraViewMatrix=Fe(new bt).setGroup(Ve)}setProjectionMatrix(e){this.projectionMatrix=e}update({frameId:e,camera:t,object:r}){const i=wd(r);this.previousModelWorldMatrix.value.copy(i);const o=lg(t);o.frameId!==e&&(o.frameId=e,o.previousProjectionMatrix===void 0?(o.previousProjectionMatrix=new bt,o.previousCameraViewMatrix=new bt,o.currentProjectionMatrix=new bt,o.currentCameraViewMatrix=new bt,o.previousProjectionMatrix.copy(this.projectionMatrix||t.projectionMatrix),o.previousCameraViewMatrix.copy(t.matrixWorldInverse)):(o.previousProjectionMatrix.copy(o.currentProjectionMatrix),o.previousCameraViewMatrix.copy(o.currentCameraViewMatrix)),o.currentProjectionMatrix.copy(this.projectionMatrix||t.projectionMatrix),o.currentCameraViewMatrix.copy(t.matrixWorldInverse),this.previousProjectionMatrix.value.copy(o.previousProjectionMatrix),this.previousCameraViewMatrix.value.copy(o.previousCameraViewMatrix),this.currentProjectionMatrix.value.copy(o.currentProjectionMatrix))}updateAfter({object:e}){wd(e).copy(e.matrixWorld)}setup(){const e=this.previousCameraViewMatrix.mul(this.previousModelWorldMatrix),t=this.currentProjectionMatrix.mul(Yo).mul(zt),r=this.previousProjectionMatrix.mul(e).mul(wr),i=t.xy.div(t.w),o=r.xy.div(r.w);return Ze(i,o)}}function lg(n){let e=Cd.get(n);return e===void 0&&(e={},Cd.set(n,e)),e}function wd(n,e=0){const t=lg(n);let r=t[e];return r===void 0&&(t[e]=r=new bt,t[e].copy(n.matrixWorld)),r}const JR=ae(ZR),QR=C(([n,e])=>ar(1,n.oneMinus().div(e)).oneMinus(),{base:"vec3",blend:"vec3",return:"vec3"}),eb=C(([n,e])=>ar(n.div(e.oneMinus()),1),{base:"vec3",blend:"vec3",return:"vec3"}),tb=C(([n,e])=>n.oneMinus().mul(e.oneMinus()).oneMinus(),{base:"vec3",blend:"vec3",return:"vec3"}),nb=C(([n,e])=>Xt(n.mul(2).mul(e),n.oneMinus().mul(2).mul(e.oneMinus()).oneMinus(),br(.5,n)),{base:"vec3",blend:"vec3",return:"vec3"}),rb=C(([n,e])=>{const t=e.a.add(n.a.mul(e.a.oneMinus()));return Ce(e.rgb.mul(e.a).add(n.rgb.mul(n.a).mul(e.a.oneMinus())).div(t),t)},{base:"vec4",blend:"vec4",return:"vec4"}),wl=C(()=>P(pt.getLuminanceCoefficients(new Ae))).once()().toVar("workingLuminanceCoefficients"),ib=C(([n,e=wl])=>Ll(n.rgb,e),{color:"vec3",luminanceCoefficients:"vec3",return:"float"}),ob=C(([n,e=T(1),t=wl])=>e.mix(Ll(n.rgb,t),n.rgb).max(0),{color:"vec3",adjustment:"float",luminanceCoefficients:"vec3",return:"vec3"}),sb=C(([n,e=T(0)])=>{const t=mt(n.r,n.g,n.b).div(3),r=n.r.max(n.g.max(n.b)),i=r.sub(t).mul(e).mul(-3);return Xt(n.rgb,r,i).max(0)},{color:"vec3",adjustment:"float",return:"vec3"}),ab=C(([n,e=T(1)])=>{const t=P(.57735,.57735,.57735),r=e.cos();return P(n.rgb.mul(r).add(t.cross(n.rgb).mul(e.sin()).add(t.mul(In(t,n.rgb).mul(r.oneMinus()))))).max(0)},{color:"vec3",adjustment:"float",return:"vec3"}),Ll=(n,e=P(pt.getLuminanceCoefficients(new Ae)))=>In(n,e),cb=C(([n,e=P(1),t=P(0),r=P(1),i=T(1),o=P(pt.getLuminanceCoefficients(new Ae,Hs))])=>{const s=n.rgb.dot(P(o)),a=$t(n.rgb.mul(e).add(t),0),c=a.pow(r);return ze(a.r.greaterThan(0),()=>{a.r.assign(c.r)}),ze(a.g.greaterThan(0),()=>{a.g.assign(c.g)}),ze(a.b.greaterThan(0),()=>{a.b.assign(c.b)}),a.assign(s.add(a.sub(s).mul(i)).max(0)),Ce(a.rgb,n.a)},{color:"vec4",slope:"vec3",offset:"vec3",power:"vec3",saturation:"float",luminanceCoefficients:"vec3",return:"vec4"}),lb=C(([n,e])=>n.mul(e).floor().div(e));let ds=null;class ub extends sa{static get type(){return"ViewportSharedTextureNode"}constructor(e=wi,t=null){ds===null&&(ds=new _f),super(e,t,ds)}getTextureForReference(){return ds}updateReference(){return this}}const db=Je(ub).setParameterLength(0,2),hi=new Gt;class ug extends qr{static get type(){return"PassTextureNode"}constructor(e,t){super(t),this.passNode=e,this.isPassTextureNode=!0,this.setUpdateMatrix(!1)}isCacheable(){return!0}setup(e){const t=e.getNodeProperties(this);return t.passNode=this.passNode,super.setup(e)}clone(){return new this.constructor(this.passNode,this.value)}}class Ld extends ug{static get type(){return"PassMultipleTextureNode"}constructor(e,t,r=!1){super(e,null),this.textureName=t,this.previousTexture=r,this.isPassMultipleTextureNode=!0}updateTexture(){this.value=this.previousTexture?this.passNode.getPreviousTexture(this.textureName):this.passNode.getTexture(this.textureName)}setup(e){return this.updateTexture(),super.setup(e)}clone(){const e=new this.constructor(this.passNode,this.textureName,this.previousTexture);return e.uvNode=this.uvNode,e.levelNode=this.levelNode,e.biasNode=this.biasNode,e.sampler=this.sampler,e.depthNode=this.depthNode,e.compareNode=this.compareNode,e.gradNode=this.gradNode,e.gatherNode=this.gatherNode,e.offsetNode=this.offsetNode,e}}class $r extends le{static get type(){return"PassNode"}constructor(e,t,r,i={}){super("vec4"),this.scope=e,this.scene=t,this.camera=r,this.options=i,this._width=1,this._height=1;const o=new Bo(this._width,this._height,{type:sn,...i});o.texture.name="output";let s=null;(this.scope===$r.DEPTH||i.depthBuffer!==!1)&&(i.depthTexture!==void 0?s=i.depthTexture:(s=new Rr,o.stencilBuffer===!0&&(s.format=Br,s.type=Ei)),s.isRenderTargetTexture=!0,s.name="depth",o.depthTexture=s),this.renderTarget=o,this.overrideMaterial=null,this.transparent=!0,this.opaque=!0,this.lighting=null,this.autoClear=i.autoClear!==void 0?i.autoClear:!0,this.autoClearColor=i.autoClearColor!==void 0?i.autoClearColor:!0,this.autoClearDepth=i.autoClearDepth!==void 0?i.autoClearDepth:!0,this.autoClearStencil=i.autoClearStencil!==void 0?i.autoClearStencil:!0,this.contextNode=null,this._contextNodeCache=null,this._textures={output:o.texture},s!==null&&(this._textures.depth=s),this._textureNodes={},this._linearDepthNodes={},this._viewZNodes={},this._previousTextures={},this._previousTextureNodes={},this._cameraNear=Fe(0),this._cameraFar=Fe(0),this._mrt=null,this._layers=null,this._resolutionScale=1,this._viewport=null,this._scissor=null,this.isPassNode=!0,this.updateBeforeType=ot.FRAME,this.global=!0}isCacheable(){return!1}setResolutionScale(e){return this._resolutionScale=e,this}getResolutionScale(){return this._resolutionScale}setResolution(e){return We("PassNode: .setResolution() is deprecated. Use .setResolutionScale() instead."),this.setResolutionScale(e)}getResolution(){return We("PassNode: .getResolution() is deprecated. Use .getResolutionScale() instead."),this.getResolutionScale()}setLayers(e){return this._layers=e,this}getLayers(){return this._layers}setMRT(e){return this._mrt=e,this}getMRT(){return this._mrt}getTexture(e){let t=this._textures[e];if(t===void 0){if(e==="depth")throw new Error("THREE.PassNode: Depth texture is not available for this pass.");t=this.renderTarget.texture.clone(),t.name=e,this._textures[e]=t,this.renderTarget.textures.push(t)}return t}getPreviousTexture(e){let t=this._previousTextures[e];return t===void 0&&(t=this.getTexture(e).clone(),this._previousTextures[e]=t),t}toggleTexture(e){const t=this._previousTextures[e];if(t!==void 0){const r=this._textures[e],i=this.renderTarget.textures.indexOf(r);this.renderTarget.textures[i]=t,this._textures[e]=t,this._previousTextures[e]=r,this._textureNodes[e].updateTexture(),this._previousTextureNodes[e].updateTexture()}}getTextureNode(e="output"){let t=this._textureNodes[e];return t===void 0&&(t=new Ld(this,e),t.updateTexture(),this._textureNodes[e]=t),t}getPreviousTextureNode(e="output"){let t=this._previousTextureNodes[e];return t===void 0&&(this._textureNodes[e]===void 0&&this.getTextureNode(e),t=new Ld(this,e,!0),t.updateTexture(),this._previousTextureNodes[e]=t),t}getViewZNode(e="depth"){let t=this._viewZNodes[e];if(t===void 0){const r=this._cameraNear,i=this._cameraFar;this._viewZNodes[e]=t=aa(this.getTextureNode(e),r,i)}return t}getLinearDepthNode(e="depth"){let t=this._linearDepthNodes[e];if(t===void 0){const r=this._cameraNear,i=this._cameraFar,o=this.getViewZNode(e);this._linearDepthNodes[e]=t=Ti(o,r,i)}return t}async compileAsync(e){const t=e.getRenderTarget(),r=e.getMRT(),i=e.contextNode;this.renderTarget.samples=this.options.samples===void 0?e.samples:this.options.samples,e.getDrawingBufferSize(hi),this.setSize(hi.width,hi.height),e.setRenderTarget(this.renderTarget),e.setMRT(this._mrt),this.contextNode!==null&&(e.contextNode=this._getContextNode(e)),await e.compileAsync(this.scene,this.camera),e.setRenderTarget(t),e.setMRT(r),e.contextNode=i}setup({renderer:e}){return this.renderTarget.samples=this.options.samples===void 0?e.samples:this.options.samples,this.renderTarget.texture.type=e.getOutputBufferType(),e.reversedDepthBuffer===!0&&this.renderTarget.depthTexture!==null&&(this.renderTarget.depthTexture.type=ir),this.scope===$r.COLOR?this.getTextureNode():this.getLinearDepthNode()}updateBefore(e){const{renderer:t}=e,{scene:r}=this;let i;const o=t.getOutputRenderTarget();o&&o.isXRRenderTarget===!0?(i=t.xr.getCamera(),t.xr.updateCamera(i),hi.set(o.width,o.height)):(i=this.camera,t.getDrawingBufferSize(hi)),this.setSize(hi.width,hi.height);const s=t.getRenderTarget(),a=t.getMRT(),c=t.autoClear,l=t.autoClearColor,u=t.autoClearDepth,d=t.autoClearStencil,f=t.transparent,m=t.opaque,x=t.lighting,S=i.layers.mask,p=t.contextNode,h=r.overrideMaterial;this._cameraNear.value=i.near,this._cameraFar.value=i.far,this._layers!==null&&(i.layers.mask=this._layers.mask);for(const w in this._previousTextures)this.toggleTexture(w);this.overrideMaterial!==null&&(r.overrideMaterial=this.overrideMaterial),t.setRenderTarget(this.renderTarget),t.setMRT(this._mrt),t.autoClear=this.autoClear,t.autoClearColor=this.autoClearColor,t.autoClearDepth=this.autoClearDepth,t.autoClearStencil=this.autoClearStencil,t.transparent=this.transparent,t.opaque=this.opaque,this.lighting!==null&&(t.lighting=this.lighting),this.contextNode!==null&&(t.contextNode=this._getContextNode(t));const E=r.name;r.name=this.name?this.name:r.name,t.render(r,i),r.name=E,r.overrideMaterial=h,t.setRenderTarget(s),t.setMRT(a),t.autoClear=c,t.autoClearColor=l,t.autoClearDepth=u,t.autoClearStencil=d,t.transparent=f,t.opaque=m,t.contextNode=p,t.lighting=x,i.layers.mask=S}_getContextNode(e){const t=e.contextNode,r=this._contextNodeCache;return(r===null||r.version!==this.version||r.rendererContextNode!==t||r.rendererVersion!==t.version)&&(this._contextNodeCache={version:this.version,rendererContextNode:t,rendererVersion:t.version,context:cr(Nc(t.getFlowContextData(),this.contextNode.getFlowContextData()))}),this._contextNodeCache.context}setSize(e,t){this._width=e,this._height=t;const r=Math.floor(this._width*this._resolutionScale),i=Math.floor(this._height*this._resolutionScale);this.renderTarget.setSize(r,i),this._scissor!==null?(this.renderTarget.scissor.copy(this._scissor).multiplyScalar(this._resolutionScale).floor(),this.renderTarget.scissorTest=!0):this.renderTarget.scissorTest=!1,this._viewport!==null&&this.renderTarget.viewport.copy(this._viewport).multiplyScalar(this._resolutionScale).floor()}setScissor(e,t,r,i){e===null?this._scissor=null:(this._scissor===null&&(this._scissor=new Dt),e.isVector4?this._scissor.copy(e):this._scissor.set(e,t,r,i))}setViewport(e,t,r,i){e===null?this._viewport=null:(this._viewport===null&&(this._viewport=new Dt),e.isVector4?this._viewport.copy(e):this._viewport.set(e,t,r,i))}dispose(){super.dispose(),this.renderTarget.dispose()}static get COLOR(){return"color"}static get DEPTH(){return"depth"}}const fb=(n,e,t)=>new $r($r.COLOR,n,e,t),pb=(n,e)=>new ug(n,e),hb=(n,e,t)=>new $r($r.DEPTH,n,e,t);class mb extends $r{static get type(){return"ToonOutlinePassNode"}constructor(e,t,r,i,o){super($r.COLOR,e,t),this.colorNode=r,this.thicknessNode=i,this.alphaNode=o,this._outlineMaterial=this._createMaterial(),this._materialCache=new Map,this._onMaterialDispose=s=>{const a=s.target;a.removeEventListener("dispose",this._onMaterialDispose),this._materialCache.get(a).dispose(),this._materialCache.delete(a)},this.name="Outline Pass"}updateBefore(e){const{renderer:t}=e,r=t.getRenderObjectFunction();t.setRenderObjectFunction((i,o,s,a,c,l,u,d)=>{if((c.isMeshToonMaterial||c.isMeshToonNodeMaterial)&&c.wireframe===!1){const f=this._getOutlineMaterial(c);t.renderObject(i,o,s,a,f,l,u,d)}t.renderObject(i,o,s,a,c,l,u,d)}),super.updateBefore(e),t.setRenderObjectFunction(r)}dispose(){super.dispose(),this._outlineMaterial.dispose();for(const[e,t]of this._materialCache)e.removeEventListener("dispose",this._onMaterialDispose),t.dispose();this._materialCache.clear()}_createMaterial(){const e=new bi;e.isMeshToonOutlineMaterial=!0,e.name="Toon_Outline",e.side=cn;const t=Tn.negate(),r=oa.mul(Yo),i=T(1),o=r.mul(Ce(zt,1)),s=r.mul(Ce(zt.add(t),1)),a=Gn(o.sub(s));return e.vertexNode=o.add(a.mul(this.thicknessNode).mul(o.w).mul(i)),e.colorNode=Ce(this.colorNode,this.alphaNode),e}_getOutlineMaterial(e){if(!e.positionNode)return this._outlineMaterial;let t=!1,r=this._materialCache.get(e);return r===void 0&&(r=this._createMaterial(),this._materialCache.set(e,r),e.addEventListener("dispose",this._onMaterialDispose),t=!0),(r.version!==e.version||t===!0)&&(r.positionNode=e.positionNode||null,r.version=e.version),r}}const gb=(n,e,t=new vt(0,0,0),r=.003,i=1)=>new mb(n,e,Oe(t),Oe(r),Oe(i)),_b=C(([n,e])=>n.mul(e).clamp(),{color:"vec3",exposure:"float",return:"vec3"}),vb=C(([n,e])=>(n=n.mul(e),n.div(n.add(1)).clamp()),{color:"vec3",exposure:"float",return:"vec3"}),xb=C(([n,e])=>{n=n.mul(e),n=n.sub(.004).max(0);const t=n.mul(n.mul(6.2).add(.5)),r=n.mul(n.mul(6.2).add(1.7)).add(.06);return t.div(r).pow(2.2)},{color:"vec3",exposure:"float",return:"vec3"}),Sb=C(([n])=>{const e=n.mul(n.add(.0245786)).sub(90537e-9),t=n.mul(n.mul(.983729).add(.432951)).add(.238081);return e.div(t)},{color:"vec3",return:"vec3"}),Tb=C(([n,e])=>{const t=Sn(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777),r=Sn(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602);return n=n.mul(e).div(.6),n=t.mul(n),n=Sb(n),n=r.mul(n),n.clamp()},{color:"vec3",exposure:"float",return:"vec3"}),Mb=Sn(P(1.6605,-.1246,-.0182),P(-.5876,1.1329,-.1006),P(-.0728,-.0083,1.1187)),Eb=Sn(P(.6274,.0691,.0164),P(.3293,.9195,.088),P(.0433,.0113,.8956)),Nb=C(([n])=>{const e=P(n).toVar(),t=P(e.mul(e)).toVar(),r=P(t.mul(t)).toVar();return T(15.5).mul(r.mul(t)).sub(Ie(40.14,r.mul(e))).add(Ie(31.96,r).sub(Ie(6.868,t.mul(e))).add(Ie(.4298,t).add(Ie(.1191,e).sub(.00232))))},{x:"vec3",return:"vec3"}),Ab=C(([n,e])=>{const t=P(n).toVar(),r=Sn(P(.856627153315983,.137318972929847,.11189821299995),P(.0951212405381588,.761241990602591,.0767994186031903),P(.0482516061458583,.101439036467562,.811302368396859)),i=Sn(P(1.1271005818144368,-.1413297634984383,-.14132976349843826),P(-.11060664309660323,1.157823702216272,-.11060664309660294),P(-.016493938717834573,-.016493938717834257,1.2519364065950405)),o=T(-12.47393),s=T(4.026069);return t.mulAssign(e),t.assign(Eb.mul(t)),t.assign(r.mul(t)),t.assign($t(t,1e-10)),t.assign(zr(t)),t.assign(t.sub(o).div(s.sub(o))),t.assign(er(t,0,1)),t.assign(Nb(t)),t.assign(i.mul(t)),t.assign(bn($t(P(0),t),P(2.2))),t.assign(Mb.mul(t)),t.assign(er(t,0,1)),t},{color:"vec3",exposure:"float",return:"vec3"}),yb=C(([n,e])=>{const t=T(.76),r=T(.15);n=n.mul(e);const i=ar(n.r,ar(n.g,n.b)),o=xn(i.lessThan(.08),i.sub(Ie(6.25,i.mul(i))),.04);n.subAssign(o);const s=$t(n.r,$t(n.g,n.b));ze(s.lessThan(t),()=>n);const a=Ze(1,t),c=Ze(1,a.mul(a).div(s.add(a.sub(t))));n.mulAssign(c.div(s));const l=Ze(1,Pn(1,r.mul(s.sub(c)).add(1)));return Xt(n,P(c),l)},{color:"vec3",exposure:"float",return:"vec3"});class dg extends le{static get type(){return"CodeNode"}constructor(e="",t=[],r=""){super("code"),this.isCodeNode=!0,this.global=!0,this.code=e,this.includes=t,this.language=r}isCacheable(){return!1}setIncludes(e){return this.includes=e,this}getIncludes(){return this.includes}generate(e){const t=this.getIncludes(e);for(const i of t)i.build(e,"void");const r=e.getCodeFromNode(this,this.getNodeType(e));return r.code=this.code,r.code}serialize(e){super.serialize(e),e.code=this.code,e.language=this.language}deserialize(e){super.deserialize(e),this.code=e.code,this.language=e.language}}const ma=Je(dg).setParameterLength(1,3),Rb=(n,e)=>ma(n,e,"js"),bb=(n,e)=>ma(n,e,"wgsl"),Cb=(n,e)=>ma(n,e,"glsl");class wb extends dg{static get type(){return"FunctionNode"}constructor(e="",t=[],r=""){super(e,t,r)}generateNodeType(e){return this.getNodeFunction(e).type}getMemberType(e,t){const r=this.getNodeType(e);return e.getStructTypeNode(r).getMemberType(e,t)}getInputs(e){return this.getNodeFunction(e).inputs}getNodeFunction(e){const t=e.getDataFromNode(this);let r=t.nodeFunction;return r===void 0&&(r=e.parser.parseFunction(this.code),t.nodeFunction=r),r}generate(e,t){const r=this.getNodeFunction(e),i=e.getDataFromNode(this),o=r.type;let s=i.functionPropertyName;if(s===void 0){super.generate(e);const a=r.name,c=e.getCodeFromNode(this,o);a!==""&&(c.name=a,e.registerDeclaration(c)),s=e.getPropertyName(c),c.code=r.getCode(s)+`
`,i.functionPropertyName=s}return t==="property"?s:e.format(`${s}()`,o,t)}}const fg=(n,e=[],t="")=>{const r=new wb(n,e,t);return bc((...o)=>r.call(...o),r)},Lb=(n,e)=>fg(n,e,"glsl"),Pb=(n,e)=>fg(n,e,"wgsl");function Pl(n){let e;const t=n.context.getViewZ;return t!==void 0&&(e=t(this)),(e||hn.z).negate()}const Ib=C(([n,e],t)=>{const r=Pl(t);return oi(n,e,r)}),Db=C(([n],e)=>{const t=Pl(e);return n.mul(n,t,t).negate().exp().oneMinus()}),Ub=C(([n,e],t)=>{const r=Pl(t),o=e.sub(Ri.y).max(0).toConst().mul(r).toConst();return n.mul(n,o,o).negate().exp().oneMinus()}),Ob=C(([n,e])=>Ce(e.toFloat().mix(qi.rgb,n.toVec3()),qi.a));let Fb=0;const Vb=Fe(0,"uint").onObjectUpdate(({object:n})=>{const e=n!==null?n.id:0;return Math.imul(e,2654435769)>>>0});class Bb extends le{static get type(){return"RangeNode"}constructor(e=T(),t=T()){super(),this.minNode=e,this.maxNode=t,this._salt=Math.imul(Fb++,2246822507)>>>0}isCacheable(){return!1}getVectorLength(e){const t=this.getConstNode(this.minNode),r=this.getConstNode(this.maxNode),i=e.getTypeLength(Hr(t.value)),o=e.getTypeLength(Hr(r.value));return i>o?i:o}generateNodeType(e){return e.getTypeFromLength(this.getVectorLength(e))}getConstNode(e){let t=null;if(e.traverse(r=>{r.isConstNode===!0&&(t=r)}),t===null)throw new qc('THREE.TSL: No "ConstNode" found in node graph.',this.stackTrace);return t}setup(e){const t=this.getConstNode(this.minNode),r=this.getConstNode(this.maxNode),i=t.value,o=r.value,s=e.getTypeLength(Hr(i)),a=e.getTypeLength(Hr(o)),c=new Dt,l=new Dt;s===1?c.setScalar(i):i.isColor?c.set(i.r,i.g,i.b,1):c.set(i.x,i.y,i.z||0,i.w||0),a===1?l.setScalar(o):o.isColor?l.set(o.r,o.g,o.b,1):l.set(o.x,o.y,o.z||0,o.w||0);const u=Vb.bitXor(B(this._salt)),d=Yn.mul(4).add(u),f=Ce(_o(d),_o(d.add(1)),_o(d.add(2)),_o(d.add(3)));return Xt(Ce(c),Ce(l),f).convert(this.getNodeType(e))}}const Gb=Je(Bb).setParameterLength(2);class Hb extends le{static get type(){return"ComputeBuiltinNode"}constructor(e,t){super(t),this._builtinName=e}isCacheable(){return!1}getHash(e){return this.getBuiltinName(e)}generateNodeType(){return this.nodeType}setBuiltinName(e){return this._builtinName=e,this}getBuiltinName(){return this._builtinName}hasBuiltin(e){return e.hasBuiltin(this._builtinName)}generate(e,t){const r=this.getBuiltinName(e),i=this.getNodeType(e);return e.shaderStage==="compute"?e.format(r,i,t):(We(`TSL: Compute built-in value "${r}" can not be accessed in the ${e.shaderStage} stage`),e.generateConst(i))}serialize(e){super.serialize(e),e.global=this.global,e._builtinName=this._builtinName}deserialize(e){super.deserialize(e),this.global=e.global,this._builtinName=e._builtinName}}const jo=(n,e)=>new Hb(n,e),zb=jo("numWorkgroups","uvec3"),kb=jo("workgroupId","uvec3"),Wb=jo("globalId","uvec3"),Xb=jo("localId","uvec3"),qb=jo("subgroupSize","uint");class $b extends le{constructor(e){super(),this.scope=e,this.isBarrierNode=!0}isCacheable(){return!1}setup(e){e.allowEarlyReturns=!1,e.allowGlobalVariables=!1}generate(e){const{scope:t}=this,{renderer:r,shaderStage:i}=e,o=`${t}Barrier`;i!=="compute"&&He(`TSL: "${o}" is not supported in the ${i} stage and can only be executed in compute.`),r.backend.isWebGLBackend===!0?e.addFlowCode(`	// ${o}() 
`):e.addLineFlowCode(`${o}()`,this)}}const Il=Je($b),Kb=()=>Il("workgroup").toStack(),Yb=()=>Il("storage").toStack(),jb=()=>Il("texture").toStack();class Zb extends ro{constructor(e,t){super(e,t),this.isWorkgroupInfoElementNode=!0}generate(e,t){let r;const i=e.isContextAssign();if(r=super.generate(e),i!==!0){const o=this.getNodeType(e);r=e.format(r,o,t)}return r}}class Jb extends le{constructor(e,t,r=0){super(t),this.bufferType=t,this.bufferCount=r,this.isAtomic=!1,this.isWorkgroupInfoNode=!0,this.elementType=t,this.scope=e,this.name=""}isCacheable(){return!1}setName(e){return this.name=e,this}label(e){return We('TSL: "label()" has been deprecated. Use "setName()" instead.',new mn),this.setName(e)}setScope(e){return this.scope=e,this}setAtomic(e){return this.isAtomic=e,this}toAtomic(){return this.setAtomic(!0)}getElementType(){return this.elementType}getInputType(){return`${this.scope}Array`}element(e){return new Zb(this,e)}generate(e){e.shaderStage!=="compute"&&He('TSL: "workgroupArray()" can only be executed within the compute shader stage');const t=this.name!==""?this.name:`${this.scope}Array_${this.id}`;return e.getScopedArray(t,this.scope.toLowerCase(),this.bufferType,this.bufferCount,this.isAtomic)}}const Qb=(n,e)=>new Jb("Workgroup",n,e);class Ir extends le{static get type(){return"AtomicFunctionNode"}constructor(e,t,r){super("uint"),this.method=e,this.pointerNode=t,this.valueNode=r,this.parents=!0}isCacheable(){return!1}getInputType(e){return this.pointerNode.getNodeType(e)}generateNodeType(e){return this.getInputType(e)}generate(e){const t=this.method;e.shaderStage==="vertex"&&He(`TSL: "${this.method}" is not supported in the vertex stage.`);const i=e.getNodeProperties(this).parents,o=this.getNodeType(e),s=this.getInputType(e),a=this.pointerNode,c=this.valueNode,l=[];l.push(`&${a.build(e,s)}`),c!==null&&l.push(c.build(e,s));const u=`${e.getMethod(t,o)}( ${l.join(", ")} )`;if(i?i.length===1&&i[0].isStackNode===!0:!1)e.addLineFlowCode(u,this);else{const f=e.getVarFromNode(this,null,o,void 0,!0,!0),m=e.getPropertyName(f);return e.addLineFlowCode(`${e.generateLetStatement(o,m)} = ${u}`,this),m}}static get ATOMIC_LOAD(){return"atomicLoad"}static get ATOMIC_STORE(){return"atomicStore"}static get ATOMIC_ADD(){return"atomicAdd"}static get ATOMIC_SUB(){return"atomicSub"}static get ATOMIC_MAX(){return"atomicMax"}static get ATOMIC_MIN(){return"atomicMin"}static get ATOMIC_AND(){return"atomicAnd"}static get ATOMIC_OR(){return"atomicOr"}static get ATOMIC_XOR(){return"atomicXor"}}const eC=Je(Ir),Dr=(n,e,t)=>eC(n,e,t).toStack(),tC=n=>Dr(Ir.ATOMIC_LOAD,n,null),nC=(n,e)=>Dr(Ir.ATOMIC_STORE,n,e),rC=(n,e)=>Dr(Ir.ATOMIC_ADD,n,e),iC=(n,e)=>Dr(Ir.ATOMIC_SUB,n,e),oC=(n,e)=>Dr(Ir.ATOMIC_MAX,n,e),sC=(n,e)=>Dr(Ir.ATOMIC_MIN,n,e),aC=(n,e)=>Dr(Ir.ATOMIC_AND,n,e),cC=(n,e)=>Dr(Ir.ATOMIC_OR,n,e),lC=(n,e)=>Dr(Ir.ATOMIC_XOR,n,e);class Be extends le{static get type(){return"SubgroupFunctionNode"}constructor(e,t=null,r=null){super(),this.method=e,this.aNode=t,this.bNode=r}getInputType(e){const t=this.aNode?this.aNode.getNodeType(e):null,r=this.bNode?this.bNode.getNodeType(e):null,i=e.isMatrix(t)?0:e.getTypeLength(t),o=e.isMatrix(r)?0:e.getTypeLength(r);return i>o?t:r}setup(e){return e.enableSubGroups(),super.setup(e)}generateNodeType(e){const t=this.method;return t===Be.SUBGROUP_ELECT?"bool":t===Be.SUBGROUP_BALLOT?"uvec4":this.getInputType(e)}generate(e,t){const r=this.method;e.shaderStage==="vertex"&&He(`TSL: "${this.method}" is not supported in the vertex shader stage.`);const i=this.getNodeType(e),o=this.getInputType(e),s=this.aNode,a=this.bNode,c=[];if(r===Be.SUBGROUP_BROADCAST||r===Be.SUBGROUP_SHUFFLE||r===Be.QUAD_BROADCAST){const u=a.getNodeType(e);c.push(s.build(e,i),a.build(e,u==="float"?"int":i))}else r===Be.SUBGROUP_SHUFFLE_XOR||r===Be.SUBGROUP_SHUFFLE_DOWN||r===Be.SUBGROUP_SHUFFLE_UP?c.push(s.build(e,i),a.build(e,"uint")):(s!==null&&c.push(s.build(e,o)),a!==null&&c.push(a.build(e,o)));const l=c.length===0?"()":`( ${c.join(", ")} )`;return e.format(`${e.getMethod(r,i)}${l}`,i,t)}serialize(e){super.serialize(e),e.method=this.method}deserialize(e){super.deserialize(e),this.method=e.method}static get SUBGROUP_ELECT(){return"subgroupElect"}static get SUBGROUP_BALLOT(){return"subgroupBallot"}static get SUBGROUP_ADD(){return"subgroupAdd"}static get SUBGROUP_INCLUSIVE_ADD(){return"subgroupInclusiveAdd"}static get SUBGROUP_EXCLUSIVE_ADD(){return"subgroupExclusiveAdd"}static get SUBGROUP_MUL(){return"subgroupMul"}static get SUBGROUP_INCLUSIVE_MUL(){return"subgroupInclusiveMul"}static get SUBGROUP_EXCLUSIVE_MUL(){return"subgroupExclusiveMul"}static get SUBGROUP_AND(){return"subgroupAnd"}static get SUBGROUP_OR(){return"subgroupOr"}static get SUBGROUP_XOR(){return"subgroupXor"}static get SUBGROUP_MIN(){return"subgroupMin"}static get SUBGROUP_MAX(){return"subgroupMax"}static get SUBGROUP_ALL(){return"subgroupAll"}static get SUBGROUP_ANY(){return"subgroupAny"}static get SUBGROUP_BROADCAST_FIRST(){return"subgroupBroadcastFirst"}static get QUAD_SWAP_X(){return"quadSwapX"}static get QUAD_SWAP_Y(){return"quadSwapY"}static get QUAD_SWAP_DIAGONAL(){return"quadSwapDiagonal"}static get SUBGROUP_BROADCAST(){return"subgroupBroadcast"}static get SUBGROUP_SHUFFLE(){return"subgroupShuffle"}static get SUBGROUP_SHUFFLE_XOR(){return"subgroupShuffleXor"}static get SUBGROUP_SHUFFLE_UP(){return"subgroupShuffleUp"}static get SUBGROUP_SHUFFLE_DOWN(){return"subgroupShuffleDown"}static get QUAD_BROADCAST(){return"quadBroadcast"}}const uC=Q(Be,Be.SUBGROUP_ELECT).setParameterLength(0),dC=Q(Be,Be.SUBGROUP_BALLOT).setParameterLength(1),fC=Q(Be,Be.SUBGROUP_ADD).setParameterLength(1),pC=Q(Be,Be.SUBGROUP_INCLUSIVE_ADD).setParameterLength(1),hC=Q(Be,Be.SUBGROUP_EXCLUSIVE_ADD).setParameterLength(1),mC=Q(Be,Be.SUBGROUP_MUL).setParameterLength(1),gC=Q(Be,Be.SUBGROUP_INCLUSIVE_MUL).setParameterLength(1),_C=Q(Be,Be.SUBGROUP_EXCLUSIVE_MUL).setParameterLength(1),vC=Q(Be,Be.SUBGROUP_AND).setParameterLength(1),xC=Q(Be,Be.SUBGROUP_OR).setParameterLength(1),SC=Q(Be,Be.SUBGROUP_XOR).setParameterLength(1),TC=Q(Be,Be.SUBGROUP_MIN).setParameterLength(1),MC=Q(Be,Be.SUBGROUP_MAX).setParameterLength(1),EC=Q(Be,Be.SUBGROUP_ALL).setParameterLength(1),NC=Q(Be,Be.SUBGROUP_ANY).setParameterLength(1),AC=Q(Be,Be.SUBGROUP_BROADCAST_FIRST).setParameterLength(1),yC=Q(Be,Be.QUAD_SWAP_X).setParameterLength(1),RC=Q(Be,Be.QUAD_SWAP_Y).setParameterLength(1),bC=Q(Be,Be.QUAD_SWAP_DIAGONAL).setParameterLength(1),CC=Q(Be,Be.SUBGROUP_BROADCAST).setParameterLength(2),wC=Q(Be,Be.SUBGROUP_SHUFFLE).setParameterLength(2),LC=Q(Be,Be.SUBGROUP_SHUFFLE_XOR).setParameterLength(2),PC=Q(Be,Be.SUBGROUP_SHUFFLE_UP).setParameterLength(2),IC=Q(Be,Be.SUBGROUP_SHUFFLE_DOWN).setParameterLength(2),DC=Q(Be,Be.QUAD_BROADCAST).setParameterLength(2);let fs;function ga(n){fs=fs||new WeakMap;let e=fs.get(n);return e===void 0&&fs.set(n,e={}),e}function Dl(n){const e=ga(n);return e.shadowMatrix||(e.shadowMatrix=Fe("mat4").setGroup(Ve).onRenderUpdate(t=>((n.castShadow!==!0||t.renderer.shadowMap.enabled===!1)&&(n.shadow.camera.coordinateSystem!==t.camera.coordinateSystem&&(n.shadow.camera.coordinateSystem=t.camera.coordinateSystem,n.shadow.camera.updateProjectionMatrix()),n.shadow.updateMatrices(n)),n.shadow.matrix)))}function UC(n,e=Ri){const t=Dl(n).mul(e);return t.xyz.div(t.w)}function Ul(n){const e=ga(n);return e.position||(e.position=Fe(new Ae).setGroup(Ve).onRenderUpdate((t,r)=>r.value.setFromMatrixPosition(n.matrixWorld)))}function pg(n){const e=ga(n);return e.targetPosition||(e.targetPosition=Fe(new Ae).setGroup(Ve).onRenderUpdate((t,r)=>r.value.setFromMatrixPosition(n.target.matrixWorld)))}function hg(n){const e=ga(n);return e.viewPosition||(e.viewPosition=C(({camera:t})=>t.isArrayCamera&&t.cameras.length>0?or.mul(Ce(Ul(n),1)).xyz:e.viewPositionUniform||(e.viewPositionUniform=Fe(new Ae).setGroup(Ve).onRenderUpdate(({camera:r},i)=>{i.value=i.value||new Ae,i.value.setFromMatrixPosition(n.matrixWorld),i.value.applyMatrix4(r.matrixWorldInverse)}))).once()())}const OC=n=>or.transformDirection(Ul(n).sub(pg(n))),FC=Ci("vec3","totalDiffuse"),VC=Ci("vec3","totalSpecular"),BC=Ci("vec3","outgoingLight"),GC=n=>n.sort((e,t)=>e.id-t.id),HC=(n,e)=>{for(const t of e)if(t.isAnalyticLightNode&&t.light.id===n)return t;return null},ps=new WeakMap,Vi=[];class zC extends le{static get type(){return"LightsNode"}constructor(){super("vec3"),this.totalDiffuseNode=FC,this.totalSpecularNode=VC,this.outgoingLightNode=BC,this._lights=[],this.global=!0}isCacheable(){return!1}customCacheKey(){const e=this.getBuiltinLights();for(let r=0;r<e.length;r++){const i=e[r];if(Vi.push(i.id),Vi.push(i.castShadow?1:0),i.castShadow===!0){const o=ps.get(i),s=o?o.version:0;Vi.push(s)}if(i.isSpotLight===!0){const o=i.map!==null?i.map.id:-1,s=i.colorNode?i.colorNode.getCacheKey():-1;Vi.push(o,s)}}const t=Ws(Vi);return Vi.length=0,t}getHash(e){const t=e.getDataFromNode(this);if(t.lightNodesHash===void 0){const r=this.setupLightsNode(e);t.lightNodes=r;const i=[];for(const o of r)i.push(o.getHash());t.lightNodesHash="lights-"+i.join(",")}return t.lightNodesHash}setupLightsNode(e){const t=e.getDataFromNode(this),r=[],i=t.lightNodes||null,o=e.context.materialLightings,s=this.getBuiltinLights(),a=GC([...o,...s]);for(const c of a)if(c.isNode)r.push(c);else{let l=null;if(i!==null&&(l=HC(c.id,i)),l===null){const u=c._lightNode;if(u===void 0){We(`LightsNode.setupNodeLights: Light node not found for ${c.constructor.name}`);continue}ps.has(c)===!1&&ps.set(c,new u(c)),l=ps.get(c)}r.push(l)}return r}setupDirectLight(e,t,r){const{lightingModel:i,reflectedLight:o}=e.context;i.direct({...r,lightNode:t,reflectedLight:o},e)}setupDirectRectAreaLight(e,t,r){const{lightingModel:i,reflectedLight:o}=e.context;i.directRectArea({...r,lightNode:t,reflectedLight:o},e)}setupLights(e,t){for(const r of t)r.build(e);e.context.lightProbeIrradiance!==void 0&&e.context.irradiance.addAssign(e.context.lightProbeIrradiance)}getLightNodes(e){const t=e.getDataFromNode(this);return t.lightNodes===void 0&&(t.lightNodes=this.setupLightsNode(e)),t.lightNodes}setup(e){const t=e.lightsNode;e.lightsNode=this;let r=this.outgoingLightNode;const i=e.context,o=i.lightingModel;if(o){const{totalDiffuseNode:s,totalSpecularNode:a}=this;i.outgoingLight=r,e.addStack(),o.start(e);const{backdrop:c,backdropAlpha:l}=i,{directDiffuse:u,directSpecular:d,indirectDiffuse:f,indirectSpecular:m}=i.reflectedLight;let x=u.add(f);c!==null&&(l!==null?x=P(l.mix(x,c)):x=P(c)),s.assign(x),a.assign(d.add(m)),r.assign(s.add(a)),o.finish(e),r=r.bypass(e.removeStack())}return e.lightsNode=t,r}setLights(e){return this._lights=e,this}getLights(){return this._lights}getBuiltinLights(){return this._lights}get hasLights(){return this._lights.length>0}}const kC=(n=[])=>new zC().setLights(n);class WC{constructor(){this.weakMaps={}}_getWeakMap(e){const t=e.length;let r=this.weakMaps[t];return r===void 0&&(r=new WeakMap,this.weakMaps[t]=r),r}get(e){let t=this._getWeakMap(e);for(let r=0;r<e.length-1;r++)if(t=t.get(e[r]),t===void 0)return;return t.get(e[e.length-1])}set(e,t){let r=this._getWeakMap(e);for(let i=0;i<e.length-1;i++){const o=e[i];r.has(o)===!1&&r.set(o,new WeakMap),r=r.get(o)}return r.set(e[e.length-1],t),this}delete(e){let t=this._getWeakMap(e);for(let r=0;r<e.length-1;r++)if(t=t.get(e[r]),t===void 0)return!1;return t.delete(e[e.length-1])}}const Ds=new WeakMap,Pd=new WC,Bi=[],XC=n=>{let e=Ds.get(n);return e===void 0&&(e=new bi,e.colorNode=Ce(0,0,0,1),e.isShadowPassMaterial=!0,e.name="ShadowMaterial",e.blending=Mr,e.fog=!1,Ds.set(n,e)),e},qC=n=>{const e=Ds.get(n);e!==void 0&&(e.dispose(),Ds.delete(n))},$C=(n,e,t)=>{Bi[0]=n,Bi[1]=e;let r=Pd.get(Bi);return(r===void 0||r.shadowType!==t)&&(r=(i,o,s,a,c,l,u,d,f)=>{(i.castShadow===!0||i.receiveShadow&&t===Vr)&&(i.onBeforeShadow(n,i,s,e.camera,a,o.overrideMaterial,l),n.renderObject(i,o,s,a,c,l,u,d,f),i.onAfterShadow(n,i,s,e.camera,a,o.overrideMaterial,l))},r.shadowType=t,Pd.set(Bi,r)),Bi[0]=null,Bi[1]=null,r};class KC extends le{static get type(){return"ShadowBaseNode"}constructor(e){super(),this.light=e,this.updateBeforeType=ot.RENDER,this.isShadowBaseNode=!0}isCacheable(){return!1}getShadowMaterial(){return XC(this.light)}disposeShadowMaterial(){qC(this.light)}getShadowRenderObjectFunction(e,t=this.light.shadow){return $C(e,t,e.shadowMap.type)}setupShadowPosition({context:e,material:t}){Ol.assign(t.receivedShadowPositionNode||e.shadowPositionWorld||Ri)}}const Ol=Ci("vec3","shadowPositionWorld"),Id=new WeakMap;function YC(n){let e=Id.get(n);return e===void 0&&(e={mapSize:Ht("mapSize","vec2",n).setGroup(Ve),radius:Ht("radius","float",n).setGroup(Ve)},Id.set(n,e)),e}const mg=C(({depthTexture:n,shadowCoord:e,depthLayer:t})=>{let r=Vt(n,e.xy).setName("t_basic");return n.isArrayTexture&&(r=r.depth(t)),r.compare(e.z)}),gg=C(({depthTexture:n,shadowCoord:e,shadow:t,depthLayer:r})=>{const i=(u,d)=>{let f=Vt(n,u);return n.isArrayTexture&&(f=f.depth(r)),f.compare(d)},{mapSize:o,radius:s}=YC(t),a=he(1).div(o),c=s.mul(a),l=bl(Li.xy).mul(6.28318530718);return mt(i(e.xy.add(_i(0,5,l).mul(c)),e.z),i(e.xy.add(_i(1,5,l).mul(c)),e.z),i(e.xy.add(_i(2,5,l).mul(c)),e.z),i(e.xy.add(_i(3,5,l).mul(c)),e.z),i(e.xy.add(_i(4,5,l).mul(c)),e.z)).mul(1/5)}),_g=C(({depthTexture:n,shadowCoord:e,depthLayer:t},r)=>{let i=Vt(n).sample(e.xy);n.isArrayTexture&&(i=i.depth(t)),i=i.rg;const o=i.x,s=$t(1e-7,i.y.mul(i.y)),a=r.renderer.reversedDepthBuffer?br(o,e.z):br(e.z,o),c=T(1).toVar();return ze(a.notEqual(1),()=>{const l=e.z.sub(o);let u=s.div(s.add(l.mul(l)));u=er(Ze(u,.3).div(.65)),c.assign($t(a,u))}),c}),jC=C(({samples:n,radius:e,size:t,shadowPass:r,depthLayer:i})=>{const o=T(0).toVar("meanVertical"),s=T(0).toVar("squareMeanVertical"),a=n.lessThanEqual(T(1)).select(T(0),T(2).div(n.sub(1))),c=n.lessThanEqual(T(1)).select(T(0),T(-1));rt({start:A(0),end:A(n),type:"int",condition:"<"},({i:u})=>{const d=c.add(T(u).mul(a));let f=r.sample(mt(Li.xy,he(0,d).mul(e)).div(t));r.value.isArrayTexture&&(f=f.depth(i)),f=f.x,o.addAssign(f),s.addAssign(f.mul(f))}),o.divAssign(n),s.divAssign(n);const l=Dn(s.sub(o.mul(o)).max(0));return he(o,l)}),ZC=C(({samples:n,radius:e,size:t,shadowPass:r,depthLayer:i})=>{const o=T(0).toVar("meanHorizontal"),s=T(0).toVar("squareMeanHorizontal"),a=n.lessThanEqual(T(1)).select(T(0),T(2).div(n.sub(1))),c=n.lessThanEqual(T(1)).select(T(0),T(-1));rt({start:A(0),end:A(n),type:"int",condition:"<"},({i:u})=>{const d=c.add(T(u).mul(a));let f=r.sample(mt(Li.xy,he(d,0).mul(e)).div(t));r.value.isArrayTexture&&(f=f.depth(i)),o.addAssign(f.x),s.addAssign(mt(f.y.mul(f.y),f.x.mul(f.x)))}),o.divAssign(n),s.divAssign(n);const l=Dn(s.sub(o.mul(o)).max(0));return he(o,l)}),JC=[mg,gg,null,_g];let $a;const hs=new eg;class vg extends KC{static get type(){return"ShadowNode"}constructor(e,t=null){super(e),this.shadow=t||e.shadow,this.shadowMap=null,this.vsmShadowMapVertical=null,this.vsmShadowMapHorizontal=null,this.vsmMaterialVertical=null,this.vsmMaterialHorizontal=null,this._node=null,this._currentShadowType=null,this._cameraFrameId=new WeakMap,this.isShadowNode=!0,this.depthLayer=0}setupShadowFilter(e,{filterFn:t,depthTexture:r,shadowCoord:i,shadow:o,depthLayer:s}){const a=i.x.greaterThanEqual(0).and(i.x.lessThanEqual(1)).and(i.y.greaterThanEqual(0)).and(i.y.lessThanEqual(1)).and(i.z.lessThanEqual(1)),c=t({depthTexture:r,shadowCoord:i,shadow:o,depthLayer:s});return a.select(c,T(1))}setupShadowCoord(e,t){const{shadow:r}=this,{renderer:i}=e,o=r.biasNode||Ht("bias","float",r).setGroup(Ve);let s=t,a;if(r.camera.isOrthographicCamera||i.logarithmicDepthBuffer!==!0)s=s.xyz.div(s.w),a=s.z;else{const c=s.w;s=s.xy.div(c);const l=Ht("near","float",r.camera).setGroup(Ve),u=Ht("far","float",r.camera).setGroup(Ve);a=ca(c.negate(),l,u)}return s=P(s.x,s.y.oneMinus(),i.reversedDepthBuffer?a.sub(o):a.add(o)),s}getShadowFilterFn(e){return JC[e]}setupRenderTarget(e,t){const r=new Rr(e.mapSize.width,e.mapSize.height);r.name="ShadowDepthTexture",r.compareFunction=t.renderer.reversedDepthBuffer?Ki:Oo;const i=t.createRenderTarget(e.mapSize.width,e.mapSize.height);return i.texture.name="ShadowMap",i.texture.type=e.mapType,i.depthTexture=r,{shadowMap:i,depthTexture:r}}setupShadow(e){const{renderer:t,camera:r}=e,{light:i,shadow:o}=this,{depthTexture:s,shadowMap:a}=this.setupRenderTarget(o,e),c=t.shadowMap.type,l=t.hasCompatibility(gf.TEXTURE_COMPARE);if(c===xo&&l?(s.minFilter=vn,s.magFilter=vn):(s.minFilter=rr,s.magFilter=rr),o.camera.coordinateSystem=r.coordinateSystem,o.camera._reversedDepth=t.reversedDepthBuffer,o.camera.updateProjectionMatrix(),c===Vr&&o.isPointLightShadow!==!0){s.compareFunction=null,a.depth>1?(a._vsmShadowMapVertical||(a._vsmShadowMapVertical=e.createRenderTarget(o.mapSize.width,o.mapSize.height,{format:Fn,type:sn,depth:a.depth,depthBuffer:!1}),a._vsmShadowMapVertical.texture.name="VSMVertical"),this.vsmShadowMapVertical=a._vsmShadowMapVertical,a._vsmShadowMapHorizontal||(a._vsmShadowMapHorizontal=e.createRenderTarget(o.mapSize.width,o.mapSize.height,{format:Fn,type:sn,depth:a.depth,depthBuffer:!1}),a._vsmShadowMapHorizontal.texture.name="VSMHorizontal"),this.vsmShadowMapHorizontal=a._vsmShadowMapHorizontal):(this.vsmShadowMapVertical=e.createRenderTarget(o.mapSize.width,o.mapSize.height,{format:Fn,type:sn,depthBuffer:!1}),this.vsmShadowMapHorizontal=e.createRenderTarget(o.mapSize.width,o.mapSize.height,{format:Fn,type:sn,depthBuffer:!1}));let b=Vt(s);s.isArrayTexture&&(b=b.depth(this.depthLayer));let g=Vt(this.vsmShadowMapVertical.texture);s.isArrayTexture&&(g=g.depth(this.depthLayer));const M=Ht("blurSamples","float",o).setGroup(Ve),j=Ht("radius","float",o).setGroup(Ve),F=Ht("mapSize","vec2",o).setGroup(Ve),z=cr(e.getSharedContext());let K=this.vsmMaterialVertical||(this.vsmMaterialVertical=new bi);K.contextNode=z,K.fragmentNode=jC({samples:M,radius:j,size:F,shadowPass:b,depthLayer:this.depthLayer}),K.name="VSMVertical",K=this.vsmMaterialHorizontal||(this.vsmMaterialHorizontal=new bi),K.contextNode=z,K.fragmentNode=ZC({samples:M,radius:j,size:F,shadowPass:g,depthLayer:this.depthLayer}),K.name="VSMHorizontal"}const u=Ht("intensity","float",o).setGroup(Ve),d=Ht("normalBias","float",o).setGroup(Ve),f=Dl(i),m=ul.mul(d);let x;!t.highPrecision||e.material.receivedShadowPositionNode||e.context.shadowPositionWorld?x=f.mul(Ol.add(m)):x=Fe("mat4").onObjectUpdate(({object:g},M)=>M.value.multiplyMatrices(f.value,g.matrixWorld)).mul(zt).add(f.mul(Ce(m,0)));const S=this.setupShadowCoord(e,x),p=o.filterNode||this.getShadowFilterFn(t.shadowMap.type)||null;if(p===null)throw new Error("THREE.WebGPURenderer: Shadow map type not supported yet.");const h=c===Vr&&o.isPointLightShadow!==!0?this.vsmShadowMapHorizontal.texture:s,E=this.setupShadowFilter(e,{filterFn:p,shadowTexture:a.texture,depthTexture:h,shadowCoord:S,shadow:o,depthLayer:this.depthLayer});let w;t.shadowMap.transmitted===!0&&(a.texture.isCubeTexture?w=Zn(a.texture,S.xyz):(w=Vt(a.texture,S),s.isArrayTexture&&(w=w.depth(this.depthLayer))));let y;w?y=Xt(1,E.rgb.mix(w,1),u.mul(w.a)).toVar():y=Xt(1,E,u).toVar(),this.shadowMap=a,this.shadow.map=a,this.shadow.needsUpdate=!0;const D=`${this.light.type} Shadow [ ${this.light.name||"ID: "+this.light.id} ]`;return w&&w.toInspector(`${D} / Color`,()=>this.shadowMap.texture.isCubeTexture?Zn(this.shadowMap.texture,sc()):Vt(this.shadowMap.texture)),y.toInspector(`${D} / Depth`,()=>{const b=Ht("near","float",this.shadow.camera),g=Ht("far","float",this.shadow.camera);let M;this.shadowMap.texture.isCubeTexture?M=Zn(this.shadowMap.depthTexture,sc()).r:M=Vt(this.shadowMap.depthTexture).r;let j;return this.shadow.camera.isPerspectiveCamera?j=aa(M,b,g):j=nm(M,b,g),j=Ti(j,b,g),j.oneMinus()})}setup(e){if(e.renderer.shadowMap.enabled!==!1)return C(()=>{const t=e.renderer.shadowMap.type;this._currentShadowType!==t&&(this._reset(),this._node=null);let r=this._node;return this.setupShadowPosition(e),r===null&&(this._node=r=this.setupShadow(e),this._currentShadowType=t),e.material.receivedShadowNode&&(r=e.material.receivedShadowNode(r)),r})()}renderShadow(e){const{shadow:t,shadowMap:r,light:i}=this,{renderer:o,scene:s}=e;t.updateMatrices(i),r.setSize(t.mapSize.width,t.mapSize.height,r.depth);const a=s.name;s.name=`Shadow Map [ ${i.name||"ID: "+i.id} ]`,o.render(s,t.camera),s.name=a}updateShadow(e){const{shadowMap:t,shadow:r}=this,{renderer:i,scene:o,camera:s}=e,a=i.shadowMap.type,c=r.camera.layers.mask;(r.camera.layers.mask&4294967294)===0&&(r.camera.layers.mask=s.layers.mask);const l=i.getRenderObjectFunction();$a=rg(i,o,$a),o.overrideMaterial=this.getShadowMaterial(),i.setRenderObjectFunction(this.getShadowRenderObjectFunction(i,this.shadow||this.light.shadow)),i.setClearColor(0,0),i.setRenderTarget(t);const u=o.matrixWorldAutoUpdate;o.matrixWorldAutoUpdate=!1,this.renderShadow(e),o.matrixWorldAutoUpdate=u,i.setRenderObjectFunction(l),a===Vr&&r.isPointLightShadow!==!0&&this.vsmPass(i),r.camera.layers.mask=c,ig(i,o,$a)}vsmPass(e){const{shadow:t}=this,r=this.shadowMap.depth;this.vsmShadowMapVertical.setSize(t.mapSize.width,t.mapSize.height,r),this.vsmShadowMapHorizontal.setSize(t.mapSize.width,t.mapSize.height,r),e.setRenderTarget(this.vsmShadowMapVertical),hs.material=this.vsmMaterialVertical,hs.render(e),e.setRenderTarget(this.vsmShadowMapHorizontal),hs.material=this.vsmMaterialHorizontal,hs.render(e)}dispose(){this._reset(),super.dispose()}_reset(){this._currentShadowType=null,this.disposeShadowMaterial(),this.shadowMap&&(this.shadowMap.dispose(),this.shadowMap=null),this.vsmShadowMapVertical!==null&&(this.vsmShadowMapVertical.dispose(),this.vsmShadowMapVertical=null,this.vsmMaterialVertical.dispose(),this.vsmMaterialVertical=null),this.vsmShadowMapHorizontal!==null&&(this.vsmShadowMapHorizontal.dispose(),this.vsmShadowMapHorizontal=null,this.vsmMaterialHorizontal.dispose(),this.vsmMaterialHorizontal=null)}updateBefore(e){if(e.renderer._precompilationState!==null)return;const{shadow:t}=this;let r=t.needsUpdate||t.autoUpdate;r&&(this._cameraFrameId.get(e.camera)===e.frameId&&(r=!1),this._cameraFrameId.set(e.camera,e.frameId)),r&&(this.updateShadow(e),t.needsUpdate=!1)}}const xg=(n,e)=>new vg(n,e),QC=new vt,Dd=new bt,mo=new Ae,Ka=new Ae,ew=[new Ae(-1,0,0),new Ae(1,0,0),new Ae(0,1,0),new Ae(0,-1,0),new Ae(0,0,1),new Ae(0,0,-1)],tw=[new Ae(0,1,0),new Ae(0,1,0),new Ae(0,0,-1),new Ae(0,0,1),new Ae(0,1,0),new Ae(0,1,0)],nw=[new Ae(1,0,0),new Ae(-1,0,0),new Ae(0,1,0),new Ae(0,-1,0),new Ae(0,0,1),new Ae(0,0,-1)],rw=[new Ae(0,-1,0),new Ae(0,-1,0),new Ae(0,0,1),new Ae(0,0,-1),new Ae(0,-1,0),new Ae(0,-1,0)],Sg=(n,e,t,r,i)=>{const{reversedDepthBuffer:o,logarithmicDepthBuffer:s}=i;if(s===!0)return d=>ca(d.mul(n).negate(),e,t).add(r);const a=t.sub(e),c=e.mul(t).div(a.mul(n));let l,u;return o===!0?(l=e.div(a).add(r).negate().toConst(),u=c.toConst()):(l=t.div(a).add(r).toConst(),u=c.negate().toConst()),d=>l.add(u.div(d))},Tg=C(({depthTexture:n,bd3D:e,dp:t})=>Zn(n,e).compare(t)),Mg=C(({depthTexture:n,bd3D:e,distance:t,shadow:r},i)=>{const o=Ht("radius","float",r).setGroup(Ve),s=Ht("mapSize","vec2",r).setGroup(Ve),a=Ht("near","float",r.camera).setGroup(Ve),c=Ht("far","float",r.camera).setGroup(Ve),l=Ht("bias","float",r).setGroup(Ve),u=o.div(s.x).toConst(),d=yt(e),f=Gn(Cr(e,d.x.greaterThan(d.z).select(P(0,1,0),P(1,0,0)))).toConst(),m=Cr(e,f).toConst(),x=bl(Li.xy).mul(6.28318530718).toConst(),S=Sg(t,a,c,l,i.renderer),p=T(0).toVar();return rt(5,({i:h})=>{const E=_i(h,5,x),w=e.add(f.mul(E.x).add(m.mul(E.y)).mul(u)).toConst(),y=yt(w).toConst(),D=$t(y.x,y.y,y.z).toConst();p.addAssign(Zn(n,w).compare(S(D)))}),p.mul(1/5)}),iw=C(({filterFn:n,depthTexture:e,shadowCoord:t,shadow:r},i)=>{const o=t.xyz.toConst(),s=o.abs().toConst(),a=s.x.max(s.y).max(s.z),c=Fe("float").setGroup(Ve).onRenderUpdate(()=>r.camera.near),l=Fe("float").setGroup(Ve).onRenderUpdate(()=>r.camera.far),u=Ht("bias","float",r).setGroup(Ve),d=T(1).toVar();return ze(a.sub(l).lessThanEqual(0).and(a.sub(c).greaterThanEqual(0)),()=>{const f=o.normalize(),m=o.length(),S=Sg(m,c,l,u,i.renderer)(a.div(m));d.assign(n({depthTexture:e,bd3D:f,dp:S,distance:m,shadow:r}))}),d});class ow extends vg{static get type(){return"PointShadowNode"}constructor(e,t=null){super(e,t)}getShadowFilterFn(e){return e===fv?Tg:Mg}setupShadowCoord(e,t){return t}setupShadowFilter(e,{filterFn:t,depthTexture:r,shadowCoord:i,shadow:o}){return iw({filterFn:t,depthTexture:r,shadowCoord:i,shadow:o})}setupRenderTarget(e,t){const r=new hc(e.mapSize.width);r.name="PointShadowDepthTexture",r.compareFunction=t.renderer.reversedDepthBuffer?Ki:Oo;const i=t.createCubeRenderTarget(e.mapSize.width);return i.texture.name="PointShadowMap",i.depthTexture=r,{shadowMap:i,depthTexture:r}}renderShadow(e){const{shadow:t,shadowMap:r,light:i}=this,{renderer:o,scene:s}=e,a=t.camera,c=t.matrix,l=o.coordinateSystem===Go,u=l?ew:nw,d=l?tw:rw;r.setSize(t.mapSize.width,t.mapSize.width);const f=o.autoClear,m=o.getClearColor(QC),x=o.getClearAlpha();o.autoClear=!1,o.setClearColor(t.clearColor,t.clearAlpha);for(let S=0;S<6;S++){o.setRenderTarget(r,S),o.clear();const p=i.distance||a.far;p!==a.far&&(a.far=p,a.updateProjectionMatrix()),mo.setFromMatrixPosition(i.matrixWorld),a.position.copy(mo),Ka.copy(a.position),Ka.add(u[S]),a.up.copy(d[S]),a.lookAt(Ka),a.updateMatrixWorld(),c.makeTranslation(-mo.x,-mo.y,-mo.z),Dd.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),t._frustum.setFromProjectionMatrix(Dd,a.coordinateSystem,a.reversedDepth);const h=s.name;s.name=`Point Light Shadow [ ${i.name||"ID: "+i.id} ] - Face ${S+1}`,o.render(s,a),s.name=h}o.autoClear=f,o.setClearColor(m,x)}}const Eg=(n,e)=>new ow(n,e);class sw extends El{static get type(){return"AnalyticLightNode"}constructor(e=null){super(),this.light=e,this.color=new vt,this.colorNode=e&&e.colorNode||Fe(this.color).setGroup(Ve),this.baseColorNode=null,this.shadowNode=null,this.shadowColorNode=null,this.isAnalyticLightNode=!0,this.updateType=ot.FRAME,e&&e.shadow&&(this._shadowDisposeListener=()=>{this.disposeShadow()},e.addEventListener("dispose",this._shadowDisposeListener))}dispose(){this._shadowDisposeListener&&this.light.removeEventListener("dispose",this._shadowDisposeListener),super.dispose()}disposeShadow(){this.shadowNode!==null&&(this.shadowNode.dispose(),this.shadowNode=null,this.shadowColorNode=null,this.colorNode=this.baseColorNode,this.baseColorNode=null,this.needsUpdate=!0)}getHash(){return this.light.uuid}getLightVector(e){return hg(this.light).sub(e.context.positionView||hn)}setupDirect(){}setupDirectRectArea(){}setupShadowNode(){return xg(this.light)}setupShadow(e){const{renderer:t}=e;if(t.shadowMap.enabled===!1)return;let r=this.shadowColorNode;if(r===null){const i=this.light.shadow.shadowNode;let o;i!==void 0?o=Oe(i):o=this.setupShadowNode(),this.shadowNode=o,this.shadowColorNode=r=this.colorNode.mul(o),this.baseColorNode=this.colorNode}e.context.getShadow&&(r=e.context.getShadow(this,e)),this.colorNode=r}setup(e){this.colorNode=this.baseColorNode||this.colorNode,this.light.castShadow?e.object.receiveShadow&&this.setupShadow(e):this.shadowNode!==null&&this.disposeShadow();const t=this.setupDirect(e),r=this.setupDirectRectArea(e);t&&e.lightsNode.setupDirectLight(e,this,t),r&&e.lightsNode.setupDirectRectAreaLight(e,this,r)}update(){const{light:e}=this;this.color.copy(e.color).multiplyScalar(e.intensity)}}const Ng=C(({lightDistance:n,cutoffDistance:e,decayExponent:t})=>{const r=n.pow(t).max(.01).reciprocal();return e.greaterThan(0).select(r.mul(n.div(e).pow4().oneMinus().clamp().pow2()),r)},{lightDistance:"float",cutoffDistance:"float",decayExponent:"float",return:"float"}),Ag=({color:n,lightVector:e,cutoffDistance:t,decayExponent:r})=>{const i=e.normalize(),o=e.length(),s=Ng({lightDistance:o,cutoffDistance:t,decayExponent:r}),a=n.mul(s);return{lightDirection:i,lightColor:a}};class BP extends sw{static get type(){return"PointLightNode"}constructor(e=null){super(e),this.cutoffDistanceNode=Fe(0).setGroup(Ve),this.decayExponentNode=Fe(2).setGroup(Ve)}update(e){const{light:t}=this;super.update(e),this.cutoffDistanceNode.value=t.distance,this.decayExponentNode.value=t.decay}setupShadowNode(){return Eg(this.light)}setupDirect(e){return Ag({color:this.colorNode,lightVector:this.getLightVector(e),cutoffDistance:this.cutoffDistanceNode,decayExponent:this.decayExponentNode})}}const aw=2.399963229728653,cw=(n,e)=>(n=T(n).clamp(),T(e).mul(n).mul(T(2).sub(n))),lw=C(({SAMPLES:n,sigma:e,direction:t,envMap:r})=>{const i=P(t).toVar(),o=xn(yt(i.z).lessThan(.999),P(0,0,1),P(1,0,0)),s=Gn(Cr(o,i)).toVar(),a=Cr(i,s).toVar(),c=ar(e.mul(3),Math.PI),l=Uc(c.mul(c).mul(-.5).div(e.mul(e))).oneMinus().toVar(),u=P(0).toVar(),d=T(0).toVar();return rt({start:A(0),end:n},({i:f})=>{const m=T(f).add(.5).div(T(n)),x=e.mul(Dn(ta(m.mul(l).oneMinus()).mul(-2))).toVar(),S=T(f).mul(aw).toVar(),p=s.mul(Rn(S)).add(a.mul(Zt(S))),h=i.mul(Rn(x)).add(p.mul(Zt(x))),E=Zt(x).div(x).toVar();u.addAssign(r.sample(h).level(0).rgb.mul(E)),d.addAssign(E)}),Ce(u.div(d),1)}),uw=C(([n])=>{const e=B(n).toVar();return e.assign(e.shiftLeft(B(16)).bitOr(e.shiftRight(B(16)))),e.assign(e.bitAnd(B(1431655765)).shiftLeft(B(1)).bitOr(e.bitAnd(B(2863311530)).shiftRight(B(1)))),e.assign(e.bitAnd(B(858993459)).shiftLeft(B(2)).bitOr(e.bitAnd(B(3435973836)).shiftRight(B(2)))),e.assign(e.bitAnd(B(252645135)).shiftLeft(B(4)).bitOr(e.bitAnd(B(4042322160)).shiftRight(B(4)))),e.assign(e.bitAnd(B(16711935)).shiftLeft(B(8)).bitOr(e.bitAnd(B(4278255360)).shiftRight(B(8)))),T(e).mul(23283064365386963e-26)}),dw=C(([n,e])=>he(T(n).div(T(e)),uw(n))),fw=C(({roughness:n,lodBias:e,envMap:t,direction:r,GGX_SAMPLES:i})=>{const o=P(r).toVar(),s=P(0).toVar();return ze(n.lessThan(.001),()=>{s.assign(t.sample(o).level(0).rgb)}).Else(()=>{const a=n.mul(n).toConst(),c=a.mul(a).toConst(),l=xn(yt(o.z).lessThan(.999),P(0,0,1),P(1,0,0)),u=Gn(Cr(l,o)).toVar(),d=Cr(o,u).toVar(),f=T(0).toVar();rt({start:B(0),end:i},({i:m})=>{const x=dw(m,i),S=T(1).div(x.x.oneMinus().add(c.mul(x.x))).toConst(),p=x.x.oneMinus().sub(c.mul(x.x)).mul(S).toConst();ze(p.greaterThan(0),()=>{const h=x.y.mul(2*Math.PI).toConst(),E=a.mul(2).mul(Dn(x.x.mul(x.x.oneMinus()))).mul(S).toConst(),w=o.mul(p).add(u.mul(Rn(h)).add(d.mul(Zt(h))).mul(E)).toConst(),y=c.mul(S),D=$t(zr(y).add(e),0);s.addAssign(t.sample(w).level(D).rgb.mul(p)),f.addAssign(p)})}),s.divAssign(f)}),Ce(s,1)}),pw=C(({roughness:n,sourceLod:e,sourceSize:t,envMap:r,direction:i})=>{const o=P(i).toVar(),s=n.mul(n).toConst(),a=s.mul(s).toConst(),c=T(2).div(T(t)).toConst(),l=P(0).toVar(),u=T(0).toVar();return rt({start:A(0),end:A(3),name:"face"},({face:d})=>{rt({start:A(0),end:t,name:"y"},({y:f})=>{rt({start:A(0),end:t,name:"x"},({x:m})=>{const x=he(m,f).add(.5).mul(c).sub(1).toConst(),S=xn(d.equal(0),P(1,x),xn(d.equal(1),P(x.x,1,x.y),P(x,1))).toVar(),p=na(In(x,x).add(1)).toConst(),h=In(o,S).toVar();S.mulAssign(xn(h.lessThan(0),-1,1)),h.assign(yt(h).mul(p));const E=a.add(1).add(a.sub(1).mul(h)),w=h.mul(p).mul(p).mul(p).div(E.mul(E)).toConst();l.addAssign(r.sample(S).level(e).rgb.mul(w)),u.addAssign(w)})})}),Ce(l.div(u),1)});class hw extends Bo{constructor(e=1,t={}){super(e,e,t),this.isCubeRenderTarget=!0;const r={width:e,height:e,depth:1},i=[r,r,r,r,r,r];this.texture=new Vo(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){const r=t.minFilter,i=t.generateMipmaps;t.generateMipmaps=!0,this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const o=new Fo(5,5,5),s=Wi(ci),a=new bi;a.colorNode=Vt(t,s,0),a.side=cn,a.blending=Mr;const c=new yr(o,a),l=new cv;l.add(c),t.minFilter===Sr&&(t.minFilter=vn);const u=new Zi(1,10,this),d=e.getMRT();return e.setMRT(null),u.update(e,l),e.setMRT(d),t.minFilter=r,t.generateMipmaps=i,c.geometry.dispose(),c.material.dispose(),this}clear(e,t=!0,r=!0,i=!0){const o=e.getRenderTarget();for(let s=0;s<6;s++)e.setRenderTarget(this,s),e.clear(t,r,i);e.setRenderTarget(o)}}const Ud=256,mw=3,gw=20,yg=256,Rg=16,_w=3,vw=new Ae,xw=new vt,vo=new WeakMap;class Fl{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Zi(1,10,null),this._boxMesh=new yr(new Fo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,r=.1,i=100,o={}){const{size:s=256,position:a=vw,renderTarget:c=null}=o,l=this._renderer;if(this._setSize(s),l.hasInitialized()===!1)throw new Error('THREE.PMREMGenerator: .fromScene() called before the backend is initialized. Use "await renderer.init();" before using this method.');const u=c||this._allocateTarget(),d=this._getSourceTarget(!0);t>0&&(d.texture.mipmapsAutoUpdate=!1);const f=l.autoClear,m=l.autoClearColor,x=l.autoClearDepth,S=l.autoClearStencil,p=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,p===null&&(e.background=l.getClearColor(xw));const h=new Zi(r,i,d);return h.position.copy(a),h.update(l,e),l.autoClear=f,l.autoClearColor=m,l.autoClearDepth=x,l.autoClearStencil=S,e.background=p,t>0&&(d.texture.mipmapsAutoUpdate=!0,this._blur(u,t)),this._applyPMREM(u),u}async fromSceneAsync(e,t=0,r=.1,i=100,o={}){return wn('PMREMGenerator: ".fromSceneAsync()" is deprecated. Use "await renderer.init()" instead.'),await this._renderer.init(),this.fromScene(e,t,r,i,o)}fromEquirectangular(e,t=null){if(this._renderer.hasInitialized()===!1)throw new Error('THREE.PMREMGenerator: .fromEquirectangular() called before the backend is initialized. Use "await renderer.init();" before using this method.');return this._fromTexture(e,t)}async fromEquirectangularAsync(e,t=null){return wn('PMREMGenerator: ".fromEquirectangularAsync()" is deprecated. Use "await renderer.init()" instead.'),await this._renderer.init(),this._fromTexture(e,t)}fromCubemap(e,t=null){if(this._renderer.hasInitialized()===!1)throw new Error('THREE.PMREMGenerator: .fromCubemap() called before the backend is initialized. Use "await renderer.init();" before using this method.');return this._fromTexture(e,t)}async fromCubemapAsync(e,t=null){return wn('PMREMGenerator: ".fromCubemapAsync()" is deprecated. Use "await renderer.init()" instead.'),await this._renderer.init(),this._fromTexture(e,t)}async compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fd(),await this._compileMaterial(this._cubemapMaterial))}async compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Vd(),await this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ud,pf(e))}_fromTexture(e,t){e.mapping===Ni||e.mapping===ni?this._setSize(e.image.length===0?Ud:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const r=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(r),r}_allocateTarget(){const e=this._cubeSize,t=Od(e,!1,!1),r=Math.log2(e)-mw;for(let i=0;i<=r;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,r=this._sourceTarget;return(r===null||r.width!==t||e&&r.depthBuffer===!1)&&(r!==null&&r.dispose(),this._sourceTarget=Od(t,!0,e)),this._sourceTarget}async _compileMaterial(e){this._boxMesh.material=e,await this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,r){const i=this._boxMesh,o=this._cubeCamera;i.material=r,o.renderTarget=e,o.activeMipmapLevel=t,o.update(this._renderer,i)}_textureToCubemap(e){let t;e.mapping===Ni||e.mapping===ni?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fd()),t=this._cubemapMaterial):(this._equirectMaterial===null&&(this._equirectMaterial=Vd()),t=this._equirectMaterial),vo.get(t).envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Tw(),this._integrationMaterial=Mw());const t=this._cubeSize,r=e.texture.mipmaps.length-1,i=vo.get(this._ggxMaterial);i.envMap.value=this._sourceTarget.texture;const o=vo.get(this._integrationMaterial);o.envMap.value=this._sourceTarget.texture,o.sourceLod.value=Math.log2(t/Rg);for(let s=0;s<=r;s++){const a=Fl.lodToRoughness(s,r);if(s>r-_w)o.roughness.value=a,this._renderCube(e,s,this._integrationMaterial);else{const c=a>0?Math.log2(t)+.5*Math.log2(6/(yg*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=c,this._renderCube(e,s,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Sw());const r=this._blurMaterial,i=vo.get(r),o=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=o.texture,this._renderCube(e,0,r),i.envMap.value=e.texture,this._renderCube(o,0,r)}}function Od(n,e,t){return new hw(n,{minFilter:Sr,generateMipmaps:e,type:sn,colorSpace:Hs,depthBuffer:t})}function Zo(n,e,t){const r=new bi;return r.name=`PMREM_${n}`,r.fragmentNode=t,r.side=cn,r.blending=Mr,r.depthTest=!1,r.depthWrite=!1,vo.set(r,e),r}function Sw(){const n={envMap:Zn(),sigma:Fe(0)};return Zo("blur",n,lw({...n,direction:ci,SAMPLES:A(gw)}))}function Tw(){const n={envMap:Zn(),roughness:Fe(0),lodBias:Fe(0)};return Zo("ggx",n,fw({...n,direction:ci,GGX_SAMPLES:B(yg)}))}function Mw(){const n={envMap:Zn(),roughness:Fe(0),sourceLod:Fe(0),sourceSize:Fe(Rg,"int")};return Zo("integration",n,pw({...n,direction:ci}))}function Fd(){const n={envMap:Zn()};return Zo("cubemap",n,n.envMap.sample(ci))}function Vd(){const n={envMap:Vt()},e=C(()=>{const t=ci,r=t.dFdx().mul(.25).toConst(),i=t.dFdy().mul(.25).toConst(),o=n.envMap.sample(Wi(t.sub(r).sub(i).normalize())).level(0).rgb.add(n.envMap.sample(Wi(t.add(r).sub(i).normalize())).level(0).rgb).add(n.envMap.sample(Wi(t.sub(r).add(i).normalize())).level(0).rgb).add(n.envMap.sample(Wi(t.add(r).add(i).normalize())).level(0).rgb);return Ce(o.mul(.25),1)})();return Zo("equirect",n,e)}const Bd=new WeakMap;function Ew(n,e,t){const r=Nw(e);let i=r.get(n);if((i!==void 0?i.texture.pmremVersion:-1)!==n.pmremVersion){const s=n.image;if(n.isCubeTexture)if(yw(s))i=t.fromCubemap(n,i);else return null;else if(Rw(s))i=t.fromEquirectangular(n,i);else return null;if(i.texture.pmremVersion=n.pmremVersion,r.has(n)===!1){const a=()=>{n.removeEventListener("dispose",a);const c=r.get(n);c!==void 0&&(c.texture.pmremVersion=-1,c.dispose(),r.delete(n))};n.addEventListener("dispose",a)}r.set(n,i)}return i.texture}function Nw(n){let e=Bd.get(n);return e===void 0&&(e=new WeakMap,Bd.set(n,e)),e}class Aw extends le{static get type(){return"PMREMNode"}constructor(e,t=null,r=null){super("vec3"),this._value=e,this._pmrem=null,this.uvNode=t,this.levelNode=r,this._generator=null;const i=new Vo;i.isRenderTargetTexture=!0,this._texture=Zn(i),this._maxLod=Fe(0),this._size=Fe(0),this.updateBeforeType=ot.RENDER}set value(e){this._value=e,this._pmrem=null}get value(){return this._value}updateFromTexture(e){const t=e.isCompressedCubeTexture?e.image[0].mipmaps:e.mipmaps;this._texture.value=e,this._maxLod.value=t.length-1,this._size.value=t[0].width}updateBefore(e){let t=this._pmrem;const r=t?t.pmremVersion:-1,i=this._value;r!==i.pmremVersion&&(i.isPMREMTexture===!0?t=i:(this._generator===null&&(this._generator=new Fl(e.renderer)),t=Ew(i,e.renderer,this._generator)),t!==null&&(this._pmrem=t,this.updateFromTexture(t)))}setup(e){this.updateBefore(e);let t=this.uvNode;t===null&&e.context.getUV&&(t=e.context.getUV(this,e));let r=this.levelNode;return r===null&&e.context.getTextureLevel&&(r=e.context.getTextureLevel(this)),this._texture.sample(am.mul(t)).level(cw(r,this._maxLod)).rgb}dispose(){super.dispose(),this._generator!==null&&this._generator.dispose()}}function yw(n){if(n==null)return!1;let e=0;const t=6;for(let r=0;r<t;r++)n[r]!==void 0&&e++;return e===t}function Rw(n){return n==null?!1:n.height>0}const bw=Je(Aw).setParameterLength(1,3),Cw=C(([n=ft()])=>{const e=n.mul(2),t=e.x.floor(),r=e.y.floor();return t.add(r).mod(2).sign()},{coord:"vec2",return:"float"}),ww=C(([n=ft()],{renderer:e,material:t})=>{const r=kc(n.mul(2).sub(1));let i;if(t.alphaToCoverage&&e.currentSamples>0){const o=T(r.fwidth()).toVar();i=oi(o.oneMinus(),o.add(1),r).oneMinus()}else i=xn(r.greaterThan(1),0,1);return i}),Us=(n,e=0)=>{n=he(n),e=T(e);const t=Ie(e,Math.PI/180),r=Zt(t),i=Rn(t),o=n.x,s=n.y;return he(mt(Ie(i,o),Ie(r,s)),Ze(Ie(i,s),Ie(r,o)))},bg=(n,e=0,t=P(0,1,0))=>{n=P(n),e=T(e),t=P(t);const r=Gn(t),i=Ie(e,Math.PI/180),o=Zt(i),s=Rn(i),a=Ze(1,s);return n.mul(s).add(n.cross(r).mul(o)).add(r.mul(r.dot(n).mul(a)))},No=C(([n,e,t])=>{const r=T(t).toVar(),i=T(e).toVar(),o=Qn(n).toVar();return xn(o,i,r).uniformFlow()},{b:"bool",t:"float",f:"float",return:"float"}),Os=C(([n,e])=>{const t=Qn(e).toVar(),r=T(n).toVar();return xn(t,r.negate(),r).uniformFlow()},{val:"float",b:"bool",return:"float"}),an=C(([n])=>{const e=T(n).toVar();return A(pn(e))},{x:"float",return:"int"}),Mt=C(([n,e])=>{const t=T(n).toVar();return e.assign(an(t)),t.sub(T(e))}),Cg=(n,e,t,r,i,o)=>{const s=T(Ze(1,i)).toVar();return Ze(1,o).mul(n.mul(s).add(e.mul(i))).add(o.mul(t.mul(s).add(r.mul(i))))},wg=(n,e,t,r,i,o,s,a,c,l,u)=>{const d=T(Ze(1,c)).toVar(),f=T(Ze(1,l)).toVar();return T(Ze(1,u)).toVar().mul(f.mul(n.mul(d).add(e.mul(c))).add(l.mul(t.mul(d).add(r.mul(c))))).add(u.mul(f.mul(i.mul(d).add(o.mul(c))).add(l.mul(s.mul(d).add(a.mul(c))))))},Lw=C(([n,e,t,r,i,o])=>{const s=T(o).toVar(),a=T(i).toVar(),c=T(r).toVar(),l=T(t).toVar(),u=T(e).toVar(),d=T(n).toVar();return Cg(d,u,l,c,a,s)},{v0:"float",v1:"float",v2:"float",v3:"float",s:"float",t:"float",return:"float"}),Pw=C(([n,e,t,r,i,o])=>{const s=T(o).toVar(),a=T(i).toVar(),c=P(r).toVar(),l=P(t).toVar(),u=P(e).toVar(),d=P(n).toVar();return Cg(d,u,l,c,a,s)},{v0:"vec3",v1:"vec3",v2:"vec3",v3:"vec3",s:"float",t:"float",return:"vec3"}),Lg=ln([Lw,Pw]),Iw=C(([n,e,t,r,i,o,s,a,c,l,u])=>{const d=T(u).toVar(),f=T(l).toVar(),m=T(c).toVar(),x=T(a).toVar(),S=T(s).toVar(),p=T(o).toVar(),h=T(i).toVar(),E=T(r).toVar(),w=T(t).toVar(),y=T(e).toVar(),D=T(n).toVar();return wg(D,y,w,E,h,p,S,x,m,f,d)},{v0:"float",v1:"float",v2:"float",v3:"float",v4:"float",v5:"float",v6:"float",v7:"float",s:"float",t:"float",r:"float",return:"float"}),Dw=C(([n,e,t,r,i,o,s,a,c,l,u])=>{const d=T(u).toVar(),f=T(l).toVar(),m=T(c).toVar(),x=P(a).toVar(),S=P(s).toVar(),p=P(o).toVar(),h=P(i).toVar(),E=P(r).toVar(),w=P(t).toVar(),y=P(e).toVar(),D=P(n).toVar();return wg(D,y,w,E,h,p,S,x,m,f,d)},{v0:"vec3",v1:"vec3",v2:"vec3",v3:"vec3",v4:"vec3",v5:"vec3",v6:"vec3",v7:"vec3",s:"float",t:"float",r:"float",return:"vec3"}),Pg=ln([Iw,Dw]),Uw=C(([n,e,t])=>{const r=T(t).toVar(),i=T(e).toVar(),o=B(n).toVar(),s=B(o.bitAnd(B(7))).toVar(),a=T(No(s.lessThan(B(4)),i,r)).toVar(),c=T(Ie(2,No(s.lessThan(B(4)),r,i))).toVar();return Os(a,Qn(s.bitAnd(B(1)))).add(Os(c,Qn(s.bitAnd(B(2)))))},{hash:"uint",x:"float",y:"float",return:"float"}),Ow=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=T(e).toVar(),a=B(n).toVar(),c=B(a.bitAnd(B(15))).toVar(),l=T(No(c.lessThan(B(8)),s,o)).toVar(),u=T(No(c.lessThan(B(4)),o,No(c.equal(B(12)).or(c.equal(B(14))),s,i))).toVar();return Os(l,Qn(c.bitAnd(B(1)))).add(Os(u,Qn(c.bitAnd(B(2)))))},{hash:"uint",x:"float",y:"float",z:"float",return:"float"}),on=ln([Uw,Ow]),Fw=C(([n,e,t])=>{const r=T(t).toVar(),i=T(e).toVar(),o=Bn(n).toVar();return P(on(o.x,i,r),on(o.y,i,r),on(o.z,i,r))},{hash:"uvec3",x:"float",y:"float",return:"vec3"}),Vw=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=T(e).toVar(),a=Bn(n).toVar();return P(on(a.x,s,o,i),on(a.y,s,o,i),on(a.z,s,o,i))},{hash:"uvec3",x:"float",y:"float",z:"float",return:"vec3"}),Xn=ln([Fw,Vw]),Bw=C(([n])=>{const e=T(n).toVar();return Ie(.6616,e)},{v:"float",return:"float"}),Gw=C(([n])=>{const e=T(n).toVar();return Ie(.982,e)},{v:"float",return:"float"}),Hw=C(([n])=>{const e=P(n).toVar();return Ie(.6616,e)},{v:"vec3",return:"vec3"}),Ig=ln([Bw,Hw]),zw=C(([n])=>{const e=P(n).toVar();return Ie(.982,e)},{v:"vec3",return:"vec3"}),Dg=ln([Gw,zw]),On=C(([n,e])=>{const t=A(e).toVar(),r=B(n).toVar();return r.shiftLeft(t).bitOr(r.shiftRight(A(32).sub(t)))},{x:"uint",k:"int",return:"uint"}),Jo=C(([n,e,t])=>(n=B(n).toVar(),e=B(e).toVar(),t=B(t).toVar(),n.subAssign(t),n.bitXorAssign(On(t,A(4))),t.addAssign(e),e.subAssign(n),e.bitXorAssign(On(n,A(6))),n.addAssign(t),t.subAssign(e),t.bitXorAssign(On(e,A(8))),e.addAssign(n),n.subAssign(t),n.bitXorAssign(On(t,A(16))),t.addAssign(e),e.subAssign(n),e.bitXorAssign(On(n,A(19))),n.addAssign(t),t.subAssign(e),t.bitXorAssign(On(e,A(4))),e.addAssign(n),Bn(n,e,t)),{a:"uint",b:"uint",c:"uint",return:"uvec3"}),Ln=C(([n,e,t])=>{const r=B(t).toVar(),i=B(e).toVar(),o=B(n).toVar();return r.bitXorAssign(i),r.subAssign(On(i,A(14))),o.bitXorAssign(r),o.subAssign(On(r,A(11))),i.bitXorAssign(o),i.subAssign(On(o,A(25))),r.bitXorAssign(i),r.subAssign(On(i,A(16))),o.bitXorAssign(r),o.subAssign(On(r,A(4))),i.bitXorAssign(o),i.subAssign(On(o,A(14))),r.bitXorAssign(i),r.subAssign(On(i,A(24))),r},{a:"uint",b:"uint",c:"uint",return:"uint"}),Jt=C(([n])=>{const e=B(n).toVar();return T(e).div(T(B(4294967295)))},{bits:"uint",return:"float"}),Ar=C(([n])=>{const e=T(n).toVar();return e.mul(e).mul(e).mul(e.mul(e.mul(6).sub(15)).add(10))},{t:"float",return:"float"}),kw=C(([n])=>{const e=A(n).toVar(),t=B(B(1)).toVar(),r=B(B(3735928559).add(t.shiftLeft(B(2))).add(B(13))).toVar();return Ln(r.add(B(e)),r,r)},{x:"int",return:"uint"}),Ww=C(([n,e])=>{const t=A(e).toVar(),r=A(n).toVar(),i=B(B(2)).toVar(),o=B().toVar(),s=B().toVar(),a=B().toVar();return o.assign(s.assign(a.assign(B(3735928559).add(i.shiftLeft(B(2))).add(B(13))))),o.addAssign(B(r)),s.addAssign(B(t)),Ln(o,s,a)},{x:"int",y:"int",return:"uint"}),Xw=C(([n,e,t])=>{const r=A(t).toVar(),i=A(e).toVar(),o=A(n).toVar(),s=B(B(3)).toVar(),a=B().toVar(),c=B().toVar(),l=B().toVar();return a.assign(c.assign(l.assign(B(3735928559).add(s.shiftLeft(B(2))).add(B(13))))),a.addAssign(B(o)),c.addAssign(B(i)),l.addAssign(B(r)),Ln(a,c,l)},{x:"int",y:"int",z:"int",return:"uint"}),qw=C(([n,e,t,r])=>{const i=A(r).toVar(),o=A(t).toVar(),s=A(e).toVar(),a=A(n).toVar(),c=B(B(4)).toVar(),l=B().toVar(),u=B().toVar(),d=B().toVar();l.assign(u.assign(d.assign(B(3735928559).add(c.shiftLeft(B(2))).add(B(13))))),l.addAssign(B(a)),u.addAssign(B(s)),d.addAssign(B(o));const f=Bn(Jo(l,u,d)).toVar();return l.assign(f.x),u.assign(f.y),d.assign(f.z),l.addAssign(B(i)),Ln(l,u,d)},{x:"int",y:"int",z:"int",xx:"int",return:"uint"}),$w=C(([n,e,t,r,i])=>{const o=A(i).toVar(),s=A(r).toVar(),a=A(t).toVar(),c=A(e).toVar(),l=A(n).toVar(),u=B(B(5)).toVar(),d=B().toVar(),f=B().toVar(),m=B().toVar();d.assign(f.assign(m.assign(B(3735928559).add(u.shiftLeft(B(2))).add(B(13))))),d.addAssign(B(l)),f.addAssign(B(c)),m.addAssign(B(a));const x=Bn(Jo(d,f,m)).toVar();return d.assign(x.x),f.assign(x.y),m.assign(x.z),d.addAssign(B(s)),f.addAssign(B(o)),Ln(d,f,m)},{x:"int",y:"int",z:"int",xx:"int",yy:"int",return:"uint"}),It=ln([kw,Ww,Xw,qw,$w]),Kw=C(([n,e])=>{const t=A(e).toVar(),r=A(n).toVar(),i=B(It(r,t)).toVar(),o=Bn().toVar();return o.x.assign(i.bitAnd(A(255))),o.y.assign(i.shiftRight(A(8)).bitAnd(A(255))),o.z.assign(i.shiftRight(A(16)).bitAnd(A(255))),o},{x:"int",y:"int",return:"uvec3"}),Yw=C(([n,e,t])=>{const r=A(t).toVar(),i=A(e).toVar(),o=A(n).toVar(),s=B(It(o,i,r)).toVar(),a=Bn().toVar();return a.x.assign(s.bitAnd(A(255))),a.y.assign(s.shiftRight(A(8)).bitAnd(A(255))),a.z.assign(s.shiftRight(A(16)).bitAnd(A(255))),a},{x:"int",y:"int",z:"int",return:"uvec3"}),qn=ln([Kw,Yw]),jw=C(([n])=>{const e=he(n).toVar(),t=A().toVar(),r=A().toVar(),i=T(Mt(e.x,t)).toVar(),o=T(Mt(e.y,r)).toVar(),s=T(Ar(i)).toVar(),a=T(Ar(o)).toVar(),c=T(Lg(on(It(t,r),i,o),on(It(t.add(A(1)),r),i.sub(1),o),on(It(t,r.add(A(1))),i,o.sub(1)),on(It(t.add(A(1)),r.add(A(1))),i.sub(1),o.sub(1)),s,a)).toVar();return Ig(c)},{p:"vec2",return:"float"}),Zw=C(([n])=>{const e=P(n).toVar(),t=A().toVar(),r=A().toVar(),i=A().toVar(),o=T(Mt(e.x,t)).toVar(),s=T(Mt(e.y,r)).toVar(),a=T(Mt(e.z,i)).toVar(),c=T(Ar(o)).toVar(),l=T(Ar(s)).toVar(),u=T(Ar(a)).toVar(),d=T(Pg(on(It(t,r,i),o,s,a),on(It(t.add(A(1)),r,i),o.sub(1),s,a),on(It(t,r.add(A(1)),i),o,s.sub(1),a),on(It(t.add(A(1)),r.add(A(1)),i),o.sub(1),s.sub(1),a),on(It(t,r,i.add(A(1))),o,s,a.sub(1)),on(It(t.add(A(1)),r,i.add(A(1))),o.sub(1),s,a.sub(1)),on(It(t,r.add(A(1)),i.add(A(1))),o,s.sub(1),a.sub(1)),on(It(t.add(A(1)),r.add(A(1)),i.add(A(1))),o.sub(1),s.sub(1),a.sub(1)),c,l,u)).toVar();return Dg(d)},{p:"vec3",return:"float"}),so=ln([jw,Zw]),Jw=C(([n])=>{const e=he(n).toVar(),t=A().toVar(),r=A().toVar(),i=T(Mt(e.x,t)).toVar(),o=T(Mt(e.y,r)).toVar(),s=T(Ar(i)).toVar(),a=T(Ar(o)).toVar(),c=P(Lg(Xn(qn(t,r),i,o),Xn(qn(t.add(A(1)),r),i.sub(1),o),Xn(qn(t,r.add(A(1))),i,o.sub(1)),Xn(qn(t.add(A(1)),r.add(A(1))),i.sub(1),o.sub(1)),s,a)).toVar();return Ig(c)},{p:"vec2",return:"vec3"}),Qw=C(([n])=>{const e=P(n).toVar(),t=A().toVar(),r=A().toVar(),i=A().toVar(),o=T(Mt(e.x,t)).toVar(),s=T(Mt(e.y,r)).toVar(),a=T(Mt(e.z,i)).toVar(),c=T(Ar(o)).toVar(),l=T(Ar(s)).toVar(),u=T(Ar(a)).toVar(),d=P(Pg(Xn(qn(t,r,i),o,s,a),Xn(qn(t.add(A(1)),r,i),o.sub(1),s,a),Xn(qn(t,r.add(A(1)),i),o,s.sub(1),a),Xn(qn(t.add(A(1)),r.add(A(1)),i),o.sub(1),s.sub(1),a),Xn(qn(t,r,i.add(A(1))),o,s,a.sub(1)),Xn(qn(t.add(A(1)),r,i.add(A(1))),o.sub(1),s,a.sub(1)),Xn(qn(t,r.add(A(1)),i.add(A(1))),o,s.sub(1),a.sub(1)),Xn(qn(t.add(A(1)),r.add(A(1)),i.add(A(1))),o.sub(1),s.sub(1),a.sub(1)),c,l,u)).toVar();return Dg(d)},{p:"vec3",return:"vec3"}),_a=ln([Jw,Qw]),eL=C(([n])=>{const e=T(n).toVar(),t=A(an(e)).toVar();return Jt(It(t))},{p:"float",return:"float"}),tL=C(([n])=>{const e=he(n).toVar(),t=A(an(e.x)).toVar(),r=A(an(e.y)).toVar();return Jt(It(t,r))},{p:"vec2",return:"float"}),nL=C(([n])=>{const e=P(n).toVar(),t=A(an(e.x)).toVar(),r=A(an(e.y)).toVar(),i=A(an(e.z)).toVar();return Jt(It(t,r,i))},{p:"vec3",return:"float"}),rL=C(([n])=>{const e=Ce(n).toVar(),t=A(an(e.x)).toVar(),r=A(an(e.y)).toVar(),i=A(an(e.z)).toVar(),o=A(an(e.w)).toVar();return Jt(It(t,r,i,o))},{p:"vec4",return:"float"}),Mi=ln([eL,tL,nL,rL]),iL=C(([n])=>{const e=T(n).toVar(),t=A(an(e)).toVar();return P(Jt(It(t,A(0))),Jt(It(t,A(1))),Jt(It(t,A(2))))},{p:"float",return:"vec3"}),oL=C(([n])=>{const e=he(n).toVar(),t=A(an(e.x)).toVar(),r=A(an(e.y)).toVar();return P(Jt(It(t,r,A(0))),Jt(It(t,r,A(1))),Jt(It(t,r,A(2))))},{p:"vec2",return:"vec3"}),sL=C(([n])=>{const e=P(n).toVar(),t=A(pn(e.x)).toVar(),r=A(pn(e.y)).toVar(),i=A(pn(e.z)).toVar(),o=B(3735928588).toVar(),s=B().toVar(),a=B().toVar(),c=B().toVar();s.assign(a.assign(c.assign(o))),s.addAssign(B(t)),a.addAssign(B(r)),c.addAssign(B(i));const l=Bn(Jo(s,a,c)).toVar(),u=Ln(l.x,l.y,l.z),d=Ln(mt(l.x,B(1)),l.y,l.z),f=Ln(mt(l.x,B(2)),l.y,l.z);return P(Jt(u),Jt(d),Jt(f))},{p:"vec3",return:"vec3"}),aL=C(([n])=>{const e=Ce(n).toVar(),t=A(an(e.x)).toVar(),r=A(an(e.y)).toVar(),i=A(an(e.z)).toVar(),o=A(an(e.w)).toVar(),s=B(3735928592).toVar(),a=B().toVar(),c=B().toVar(),l=B().toVar();a.assign(c.assign(l.assign(s))),a.addAssign(B(t)),c.addAssign(B(r)),l.addAssign(B(i));const u=Bn(Jo(a,c,l)).toVar();return a.assign(u.x),c.assign(u.y),l.assign(u.z),a.addAssign(B(o)),P(Jt(Ln(a,c,l)),Jt(Ln(a,mt(c,B(1)),l)),Jt(Ln(a,mt(c,B(2)),l)))},{p:"vec4",return:"vec3"}),Fs=ln([iL,oL,sL,aL]),Vs=C(([n])=>{const e=P(n).toVar(),t=A(pn(e.x)).toVar(),r=A(pn(e.y)).toVar(),i=A(pn(e.z)).toVar(),o=B(3735928588).toVar(),s=B().toVar(),a=B().toVar(),c=B().toVar();s.assign(a.assign(c.assign(o))),s.addAssign(B(t)),a.addAssign(B(r)),c.addAssign(B(i));const l=Bn(Jo(s,a,c)).toVar(),u=Ln(l.x,l.y,l.z),d=Ln(mt(l.x,B(1)),l.y,l.z),f=Ln(mt(l.x,B(2)),l.y,l.z);return P(Jt(u),Jt(d),Jt(f))},{position:"vec3",return:"vec3"}),cL=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=A(e).toVar(),a=he(n).toVar(),c=T(0).toVar(),l=T(1).toVar();return rt(s,()=>{c.addAssign(l.mul(so(a))),l.mulAssign(i),a.mulAssign(o)}),c},{p:"vec2",octaves:"int",lacunarity:"float",diminish:"float",return:"float"}),eo=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=A(e).toVar(),a=P(n).toVar(),c=T(0).toVar(),l=T(1).toVar();return rt(s,()=>{c.addAssign(l.mul(so(a))),l.mulAssign(i),a.mulAssign(o)}),c},{p:"vec3",octaves:"int",lacunarity:"float",diminish:"float",return:"float"}),Ug=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=A(e).toVar(),a=P(n).toVar(),c=P(0).toVar(),l=T(1).toVar();return rt(s,()=>{c.addAssign(l.mul(_a(a))),l.mulAssign(i),a.mulAssign(o)}),c},{p:"vec3",octaves:"int",lacunarity:"float",diminish:"float",return:"vec3"}),lL=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=A(e).toVar(),a=P(n).toVar();return he(eo(a,s,o,i),eo(a.add(P(A(19),A(193),A(17))),s,o,i))},{p:"vec3",octaves:"int",lacunarity:"float",diminish:"float",return:"vec2"}),uL=C(([n,e,t,r])=>{const i=T(r).toVar(),o=T(t).toVar(),s=A(e).toVar(),a=P(n).toVar(),c=P(Ug(a,s,o,i)).toVar(),l=T(eo(a.add(P(A(19),A(193),A(17))),s,o,i)).toVar();return Ce(c,l)},{p:"vec3",octaves:"int",lacunarity:"float",diminish:"float",return:"vec4"}),dL=C(([n,e,t,r,i,o,s])=>{const a=A(s).toVar(),c=T(o).toVar(),l=A(i).toVar(),u=A(r).toVar(),d=A(t).toVar(),f=A(e).toVar(),m=he(n).toVar(),x=P(Fs(he(f.add(u),d.add(l)))).toVar(),S=he(x.x,x.y).toVar();S.subAssign(.5),S.mulAssign(c),S.addAssign(.5);const p=he(he(T(f),T(d)).add(S)).toVar(),h=he(p.sub(m)).toVar();return ze(a.equal(A(2)),()=>yt(h.x).add(yt(h.y))),ze(a.equal(A(3)),()=>$t(yt(h.x),yt(h.y))),In(h,h)},{p:"vec2",x:"int",y:"int",xoff:"int",yoff:"int",jitter:"float",metric:"int",return:"float"}),fL=C(([n,e,t,r,i,o,s,a,c])=>{const l=A(c).toVar(),u=T(a).toVar(),d=A(s).toVar(),f=A(o).toVar(),m=A(i).toVar(),x=A(r).toVar(),S=A(t).toVar(),p=A(e).toVar(),h=P(n).toVar(),E=P(Vs(P(p.add(m),S.add(f),x.add(d)))).toVar();E.subAssign(.5),E.mulAssign(u),E.addAssign(.5);const w=P(P(T(p),T(S),T(x)).add(E)).toVar(),y=P(w.sub(h)).toVar();return ze(l.equal(A(2)),()=>yt(y.x).add(yt(y.y)).add(yt(y.z))),ze(l.equal(A(3)),()=>$t(yt(y.x),yt(y.y),yt(y.z))),In(y,y)},{p:"vec3",x:"int",y:"int",z:"int",xoff:"int",yoff:"int",zoff:"int",jitter:"float",metric:"int",return:"float"}),Di=ln([dL,fL]),Og=(n,e=1,t=0)=>so(n).mul(e).add(t),Fg=C(([n,e,t])=>{const r=P(n).toVar(),i=T(e).toVar(),o=A(t).toVar(),s=A().toVar(),a=A().toVar(),c=A().toVar(),l=P(Mt(r.x,s),Mt(r.y,a),Mt(r.z,c)).toVar(),u=T(1e6).toVar(),d=P(0,0,0).toVar();return rt({start:-1,end:A(1),name:"x",condition:"<="},({x:f})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:m})=>{rt({start:-1,end:A(1),name:"z",condition:"<="},({z:x})=>{const S=T(Di(l,f,m,x,s,a,c,i,A(0))).toVar(),p=P(Vs(P(s.add(f),a.add(m),c.add(x)))).toVar();p.subAssign(.5),p.mulAssign(i),p.addAssign(.5);const h=P(P(T(f),T(m),T(x)).add(p).sub(l)).toVar();ze(S.lessThan(u),()=>{u.assign(S),d.assign(h)})})})}),ze(o.equal(A(1)),()=>{u.assign(Mi(d.add(r)))}).Else(()=>{u.assign(Dn(u))}),u},{position:"vec3",jitter:"float",style:"int",return:"float"}),Vg=C(([n,e,t])=>{const r=he(n).toVar(),i=T(e).toVar(),o=A(t).toVar(),s=pn(r).toVar(),a=he(sr(r.x),sr(r.y)).toVar(),c=T(1e6).toVar(),l=he(0,0).toVar();return rt({start:-1,end:A(1),name:"x",condition:"<="},({x:u})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:d})=>{const f=he(T(u),T(d)).toVar(),m=he(f.x.add(s.x),f.y.add(s.y)).toVar(),x=he(Mi(P(m.x,m.y,0)),Mi(P(m.x,m.y,1))).toVar();x.subAssign(.5),x.mulAssign(i),x.addAssign(.5);const S=he(f.add(x).sub(a)).toVar(),p=In(S,S).toVar();ze(p.lessThan(c),()=>{c.assign(p),l.assign(S)})})}),ze(o.equal(A(1)),()=>{c.assign(Mi(l.add(r)))}).Else(()=>{c.assign(Dn(c))}),c},{texcoord:"vec2",jitter:"float",style:"int",return:"float"}),pL=C(([n,e,t])=>{const r=A(t).toVar(),i=T(e).toVar(),o=he(n).toVar(),s=A().toVar(),a=A().toVar(),c=he(Mt(o.x,s),Mt(o.y,a)).toVar(),l=he(1e6,1e6).toVar();return rt({start:-1,end:A(1),name:"x",condition:"<="},({x:u})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:d})=>{const f=T(Di(c,u,d,s,a,i,r)).toVar();ze(f.lessThan(l.x),()=>{l.y.assign(l.x),l.x.assign(f)}).ElseIf(f.lessThan(l.y),()=>{l.y.assign(f)})})}),ze(r.equal(A(0)),()=>{l.assign(Dn(l))}),l},{p:"vec2",jitter:"float",metric:"int",return:"vec2"}),hL=C(([n,e,t])=>{const r=A(t).toVar(),i=T(e).toVar(),o=he(n).toVar(),s=A().toVar(),a=A().toVar(),c=he(Mt(o.x,s),Mt(o.y,a)).toVar(),l=P(1e6,1e6,1e6).toVar();return rt({start:-1,end:A(1),name:"x",condition:"<="},({x:u})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:d})=>{const f=T(Di(c,u,d,s,a,i,r)).toVar();ze(f.lessThan(l.x),()=>{l.z.assign(l.y),l.y.assign(l.x),l.x.assign(f)}).ElseIf(f.lessThan(l.y),()=>{l.z.assign(l.y),l.y.assign(f)}).ElseIf(f.lessThan(l.z),()=>{l.z.assign(f)})})}),ze(r.equal(A(0)),()=>{l.assign(Dn(l))}),l},{p:"vec2",jitter:"float",metric:"int",return:"vec3"}),mL=C(([n,e,t])=>{const r=A(t).toVar(),i=T(e).toVar(),o=P(n).toVar(),s=A().toVar(),a=A().toVar(),c=A().toVar(),l=P(Mt(o.x,s),Mt(o.y,a),Mt(o.z,c)).toVar(),u=he(1e6,1e6).toVar();return rt({start:-1,end:A(1),name:"x",condition:"<="},({x:d})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:f})=>{rt({start:-1,end:A(1),name:"z",condition:"<="},({z:m})=>{const x=T(Di(l,d,f,m,s,a,c,i,r)).toVar();ze(x.lessThan(u.x),()=>{u.y.assign(u.x),u.x.assign(x)}).ElseIf(x.lessThan(u.y),()=>{u.y.assign(x)})})})}),ze(r.equal(A(0)),()=>{u.assign(Dn(u))}),u},{p:"vec3",jitter:"float",metric:"int",return:"vec2"}),gL=ln([pL,mL]),_L=C(([n,e,t])=>{const r=A(t).toVar(),i=T(e).toVar(),o=P(n).toVar(),s=A().toVar(),a=A().toVar(),c=A().toVar(),l=P(Mt(o.x,s),Mt(o.y,a),Mt(o.z,c)).toVar(),u=P(1e6,1e6,1e6).toVar();return rt({start:-1,end:A(1),name:"x",condition:"<="},({x:d})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:f})=>{rt({start:-1,end:A(1),name:"z",condition:"<="},({z:m})=>{const x=T(Di(l,d,f,m,s,a,c,i,r)).toVar();ze(x.lessThan(u.x),()=>{u.z.assign(u.y),u.y.assign(u.x),u.x.assign(x)}).ElseIf(x.lessThan(u.y),()=>{u.z.assign(u.y),u.y.assign(x)}).ElseIf(x.lessThan(u.z),()=>{u.z.assign(x)})})})}),ze(r.equal(A(0)),()=>{u.assign(Dn(u))}),u},{p:"vec3",jitter:"float",metric:"int",return:"vec3"}),Vl=ln([hL,_L]),vL=C(([n,e,t,r])=>{const i=A(r).toVar(),o=A(t).toVar(),s=T(e).toVar(),a=he(n).toVar(),c=A().toVar(),l=A().toVar(),u=he(Mt(a.x,c),Mt(a.y,l)).toVar(),d=T(1e6).toVar(),f=he(0,0).toVar();rt({start:-1,end:A(1),name:"x",condition:"<="},({x})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:S})=>{const p=T(Di(u,x,S,c,l,s,i)).toVar(),h=P(Fs(he(c.add(x),l.add(S)))).toVar(),E=he(h.x,h.y).toVar();E.subAssign(.5),E.mulAssign(s),E.addAssign(.5);const w=he(he(T(x),T(S)).add(E).sub(u)).toVar();ze(p.lessThan(d),()=>{d.assign(p),f.assign(w)})})});const m=P(Vl(a,s,i)).toVar();return ze(o.equal(A(1)),()=>{m.assign(Fs(f.add(a)))}),m},{p:"vec2",jitter:"float",style:"int",metric:"int",return:"vec3"}),xL=C(([n,e,t,r])=>{const i=A(r).toVar(),o=A(t).toVar(),s=T(e).toVar(),a=P(n).toVar(),c=A().toVar(),l=A().toVar(),u=A().toVar(),d=P(Mt(a.x,c),Mt(a.y,l),Mt(a.z,u)).toVar(),f=T(1e6).toVar(),m=P(0,0,0).toVar();rt({start:-1,end:A(1),name:"x",condition:"<="},({x:S})=>{rt({start:-1,end:A(1),name:"y",condition:"<="},({y:p})=>{rt({start:-1,end:A(1),name:"z",condition:"<="},({z:h})=>{const E=T(Di(d,S,p,h,c,l,u,s,i)).toVar(),w=P(Vs(P(c.add(S),l.add(p),u.add(h)))).toVar();w.subAssign(.5),w.mulAssign(s),w.addAssign(.5);const y=P(P(T(S),T(p),T(h)).add(w).sub(d)).toVar();ze(E.lessThan(f),()=>{f.assign(E),m.assign(y)})})})});const x=P(Vl(a,s,i)).toVar();return ze(o.equal(A(1)),()=>{x.assign(Vs(m.add(a)))}),x},{p:"vec3",jitter:"float",style:"int",metric:"int",return:"vec3"}),SL=ln([vL,xL]),TL=C(([n,e,t,r,i,o,s,a,c,l,u,d])=>{const f=A(n).toVar(),m=he(e).toVar(),x=he(t).toVar(),S=he(r).toVar(),p=T(i).toVar(),h=T(o).toVar(),E=T(s).toVar(),w=T(a).toVar(),y=A(c).toVar(),D=T(l).toVar(),b=T(u).toVar(),g=A(d).toVar(),M=Ie(m,x).toVar(),j=mt(M,S).toVar(),F=Ie(Ze(p,1),9e4).toVar(),z=Us(j,F).toVar(),K=P(j.x,j.y,F).toVar(),ie=T(0).toVar();ze(f.equal(A(0)),()=>{ie.assign(Og(z,.5,.5))}),ze(f.equal(A(1)),()=>{ie.assign(Mi(z))}),ze(f.equal(A(2)),()=>{ie.assign(Vg(j,p,g))}),ze(f.equal(A(3)),()=>{ie.assign(eo(K,y,D,b))});const O=mt(h,Ie(ie,Ze(E,h))).toVar(),oe=er(O,h,E).toVar(),J=O.toVar();return ze(w.equal(T(1)),()=>{J.assign(oe)}),J},{noiseType:"int",texcoord:"vec2",freq:"vec2",offset:"vec2",jitter:"float",outmin:"float",outmax:"float",clampoutput:"float",octaves:"int",lacunarity:"float",diminish:"float",style:"int",return:"float"}),ML=C(([n,e,t,r,i,o,s,a,c,l,u,d])=>{const f=A(n).toVar(),m=P(e).toVar(),x=P(t).toVar(),S=P(r).toVar(),p=T(i).toVar(),h=T(o).toVar(),E=T(s).toVar(),w=T(a).toVar(),y=A(c).toVar(),D=T(l).toVar(),b=T(u).toVar(),g=A(d).toVar(),M=Ie(m,x).toVar(),j=mt(M,S).toVar(),F=Ie(Ze(p,1),9e4).toVar(),z=bg(j,F,P(.1,1,0)).toVar(),K=Og(z,.5,.5),ie=Mi(z),O=Fg(j,p,g),oe=eo(z,y,D,b),J=K.toVar();ze(f.equal(A(1)),()=>{J.assign(ie)}),ze(f.equal(A(2)),()=>{J.assign(O)}),ze(f.equal(A(3)),()=>{J.assign(oe)});const $=mt(h,Ie(J,Ze(E,h))).toVar(),ve=er($,h,E).toVar(),re=$.toVar();return ze(w.equal(T(1)),()=>{re.assign(ve)}),re},{noiseType:"int",position:"vec3",freq:"vec3",offset:"vec3",jitter:"float",outmin:"float",outmax:"float",clampoutput:"float",octaves:"int",lacunarity:"float",diminish:"float",style:"int",return:"float"}),EL=C(([n])=>{const e=n.y,t=n.z,r=P().toVar();return ze(e.lessThan(1e-4),()=>{r.assign(P(t,t,t))}).Else(()=>{let i=n.x;i=i.sub(pn(i)).mul(6).toVar();const o=A(Hc(i)),s=i.sub(T(o)),a=t.mul(e.oneMinus()),c=t.mul(e.mul(s).oneMinus()),l=t.mul(e.mul(s.oneMinus()).oneMinus());ze(o.equal(A(0)),()=>{r.assign(P(t,l,a))}).ElseIf(o.equal(A(1)),()=>{r.assign(P(c,t,a))}).ElseIf(o.equal(A(2)),()=>{r.assign(P(a,t,l))}).ElseIf(o.equal(A(3)),()=>{r.assign(P(a,c,t))}).ElseIf(o.equal(A(4)),()=>{r.assign(P(l,a,t))}).Else(()=>{r.assign(P(t,a,c))})}),r},{hsv:"vec3",return:"vec3"}),NL=C(([n])=>{const e=P(n).toVar(),t=T(e.x).toVar(),r=T(e.y).toVar(),i=T(e.z).toVar(),o=T(ar(t,ar(r,i))).toVar(),s=T($t(t,$t(r,i))).toVar(),a=T(s.sub(o)).toVar(),c=T().toVar(),l=T().toVar(),u=T().toVar();return u.assign(s),ze(s.greaterThan(0),()=>{l.assign(a.div(s))}).Else(()=>{l.assign(0)}),ze(l.lessThanEqual(0),()=>{c.assign(0)}).Else(()=>{ze(t.greaterThanEqual(s),()=>{c.assign(r.sub(i).div(a))}).ElseIf(r.greaterThanEqual(s),()=>{c.assign(mt(2,i.sub(t).div(a)))}).Else(()=>{c.assign(mt(4,t.sub(r).div(a)))}),c.mulAssign(1/6),ze(c.lessThan(0),()=>{c.addAssign(1)})}),P(c,l,u)},{c:"vec3",return:"vec3"}),AL=C(([n])=>{const e=P(n).toVar(),t=Lc(Ic(e,P(.04045))).toVar(),r=P(e.div(12.92)).toVar(),i=P(bn($t(e.add(P(.055)),P(0)).div(1.055),P(2.4))).toVar();return Xt(r,i,t)},{color:"vec3",return:"vec3"}),Bg=(n,e)=>{n=T(n),e=T(e);const t=he(e.dFdx(),e.dFdy()).length().mul(.7071067811865476);return oi(n.sub(t),n.add(t),e)},Gg=(n,e,t,r)=>Xt(n,e,t[r].clamp()),yL=(n,e,t=ft())=>Gg(n,e,t,"x"),RL=(n,e,t=ft())=>Gg(n,e,t,"y"),bL=(n,e,t,r,i=ft())=>{const o=i.x.clamp(),s=i.y.clamp(),a=Xt(n,e,o),c=Xt(t,r,o);return Xt(c,a,s)},Hg=(n,e,t,r,i)=>Xt(n,e,Bg(t,r[i])),CL=(n,e,t,r=ft())=>Hg(n,e,t,r,"x"),wL=(n,e,t,r=ft())=>Hg(n,e,t,r,"y"),LL=(n=1,e=0,t=ft())=>t.mul(n).add(e),PL=(n,e=1)=>(n=T(n),n.abs().pow(e).mul(n.sign())),IL=(n,e=1,t=.5)=>T(n).sub(t).mul(e).add(t),DL=(n=ft(),e=1,t=0)=>so(n.convert("vec2|vec3")).mul(e).add(t),UL=(n=ft(),e=1,t=0)=>_a(n.convert("vec2|vec3")).mul(e).add(t),OL=C(([n])=>Ce(_a(n),so(n.add(he(19,73)))),{p:"vec2",return:"vec4"}),FL=C(([n])=>Ce(_a(n),so(n.add(P(19,73,29)))),{p:"vec3",return:"vec4"}),VL=ln([OL,FL]),BL=(n=ft(),e=1,t=0)=>VL(n.convert("vec2|vec3")).mul(e).add(t),GL=(n,e=0,t=1)=>{const r=Ze(t,e),i=$t(yt(r),T(ii)),o=er(Pn(Ze(n,e),i),T(0),T(1)),s=Ie(Ie(o,o),Ze(T(3),Ie(T(2),o))),a=br(t,n),c=br(t,e);return Xt(s,a,c)},HL=(n=ft())=>Fs(n.convert("vec2|vec3")),zL=(n=ft(),e=1,t=0)=>Vg(n,e,t),zg=(n=ft(),e=1,t=0)=>Fg(n,e,t),kL=(n,e=ft(),t=he(1,1),r=he(0,0),i=1,o=0,s=1,a=!1,c=1,l=2,u=.5,d=0)=>TL(n,e,t,r,i,o,s,a,c,l,u,d),WL=(n,e=ft(),t=P(1,1,1),r=P(0,0,0),i=1,o=0,s=1,a=!1,c=1,l=2,u=.5,d=0)=>ML(n,e,t,r,i,o,s,a,c,l,u,d),XL=(n=ft(),e=1,t=0)=>zg(n.convert("vec2|vec3"),e,t),qL=(n=ft(),e=1)=>gL(n.convert("vec2|vec3"),e,A(1)),$L=(n=ft(),e=1,t=1)=>Vl(n.convert("vec2|vec3"),e,A(t)),KL=(n=ft(),e=1,t=0,r=0)=>SL(n.convert("vec2|vec3"),e,A(t),A(r)),YL=(n=ft())=>Mi(n.convert("vec2|vec3")),jL=(n=ft(),e=3,t=2,r=.5,i=1)=>cL(n,A(e),t,r).mul(i),ZL=(n=ft(),e=3,t=2,r=.5,i=1)=>eo(n,A(e),t,r).mul(i),JL=(n=ft(),e=3,t=2,r=.5,i=1)=>lL(n,A(e),t,r).mul(i),QL=(n=ft(),e=3,t=2,r=.5,i=1)=>Ug(n,A(e),t,r).mul(i),eP=(n=ft(),e=3,t=2,r=.5,i=1)=>uL(n,A(e),t,r).mul(i),tP=(n,e=T(0))=>mt(n,e),nP=(n,e=T(0))=>Ze(n,e),rP=(n,e=T(1))=>Ie(n,e),iP=(n,e=T(1))=>Pn(n,e),oP=(n,e=T(1))=>Ze(n,Ie(e,pn(Pn(n,e)))),sP=(n,e=T(1))=>bn(n,e),aP=(n=T(0),e=T(1))=>Oc(n,e),cP=()=>oo,lP=()=>Zh,uP=(n,e=T(1))=>Ze(e,n),dP=(n,e,t,r)=>n.greaterThan(e).mix(r,t),fP=(n,e,t,r)=>n.greaterThanEqual(e).mix(r,t),pP=(n,e,t,r)=>n.equal(e).mix(r,t),hP=(n,e=null)=>{if(typeof e=="string"){const t={x:0,r:0,y:1,g:1,z:2,b:2,w:3,a:3},r=e.replace(/^out/,"").toLowerCase();if(t[r]!==void 0)return n.element(t[r])}if(typeof e=="number")return n.element(e);if(typeof e=="string"&&e.length===1){const t={x:0,r:0,y:1,g:1,z:2,b:2,w:3,a:3};if(t[e]!==void 0)return n.element(t[e])}return n},mP=(n,e=he(0,0),t=he(1,1),r=T(0),i=he(0,0),o=A(0))=>{const s=Ze(n,e),a=mt(Ze(Us(Pn(s,t),r),i),e),c=mt(Pn(Us(Ze(s,i),r),t),e);return typeof o=="number"?Math.abs(o)>Number.EPSILON?c:a:Xt(a,c,br(.5,T(o)))},gP=(n,e=1,t=ft())=>{const r=T(.0625),i=T(n),o=he(t),s=he(i.dFdx(),i.dFdy()).mul(T(e)).mul(r),a=he(o.x.dFdx(),o.x.dFdy()),c=he(o.y.dFdx(),o.y.dFdy()),l=P(a.x,c.x,s.x),u=P(a.y,c.y,s.y);let d=Cr(l,u);return d=In(d,d).lessThan(T(1e-12)).mix(d,P(0,0,1)),d=d.z.lessThan(T(0)).mix(d,d.mul(-1)),Gn(d).mul(.5).add(.5)},Zr=1e-7,kg=.5-2/(3*Math.PI),Wg=2/3-28/(15*Math.PI),fc=C(({mu:n,roughness:e,A:t})=>{const r=n.oneMinus(),i=r.mul(r.mul(r.mul(r.mul(.0714429953).sub(.332181442)).add(.491881867)).add(.0571085289));return t.mul(e.mul(i).add(1))},{mu:"float",roughness:"float",A:"float",return:"float"}),_P=C(({lightDirection:n,diffuseColor:e,roughness:t,normalView:r=qt,viewDirection:i=jn})=>{const o=e.clamp(),s=r.dot(n).clamp(),a=r.dot(i).clamp(),c=n.dot(i).sub(s.mul(a)),l=c.greaterThan(0).select(c.div(s.max(a).max(Zr)),c),u=t.mul(kg).add(1).reciprocal(),d=o.mul(1/Math.PI,u,t.mul(l).add(1)),f=u.mul(t.mul(Wg).add(1)),m=fc({mu:a,roughness:t,A:u}),x=fc({mu:s,roughness:t,A:u}),p=o.mul(o,f).div(o.mul(f.oneMinus()).oneMinus().max(Zr)).mul(1/Math.PI,m.oneMinus().max(Zr),x.oneMinus().max(Zr)).div(f.oneMinus().max(Zr)),h=d.add(p);return t.lessThanEqual(Zr).select(o.mul(1/Math.PI),h)}),vP=C(({diffuseColor:n,roughness:e,dotNV:t})=>{const r=n.clamp(),i=e.mul(kg).add(1).reciprocal(),o=fc({mu:t.clamp(),roughness:e,A:i}),s=i.mul(e.mul(Wg).add(1)),a=r.mul(r,s).div(r.mul(s.oneMinus()).oneMinus().max(Zr)),c=r.mul(o).add(a.mul(o.oneMinus()));return e.lessThanEqual(Zr).select(r,c)},{diffuseColor:"vec3",roughness:"float",dotNV:"float",return:"vec3"}),Xg=C(({f0:n,f90:e,dotVH:t})=>{const r=t.mul(-5.55473).sub(6.98316).mul(t).exp2();return n.mul(r.oneMinus()).add(e.mul(r))}),qg=C(({alpha:n,dotNL:e,dotNV:t})=>{const r=n.pow2(),i=e.mul(r.add(r.oneMinus().mul(t.pow2())).sqrt()),o=t.mul(r.add(r.oneMinus().mul(e.pow2())).sqrt());return Pn(.5,i.add(o).max(ii))},{alpha:"float",dotNL:"float",dotNV:"float",return:"float"}),$g=C(({alphaT:n,alphaB:e,dotTV:t,dotBV:r,dotTL:i,dotBL:o,dotNV:s,dotNL:a})=>{const c=a.mul(P(n.mul(t),e.mul(r),s).length()),l=s.mul(P(n.mul(i),e.mul(o),a).length());return Pn(.5,c.add(l).max(ii))},{alphaT:"float",alphaB:"float",dotTV:"float",dotBV:"float",dotTL:"float",dotBL:"float",dotNV:"float",dotNL:"float",return:"float"}),Kg=C(({alpha:n,dotNH:e})=>{const t=n.pow2(),r=e.pow2().mul(t.oneMinus()).oneMinus();return t.div(r.pow2()).mul(1/Math.PI)},{alpha:"float",dotNH:"float",return:"float"}),xP=T(1/Math.PI),Yg=C(({alphaT:n,alphaB:e,dotNH:t,dotTH:r,dotBH:i})=>{const o=n.mul(e),s=P(e.mul(r),n.mul(i),o.mul(t)),a=s.dot(s),c=o.div(a);return xP.mul(o.mul(c.pow2()))},{alphaT:"float",alphaB:"float",dotNH:"float",dotTH:"float",dotBH:"float",return:"float"}),SP=C(({lightDirection:n,f0:e,f90:t,roughness:r,f:i,normalView:o=qt,viewDirection:s=jn,USE_IRIDESCENCE:a,USE_ANISOTROPY:c})=>{const l=r.max(.045).pow2(),u=n.add(s).normalize(),d=o.dot(n).clamp(),f=o.dot(s).clamp(),m=o.dot(u).clamp(),x=s.dot(u).clamp();let S=Xg({f0:e,f90:t,dotVH:x}),p,h;if(xi(a)&&(S=tp.mix(S,i)),xi(c)){const E=_s.dot(n),w=_s.dot(s),y=_s.dot(u),D=Xi.dot(n),b=Xi.dot(s),g=Xi.dot(u),M=np.max(l);p=$g({alphaT:M,alphaB:l,dotTV:w,dotBV:b,dotTL:E,dotBL:D,dotNV:f,dotNL:d}),h=Yg({alphaT:M,alphaB:l,dotNH:m,dotTH:y,dotBH:g})}else p=qg({alpha:l,dotNL:d,dotNV:f}),h=Kg({alpha:l,dotNH:m});return S.mul(p).mul(h)}),TP=C(n=>n.diffuseColor.mul(1/Math.PI)),MP=C(({roughness:n,dotNH:e})=>{const t=n.pow2(),r=T(1).div(t),o=e.pow2().oneMinus().max(.0078125);return T(2).add(r).mul(o.pow(r.mul(.5))).div(2*Math.PI)},{roughness:"float",dotNH:"float",return:"float"}),EP=C(({dotNV:n,dotNL:e})=>T(1).div(T(4).mul(e.add(n).sub(e.mul(n)))).clamp(),{dotNV:"float",dotNL:"float",return:"float"}),NP=C(({lightDirection:n})=>{const e=n.add(jn).normalize(),t=qt.dot(n).clamp(),r=qt.dot(jn).clamp(),i=qt.dot(e).clamp(),o=MP({roughness:ep,dotNH:i}),s=EP({dotNV:r,dotNL:t});return Qf.mul(o).mul(s)}),AP=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let mr=null;const jg=C(({roughness:n,dotNV:e})=>{mr===null&&(mr=new Bs(AP,16,16,Fn,sn),mr.name="DFG_LUT",mr.minFilter=vn,mr.magFilter=vn,mr.wrapS=Ro,mr.wrapT=Ro,mr.generateMipmaps=!1,mr.needsUpdate=!0);const t=he(n,e);return Vt(mr,t).rg}),yP=C(n=>{const{dotNV:e,specularColor:t,specularF90:r,roughness:i}=n,o=jg({dotNV:e,roughness:i});return t.mul(o.x).add(r.mul(o.y))}),RP=C(({f:n,f90:e,dotVH:t})=>{const r=t.oneMinus().saturate(),i=r.mul(r),o=r.mul(i,i).clamp(0,.9999);return n.sub(P(e).mul(o)).div(o.oneMinus())},{f:"vec3",f90:"float",dotVH:"float",return:"vec3"}),bP=C(({N:n,V:e,roughness:t})=>{const o=.0078125,s=n.dot(e).saturate(),a=he(t,s.oneMinus().sqrt());return a.assign(a.mul(.984375).add(o)),a},{N:"vec3",V:"vec3",roughness:"float",return:"vec2"}),Zg=C(({f:n})=>{const e=n.length();return $t(e.mul(e).add(n.z).div(e.add(1)),0)},{f:"vec3",return:"float"}),ti=C(({v1:n,v2:e})=>{const t=n.dot(e),r=t.abs().toVar(),i=r.mul(.0145206).add(.4965155).mul(r).add(.8543985).toVar(),o=r.add(4.1616724).mul(r).add(3.417594).toVar(),s=i.div(o),a=t.greaterThan(0).select(s,$t(t.mul(t).oneMinus(),1e-7).inverseSqrt().mul(.5).sub(s));return n.cross(e).mul(a)},{v1:"vec3",v2:"vec3",return:"vec3"}),CP=C(({N:n,V:e,P:t,mInv:r,p0:i,p1:o,p2:s,p3:a})=>{const c=o.sub(i).toVar(),l=a.sub(i).toVar(),u=c.cross(l),d=P().toVar();return ze(u.dot(t.sub(i)).greaterThanEqual(0),()=>{const f=e.sub(n.mul(e.dot(n))).normalize(),m=n.cross(f).negate(),x=r.mul(Sn(f,m,n).transpose()).toVar(),S=x.mul(i.sub(t)).normalize().toVar(),p=x.mul(o.sub(t)).normalize().toVar(),h=x.mul(s.sub(t)).normalize().toVar(),E=x.mul(a.sub(t)).normalize().toVar(),w=P(0).toVar();w.addAssign(ti({v1:S,v2:p})),w.addAssign(ti({v1:p,v2:h})),w.addAssign(ti({v1:h,v2:E})),w.addAssign(ti({v1:E,v2:S})),d.assign(P(Zg({f:w})))}),d},{N:"vec3",V:"vec3",P:"vec3",mInv:"mat3",p0:"vec3",p1:"vec3",p2:"vec3",p3:"vec3",return:"vec3"}),wP=C(({P:n,p0:e,p1:t,p2:r,p3:i})=>{const o=t.sub(e).toVar(),s=i.sub(e).toVar(),a=o.cross(s),c=P().toVar();return ze(a.dot(n.sub(e)).greaterThanEqual(0),()=>{const l=e.sub(n).normalize().toVar(),u=t.sub(n).normalize().toVar(),d=r.sub(n).normalize().toVar(),f=i.sub(n).normalize().toVar(),m=P(0).toVar();m.addAssign(ti({v1:l,v2:u})),m.addAssign(ti({v1:u,v2:d})),m.addAssign(ti({v1:d,v2:f})),m.addAssign(ti({v1:f,v2:l})),c.assign(P(Zg({f:m.abs()})))}),c},{P:"vec3",p0:"vec3",p1:"vec3",p2:"vec3",p3:"vec3",return:"vec3"}),Jg=C(n=>{if(n.geometry.hasAttribute("normal")===!1)return T(0);const e=Do.dFdx().abs().max(Do.dFdy().abs());return e.x.max(e.y).max(e.z)}),LP=C(([n,e,t])=>{const r=Gn(n).toConst(),i=r.greaterThanEqual(0),o=i.select(r.max(ii),r.min(ii.negate())),s=e.mul(.5).toConst(),a=i.select(s,s.negate()).add(t).sub(Ri).div(o).toConst(),c=ar(a.x,a.y,a.z).toConst();return Ri.add(r.mul(c)).sub(t)}),PP=C(n=>{const{roughness:e}=n,t=Jg();let r=e.max(.045);return r=r.add(t),r=r.min(1),r}),IP=C(([n,e])=>{const t=n.x,r=n.y,i=n.z;let o=e.element(0).mul(.886227);return o=o.add(e.element(1).mul(2*.511664).mul(r)),o=o.add(e.element(2).mul(2*.511664).mul(i)),o=o.add(e.element(3).mul(2*.511664).mul(t)),o=o.add(e.element(4).mul(2*.429043).mul(t).mul(r)),o=o.add(e.element(5).mul(2*.429043).mul(r).mul(i)),o=o.add(e.element(6).mul(i.mul(i).mul(.743125).sub(.247708))),o=o.add(e.element(7).mul(2*.429043).mul(t).mul(i)),o=o.add(e.element(8).mul(.429043).mul(Ie(t,t).sub(Ie(r,r)))),o});var GP=Object.freeze({__proto__:null,BRDF_EON:_P,BRDF_GGX:SP,BRDF_Lambert:TP,BRDF_Sheen:NP,BasicPointShadowFilter:Tg,BasicShadowFilter:mg,Break:FN,Const:dh,Continue:ON,DFGLUT:jg,D_GGX:Kg,D_GGX_Anisotropic:Yg,Discard:yh,EON_DirectionalAlbedo:vP,EPSILON:ii,EnvironmentBRDF:yP,F_Schlick:Xg,Fn:C,HALF_PI:vE,INFINITY:mE,If:ze,LTC_Evaluate:CP,LTC_Evaluate_Volume:wP,LTC_Uv:bP,Loop:rt,NodeAccess:vi,NodeShaderStage:mi,NodeType:fM,NodeUpdateType:ot,OnAfterObjectUpdate:pa,OnAfterRenderPipeline:qy,OnBeforeFrameUpdate:Wy,OnBeforeMaterialUpdate:ky,OnBeforeObjectUpdate:zy,OnBeforeRenderPipeline:Xy,OnFrameUpdate:Hy,OnMaterialUpdate:Gy,OnObjectUpdate:Ii,PCFShadowFilter:gg,PI:Dc,PI2:gE,PointShadowFilter:Mg,Return:FE,Schlick_to_F0:RP,ShaderNode:ki,Stack:zf,Switch:HM,TBNViewMatrix:Tl,TWO_PI:_E,VSMShadowFilter:_g,V_GGX_SmithCorrelated:qg,V_GGX_SmithCorrelated_Anisotropic:$g,Var:uh,abs:yt,acesFilmicToneMapping:Tb,acos:Dp,acosh:Up,add:mt,addMethodChaining:k,addNodeElement:zE,agxToneMapping:Ab,all:Np,alphaT:np,ambientOcclusion:rc,and:up,anisotropy:rp,anisotropyB:Xi,anisotropyT:_s,any:Ap,array:Es,asin:Pp,asinh:Ip,assign:Kf,atan:Oc,atanh:Op,atomicAdd:rC,atomicAnd:aC,atomicFunc:Dr,atomicLoad:tC,atomicMax:oC,atomicMin:sC,atomicOr:cC,atomicStore:nC,atomicSub:iC,atomicXor:lC,attenuationColor:lE,attenuationDistance:cE,attribute:yi,attributeArray:CR,backgroundBlurriness:BR,backgroundIntensity:GR,backgroundRotation:HR,batch:km,batchColor:ws,batchIndirectIndex:zm,bentNormalView:ry,billboarding:yA,bitAnd:hp,bitNot:mp,bitOr:gp,bitXor:_p,bitangentGeometry:QA,bitangentLocal:ey,bitangentView:Em,bitangentViewFrame:Tm,bitangentWorld:ty,bitcast:Bh,blendBurn:QR,blendColor:rb,blendDodge:eb,blendOverlay:nb,blendScreen:tb,bool:Qn,buffer:Lo,bufferAttribute:Jc,builtin:Lr,builtinAOContext:sh,builtinGIContext:ah,builtinShadowContext:oh,bumpMap:Am,bvec2:Wf,bvec3:Lc,bvec4:Xf,bypass:Nh,cache:Eh,call:ip,cameraFar:ei,cameraIndex:Pr,cameraNear:Qr,cameraNormalMatrix:ZN,cameraPosition:Xh,cameraProjectionMatrix:oa,cameraProjectionMatrixInverse:Wh,cameraViewMatrix:or,cameraViewport:JN,cameraWorldMatrix:Ko,cbrt:Jp,cdl:cb,ceil:ra,checker:Cw,cineonToneMapping:xb,clamp:er,clearcoat:KM,clearcoatNormalView:fA,clearcoatRoughness:YM,clipSpace:Kh,clipping:jm,clippingAlpha:Zm,code:ma,color:kf,colorSpaceToWorking:Zc,colorToDirection:TA,compute:Mh,computeKernel:tl,computeSkinning:oR,context:cr,convert:$f,convertColorSpace:yE,convertToTexture:SR,cos:Rn,cosh:Cp,countLeadingZeros:aN,countOneBits:cN,countTrailingZeros:sN,cross:Cr,cubeTexture:Zn,cubeTextureBase:xl,dFdx:Bc,dFdy:Gc,dashSize:nE,debug:Ch,decrement:Ep,decrementBefore:Tp,defaultBuildStages:pM,defaultShaderStages:wf,defined:xi,degrees:Rp,deltaTime:mA,densityFogFactor:Db,depth:_l,depthPass:hb,determinant:Hp,difference:Xp,diffuseColor:En,diffuseContribution:XM,diffuseRoughness:qM,directPointLight:Ag,directionToColor:SA,directionToFaceDirection:uA,dispersion:uE,distance:Wp,div:Pn,dot:In,dot4I8Packed:EN,dot4U8Packed:MN,drawIndex:Th,dynamicBufferAttribute:CE,element:qf,emissive:nc,equal:op,equirectDirection:sc,equirectUV:Wi,exp:Uc,exp2:Ns,exponentialHeightFogFactor:Ub,expression:$n,faceDirection:cl,faceForward:Xc,faceforward:xE,float:T,floatBitsToInt:rN,floatBitsToUint:Gh,floor:pn,fog:Ob,fract:sr,frameGroup:WM,frameId:Zh,frontFacing:Yh,fwidth:zc,gain:uN,gapSize:rE,getConstNodeType:Gf,getCurrentStack:Hf,getDistanceAttenuation:Ng,getGeometryRoughness:Jg,getNormalFromDepth:NR,getParallaxCorrectNormal:LP,getRoughness:PP,getScreenPosition:MR,getScreenPositionFromClip:ER,getShIrradianceAt:IP,getTextureIndex:Fh,getViewPosition:zi,globalId:Wb,glsl:Cb,glslFn:Lb,grayscale:ib,greaterThan:Ic,greaterThanEqual:lp,hardwareClipping:Jm,hash:_o,highpModelNormalViewMatrix:sA,highpModelViewMatrix:oA,hue:ab,increment:Mp,incrementBefore:Sp,inspect:wh,instance:Gm,instanceColor:Uo,instanceIndex:Yn,instancedArray:wR,instancedBufferAttribute:Qc,instancedDynamicBufferAttribute:el,instancedMesh:Hm,int:A,intBitsToFloat:iN,interleavedGradientNoise:bl,inverse:zp,inverseSqrt:na,inversesqrt:SE,invocationLocalIndex:PE,invocationSubgroupIndex:LE,ior:oE,iridescence:tp,iridescenceIOR:jM,iridescenceThickness:ZM,isBackgroundDepth:TR,isolate:nl,ivec2:Pt,ivec3:wc,ivec4:Qi,js:Rb,label:ch,length:As,lengthSq:kc,lessThan:ap,lessThanEqual:cp,lightPosition:Ul,lightProjectionUV:UC,lightShadowMatrix:Dl,lightTargetDirection:OC,lightTargetPosition:pg,lightViewPosition:hg,lightingContext:Ym,lights:kC,linearDepth:ys,linearToneMapping:_b,localId:Xb,log:ta,log2:zr,logarithmicDepthToViewZ:rm,luminance:Ll,mat2:Js,mat3:Sn,mat4:Er,matcapUV:pA,materialAO:Pm,materialAlphaTest:ym,materialAnisotropy:Ey,materialAnisotropyVector:Hi,materialAttenuationColor:Ly,materialAttenuationDistance:wy,materialClearcoat:_y,materialClearcoatNormal:xy,materialClearcoatRoughness:vy,materialColor:Rm,materialDiffuseRoughness:my,materialDispersion:Vy,materialEmissive:bm,materialEnvIntensity:$A,materialEnvRotation:am,materialIOR:Cy,materialIridescence:Ny,materialIridescenceIOR:Ay,materialIridescenceThickness:yy,materialLightMap:Lm,materialLineDashOffset:Oy,materialLineDashSize:Iy,materialLineGapSize:Dy,materialLineScale:Py,materialLineWidth:Uy,materialMetalness:gy,materialNormal:wm,materialOpacity:Cm,materialPointSize:Fy,materialReference:gi,materialReflectivity:py,materialRefractionRatio:sm,materialRetroreflectivity:By,materialRotation:Sy,materialRoughness:hy,materialSheen:Ty,materialSheenRoughness:My,materialShininess:cy,materialSpecular:ly,materialSpecularColor:dy,materialSpecularIntensity:uy,materialSpecularStrength:fy,materialThickness:by,materialTransmission:Ry,max:$t,maxMipLevel:pl,mediumpModelViewMatrix:$h,metalness:$M,min:ar,mix:Xt,mixElement:th,mod:Pc,modelDirection:QN,modelNormalMatrix:qh,modelPosition:eA,modelRadius:rA,modelScale:tA,modelViewMatrix:Yo,modelViewPosition:nA,modelViewProjection:Im,modelWorldMatrix:xr,modelWorldMatrixInverse:iA,morphColor:$m,morphReference:Km,mrt:Vh,mul:Ie,mx_aastep:Bg,mx_add:tP,mx_atan2:aP,mx_cell_noise_float:YL,mx_cell_noise_vec3:HL,mx_contrast:IL,mx_divide:iP,mx_fractal_noise_float:ZL,mx_fractal_noise_float_2d:jL,mx_fractal_noise_vec2:JL,mx_fractal_noise_vec3:QL,mx_fractal_noise_vec4:eP,mx_frame:lP,mx_heighttonormal:gP,mx_hsvtorgb:EL,mx_ifequal:pP,mx_ifgreater:dP,mx_ifgreatereq:fP,mx_invert:uP,mx_modulo:oP,mx_multiply:rP,mx_noise_float:DL,mx_noise_vec3:UL,mx_noise_vec4:BL,mx_place2d:mP,mx_power:sP,mx_ramp4:bL,mx_ramplr:yL,mx_ramptb:RL,mx_rgbtohsv:NL,mx_rotate2d:Us,mx_rotate3d:bg,mx_safepower:PL,mx_separate:hP,mx_smoothstep:GL,mx_splitlr:CL,mx_splittb:wL,mx_srgb_texture_to_lin_rec709:AL,mx_subtract:nP,mx_timer:cP,mx_transform_uv:LL,mx_unifiednoise2d:kL,mx_unifiednoise3d:WL,mx_worley_noise_float:XL,mx_worley_noise_float_2d:zL,mx_worley_noise_float_3d:zg,mx_worley_noise_vec2:qL,mx_worley_noise_vec3:$L,mx_worley_noise_vec3_style:KL,negate:Vc,negateOnBackSide:io,neutralToneMapping:yb,nodeArray:Si,nodeImmutable:ae,nodeObject:Oe,nodeObjectAssignable:VM,nodeObjects:Zs,nodeProxy:Je,nodeProxyAssignable:Q,nodeProxyConstructor:bc,normalFlat:jh,normalGeometry:ll,normalLocal:Tn,normalMap:uc,normalView:qt,normalViewGeometry:Do,normalWorld:ul,normalWorldGeometry:dA,normalize:Gn,not:fp,notEqual:sp,numWorkgroups:zb,objectDirection:GN,objectGroup:Zf,objectPosition:zN,objectRadius:XN,objectScale:kN,objectViewPosition:WN,objectWorldMatrix:HN,oneMinus:Fp,or:dp,orthographicDepthToViewZ:nm,oscSawtooth:xA,oscSine:gA,oscSquare:_A,oscTriangle:vA,output:qi,outputStruct:JE,overloadingFn:ln,overrideNode:Ih,overrideNodes:Dh,pack4xI8:NN,pack4xI8Clamp:yN,pack4xU8:AN,pack4xU8Clamp:RN,packHalf2x16:mN,packNormalToRGB:Jh,packSnorm2x16:pN,packSnorm4x8:gN,packUnorm2x16:hN,packUnorm4x8:_N,parabola:lN,parallaxDirection:Nm,parallaxUV:ny,parameter:XE,pass:fb,passTexture:pb,pcurve:dN,perspectiveDepthToViewZ:aa,pmremTexture:bw,pointShadow:Eg,pointUV:VR,pointWidth:iE,positionGeometry:Io,positionLocal:zt,positionPrevious:wr,positionView:hn,positionViewDirection:jn,positionWorld:Ri,positionWorldDirection:ci,posterize:lb,pow:bn,pow2:qp,pow3:$p,pow4:Kp,premultiplyAlpha:il,projectionDepth:BA,property:Ci,quadBroadcast:DC,quadSwapDiagonal:bC,quadSwapX:yC,quadSwapY:RC,radians:yp,rand:eh,range:Gb,rangeFogFactor:Ib,reciprocal:Bp,reference:Ht,referenceAttribute:dc,referenceBuffer:Sl,reflect:kp,reflectVector:um,reflectView:cm,reflector:qA,refract:Qp,refractVector:dm,refractView:lm,reinhardToneMapping:vb,remap:rl,remapClamp:Ah,renderGroup:Ve,renderOutput:bh,rendererReference:vh,replaceDefaultUV:EA,retroreflectivity:dE,rotate:em,rotateUV:NA,roughness:Jf,round:Vp,rtt:og,sRGBTransferEOTF:ph,sRGBTransferOETF:hh,sample:yR,sampler:LA,samplerComparison:PA,saturate:Wc,saturation:ob,screenCoordinate:Li,screenDPR:YN,screenSize:Po,screenUV:wi,select:xn,setCurrentStack:tc,setName:Kc,shaderStages:hM,shadow:xg,shadowPositionWorld:Ol,shapeCircle:ww,sharedUniformGroup:Qs,sheen:Qf,sheenRoughness:ep,shiftLeft:vp,shiftRight:xp,shininess:tE,sign:Fc,sin:Zt,sinc:fN,sinh:bp,skinning:qm,smoothstep:oi,smoothstepElement:nh,specularColor:JM,specularColorBlended:QM,specularF90:eE,spherizeUV:AA,split:zM,spritesheetUV:zA,sqrt:Dn,stack:$E,step:br,stepElement:rh,storage:kr,storageBarrier:Yb,storageElement:Dm,storageTexture:cg,storageTexture3D:WR,struct:ZE,sub:Ze,subBuild:$i,subgroupAdd:fC,subgroupAll:EC,subgroupAnd:vC,subgroupAny:NC,subgroupBallot:dC,subgroupBroadcast:CC,subgroupBroadcastFirst:AC,subgroupElect:uC,subgroupExclusiveAdd:hC,subgroupExclusiveMul:_C,subgroupInclusiveAdd:pC,subgroupInclusiveMul:gC,subgroupIndex:wE,subgroupMax:MC,subgroupMin:TC,subgroupMul:mC,subgroupOr:xC,subgroupShuffle:wC,subgroupShuffleDown:IC,subgroupShuffleUp:PC,subgroupShuffleXor:LC,subgroupSize:qb,subgroupXor:SC,tan:wp,tangentGeometry:ua,tangentLocal:ai,tangentView:da,tangentViewFrame:Sm,tangentWorld:Mm,tanh:Lp,texture:Vt,texture3D:Cl,texture3DLevel:KR,texture3DLoad:$R,textureBarrier:jb,textureBicubic:OR,textureBicubicLevel:sg,textureLevel:wA,textureLoad:Bt,textureSize:si,textureStore:zR,thickness:aE,time:oo,toneMapping:xh,toneMappingExposure:Sh,toonOutlinePass:gb,transformDirection:Yp,transformNormal:dl,transformNormalByInverseViewMatrix:Zp,transformNormalByViewMatrix:jp,transformNormalToView:fl,transmission:sE,transpose:Gp,triNoise3D:BN,triplanarTexture:kA,triplanarTextures:om,trunc:Hc,uint:B,uintBitsToFloat:oN,uniform:Fe,uniformArray:fn,uniformCubeTexture:YA,uniformFlow:ih,uniformGroup:jf,uniformTexture:CA,unpack4xI8:bN,unpack4xU8:CN,unpackHalf2x16:PN,unpackNormal:ac,unpackRGBToNormal:Qh,unpackSnorm2x16:wN,unpackSnorm4x8:IN,unpackUnorm2x16:LN,unpackUnorm4x8:DN,unpremultiplyAlpha:Rh,userData:jR,uv:ft,uvec2:Cc,uvec3:Bn,uvec4:Ai,varying:Xr,varyingProperty:ea,vec2:he,vec3:P,vec4:Ce,vectorComponents:no,velocity:JR,vertexColor:Qm,vertexIndex:wo,vertexStage:fh,vibrance:sb,viewZToLogarithmicDepth:ca,viewZToOrthographicDepth:Ti,viewZToPerspectiveDepth:gl,viewZToReversedOrthographicDepth:FA,viewZToReversedPerspectiveDepth:VA,viewport:al,viewportCoordinate:kh,viewportDepthTexture:ml,viewportLinearDepth:GA,viewportMipTexture:tm,viewportOpaqueMipTexture:UA,viewportSafeUV:HA,viewportSharedTexture:db,viewportSize:zh,viewportTexture:IA,viewportUV:jN,vogelDiskSample:_i,wgsl:bb,wgslFn:Pb,workgroupArray:Qb,workgroupBarrier:Kb,workgroupId:kb,workingLuminanceCoefficients:wl,workingToColorSpace:mh,xor:pp});export{nE as $,sw as A,he as B,QE as C,si as D,rl as E,Oc as F,fn as G,IP as H,zC as I,bi as J,En as K,El as L,yi as M,le as N,Io as O,UA as P,iA as Q,Ko as R,bR as S,qr as T,Wh as U,zt as V,wr as W,Oy as X,Py as Y,Iy as Z,Dy as _,Tb as a,gy as a$,rE as a0,Xr as a1,io as a2,Do as a3,Lm as a4,gi as a5,pA as a6,P as a7,Cm as a8,Zc as a9,By as aA,Ny as aB,Ay as aC,yy as aD,tp as aE,jM as aF,ZM as aG,Ey as aH,rp as aI,ze as aJ,np as aK,Jf as aL,_s as aM,Tl as aN,Xi as aO,Ry as aP,by as aQ,wy as aR,Ly as aS,sE as aT,aE as aU,cE as aV,lE as aW,Vy as aX,uE as aY,xy as aZ,$i as a_,Ce as aa,Jh as ab,cy as ac,tE as ad,ly as ae,JM as af,Cy as ag,dy as ah,uy as ai,oE as aj,ar as ak,qp as al,QM as am,$M as an,eE as ao,my as ap,qM as aq,_y as ar,vy as as,KM as at,YM as au,PP as av,Ty as aw,My as ax,Qf as ay,ep as az,Ab as b,Hf as b$,hy as b0,XM as b1,$E as b2,If as b3,hM as b4,Nc as b5,Ec as b6,tc as b7,wb as b8,WE as b9,YN as bA,em as bB,zh as bC,Dl as bD,hg as bE,eg as bF,cr as bG,GE as bH,oA as bI,sA as bJ,Ht as bK,C as bL,oi as bM,UC as bN,Ng as bO,FP as bP,Sy as bQ,ME as bR,OE as bS,vi as bT,Je as bU,Kp as bV,ry as bW,ft as bX,Uy as bY,al as bZ,py as b_,Ks as ba,pM as bb,qt as bc,TP as bd,fy as be,jn as bf,RP as bg,Xh as bh,Ri as bi,xr as bj,or as bk,oa as bl,jg as bm,vP as bn,NP as bo,fA as bp,SP as bq,Xg as br,_P as bs,hn as bt,bP as bu,Sn as bv,CP as bw,yP as bx,Yo as by,Fy as bz,xb as c,BE as c$,rt as c0,As as c1,Pn as c2,Ze as c3,Dp as c4,Wc as c5,WC as c6,mn as c7,Ws as c8,wi as c9,tm as cA,er as cB,BP as cC,aR as cD,ro as cE,ad as cF,kM as cG,Ir as cH,Lh as cI,$b as cJ,Xo as cK,Nr as cL,Oh as cM,Or as cN,sl as cO,qN as cP,ay as cQ,UE as cR,Jn as cS,jc as cT,Hb as cU,IE as cV,TE as cW,Vn as cX,$c as cY,Qa as cZ,KA as c_,Ob as ca,Db as cb,Ib as cc,Lr as cd,GR as ce,BR as cf,HR as cg,dA as ch,zo as ci,Ci as cj,rA as ck,ys as cl,gl as cm,ei as cn,Qr as co,wP as cp,ea as cq,Qp as cr,Gn as cs,JN as ct,Po as cu,zr as cv,sg as cw,ta as cx,Uc as cy,$t as cz,Zn as d,YE as d$,St as d0,NM as d1,lA as d2,fE as d3,aA as d4,Ct as d5,Ac as d6,HE as d7,Sd as d8,DE as d9,ow as dA,FR as dB,dt as dC,xR as dD,Bb as dE,Um as dF,_h as dG,gh as dH,la as dI,vl as dJ,VE as dK,RE as dL,VP as dM,MA as dN,AR as dO,Wt as dP,EM as dQ,KC as dR,vg as dS,Of as dT,qE as dU,$y as dV,Ky as dW,RR as dX,kR as dY,ag as dZ,jE as d_,TM as da,cR as db,UN as dc,nN as dd,X as de,jA as df,R as dg,hA as dh,AM as di,tr as dj,qc as dk,uR as dl,mi as dm,fM as dn,OP as dp,iy as dq,it as dr,Ut as ds,Uh as dt,Ph as du,Fl as dv,Aw as dw,qo as dx,gt as dy,$r as dz,ot as e,EE as e0,Be as e1,GP as e2,qR as e3,RA as e4,bE as e5,mb as e6,KN as e7,Yf as e8,Wo as e9,$o as ea,YR as eb,NE as ec,ZR as ed,pR as ee,Cn as ef,OA as eg,ub as eh,sa as ei,Jb as ej,wf as ek,UP as el,T as f,hw as g,bh as h,OC as i,nl as j,$A as k,_b as l,am as m,yb as n,qi as o,bw as p,dE as q,vb as r,dg as s,Ul as t,Fe as u,no as v,Ve as w,ul as x,Xt as y,Vt as z};
