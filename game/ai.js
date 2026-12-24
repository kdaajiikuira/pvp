(function (root) {
  const {classes}=root.SkyboundConfig;
  const combat=root.SkyboundCombat;

  function aiUpdate(state,dt,player,enemy){
    enemy.aiThink-=dt;
    const dist=player.x-enemy.x,abs=Math.abs(dist),c=classes[enemy.kind];
    enemy.face=Math.sign(dist)||enemy.face;
    if(enemy.aiThink<=0){
      enemy.aiThink=.12+Math.random()*.16;
      enemy.aiMove=abs>c.range*.72?Math.sign(dist):abs<c.range*.4?-Math.sign(dist):0;
      if(Math.random()<.14&&enemy.ground&&Math.abs(player.y-enemy.y)>55)enemy.aiJump=.18;
    }
    enemy.vx=enemy.aiMove*enemy.speed*.78;
    if(enemy.aiJump>0){
      enemy.aiJump-=dt;
      if(enemy.ground)combat.jump(state,enemy);
    }
    if(player.y<enemy.y-55&&enemy.ground&&Math.random()<dt*.75)combat.jump(state,enemy);
    if(abs<c.range*1.12&&Math.abs(player.y-enemy.y)<150)combat.attack(state,enemy,player,true);
    if(abs<390&&enemy.skillCd<=0&&Math.random()<dt*.7)combat.skill(state,enemy,player);
  }

  root.SkyboundAI={aiUpdate};
})(globalThis);
