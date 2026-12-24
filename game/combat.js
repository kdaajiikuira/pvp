(function (root) {
  const {W,classes}=root.SkyboundConfig;

  function burst(state,x,y,n,color){
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2,s=35+Math.random()*180;
      state.particles.push({
        x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,
        life:.25+Math.random()*.4,max:.65,color,r:2+Math.random()*3,
      });
    }
  }
  function jump(state,f){
    if(f.jumps>=2)return;
    f.vy=-630;
    f.ground=false;
    f.jumps++;
    burst(state,f.x,f.y+58,8,f.jumps===2?'#b9a8ff':'#d7e8ff');
  }
  function hit(state,target,damage,dir,knock=115){
    if(target.invuln>0)return;
    target.hp=Math.max(0,target.hp-damage);
    target.invuln=.22;
    target.x=Math.max(35,Math.min(W-35,target.x+dir*knock));
    target.vy=-150;
    state.screenShake=7;
    burst(state,target.x,target.y+26,10,'#ffb3a5');
  }
  function attack(state,a,b,isAi){
    const c=classes[a.kind];
    if(a.attackCd>0)return;
    a.attackCd=c.rate*(isAi?1.2:1);
    if(c.projectile){
      const speed=a.kind==='sniper'?850:520;
      state.projectiles.push({
        x:a.x+a.face*28,y:a.y+24,vx:a.face*speed,owner:a,
        damage:c.damage,r:a.kind==='sniper'?5:10,color:c.color,life:1.4,skill:false,
      });
      burst(state,a.x+a.face*22,a.y+25,4,c.color);
    }else{
      const dist=Math.abs(a.x-b.x);
      if(dist<c.range&&Math.abs(a.y-b.y)<76){
        const dir=Math.sign(b.x-a.x)||a.face;
        hit(state,b,c.damage,dir);
        burst(state,b.x,b.y+30,9,'#ffe9a8');
      }
    }
  }
  function skill(state,a,b){
    if(a.skillCd>0)return;
    a.skillCd=a.kind==='knight'?4.5:6.5;
    if(a.kind==='knight'){
      a.x+=a.face*125;
      hit(state,b,22,a.face,92);
      burst(state,a.x,a.y+25,13,'#fff0ad');
    }else if(a.kind==='mage'){
      state.projectiles.push({
        x:a.x+a.face*25,y:a.y+20,vx:a.face*360,owner:a,
        damage:21,r:25,color:'#d49aff',life:1.1,skill:true,
      });
      burst(state,a.x+a.face*25,a.y+20,10,'#edc9ff');
    }else{
      state.projectiles.push({
        x:a.x+a.face*28,y:a.y+25,vx:a.face*1050,owner:a,
        damage:27,r:7,color:'#9cf2ff',life:1.2,skill:true,
      });
      burst(state,a.x+a.face*25,a.y+25,8,'#c7fbff');
    }
  }
  function applyInput(state,f,target,input){
    f.vx=0;
    if(input.left)f.vx=-f.speed;
    if(input.right)f.vx=f.speed;
    if(f.vx)f.face=Math.sign(f.vx);
    else f.face=Math.sign(target.x-f.x)||f.face;
    if(input.attack)attack(state,f,target,false);
    if(input.skill)skill(state,f,target);
  }

  root.SkyboundCombat={burst,jump,hit,attack,skill,applyInput};
})(globalThis);
