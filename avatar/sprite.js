(function (root) {
  const markup=`<svg id="avatar" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="編集中のアバターの右向きプレビュー">
  <ellipse cx="256" cy="454" rx="100" ry="13" fill="#060a13" opacity=".22"/>
  <g id="fighter">
  <g id="cape-part"><path d="M205 252 Q170 262 162 300 L137 414 Q171 439 225 426 L248 284Z" fill="#485773" stroke="#202a40" stroke-width="8" stroke-linejoin="round"/><path d="M181 287 Q173 350 158 408" fill="none" stroke="#72829a" stroke-width="5" opacity=".6"/></g>
  <g id="leg-back">
    <path d="M206 365 L200 424 Q201 443 216 445 L240 445 Q251 443 251 431 L252 374Z" fill="#25324a" stroke="#202a40" stroke-width="8" stroke-linejoin="round"/>
    <path d="M200 425 L199 439 Q200 450 215 450 L247 450 Q255 450 255 441 L251 425Z" fill="#1a2437" stroke="#202a40" stroke-width="7" stroke-linejoin="round"/>
  </g>
  <g id="leg-front">
    <path d="M259 368 L258 426 Q258 443 274 445 L299 445 Q312 443 311 430 L303 365Z" fill="#303d56" stroke="#202a40" stroke-width="8" stroke-linejoin="round"/>
    <path d="M258 425 L257 440 Q258 450 273 450 L310 450 Q319 450 317 441 L309 425Z" fill="#1a2437" stroke="#202a40" stroke-width="7" stroke-linejoin="round"/>
  </g>
  <rect id="outfit" x="192" y="248" width="121" height="134" rx="31" fill="#d67568" stroke="#202a40" stroke-width="8"/>
  <path d="M195 348 Q253 357 310 348 L310 366 Q253 376 195 366Z" fill="#25324a"/>
  <rect x="273" y="348" width="23" height="21" rx="4" fill="#e9c77f" stroke="#202a40" stroke-width="5"/>
  <g id="armor-part"><path d="M222 259 Q241 248 263 254 L285 275 L278 318 L242 326 L220 307Z" fill="#adb9c7" stroke="#202a40" stroke-width="7" stroke-linejoin="round"/><path d="M246 272 L267 278 L263 302 L247 309Z" fill="#d8e0e5" stroke="#202a40" stroke-width="5"/><path d="M255 280 V299 M248 289 H262" stroke="#d09c52" stroke-width="4" stroke-linecap="round"/></g>
  <g id="weapon-arm">
    <path d="M263 276 Q280 270 291 285 L309 316 Q315 326 307 334 Q298 341 289 330 L270 311 Q258 302 253 292 Q249 282 263 276Z" id="sleeves" fill="#d67568" stroke="#202a40" stroke-width="8" stroke-linejoin="round"/>
    <g data-weapon="sword" stroke="#202a40" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
      <g class="sword-base"><path d="M310 324 L361 218 L381 195 L378 225 L326 332Z" fill="#dce8f1"/><path d="M324 309 L365 227" fill="none" stroke="#fff" stroke-width="3"/></g>
      <g class="sword-greatsword" opacity="0"><path d="M310 324 L386 160 L412 126 L407 171 L326 332Z" fill="#32bff5"/><path d="M324 315 L389 171" fill="none" stroke="#e5fbff" stroke-width="5"/><path d="M315 320 L386 169" fill="none" stroke="#82e6ff" stroke-width="3"/></g>
      <path d="M296 307 L330 324 M306 321 L293 347" fill="none" stroke="#e9c77f" stroke-width="9"/><circle cx="291" cy="350" r="6" fill="#e9c77f"/>
    </g>
    <g data-weapon="staff" stroke="#202a40" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" hidden="">
      <path d="M291 357 L365 215" fill="none" stroke="#684b54" stroke-width="14"/><path d="M348 220 Q348 201 366 191 Q384 202 379 219 Q366 229 348 220Z" fill="#b995ed"/><circle cx="364" cy="209" r="6" fill="#f3dcff" stroke="none"/>
    </g>
    <g data-weapon="gun" stroke="#202a40" stroke-width="6" stroke-linejoin="round" hidden="">
      <path d="M296 302 L392 302 L392 319 L343 319 L336 341 L320 341 L318 319 L296 319Z" fill="#405769"/><path d="M379 298 H407 V311 H392" fill="#6ba6ba"/><path d="M330 300 V291 H346 V300" fill="none" stroke="#bce9f1"/>
    </g>
    <path d="M298 322 Q307 317 315 324 Q323 331 318 340 Q314 348 305 345 Q296 342 292 333Z" id="hands" fill="#edc0a3" stroke="#202a40" stroke-width="7"/>
  </g>
  <path d="M230 221 L230 255 Q246 270 270 259 L274 224Z" id="neck" fill="#edc0a3" stroke="#202a40" stroke-width="7"/>
  <g id="hair-back" fill="#493b45" stroke="#202a40" stroke-width="8" stroke-linejoin="round">
    <path data-hair="short" d="M184 170 Q179 100 248 94 Q316 92 324 158 L314 213 Q297 240 264 244 L207 233 Q184 219 184 170Z"/>
    <path data-hair="long" d="M183 169 Q178 100 248 94 Q316 92 324 158 L314 211 Q304 238 282 245 L270 300 Q227 311 185 292 Q196 267 188 230 Q181 203 183 169Z" hidden=""/>
    <path data-hair="spiky" d="M186 174 L168 145 L190 145 L179 112 L208 124 L213 89 L237 110 L259 80 L274 108 L305 96 L301 123 L322 130 L325 165 L314 213 L263 243 L207 232Z" hidden=""/>
  </g>
  <path d="M192 169 Q192 108 250 105 Q310 102 319 157 L319 177 L333 190 Q337 195 329 199 L319 202 L318 217 Q311 241 276 246 Q237 250 210 228 Q192 210 192 169Z" id="face" fill="#edc0a3" stroke="#202a40" stroke-width="8" stroke-linejoin="round"/>
  <g id="hair-front" fill="#493b45" stroke="#202a40" stroke-width="8" stroke-linejoin="round">
    <path data-hair="short" d="M192 179 Q181 108 244 101 Q307 95 319 158 Q300 158 289 145 Q264 162 237 151 Q225 171 212 175 L211 199 Q194 198 192 179Z"/>
    <path data-hair="long" d="M192 180 Q181 108 244 101 Q307 95 319 158 Q297 157 281 141 Q260 156 238 150 Q227 169 211 176 L210 220 Q191 211 192 180Z" hidden=""/>
    <path data-hair="spiky" d="M192 181 L177 145 L198 150 L188 117 L213 128 L216 98 L238 117 L258 88 L273 117 L299 104 L296 133 L314 132 L319 158 Q301 158 289 145 Q265 163 237 150 Q225 170 211 176 L210 200 Q195 197 192 181Z" hidden=""/>
  </g>
  <g data-expression="calm" stroke="#202a40" stroke-linecap="round"><path d="M285 177 Q294 172 301 177" fill="none" stroke-width="5"/><ellipse cx="295" cy="185" rx="5" ry="6" fill="#202a40"/><path d="M306 219 Q312 222 318 218" fill="none" stroke-width="4"/></g>
  <g data-expression="smile" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M285 185 Q293 177 301 185 M303 216 Q310 224 318 216" fill="none" stroke-width="5"/></g>
  <g data-expression="fierce" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M283 173 L301 179" fill="none" stroke-width="6"/><ellipse cx="295" cy="187" rx="5" ry="6" fill="#202a40"/><path d="M306 220 L317 218" fill="none" stroke-width="4"/></g>
  <g data-expression="jump" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M284 176 Q292 171 301 175" fill="none" stroke-width="5"/><ellipse cx="295" cy="186" rx="5" ry="7" fill="#202a40"/><ellipse cx="312" cy="220" rx="4" ry="5" fill="#8c4c51" stroke-width="3"/></g>
  <g data-expression="fall" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M284 173 Q293 167 301 172" fill="none" stroke-width="5"/><ellipse cx="295" cy="185" rx="6" ry="8" fill="#202a40"/><ellipse cx="312" cy="220" rx="5" ry="7" fill="#8c4c51" stroke-width="3"/></g>
  <g data-expression="land" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M285 183 Q293 188 301 183 M306 220 Q312 217 318 220" fill="none" stroke-width="5"/></g>
  <g data-expression="hit" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M286 179 L300 191 M300 179 L286 191 M305 223 Q312 216 319 223" fill="none" stroke-width="5"/></g>
  <g data-expression="ko" stroke="#202a40" stroke-linecap="round" hidden=""><path d="M286 179 L300 191 M300 179 L286 191 M304 220 Q308 216 312 220 Q316 224 320 220" fill="none" stroke-width="5"/></g>
  <g id="hat-part" hidden=""><path d="M186 134 L247 55 L310 134Z" fill="#493c72" stroke="#202a40" stroke-width="8" stroke-linejoin="round"/><path d="M179 136 Q248 149 322 136" fill="none" stroke="#d9b2ff" stroke-width="10" stroke-linecap="round"/><path d="M246 92 L253 104 L246 116 L239 104Z" fill="#e9c77f"/></g>
  <g class="attack-effect" data-weapon="sword" opacity="0"><path d="M345 169 Q441 225 395 332" fill="none" stroke="#fff0ad" stroke-width="13" stroke-linecap="round"/><path d="M367 178 Q432 230 405 300" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
  <g class="attack-effect" data-weapon="staff" opacity="0" hidden=""><circle cx="400" cy="205" r="18" fill="#d49aff" stroke="#f0d7ff" stroke-width="5"/><path d="M377 205 H355" stroke="#d49aff" stroke-width="5"/></g>
  <g class="attack-effect" data-weapon="gun" opacity="0" hidden=""><path d="M405 304 L434 292 L425 307 L444 312 L420 317 L430 330 L405 318Z" fill="#ffe9a4"/><path d="M440 311 H482" stroke="#d9faff" stroke-width="4" stroke-linecap="round"/></g>
  <g class="skill-effect" data-weapon="sword" opacity="0"><path d="M318 359 Q456 302 394 151" fill="none" stroke="#ffe59a" stroke-width="22" stroke-linecap="round"/><path d="M340 352 Q435 300 397 183" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>
  <g class="editor-sword-effect" data-weapon="sword" opacity="0"><path d="M367 162 Q456 244 337 380" fill="none" stroke="#159dff" stroke-width="24" stroke-linecap="round"/><path d="M382 175 Q438 247 349 358" fill="none" stroke="#c6f7ff" stroke-width="7" stroke-linecap="round"/><path d="M400 200 L425 207 M376 332 L394 344" fill="none" stroke="#65dfff" stroke-width="5" stroke-linecap="round"/></g>
  <g class="skill-effect" data-weapon="staff" opacity="0" hidden=""><circle cx="407" cy="206" r="42" fill="#b478e8" fill-opacity=".72" stroke="#f0d7ff" stroke-width="6"/><path d="M407 169 V243 M370 206 H444 M381 180 L433 232 M433 180 L381 232" stroke="#f8e6ff" stroke-width="4" stroke-linecap="round"/></g>
  <g class="skill-effect" data-weapon="gun" opacity="0" hidden=""><path d="M399 298 L505 303 L505 320 L399 318Z" fill="#a2edff"/><path d="M406 308 H506" stroke="#fff" stroke-width="6"/><path d="M419 287 L438 279 M423 329 L442 337" stroke="#a2edff" stroke-width="5" stroke-linecap="round"/></g>
  </g>
</svg>`;
  function create(){
    const template=document.createElement('template');
    template.innerHTML=markup;
    return template.content.firstElementChild.cloneNode(true);
  }
  function showExpression(svg,expression){
    svg.querySelectorAll('[data-expression]').forEach(node=>node.toggleAttribute('hidden',node.dataset.expression!==expression));
  }
  function configure(svg,state){
    svg.querySelectorAll('[data-hair]').forEach(node=>node.toggleAttribute('hidden',node.dataset.hair!==state.hair));
    svg.querySelectorAll('[data-weapon]').forEach(node=>node.toggleAttribute('hidden',node.dataset.weapon!==state.weapon));
    svg.dataset.weapon=state.weapon;
    for(const part of ['armor','cape','hat'])svg.querySelector('#'+part+'-part').toggleAttribute('hidden',!state[part]);
    for(const part of ['face','neck','hands'])svg.querySelector('#'+part).setAttribute('fill',state.skinColor);
    for(const part of ['hair-back','hair-front'])svg.querySelector('#'+part).setAttribute('fill',state.hairColor);
    for(const part of ['outfit','sleeves'])svg.querySelector('#'+part).setAttribute('fill',state.outfitColor);
  }
  root.SkyboundAvatarSprite={create,configure,showExpression};
})(globalThis);
