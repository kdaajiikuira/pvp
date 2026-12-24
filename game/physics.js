(function (root) {
  const {FLOOR,GRAVITY,W,classes,platforms}=root.SkyboundConfig;

  function emptyInput(){return{left:false,right:false,jump:false,attack:false,skill:false}}
  function fighter(kind,x,face,ai=false){
    const c=classes[kind];
    return{
      kind,x,y:FLOOR-58,vx:0,vy:0,face,hp:c.hp,maxHp:c.hp,speed:c.speed,
      ground:true,jumps:0,attackCd:0,skillCd:0,invuln:0,ai,
      aiThink:0,aiMove:0,aiJump:0,anim:0,
    };
  }
  function updateFighter(f,dt,height){
    f.attackCd=Math.max(0,f.attackCd-dt);
    f.skillCd=Math.max(0,f.skillCd-dt);
    f.invuln=Math.max(0,f.invuln-dt);
    f.anim+=dt*9;
    if(!f.ground)f.vy+=GRAVITY*dt;
    f.x+=f.vx*dt;
    f.y+=f.vy*dt;
    f.x=Math.max(35,Math.min(W-35,f.x));

    let landed=false;
    const oldBottom=f.y+58;
    if(f.vy>=0&&oldBottom>=FLOOR&&oldBottom-f.vy*dt<=FLOOR){
      f.y=FLOOR-58;
      f.vy=0;
      f.ground=true;
      f.jumps=0;
      landed=true;
    }
    for(const p of platforms){
      const bottom=f.y+58;
      if(f.vy>=0&&bottom>=p.y&&bottom-f.vy*dt<=p.y&&f.x>p.x-24&&f.x<p.x+p.w+24){
        f.y=p.y-58;
        f.vy=0;
        f.ground=true;
        f.jumps=0;
        landed=true;
      }
    }
    if(!landed&&f.y+58<FLOOR)f.ground=false;
    if(f.y>height+300){
      f.y=FLOOR-58;
      f.vy=0;
      f.hp-=8;
    }
  }

  root.SkyboundPhysics={emptyInput,fighter,updateFighter};
})(globalThis);
