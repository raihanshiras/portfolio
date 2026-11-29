import * as THREE from "three";
function organicPath(points) {
  return new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, "centripetal", 0.35);
}
function sweptRibbon(curve, options) {
  const segments=360, bevelSteps=12, frames=curve.computeFrenetFrames(segments,false);
  const positions=[], colors=[], indices=[];
  const a=new THREE.Color(options.colorA), b=new THREE.Color(options.colorB), c=new THREE.Color(options.colorC);
  for(let i=0;i<=segments;i++){
    const u=i/segments, center=curve.getPointAt(u), n=frames.normals[i], bin=frames.binormals[i];
    const taper=Math.pow(Math.max(.025,Math.sin(Math.PI*u)),.32);
    const width=options.width*taper*(.82+.18*Math.sin(u*Math.PI*2+options.phase));
    const thick=options.thickness*(.88+.12*Math.sin(u*Math.PI*4));
    for(let j=0;j<=bevelSteps;j++){
      const v=j/bevelSteps, across=(v*2-1)*width, edge=Math.pow(Math.abs(v*2-1),5);
      const p=center.clone().addScaledVector(n,across).addScaledVector(bin,(edge-.35)*thick);
      positions.push(p.x,p.y,p.z);
      const highlight=Math.pow(Math.max(0,1-Math.abs(v*2-1)),5);
      const longitudinal=.5+.5*Math.sin(u*Math.PI*2+options.phase);
      const color=a.clone().lerp(b,longitudinal*.62).lerp(c,highlight*.7);
      colors.push(color.r,color.g,color.b);
    }
  }
  for(let i=0;i<segments;i++) for(let j=0;j<bevelSteps;j++){
    const p=i*(bevelSteps+1)+j, q=p+bevelSteps+1;
    indices.push(p,p+1,q,q,p+1,q+1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
function edgeTrace(curve,color){
  const g=new THREE.TubeGeometry(curve,300,.012,8,false);
  return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.62,blending:THREE.AdditiveBlending,depthWrite:false}));
}
export function createTriadForms(THREERef,materials){
  const designs=[
    {path:organicPath([[-1.12,-1.42,.12],[-1.28,-.62,-.02],[-1.16,.30,-.18],[-.70,1.18,-.12],[.04,1.48,.16],[.82,1.18,.30],[1.20,.42,.18],[1.10,-.52,-.12],[.72,-1.32,-.24]]),width:.22,thickness:.075,phase:.3,colorA:"#e8f6d8",colorB:"#7c9a66",colorC:"#ffffff"},
    {path:organicPath([[-1.62,.86,-.62],[-1.06,1.12,-.30],[-.38,.74,.12],[.34,.08,.48],[1.04,-.52,.56],[1.66,-.44,.22],[1.54,.22,-.18],[.82,.62,-.46],[.10,.32,-.62]]),width:.27,thickness:.055,phase:2.2,colorA:"#dbe8d2",colorB:"#81977b",colorC:"#f8fff2"},
    {path:organicPath([[-1.30,-1.36,-.52],[-.58,-1.10,-.16],[.12,-.54,.30],[.58,.18,.62],[.72,.92,.46],[1.22,1.40,.12],[1.66,1.02,-.26],[1.32,.40,-.58],[.62,.12,-.72]]),width:.18,thickness:.045,phase:4.4,colorA:"#d7edbb",colorB:"#89a975",colorC:"#ffffff"}
  ];
  return designs.map((d,i)=>{
    const mesh=new THREERef.Mesh(sweptRibbon(d.path,d),materials[i]);
    mesh.position.set([-.30,.24,.02][i],[.02,-.06,.12][i],[.22,-.18,.42][i]);
    mesh.rotation.set([.08,-.32,.48][i],[.18,.82,-.64][i],[-.18,.16,.54][i]);
    mesh.add(edgeTrace(d.path,["#d9f5b0","#dcead1","#c6e2a6"][i])); return mesh;
  });
}