/* Animated 3D (isometric) illustrations for every course card. Pure SVG + CSS, no libraries. */
(function(){
  var IND=['#6463C8','#3B3A8E','#2B2A66'], BLU=['#CFE3FB','#8DB9F0','#5F93D8'], PCH=['#FDDCCB','#F5B69E','#E08F70'],
      WHT=['#FFFFFF','#E4E3F6','#C5C3E8'], DRK=['#55558A','#3A3A66','#26264A'], LAV=['#F1EFFC','#CFC8F5','#A9A1E6'];
  function iso(ox,oy,s){
    s=s||1;
    function p(x,y,z){ return [ox+(x-y)*0.866*s, oy+(x+y)*0.5*s-z*s]; }
    function pts(a){ return a.map(function(q){ return q[0].toFixed(1)+','+q[1].toFixed(1); }).join(' '); }
    function poly(a,fill,cls,ex){ return '<polygon'+(cls?' class="'+cls+'"':'')+' points="'+pts(a)+'" fill="'+fill+'"'+(ex||'')+'/>'; }
    return {
      p:p,
      box:function(x,y,z,w,d,h,c,cls){
        return '<g'+(cls?' class="'+cls+'"':'')+'>'+
          poly([p(x,y+d,z),p(x+w,y+d,z),p(x+w,y+d,z+h),p(x,y+d,z+h)],c[1])+
          poly([p(x+w,y,z),p(x+w,y+d,z),p(x+w,y+d,z+h),p(x+w,y,z+h)],c[2])+
          poly([p(x,y,z+h),p(x+w,y,z+h),p(x+w,y+d,z+h),p(x,y+d,z+h)],c[0])+'</g>';
      },
      qy:function(x0,x1,z0,z1,y,fill,cls,ex){ return poly([p(x0,y,z0),p(x1,y,z0),p(x1,y,z1),p(x0,y,z1)],fill,cls,ex); },
      qx:function(y0,y1,z0,z1,x,fill,cls,ex){ return poly([p(x,y0,z0),p(x,y1,z0),p(x,y1,z1),p(x,y0,z1)],fill,cls,ex); },
      qz:function(x0,x1,y0,y1,z,fill,cls,ex){ return poly([p(x0,y0,z),p(x1,y0,z),p(x1,y1,z),p(x0,y1,z)],fill,cls,ex); },
      line:function(a,b,stroke,w,cls,ex){ return '<line'+(cls?' class="'+cls+'"':'')+' x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round"'+(ex||'')+'/>'; }
    };
  }
  function sh(cx,rx){ return '<ellipse class="sh" cx="'+(cx||120)+'" cy="114" rx="'+(rx||62)+'" ry="8" fill="#2B2A66" opacity=".13"/>'; }
  function pt2(a){ return a[0].toFixed(1)+','+a[1].toFixed(1); }

  var SCENES = {
  /* ---------- FASHION ---------- */
  sketch: function(){
    var I=iso(112,80,1), t=I.p(0,0,8), s='';
    s+=sh(118,66);
    s+='<g class="fl2">'+I.box(-26,-22,-2,54,44,3,IND)+I.box(-24,-20,1,50,40,7,WHT);
    var a=I.p(-12,-12,8),b=I.p(-12,12,8),c=I.p(12,12,8),d=I.p(12,-12,8);
    s+='<path class="dr" pathLength="1" d="M'+pt2(I.p(-4,-14,8))+' L'+pt2(I.p(-10,-4,8))+' L'+pt2(I.p(-14,10,8))+' L'+pt2(I.p(14,10,8))+' L'+pt2(I.p(10,-4,8))+' L'+pt2(I.p(4,-14,8))+' Z" fill="none" stroke="#E08F70" stroke-width="2.2" stroke-linejoin="round"/>';
    s+=I.qz(-20,-2,14,20,8,'#8DB9F0')+I.qz(2,20,14,20,8,'#F5B69E')+'</g>';
    s+='<g class="fl"><g transform="translate(168 52) rotate(-38)"><rect x="-34" y="-5" width="50" height="10" rx="2" fill="#F5B69E"/><rect x="-34" y="-5" width="50" height="3.5" rx="1.5" fill="#FBD2C0"/><polygon points="16,-5 31,0 16,5" fill="#FBE3D6"/><polygon points="26,-1.6 31,0 26,1.6" fill="#2B2A66"/><rect x="-40" y="-5" width="8" height="10" rx="2.5" fill="#2B2A66"/></g></g>';
    s+='<g class="fl2"><g transform="translate(44 100)"><g transform="rotate(-26)"><rect x="-10" y="-48" width="20" height="48" rx="4" fill="#8DB9F0"/></g><g transform="rotate(0)"><rect x="-10" y="-52" width="20" height="52" rx="4" fill="#F5B69E"/></g><g transform="rotate(26)"><rect x="-10" y="-48" width="20" height="48" rx="4" fill="#CFC8F5"/></g><circle cx="0" cy="-2" r="4" fill="#2B2A66"/></g></g>';
    return s;
  },
  dressform: function(){
    var s=sh(120,40);
    s+='<g class="fl2"><rect x="118" y="100" width="4" height="12" fill="#3B3A8E"/><ellipse cx="120" cy="113" rx="24" ry="5" fill="#2B2A66"/>';
    s+='<g class="tw"><rect x="115.5" y="12" width="9" height="14" rx="3" fill="#CFC8F5"/><circle cx="120" cy="11" r="4.5" fill="#F5B69E"/>';
    s+='<path d="M120,24 C107,24 97,29 91,37 C88,49 94,59 97,67 C99,75 96,81 94,87 L86,102 Q120,111 154,102 L146,87 C144,81 141,75 143,67 C146,59 152,49 149,37 C143,29 133,24 120,24 Z" fill="#E4E3F6"/>';
    s+='<path d="M120,24 C133,24 143,29 149,37 C152,49 146,59 143,67 C141,75 144,81 146,87 L154,102 Q137,107 120,108 Z" fill="#B8B3EA"/>';
    s+='<path d="M120,24 C107,24 97,29 91,37 C90,43 91,48 93,53 C103,40 112,31 120,24 Z" fill="#fff" opacity=".7"/>';
    s+='<ellipse class="dsh" cx="120" cy="68" rx="25" ry="6" fill="none" stroke="#F5B69E" stroke-width="3"/>';
    s+='</g></g>';
    s+='<g class="fl"><rect x="158" y="38" width="30" height="8" rx="2" fill="#F5B69E"/><g fill="#2B2A66"><rect x="162" y="38" width="1.5" height="4"/><rect x="168" y="38" width="1.5" height="6"/><rect x="174" y="38" width="1.5" height="4"/><rect x="180" y="38" width="1.5" height="6"/></g></g>';
    s+='<g class="tw2"><circle cx="64" cy="54" r="9" fill="#8DB9F0"/><circle cx="64" cy="54" r="3.5" fill="#fff"/></g>';
    return s;
  },
  sewing: function(){
    var I=iso(124,84,1), s=sh(120,70);
    s+='<g class="fl2">';
    s+=I.box(-46,-14,0,80,28,7,IND);
    s+=I.box(-52,-8,7,52,16,2,PCH);
    s+='<path class="march" d="M'+pt2(I.p(-50,0,9))+' L'+pt2(I.p(-2,0,9))+'" stroke="#fff" stroke-width="1.8" stroke-dasharray="4 4" fill="none"/>';
    s+=I.box(20,-9,7,12,18,42,WHT);
    s+=I.box(-46,-9,43,78,18,9,WHT);
    s+=I.box(-46,-9,38,14,18,6,LAV);
    s+='<g class="nd">'+I.line(I.p(-39,0,38),I.p(-39,0,14),'#2B2A66',2)+'</g>';
    s+='<g class="sp"><circle cx="'+I.p(10,0,60)[0].toFixed(1)+'" cy="'+I.p(10,0,60)[1].toFixed(1)+'" r="8" fill="#F5B69E"/><circle cx="'+I.p(10,0,60)[0].toFixed(1)+'" cy="'+I.p(10,0,60)[1].toFixed(1)+'" r="3" fill="#fff"/><path d="M'+(I.p(10,0,60)[0]-8).toFixed(1)+','+I.p(10,0,60)[1].toFixed(1)+' h16" stroke="#E08F70" stroke-width="1.5"/></g>';
    s+=I.qy(-30,-8,14,22,0,'#8DB9F0');
    s+='</g>';
    return s;
  },
  /* ---------- COMPUTER ---------- */
  computer: function(){
    var I=iso(120,86,1), s=sh(120,70);
    s+='<g class="fl2">'+I.box(-18,-8,0,36,12,3,DRK)+I.box(-6,-4,3,12,4,12,DRK)+I.box(-32,-6,15,64,6,42,WHT);
    s+=I.qy(-29,29,18,54,0,'#2B2A66');
    s+=I.qy(-26,2,46,51,0,'#8DB9F0','ty')+I.qy(-26,18,38,43,0,'#CFC8F5','ty ty2')+I.qy(-26,-4,30,35,0,'#F5B69E','ty ty3');
    s+=I.qy(8,22,22,26,0,'#fff','bl');
    s+=I.box(-30,10,0,52,16,3,IND)+I.box(-27,12,3,46,3,1,WHT)+I.box(-27,17,3,46,3,1,WHT)+I.box(-27,22,3,46,2,1,WHT)+I.box(30,16,0,10,14,4,PCH);
    s+='</g>';
    return s;
  },
  office: function(){
    var I=iso(116,86,1), s=sh(116,66);
    s+='<g class="fl2">'+I.box(-12,-5,0,24,10,6,DRK)+I.box(-36,-5,6,70,5,48,WHT);
    s+=I.qy(-33,31,9,51,0,'#F1EFFC');
    s+=I.qy(-33,31,44,51,0,'#3B3A8E');
    for(var i=0;i<4;i++){ s+=I.qy(-33,31,10+i*8,10.6+i*8,0,'#CFC8F5'); }
    var hs=[14,22,18,29], cs=['#8DB9F0','#F5B69E','#6463C8','#8DB9F0'];
    for(var j=0;j<4;j++){ s+=I.qy(-26+j*13,-18+j*13,11,11+hs[j],0,cs[j],'gr gr'+j); }
    s+='</g>';
    s+='<g class="fl"><g class="coin"><ellipse cx="190" cy="50" rx="17" ry="17" fill="#F5B69E"/><ellipse cx="190" cy="50" rx="13" ry="13" fill="#FBD2C0"/><text x="190" y="57" text-anchor="middle" font-size="19" font-weight="800" fill="#B9603C" font-family="Outfit,Arial,sans-serif">\u20B9</text></g></g>';
    return s;
  },
  design: function(){
    var I=iso(112,86,1), s=sh(116,66);
    s+='<g class="fl2">'+I.box(-10,-5,0,22,10,6,DRK)+I.box(-36,-5,6,70,5,48,WHT);
    s+=I.qy(-33,31,9,51,0,'#fff');
    var A=I.p(-26,0,18),B=I.p(-6,0,50),C=I.p(10,0,10),D=I.p(26,0,40);
    var d='M'+pt2(A)+' C'+pt2(B)+' '+pt2(C)+' '+pt2(D);
    s+='<path class="dr" pathLength="1" d="'+d+'" fill="none" stroke="#E08F70" stroke-width="2.6" stroke-linecap="round"/>';
    s+=I.line(A,B,'#8DB9F0',1)+I.line(D,C,'#8DB9F0',1);
    [A,D].forEach(function(q){ s+='<rect x="'+(q[0]-2.6).toFixed(1)+'" y="'+(q[1]-2.6).toFixed(1)+'" width="5.2" height="5.2" fill="#fff" stroke="#3B3A8E" stroke-width="1.4"/>'; });
    s+='<g><polygon points="0,0 -7,-13 7,-13" fill="#3B3A8E"/><rect x="-5" y="-27" width="10" height="14" rx="2" fill="#F5B69E"/><animateMotion dur="3.4s" repeatCount="indefinite" path="'+d+'" keyPoints="0;1;1" keyTimes="0;.6;1" calcMode="linear"/></g>';
    s+=I.qy(-28,-14,13,18,0,'#8DB9F0')+I.qy(-10,4,13,18,0,'#F5B69E')+I.qy(8,22,13,18,0,'#6463C8');
    s+='</g>';
    s+='<g class="fl"><circle class="pu" cx="188" cy="48" r="13" fill="#8DB9F0"/><circle class="pu pd2" cx="206" cy="66" r="9" fill="#F5B69E"/></g>';
    return s;
  },
  /* ---------- NETWORK / HARDWARE ---------- */
  router: function(){
    var I=iso(120,90,1), s=sh(120,60);
    s+='<g class="fl2">'+I.box(-22,-20,26,5,5,34,DRK)+I.box(16,-20,26,5,5,34,DRK)+I.box(-34,-14,0,66,28,10,IND);
    s+=I.qy(-30,-24,3,7,14,'#F5B69E','bl')+I.qy(-20,-14,3,7,14,'#8DB9F0','bl bl2')+I.qy(-10,-4,3,7,14,'#fff','bl bl3')+I.qy(2,26,3,7,14,'#2B2A66');
    s+='</g>';
    var cx=120,cy=44;
    s+='<g fill="none" stroke="#5F93D8" stroke-width="3.2" stroke-linecap="round"><path class="pu" d="M'+(cx-12)+','+cy+' a12,12 0 0 1 24,0"/><path class="pu pd2" d="M'+(cx-24)+','+(cy+2)+' a24,24 0 0 1 48,0" stroke="#8DB9F0"/><path class="pu pd3" d="M'+(cx-36)+','+(cy+4)+' a36,36 0 0 1 72,0" stroke="#CFE3FB"/></g><circle cx="'+cx+'" cy="'+(cy+8)+'" r="3.5" fill="#F5B69E"/>';
    return s;
  },
  netnodes: function(){
    var I=iso(120,70,1), s=sh(120,70);
    var S1=I.p(-40,-12,34), S2=I.p(36,-12,24), S3=I.p(0,36,24), top=I.p(0,0,60);
    s+=I.line(S1,S2,'#8DB9F0',2.2,'march')+I.line(S2,S3,'#8DB9F0',2.2,'march')+I.line(S3,S1,'#8DB9F0',2.2,'march');
    s+='<g class="fl2">'+I.box(-48,-20,0,16,16,34,IND)+'</g>';
    s+='<g class="fl">'+I.box(28,-20,0,16,16,24,BLU)+'</g>';
    s+='<g class="fl2">'+I.box(-10,28,0,20,16,24,PCH)+'</g>';
    var c1=I.p(-40,-12,36),c2=I.p(36,-12,26),c3=I.p(0,36,26);
    var path=function(a,b){ return 'M'+pt2(a)+' L'+pt2(b); };
    [[c1,c2,'0s','#F5B69E'],[c2,c3,'.9s','#fff'],[c3,c1,'1.7s','#8DB9F0']].forEach(function(e){
      s+='<circle r="4.2" fill="'+e[3]+'" stroke="#2B2A66" stroke-width="1"><animateMotion dur="2.6s" begin="'+e[2]+'" repeatCount="indefinite" path="'+path(e[0],e[1])+'"/></circle>';
    });
    s+='<g class="fl"><circle cx="'+top[0].toFixed(1)+'" cy="'+(top[1]-6).toFixed(1)+'" r="12" fill="#CFE3FB" stroke="#5F93D8" stroke-width="2"/><ellipse cx="'+top[0].toFixed(1)+'" cy="'+(top[1]-6).toFixed(1)+'" rx="5" ry="12" fill="none" stroke="#5F93D8" stroke-width="1.4"/><line x1="'+(top[0]-12).toFixed(1)+'" y1="'+(top[1]-6).toFixed(1)+'" x2="'+(top[0]+12).toFixed(1)+'" y2="'+(top[1]-6).toFixed(1)+'" stroke="#5F93D8" stroke-width="1.4"/></g>';
    return s;
  },
  chip: function(){
    var I=iso(112,84,1), s=sh(112,64), i;
    s+='<g class="fl2">';
    for(i=0;i<6;i++){ var o=-22+i*8.5; s+=I.line(I.p(o,-26,3),I.p(o,-30,3),'#CFC8F5',2.4)+I.line(I.p(o,26,3),I.p(o,30,3),'#CFC8F5',2.4)+I.line(I.p(-26,o,3),I.p(-30,o,3),'#CFC8F5',2.4)+I.line(I.p(26,o,3),I.p(30,o,3),'#CFC8F5',2.4); }
    s+=I.box(-26,-26,0,52,52,6,IND)+I.qz(-17,17,-17,17,6.2,'#2B2A66')+I.qz(-10,10,-10,10,6.4,'#F5B69E','pu')+'</g>';
    s+='<g class="fl"><g transform="translate(176 52)"><g class="wr"><g transform="rotate(40)"><rect x="-4.5" y="-6" width="9" height="46" rx="3" fill="#8DB9F0"/><path d="M-12,-8 a12,12 0 1 1 24,0 l-7,0 a5,5 0 1 0 -10,0 z" fill="#5F93D8"/><rect x="-4.5" y="-6" width="3" height="46" rx="1.5" fill="#CFE3FB"/></g></g></g></g>';
    return s;
  },
  /* ---------- DEVOPS ---------- */
  terminal: function(){
    var I=iso(116,86,1), s=sh(116,66);
    s+='<g class="fl2">'+I.box(-36,-5,6,72,5,50,DRK);
    s+=I.qy(-33,33,9,53,0,'#17173A');
    s+=I.qy(-33,33,46,53,0,'#34345E');
    s+=I.qy(-30,-27,48.5,51,0,'#F5B69E')+I.qy(-25,-22,48.5,51,0,'#8DB9F0')+I.qy(-20,-17,48.5,51,0,'#fff');
    s+=I.qy(-30,-26,38,42,0,'#F5B69E')+I.qy(-24,8,38,41,0,'#8DB9F0','ty')+I.qy(-30,-26,29,33,0,'#F5B69E')+I.qy(-24,22,29,32,0,'#CFC8F5','ty ty2')+I.qy(-30,-26,20,24,0,'#F5B69E')+I.qy(-24,-6,20,23,0,'#fff','ty ty3')+I.qy(-2,4,19.5,24,0,'#fff','bl');
    s+=I.box(-14,-5,0,28,10,6,DRK)+'</g>';
    s+='<g class="fl"><text x="178" y="46" font-size="26" font-weight="800" fill="#3B3A8E" font-family="monospace">&gt;_</text></g>';
    return s;
  },
  containers: function(){
    var I=iso(112,84,1), s=sh(112,64);
    s+='<g class="fl2">'+I.box(-34,-18,0,56,36,16,BLU)+'</g>';
    s+='<g class="fl">'+I.box(-34,-18,17,56,36,16,PCH)+'</g>';
    s+='<g class="fl2 fd3">'+I.box(-34,-18,34,56,36,16,IND)+'</g>';
    [-26,-14,-2,10].forEach(function(x){ s+=I.qy(x,x+2,2,14,18,'rgba(255,255,255,.55)'); s+=I.qy(x,x+2,19,31,18,'rgba(255,255,255,.55)'); s+=I.qy(x,x+2,36,48,18,'rgba(255,255,255,.4)'); });
    var cx=186,cy=46, spokes='';
    for(var k=0;k<7;k++){ var a=k*2*Math.PI/7; spokes+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+Math.cos(a)*19).toFixed(1)+'" y2="'+(cy+Math.sin(a)*19).toFixed(1)+'" stroke="#3B3A8E" stroke-width="3"/><circle cx="'+(cx+Math.cos(a)*21).toFixed(1)+'" cy="'+(cy+Math.sin(a)*21).toFixed(1)+'" r="3.4" fill="#F5B69E"/>'; }
    s+='<g class="fl"><g class="sp"><circle cx="'+cx+'" cy="'+cy+'" r="17" fill="#CFE3FB" stroke="#3B3A8E" stroke-width="3"/>'+spokes+'<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="#3B3A8E"/></g></g>';
    return s;
  },
  cloud: function(){
    var s=sh(120,58);
    s+='<g class="fl2"><path d="M70,84 a20,20 0 0 1 4,-39 a28,28 0 0 1 52,-8 a24,24 0 0 1 34,24 a17,17 0 0 1 -4,23 z" fill="#CFE3FB"/><path d="M78,84 a20,20 0 0 1 2,-30 a28,28 0 0 1 46,-14 a24,24 0 0 1 30,22 a17,17 0 0 1 -4,22 z" fill="#fff" opacity=".7"/><path d="M70,84 h84 a17,17 0 0 0 5,-6 H66 a20,20 0 0 0 4,6 z" fill="#8DB9F0"/></g>';
    s+='<g class="fl"><g class="sp"><g fill="none" stroke="#3B3A8E" stroke-width="4" stroke-linecap="round"><path d="M104,62 a16,16 0 0 1 28,-8"/><path d="M136,62 a16,16 0 0 1 -28,8"/></g><polygon points="134,48 136,60 124,56" fill="#3B3A8E"/><polygon points="106,68 104,56 116,60" fill="#3B3A8E"/></g></g>';
    s+='<line x1="46" y1="104" x2="194" y2="104" stroke="#CFC8F5" stroke-width="3" stroke-linecap="round"/>';
    [[56,'#8DB9F0'],[96,'#F5B69E'],[136,'#6463C8'],[176,'#3B3A8E']].forEach(function(e,i){ s+='<rect class="pu pd'+(i+1)+'" x="'+(e[0]-7)+'" y="97" width="14" height="14" rx="3.5" fill="'+e[1]+'"/>'; });
    s+='<circle r="3.6" fill="#fff" stroke="#2B2A66" stroke-width="1"><animateMotion dur="3s" repeatCount="indefinite" path="M46,104 L194,104"/></circle>';
    return s;
  },
  /* ---------- TUITION ---------- */
  blocks: function(){
    var I=iso(118,92,1.05), s=sh(118,56);
    function cube(x,y,z,c,L,cls){
      var g=I.box(x,y,z,24,24,24,c,cls);
      var f=I.p(x+12,y+24,z+12), r=I.p(x+24,y+12,z+12);
      return g+'<text transform="matrix(.866 .5 0 1 '+(f[0]-7).toFixed(1)+' '+(f[1]+6).toFixed(1)+')" font-size="17" font-weight="800" fill="#2B2A66" font-family="Outfit,Arial,sans-serif">'+L+'</text>'+
             '<text transform="matrix(.866 -.5 0 1 '+(r[0]-8).toFixed(1)+' '+(r[1]+10).toFixed(1)+')" font-size="15" font-weight="800" fill="#fff" opacity=".85" font-family="Outfit,Arial,sans-serif">'+(cls&&cls.indexOf('b2')>-1?'2':cls&&cls.indexOf('b3')>-1?'3':'1')+'</text>';
    }
    s+=cube(-30,-12,0,PCH,'A','bn')+cube(0,-12,0,BLU,'B','bn b2')+cube(-15,-12,25,LAV,'C','bn b3');
    return s;
  },
  books: function(){
    var I=iso(112,88,1), s=sh(112,66);
    s+='<g class="fl2">'+I.box(-32,-20,0,60,40,10,BLU)+I.qy(-30,26,2,8,20,'#fff')+'</g>';
    s+='<g class="fl">'+I.box(-26,-16,11,52,34,9,PCH)+I.qy(-24,22,13,18,18,'#fff')+'</g>';
    s+='<g class="fl2 fd3">'+I.box(-30,-18,21,56,38,8,IND)+I.qy(-28,24,22.5,26.5,20,'#fff')+'</g>';
    var cx=188,cy=50;
    s+='<g class="fl"><circle cx="'+cx+'" cy="'+cy+'" r="20" fill="#8DB9F0"/><circle cx="'+(cx-4)+'" cy="'+(cy-5)+'" r="11" fill="#CFE3FB" opacity=".7"/><g class="tw" fill="none" stroke="#2B2A66" stroke-width="1.6"><ellipse cx="'+cx+'" cy="'+cy+'" rx="9" ry="20"/><ellipse cx="'+cx+'" cy="'+cy+'" rx="2" ry="20"/></g><line x1="'+(cx-20)+'" y1="'+cy+'" x2="'+(cx+20)+'" y2="'+cy+'" stroke="#2B2A66" stroke-width="1.6"/><path d="M'+(cx-6)+','+(cy+22)+' q6,8 12,0" stroke="#2B2A66" stroke-width="2" fill="none"/><rect x="'+(cx-9)+'" y="'+(cy+28)+'" width="18" height="4" rx="2" fill="#3B3A8E"/></g>';
    return s;
  },
  cap: function(){
    var I=iso(120,86,1), s=sh(120,60);
    s+='<g class="fl2">'+I.box(-28,-20,0,56,40,8,PCH)+I.qy(-26,24,1.8,5.6,20,'#fff')+'</g>';
    s+='<g class="fl">'+I.box(-13,-13,24,26,26,15,DRK)+I.box(-34,-34,38,68,68,3.5,DRK);
    var c=I.p(0,0,41.5);
    s+=I.qz(-34,34,-34,34,41.5,'#2B2A66');
    var e=I.p(34,34,41.5);
    s+='<circle cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="3" fill="#F5B69E"/>';
    s+='<g class="sw"><line x1="'+c[0].toFixed(1)+'" y1="'+c[1].toFixed(1)+'" x2="'+(e[0]-4).toFixed(1)+'" y2="'+(e[1]-3).toFixed(1)+'" stroke="#F5B69E" stroke-width="2"/><line x1="'+(e[0]-4).toFixed(1)+'" y1="'+(e[1]-3).toFixed(1)+'" x2="'+(e[0]-4).toFixed(1)+'" y2="'+(e[1]+13).toFixed(1)+'" stroke="#F5B69E" stroke-width="3" stroke-linecap="round"/></g></g>';
    [[44,34],[196,40],[168,22]].forEach(function(q,i){ s+='<path class="pu pd'+(i+1)+'" d="M'+q[0]+','+(q[1]-9)+' l2.6,6.4 6.4,2.6 -6.4,2.6 -2.6,6.4 -2.6,-6.4 -6.4,-2.6 6.4,-2.6 z" fill="#F5B69E"/>'; });
    return s;
  }
  };

  var MAP = [
    [/fashion designing\s*[\u2014-]\s*basic/i,'sketch','Sketchbook, pencil and fabric swatches'],
    [/fashion designing\s*[\u2014-]\s*advanced/i,'dressform','Dress form with measuring tape'],
    [/dress making|tailoring/i,'sewing','Sewing machine'],
    [/computer basics/i,'computer','Computer with keyboard and mouse'],
    [/ms office|tally/i,'office','Spreadsheet with growing bars'],
    [/dtp|graphic/i,'design','Graphic design artboard and pen tool'],
    [/basic networking/i,'router','Wi-Fi router'],
    [/advanced networking/i,'netnodes','Network nodes exchanging data'],
    [/hardware|troubleshoot/i,'chip','Processor chip and wrench'],
    [/linux|shell/i,'terminal','Linux terminal'],
    [/docker|kubernetes/i,'containers','Stacked containers and Kubernetes wheel'],
    [/ci\/cd|cloud/i,'cloud','Cloud with CI/CD loop'],
    [/primary/i,'blocks','Alphabet blocks'],
    [/middle/i,'books','Books and globe'],
    [/secondary/i,'cap','Graduation cap on a book']
  ];
  function build(){
    document.querySelectorAll('.course-card').forEach(function(card){
      var h=card.querySelector('h3'), head=card.querySelector('.course-header'); if(!h||!head) return;
      var t=h.textContent.trim();
      for(var i=0;i<MAP.length;i++){
        if(MAP[i][0].test(t) && SCENES[MAP[i][1]]){
          head.innerHTML='<svg class="c3" viewBox="0 -20 240 144" role="img" aria-label="'+MAP[i][2]+'" preserveAspectRatio="xMidYMid meet">'+SCENES[MAP[i][1]]()+'</svg>';
          head.classList.add('has-3d'); break;
        }
      }
    });
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();
