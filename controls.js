(function (root) {
  function create({app,canvas,arena,pad,isActive,onInput}){
    const keys=new Set(),mouse=new Set(),pointers=new Map();
    const buttons=[...pad.querySelectorAll('[data-input]')];
    function down(...names){return names.some(name=>keys.has(name)||[...pointers.values()].includes(name))}
    function read(){
      return {
        left:down('a','arrowleft','left'),right:down('d','arrowright','right'),
        jump:down('w','arrowup',' ','jump'),attack:down('j','attack')||mouse.has(0),
        skill:down('k','skill')||mouse.has(2),
      };
    }
    function notify(){if(isActive())onInput(read())}
    function reset(send=true){
      keys.clear();mouse.clear();pointers.clear();
      buttons.forEach(button=>button.classList.remove('pressed'));
      if(send)notify();
    }
    root.addEventListener('keydown',event=>{
      if(!isActive())return;
      const key=event.key.toLowerCase();
      if(['arrowleft','arrowright','arrowup',' ','arrowdown'].includes(key))event.preventDefault();
      keys.add(key);notify();
    });
    root.addEventListener('keyup',event=>{
      keys.delete(event.key.toLowerCase());notify();
    });
    root.addEventListener('blur',()=>reset());
    canvas.addEventListener('mousedown',event=>{
      if(!isActive()||![0,2].includes(event.button))return;
      mouse.add(event.button);event.preventDefault();notify();
    });
    root.addEventListener('mouseup',event=>{mouse.delete(event.button);notify()});
    canvas.addEventListener('contextmenu',event=>event.preventDefault());
    canvas.addEventListener('pointerdown',event=>{
      if(isActive()&&event.pointerType==='touch'&&event.cancelable)event.preventDefault();
    });
    buttons.forEach(button=>{
      const action=button.dataset.input;
      button.addEventListener('pointerdown',event=>{
        if(!isActive())return;
        event.preventDefault();
        pointers.set(event.pointerId,action);
        button.setPointerCapture(event.pointerId);
        button.classList.add('pressed');notify();
      });
      for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
        if(pointers.get(event.pointerId)!==action)return;
        event.preventDefault();pointers.delete(event.pointerId);
        button.classList.toggle('pressed',[...pointers.values()].includes(action));notify();
      });
    });
    for(const element of [arena,pad]){
      for(const type of ['touchmove','contextmenu']){
        element.addEventListener(type,event=>{
          if(isActive()&&event.cancelable)event.preventDefault();
        },{passive:false});
      }
    }
    for(const type of ['gesturestart','gesturechange','gestureend'])app.addEventListener(type,event=>{
      if(isActive()&&event.cancelable)event.preventDefault();
    },{passive:false});
    return {reset};
  }
  root.SkyboundControls={create};
})(globalThis);
