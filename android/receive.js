// Loaded only by the offline Android receiver. Share data never becomes markup.
window.receiveShare=(type,payload)=>{
  if(!payload)throw Error('Empty share');
  if(type==='text/plain'){
    if(payload.length>50000)throw Error('Too long');
    const field=document.getElementById('policy-text');
    field.value=payload;
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.scrollIntoView?.({block:'center'});
    return;
  }
  if(!['image/png','image/jpeg','image/webp'].includes(type))throw Error('Unsupported type');
  const bytes=Uint8Array.from(atob(payload),ch=>ch.charCodeAt(0));
  if(bytes.length>8388608)throw Error('Too large');
  const transfer=new DataTransfer();
  transfer.items.add(new File([bytes],'shared-image',{type}));
  const field=document.getElementById('photo');
  field.files=transfer.files;
  field.dispatchEvent(new Event('change',{bubbles:true}));
};
