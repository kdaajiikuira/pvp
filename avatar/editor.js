(function () {
  const model=globalThis.AvatarModel;
  const avatar=document.querySelector('#avatar');
  const status=document.querySelector('#status');
  const storageKey='skybound-avatar-workshop-v1';
  const fields=['hair','expression','weapon','armor','cape','hat','skinColor','hairColor','outfitColor'];
  const controls=Object.fromEntries(fields.map(key=>[key,document.getElementById(key)]));
  const arm=document.querySelector('#weapon-arm');
  const fighter=document.querySelector('#fighter');
  const motionStatus=document.querySelector('#motion-status');
  const motionLabels={
    idle:'待機中',walk:'歩行を再生中',jump:'ジャンプを再生中',fall:'落下を再生中',
    'double-jump':'二段ジャンプを再生中',land:'着地を再生中',
    attack:'通常攻撃を再生中',skill:'スキルを再生中',hit:'被弾を再生中',ko:'戦闘不能を再生中',
  };
  const motionExpressions={
    jump:'jump',fall:'fall','double-jump':'fierce',land:'land',
    attack:'fierce',skill:'fierce',hit:'hit',ko:'ko',
  };
  const motionClasses=Object.keys(motionLabels).filter(motion=>motion!=='idle').map(motion=>'anim-'+motion);
  let state=model.preset('knight');
  let loopMotion='idle';
  let currentMotion='idle';

  function message(text,error=false){status.textContent=text;status.classList.toggle('error',error)}
  function showExpression(target,expression){
    target.querySelectorAll('[data-expression]').forEach(node=>node.toggleAttribute('hidden',node.dataset.expression!==expression));
  }
  function render(){
    for(const key of fields){
      if(controls[key].type==='checkbox')controls[key].checked=state[key];
      else controls[key].value=state[key];
    }
    avatar.querySelectorAll('[data-hair]').forEach(node=>node.toggleAttribute('hidden',node.dataset.hair!==state.hair));
    showExpression(avatar,motionExpressions[currentMotion]||state.expression);
    avatar.querySelectorAll('[data-weapon]').forEach(node=>node.toggleAttribute('hidden',node.dataset.weapon!==state.weapon));
    avatar.dataset.weapon=state.weapon;
    for(const part of ['armor','cape','hat'])document.getElementById(part+'-part').toggleAttribute('hidden',!state[part]);
    for(const part of ['face','neck','hands'])document.getElementById(part).setAttribute('fill',state.skinColor);
    for(const part of ['hair-back','hair-front'])document.getElementById(part).setAttribute('fill',state.hairColor);
    for(const part of ['outfit','sleeves'])document.getElementById(part).setAttribute('fill',state.outfitColor);
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download=name;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function playMotion(motion){
    if(motion==='idle'||motion==='walk')loopMotion=motion;
    currentMotion=motion;
    avatar.classList.remove(...motionClasses);
    if(motion!=='idle'){
      avatar.getBoundingClientRect();
      avatar.classList.add('anim-'+motion);
    }
    document.querySelectorAll('[data-motion]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.motion===motion)));
    motionStatus.textContent=motionLabels[motion];
    showExpression(avatar,motionExpressions[motion]||state.expression);
  }
  document.querySelectorAll('[data-motion]').forEach(button=>button.addEventListener('click',()=>playMotion(button.dataset.motion)));
  arm.addEventListener('animationend',event=>{
    if(event.target===arm)playMotion(loopMotion);
  });
  fighter.addEventListener('animationend',event=>{
    if(event.target===fighter)playMotion(loopMotion);
  });
  for(const key of fields){
    controls[key].addEventListener('input',()=>{
      if(key==='weapon')playMotion('idle');
      state[key]=controls[key].type==='checkbox'?controls[key].checked:controls[key].value;
      render();message('編集中です。「この端末に保存」で保存できます。');
    });
  }
  document.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>{
    playMotion('idle');
    state=model.preset(button.dataset.preset);
    render();message('プリセットを適用しました。');
  }));
  document.querySelectorAll('.background-choice').forEach(button=>button.addEventListener('click',()=>{
    document.querySelector('#stage').dataset.background=button.dataset.background;
    document.querySelectorAll('.background-choice').forEach(item=>{
      const selected=item===button;
      item.classList.toggle('selected',selected);item.setAttribute('aria-pressed',String(selected));
    });
  }));
  document.querySelector('#save').addEventListener('click',()=>{
    try{localStorage.setItem(storageKey,model.serialize(state));message('このブラウザーに保存しました。')}
    catch(error){console.error('アバターの保存に失敗しました:',error);message('保存できませんでした。JSONで書き出してください。',true)}
  });
  document.querySelector('#export-json').addEventListener('click',()=>{
    try{download(new Blob([model.serialize(state)],{type:'application/json'}),'skybound-avatar.json');message('JSONを書き出しました。')}
    catch(error){console.error('JSONの書き出しに失敗しました:',error);message('JSONを書き出せませんでした。',true)}
  });
  document.querySelector('#import-button').addEventListener('click',()=>document.querySelector('#import-json').click());
  document.querySelector('#import-json').addEventListener('change',async event=>{
    const input=event.currentTarget,file=input.files[0];
    if(!file)return;
    try{
      if(file.size>65536)throw new Error('ファイルが大きすぎます。');
      state=model.validate(JSON.parse(await file.text()));
      playMotion('idle');
      render();message('JSONを読み込みました。保存するには「この端末に保存」を押してください。');
    }catch(error){console.error('JSONの読み込みに失敗しました:',error);message('JSONを読み込めませんでした。対応するアバターファイルを選んでください。',true)}
    finally{input.value=''}
  });
  document.querySelector('#export-png').addEventListener('click',()=>{
    const copy=avatar.cloneNode(true);
    showExpression(copy,state.expression);
    copy.querySelectorAll('[hidden]').forEach(node=>node.remove());
    copy.removeAttribute('role');copy.removeAttribute('aria-label');
    copy.setAttribute('width','512');copy.setAttribute('height','512');
    const svg=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'});
    const url=URL.createObjectURL(svg),image=new Image();
    image.onload=()=>{
      try{
        const canvas=document.createElement('canvas');
        canvas.width=512;canvas.height=512;
        const context=canvas.getContext('2d');
        if(!context)throw new Error('Canvasが利用できません。');
        context.drawImage(image,0,0);
        canvas.toBlob(blob=>{
          if(!blob){message('PNGを書き出せませんでした。',true);return}
          try{download(blob,'skybound-avatar.png');message('透過PNGを書き出しました。')}
          catch(error){console.error('PNGの書き出しに失敗しました:',error);message('PNGを書き出せませんでした。',true)}
        },'image/png');
      }catch(error){console.error('PNGの生成に失敗しました:',error);message('PNGを書き出せませんでした。',true)}
      finally{URL.revokeObjectURL(url)}
    };
    image.onerror=()=>{URL.revokeObjectURL(url);message('PNG画像を生成できませんでした。',true)};
    image.src=url;
  });
  try{
    const saved=localStorage.getItem(storageKey);
    if(saved){state=model.validate(JSON.parse(saved));message('保存済みのアバターを読み込みました。')}
  }catch(error){console.error('保存済みアバターの読み込みに失敗しました:',error);message('保存データを読み込めませんでした。JSONから復元できます。',true)}
  render();
})();
