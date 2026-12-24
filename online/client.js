(function (root) {
  function serverUrl(location){
    return location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)
      ? 'http://localhost:8787' : 'https://skybound-duel-online.pitagoramin-shizuoka.workers.dev';
  }

  function createClient(baseUrl,callbacks){
    const base=new URL(baseUrl);
    let socket=null,closed=false;
    async function connectRoom(code){
      callbacks.onCode(code);
      callbacks.onStatus('部屋 '+code+' に接続しています…');
      const socketUrl=new URL('/ws/'+code,base.origin);
      socketUrl.protocol=base.protocol==='https:'?'wss:':'ws:';
      const roomSocket=new WebSocket(socketUrl);
      socket=roomSocket;
      roomSocket.addEventListener('message',event=>{
        let message;
        try{message=JSON.parse(event.data)}catch{callbacks.onStatus('サーバーから不正な応答を受信しました。');return}
        if(!closed&&socket===roomSocket)callbacks.onMessage(message);
      });
      roomSocket.addEventListener('error',()=>{if(!closed&&socket===roomSocket)callbacks.onStatus('接続に失敗しました。部屋コードと通信環境を確認してください。')});
      roomSocket.addEventListener('close',()=>{if(!closed&&socket===roomSocket)callbacks.onClose()});
    }
    async function connect(create,code){
      try{
        if(create){
          callbacks.onStatus('対戦部屋を作成しています…');
          const response=await fetch(base.origin+'/api/rooms',{method:'POST'});
          if(!response.ok)throw new Error('部屋を作成できませんでした。');
          const result=await response.json();
          if(!/^[A-Z2-9]{8}$/.test(result.code))throw new Error('サーバーから不正な部屋コードを受信しました。');
          code=result.code;
        }
        if(closed)return;
        await connectRoom(code);
      }catch(error){
        if(!closed)callbacks.onFailure(error);
      }
    }
    async function connectRandom(){
      try{
        callbacks.onStatus('ランダム対戦相手を探しています…');
        const socketUrl=new URL('/ws/matchmaking',base.origin);
        socketUrl.protocol=base.protocol==='https:'?'wss:':'ws:';
        const queueSocket=new WebSocket(socketUrl);
        socket=queueSocket;
        queueSocket.addEventListener('message',async event=>{
          let message;
          try{message=JSON.parse(event.data)}catch{callbacks.onStatus('サーバーから不正な応答を受信しました。');return}
          if(closed||socket!==queueSocket)return;
          if(message.type==='matched'&&/^[A-Z2-9]{8}$/.test(message.code)){
            socket=null;
            queueSocket.close();
            await connectRoom(message.code);
          }else if(message.type==='error'){
            callbacks.onStatus(message.message||'ランダムマッチングに失敗しました。');
          }
        });
        queueSocket.addEventListener('error',()=>{
          if(!closed&&socket===queueSocket)callbacks.onStatus('ランダムマッチングに接続できませんでした。');
        });
        queueSocket.addEventListener('close',()=>{
          if(!closed&&socket===queueSocket)callbacks.onClose();
        });
      }catch(error){
        if(!closed)callbacks.onFailure(error);
      }
    }
    function send(message){if(!socket||socket.readyState!==WebSocket.OPEN)return false;socket.send(JSON.stringify(message));return true}
    function close(){closed=true;socket?.close()}
    return {connect,connectRandom,send,close};
  }
  root.SkyboundOnline={serverUrl,createClient};
})(globalThis);
