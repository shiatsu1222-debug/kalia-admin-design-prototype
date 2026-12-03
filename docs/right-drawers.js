// Business forms share a right-side sheet; existing form IDs and submit handlers stay intact.
window.KaliaRightDrawers=(()=>{
  'use strict';
  const ids=['completion-dialog','ws-dialog','aux-dialog','order-dialog','wd-dialog','rest-dialog','sp-dialog','series-dialog','center-media-dialog','dx-measure-dialog','ops-media-picker'];
  function eligible(dialog){return !dialog.classList.contains('dp-page-dialog')&&!dialog.querySelector('.preview-large');}
  function frameForm(dialog){
    // A form which already owns its header/body/footer needs no restructuring.
    if(dialog.querySelector(':scope>form'))return;
    const head=dialog.querySelector(':scope>.modal-head'),body=dialog.querySelector(':scope>.aux-body,:scope>.ws-modal-body');
    const forms=body&&[...body.querySelectorAll(':scope>form')];
    if(!head||forms?.length!==1||dialog.querySelector(':scope>.modal-foot'))return;
    const form=forms[0],submit=[...form.querySelectorAll('button[type=submit],input[type=submit]')].at(-1);
    if(!submit)return;
    const focused=dialog.contains(document.activeElement)?document.activeElement:null;
    let actions=submit.closest('.actions');
    if(!actions){actions=document.createElement('div');actions.className='actions';submit.before(actions);actions.append(submit);}
    const foot=document.createElement('div');foot.className='modal-foot drawer-form-foot';foot.append(actions);
    for(const button of head.querySelectorAll('button:not([type])'))button.type='button';
    const contents=[...form.childNodes],trailing=[...body.childNodes].filter(node=>node!==form);
    form.remove();body.replaceChildren(...contents,...trailing);form.replaceChildren(head,body,foot);dialog.append(form);
    if(focused?.isConnected)focused.focus({preventScroll:true});
  }
  function refresh(){
    for(const id of ids){const dialog=document.getElementById(id);if(!dialog?.open)continue;
      if(!eligible(dialog)){dialog.removeAttribute('data-right-drawer');continue;}
      if(dialog.dataset.rightDrawer!=='true')dialog.dataset.rightDrawer='true';frameForm(dialog);
      const head=dialog.querySelector(':scope>.modal-head,:scope>form>.modal-head'),close=head?.querySelector(':scope>button[aria-label^="关闭"],:scope>button.icon-button,:scope>button[data-ws-action=close-modal],:scope>button[data-action=close-aux],:scope>button[data-series-action=close-dialog]');
      if(close&&head.lastElementChild!==close)head.append(close);
      const rich=dialog.querySelector('.ops-permissions,.center-permission-summary,.sp-translation-layout,.fc-input-parameter'),simple=['completion-dialog','wd-dialog','dx-measure-dialog','sp-dialog'].includes(id)&&!rich&&dialog.querySelectorAll('input:not([type=hidden]),textarea,select').length<=8;dialog.dataset.drawerSize=rich?'wide':simple?'compact':'regular';
    }
  }
  return {refresh};
})();
