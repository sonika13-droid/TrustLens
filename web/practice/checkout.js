'use strict';
const option=document.getElementById('option'),out=document.getElementById('out');
const total=document.getElementById('total'),terms=document.getElementById('terms');
function update(){
  if(total)total.textContent=option.checked?'₹578':'₹499';
  if(terms)terms.hidden=!option.checked;
  out.textContent='';
}
option.addEventListener('change',update);
document.getElementById('pay').onclick=()=>{
  out.textContent='Practice only. '+(total?(option.checked?'The extra cost ₹79.':'You removed the ₹79 extra.'):
    (option.checked?'The plan would renew at ₹249 per month.':'You kept the free week only.'))+' Nothing was charged.';
};
document.getElementById('reset').onclick=()=>{option.checked=true;update();option.focus();};
update();
