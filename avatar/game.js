(function (root) {
  const durations={jump:250,'double-jump':450,land:600,attack:700,skill:1150,hit:800};
  const expressions={
    jump:'jump','air-up':'jump','air-down':'fall','double-jump':'fierce',
    land:'land',attack:'fierce',skill:'fierce',hit:'hit',ko:'ko',
  };

  function createMotionTracker(fighter){
    let previous=snapshot(fighter),active=null,until=0,serial=0;
    function snapshot(f){
      return {hp:f.hp,jumps:f.jumps,ground:f.ground,attackCd:f.attackCd,skillCd:f.skillCd};
    }
    return function observe(f,now){
      let action=null;
      const skillInProgress=active==='skill'&&now<until;
      if(f.hp<=0){if(active!=='ko')action='ko'}
      else if(f.hp<previous.hp&&!skillInProgress)action='hit';
      else if(f.skillCd>previous.skillCd)action='skill';
      else if(f.attackCd>previous.attackCd)action='attack';
      else if(f.jumps>previous.jumps)action=f.jumps>1?'double-jump':'jump';
      else if(f.ground&&!previous.ground)action='land';
      previous=snapshot(f);
      if(action){active=action;until=action==='ko'?Infinity:now+durations[action];serial++}
      if(f.hp<=0)return {motion:'ko',serial};
      if(active&&now<until)return {motion:active,serial};
      active=null;
      return {motion:f.ground?(f.vx?'walk':'idle'):(f.vy<0?'air-up':'air-down'),serial};
    };
  }

  function create(host,kind,fighter){
    const shadow=host.shadowRoot||host.attachShadow({mode:'open'});
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href='avatar/motion.css';
    const style=document.createElement('style');
    style.textContent=`
      #avatar{display:block;width:100%;height:100%}
      #avatar [hidden]{display:none}
      #avatar.anim-jump #fighter{animation:game-jump .25s ease-out}
      #avatar.anim-double-jump #fighter{transform-origin:256px 270px;animation:game-double-jump .45s ease-out}
      #avatar.anim-air-up #fighter{transform-origin:256px 270px;transform:rotate(-5deg)}
      #avatar.anim-air-down #fighter{transform-origin:256px 270px;transform:rotate(5deg)}
      #avatar.anim-ko #fighter{transform-origin:256px 320px;animation:game-ko .65s ease-out forwards}
      @keyframes game-jump{0%,100%{transform:scale(1)}45%{transform:scale(.96,1.04)}}
      @keyframes game-double-jump{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
      @keyframes game-ko{to{transform:rotate(75deg)}}
    `;
    const svg=root.SkyboundAvatarSprite.create();
    svg.setAttribute('aria-hidden','true');
    const preset=root.AvatarModel.preset(kind);
    root.SkyboundAvatarSprite.configure(svg,preset);
    shadow.replaceChildren(link,style,svg);
    const tracker=createMotionTracker(fighter);
    let lastMotion='',lastSerial=-1,current={motion:'idle',serial:0};
    function observe(f,now){current=tracker(f,now)}
    function render(f,x,y,now){
      observe(f,now);
      const {motion,serial}=current;
      if(motion!==lastMotion||serial!==lastSerial){
        svg.removeAttribute('class');
        if(motion!=='idle'){
          svg.getBoundingClientRect();
          svg.classList.add('anim-'+motion);
        }
        root.SkyboundAvatarSprite.showExpression(svg,expressions[motion]||preset.expression);
        lastMotion=motion;lastSerial=serial;
      }
      host.style.transform=`translate(${x-50}px,${y+58-454*100/512}px) scaleX(${f.face<0?-1:1})`;
      host.style.opacity=f.invuln>0&&Math.floor(now/55)%2===0?'.45':'1';
    }
    return {observe,render};
  }
  root.SkyboundAvatarGame={create,createMotionTracker};
})(globalThis);
