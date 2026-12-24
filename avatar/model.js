(function (root) {
  const presets={
    knight:{hair:'short',expression:'fierce',armor:true,cape:true,hat:false,skinColor:'#edc0a3',hairColor:'#493b45',outfitColor:'#d67568'},
    mage:{hair:'long',expression:'smile',armor:false,cape:true,hat:true,skinColor:'#edc0a3',hairColor:'#68518a',outfitColor:'#8a70b5'},
    sniper:{hair:'spiky',expression:'calm',armor:false,cape:false,hat:false,skinColor:'#d6a789',hairColor:'#344856',outfitColor:'#51859a'},
  };
  const allowed={hair:['short','long','spiky'],expression:['calm','smile','fierce']};
  const colors=['skinColor','hairColor','outfitColor'];
  const flags=['armor','cape','hat'];

  function validate(data){
    if(!data||typeof data!=='object'||Array.isArray(data)||data.version!==1||!data.avatar||typeof data.avatar!=='object'||Array.isArray(data.avatar)){
      throw new Error('対応していないアバターデータです。');
    }
    const avatar=data.avatar;
    for(const [key,values] of Object.entries(allowed)){
      if(!values.includes(avatar[key]))throw new Error('アバターのパーツが不正です。');
    }
    for(const key of flags){
      if(typeof avatar[key]!=='boolean')throw new Error('アバターの装備が不正です。');
    }
    for(const key of colors){
      if(typeof avatar[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(avatar[key]))throw new Error('アバターの色が不正です。');
    }
    return Object.fromEntries([...Object.keys(allowed),...flags,...colors].map(key=>[key,avatar[key]]));
  }
  function preset(name){
    if(!Object.hasOwn(presets,name))throw new Error('プリセットが見つかりません。');
    return {...presets[name]};
  }
  function serialize(avatar){return JSON.stringify({version:1,avatar:validate({version:1,avatar})},null,2)}

  root.AvatarModel={preset,validate,serialize};
})(globalThis);
