(function (root) {
  const {W}=root.SkyboundConfig;
  const physics=root.SkyboundPhysics;
  const combat=root.SkyboundCombat;
  const ai=root.SkyboundAI;

  function createMatch(playerKind,enemyKind,playerIndex=0,isAi=false){
    const state={
      player:physics.fighter(playerKind,playerIndex===0?270:1730,playerIndex===0?1:-1),
      enemy:physics.fighter(enemyKind,playerIndex===0?1730:270,playerIndex===0?-1:1,isAi),
      projectiles:[],particles:[],elapsed:0,screenShake:0,
    };
    let localInput=physics.emptyInput(),remoteInput=physics.emptyInput();
    const {player,enemy,projectiles,particles}=state;

    function setInput(side,input){
      if(side!=='player'&&side!=='enemy')throw new Error('Invalid fighter side: '+side);
      const local=side==='player',f=local?player:enemy,target=local?enemy:player;
      const previous=local?localInput:remoteInput;
      if(input.jump&&!previous.jump)combat.jump(state,f);
      if(input.attack&&!previous.attack)combat.attack(state,f,target,false);
      if(input.skill&&!previous.skill)combat.skill(state,f,target);
      if(local)localInput={...input};else remoteInput={...input};
    }
    function update(dt,height){
      state.elapsed+=dt;
      combat.applyInput(state,player,enemy,localInput);
      if(isAi)ai.aiUpdate(state,dt,player,enemy);
      else combat.applyInput(state,enemy,player,remoteInput);
      physics.updateFighter(player,dt,height);
      physics.updateFighter(enemy,dt,height);

      for(let i=projectiles.length-1;i>=0;i--){
        const p=projectiles[i];
        p.x+=p.vx*dt;
        p.life-=dt;
        const target=p.owner===player?enemy:player;
        if(Math.abs(p.x-target.x)<p.r+22&&Math.abs(p.y-(target.y+28))<p.r+28){
          combat.hit(state,target,p.damage,Math.sign(p.vx),p.skill?145:90);
          combat.burst(state,p.x,p.y,8,p.color);
          projectiles.splice(i,1);
          continue;
        }
        if(p.life<=0||p.x<0||p.x>W)projectiles.splice(i,1);
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.x+=p.vx*dt;
        p.y+=p.vy*dt;
        p.vy+=400*dt;
        p.life-=dt;
        if(p.life<=0)particles.splice(i,1);
      }
      state.screenShake=Math.max(0,state.screenShake-dt*28);
      return player.hp<=0||enemy.hp<=0||state.elapsed>=60;
    }
    return {state,setInput,update};
  }

  root.SkyboundMatch={createMatch};
})(globalThis);
