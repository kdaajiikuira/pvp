(function (root) {
  const W=2000, FLOOR=500, GRAVITY=1650;
  const classes={
    knight:{name:'騎士',color:'#f06c78',hp:200,speed:265,damage:13,range:82,rate:.48,projectile:false,skill:'突進斬り'},
    mage:{name:'魔法使い',color:'#bb82ff',hp:200,speed:250,damage:12,range:390,rate:.72,projectile:true,skill:'魔法の爆発'},
    sniper:{name:'狙撃手',color:'#74d9f4',hp:100,speed:275,damage:16,range:540,rate:.86,projectile:true,skill:'貫通弾'},
  };
  const platforms=[
    {x:340,y:385,w:240,h:16},
    {x:720,y:315,w:220,h:16},
    {x:1080,y:385,w:240,h:16},
    {x:1480,y:320,w:230,h:16},
  ];

  root.SkyboundConfig={W,FLOOR,GRAVITY,classes,platforms};
})(globalThis);
