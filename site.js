(() => {
  'use strict'
  const t = window.asephionText || (key => key)
  const rtl = () => document.documentElement.dir === 'rtl'
  const $ = (selector, root=document) => root.querySelector(selector)
  const all = (selector, root=document) => Array.from(root.querySelectorAll(selector))
  const menu = $('#navigation')
  const toggle = $('.menu-toggle')
  const expert = $('.services-toggle')
  const mega = $('#expertise-menu')
  const header = $('.masthead')
  const compact = matchMedia('(max-width: 1000px)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  function setServices(open){
    mega.hidden=!open
    expert.setAttribute('aria-expanded',String(open))
    expert.setAttribute('aria-label',t(open?'Hide service links':'Show service links'))
  }
  function setMenu(open){
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', t(open?'Close menu':'Open menu'))
    menu.classList.toggle('expanded',open)
    if(!open) setServices(false)
  }
  toggle.addEventListener('click',()=>{
    const open=!menu.classList.contains('expanded')
    setMenu(open)
    if(open && !matchMedia('(pointer:coarse)').matches) $('a',menu).focus()
  })
  expert.addEventListener('click',()=>setServices(mega.hidden))
  document.addEventListener('click',event=>{
    if(!toggle.contains(event.target) && (!menu.contains(event.target) || event.target.closest('a'))) setMenu(false)
    if(!event.target.closest('.nav-group')) setServices(false)
  })
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape') return
    if(!mega.hidden){setServices(false);expert.focus()}
    else if(menu.classList.contains('expanded')){setMenu(false);toggle.focus()}
  })
  document.addEventListener('focusin',event=>{
    if (!header.contains(event.target)) setMenu(false)
    else if (!event.target.closest('.nav-group')) setServices(false)
  })
  compact.addEventListener('change',()=>setMenu(false))
  window.addEventListener('pageshow',()=>setMenu(false))
  function menuLabels(){
    toggle.setAttribute('aria-label', t(menu.classList.contains('expanded')?'Close menu':'Open menu'))
    expert.setAttribute('aria-label', t(mega.hidden?'Show service links':'Hide service links'))
  }
  menuLabels()
  document.addEventListener('asephion:language',menuLabels)
  const markScroll=()=>header.classList.toggle('scrolled',window.scrollY>5)
  markScroll()
  window.addEventListener('scroll',markScroll,{passive:true})

  const stage=$('.transfer-hero')
  if(stage){
    const cards=all('.transfer-slides article'), shots=all('.transfer-media img'), dots=all('.slide-picks button'), play=$('.playback')
    let index=0, running=!reduced.matches, timer, touch
    function sync(){
      clearTimeout(timer)
      $('.transfer-slides',stage).setAttribute('aria-live',running?'off':'polite')
      all('.service-caption span',stage).forEach((caption,i)=>caption.hidden=i!==index)
      play.classList.toggle('stopped',!running)
      play.setAttribute('aria-label',t(running?'Pause slideshow':'Play slideshow'))
      if(running && !document.hidden)timer=setTimeout(()=>show(index+1),4000)
    }
    function show(i,manual=false){
      if(manual) running=false
      index=(i+cards.length)%cards.length
      cards.forEach((card,j)=>{
        card.inert=j!==index
        card.classList.toggle('active',j===index)
        shots[j].classList.toggle('active',j===index)
        dots[j].setAttribute('aria-pressed',String(j===index))
      })
      sync()
    }
    play.addEventListener('click',()=>{running=!running;sync()})
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i,true)))
    stage.addEventListener('focusin',e=>{if(e.target!==play){running=false;sync()}})
    stage.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      show(index+((e.key==='ArrowRight')!==rtl()?1:-1),true)
      dots[index].focus({preventScroll:true})
    })
    stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
    stage.addEventListener('touchend',e=>{
      if(!touch)return
      const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY
      if(Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(dy))show(index+((dx<0)!==rtl()?1:-1),true)
      touch=null
    },{passive:true})
    reduced.addEventListener('change',()=>{if(reduced.matches){running=false;sync()}})
    document.addEventListener('visibilitychange',sync)
    document.addEventListener('asephion:language',sync)
    sync()
  }
  const choose=$('#choose')
  if(choose){
    const links=all('.side a')
    choose.addEventListener('change',()=>links[choose.selectedIndex].click())
    addEventListener('pageshow',()=>{choose.selectedIndex=links.findIndex(a=>a.hasAttribute('aria-current'))})
    function legacy(){
      const i=all('option',choose).findIndex(o=>o.value===location.hash.slice(1))
      if(i>=0 && !links[i].hasAttribute('aria-current'))links[i].click()
    }
    addEventListener('hashchange',legacy)
    legacy()
  }
  const search=$('#search')
  if(search){
    const topics=all('[data-topic]')
    const norm=s=>s.toLowerCase().replace(/[-/.,–]+/g,' ').trim()
    const corpus=topics.map(row=>norm(row.dataset.topic+' '+row.textContent))
    function filter(){
      const words=norm(search.value).split(/\s+/)
      topics.forEach((row,i)=>row.hidden=!words.every(w=>corpus[i].includes(w)))
      $('#none').hidden=topics.some(r=>!r.hidden)
    }
    search.addEventListener('input',filter)
    addEventListener('pageshow',filter)
  }
  const form=$('#enquiry')
  if(form){
    const country=form.elements.namedItem('country')
    const periods=form.elements.namedItem('timeline')
    const custom=document.getElementById('timeline-custom')
    const regions={"AW": "Aruba", "AF": "Afghanistan", "AO": "Angola", "AI": "Anguilla", "AX": "Åland Islands", "AL": "Albania", "AD": "Andorra", "AE": "United Arab Emirates", "AR": "Argentina", "AM": "Armenia", "AS": "American Samoa", "AQ": "Antarctica", "TF": "French Southern Territories", "AG": "Antigua and Barbuda", "AU": "Australia", "AT": "Austria", "AZ": "Azerbaijan", "BI": "Burundi", "BE": "Belgium", "BJ": "Benin", "BQ": "Bonaire, Sint Eustatius and Saba", "BF": "Burkina Faso", "BD": "Bangladesh", "BG": "Bulgaria", "BH": "Bahrain", "BS": "Bahamas", "BA": "Bosnia and Herzegovina", "BL": "Saint Barthélemy", "BY": "Belarus", "BZ": "Belize", "BM": "Bermuda", "BO": "Bolivia", "BR": "Brazil", "BB": "Barbados", "BN": "Brunei Darussalam", "BT": "Bhutan", "BV": "Bouvet Island", "BW": "Botswana", "CF": "Central African Republic", "CA": "Canada", "CC": "Cocos (Keeling) Islands", "CH": "Switzerland", "CL": "Chile", "CN": "China", "CI": "Côte d'Ivoire", "CM": "Cameroon", "CD": "Congo, The Democratic Republic of the", "CG": "Congo", "CK": "Cook Islands", "CO": "Colombia", "KM": "Comoros", "CV": "Cabo Verde", "CR": "Costa Rica", "CU": "Cuba", "CW": "Curaçao", "CX": "Christmas Island", "KY": "Cayman Islands", "CY": "Cyprus", "CZ": "Czechia", "DE": "Germany", "DJ": "Djibouti", "DM": "Dominica", "DK": "Denmark", "DO": "Dominican Republic", "DZ": "Algeria", "EC": "Ecuador", "EG": "Egypt", "ER": "Eritrea", "EH": "Western Sahara", "ES": "Spain", "EE": "Estonia", "ET": "Ethiopia", "FI": "Finland", "FJ": "Fiji", "FK": "Falkland Islands (Malvinas)", "FR": "France", "FO": "Faroe Islands", "FM": "Micronesia, Federated States of", "GA": "Gabon", "GB": "United Kingdom", "GE": "Georgia", "GG": "Guernsey", "GH": "Ghana", "GI": "Gibraltar", "GN": "Guinea", "GP": "Guadeloupe", "GM": "Gambia", "GW": "Guinea-Bissau", "GQ": "Equatorial Guinea", "GR": "Greece", "GD": "Grenada", "GL": "Greenland", "GT": "Guatemala", "GF": "French Guiana", "GU": "Guam", "GY": "Guyana", "HK": "Hong Kong", "HM": "Heard Island and McDonald Islands", "HN": "Honduras", "HR": "Croatia", "HT": "Haiti", "HU": "Hungary", "ID": "Indonesia", "IM": "Isle of Man", "IN": "India", "IO": "British Indian Ocean Territory", "IE": "Ireland", "IR": "Iran", "IQ": "Iraq", "IS": "Iceland", "IL": "Israel", "IT": "Italy", "JM": "Jamaica", "JE": "Jersey", "JO": "Jordan", "JP": "Japan", "KZ": "Kazakhstan", "KE": "Kenya", "KG": "Kyrgyzstan", "KH": "Cambodia", "KI": "Kiribati", "KN": "Saint Kitts and Nevis", "KR": "South Korea", "KW": "Kuwait", "LA": "Laos", "LB": "Lebanon", "LR": "Liberia", "LY": "Libya", "LC": "Saint Lucia", "LI": "Liechtenstein", "LK": "Sri Lanka", "LS": "Lesotho", "LT": "Lithuania", "LU": "Luxembourg", "LV": "Latvia", "MO": "Macao", "MF": "Saint Martin (French part)", "MA": "Morocco", "MC": "Monaco", "MD": "Moldova", "MG": "Madagascar", "MV": "Maldives", "MX": "Mexico", "MH": "Marshall Islands", "MK": "North Macedonia", "ML": "Mali", "MT": "Malta", "MM": "Myanmar", "ME": "Montenegro", "MN": "Mongolia", "MP": "Northern Mariana Islands", "MZ": "Mozambique", "MR": "Mauritania", "MS": "Montserrat", "MQ": "Martinique", "MU": "Mauritius", "MW": "Malawi", "MY": "Malaysia", "YT": "Mayotte", "NA": "Namibia", "NC": "New Caledonia", "NE": "Niger", "NF": "Norfolk Island", "NG": "Nigeria", "NI": "Nicaragua", "NU": "Niue", "NL": "Netherlands", "NO": "Norway", "NP": "Nepal", "NR": "Nauru", "NZ": "New Zealand", "OM": "Oman", "PK": "Pakistan", "PA": "Panama", "PN": "Pitcairn", "PE": "Peru", "PH": "Philippines", "PW": "Palau", "PG": "Papua New Guinea", "PL": "Poland", "PR": "Puerto Rico", "KP": "North Korea", "PT": "Portugal", "PY": "Paraguay", "PS": "Palestine, State of", "PF": "French Polynesia", "QA": "Qatar", "RE": "Réunion", "RO": "Romania", "RU": "Russian Federation", "RW": "Rwanda", "SA": "Saudi Arabia", "SD": "Sudan", "SN": "Senegal", "SG": "Singapore", "GS": "South Georgia and the South Sandwich Islands", "SH": "Saint Helena, Ascension and Tristan da Cunha", "SJ": "Svalbard and Jan Mayen", "SB": "Solomon Islands", "SL": "Sierra Leone", "SV": "El Salvador", "SM": "San Marino", "SO": "Somalia", "PM": "Saint Pierre and Miquelon", "RS": "Serbia", "SS": "South Sudan", "ST": "Sao Tome and Principe", "SR": "Suriname", "SK": "Slovakia", "SI": "Slovenia", "SE": "Sweden", "SZ": "Eswatini", "SX": "Sint Maarten (Dutch part)", "SC": "Seychelles", "SY": "Syria", "TC": "Turks and Caicos Islands", "TD": "Chad", "TG": "Togo", "TH": "Thailand", "TJ": "Tajikistan", "TK": "Tokelau", "TM": "Turkmenistan", "TL": "Timor-Leste", "TO": "Tonga", "TT": "Trinidad and Tobago", "TN": "Tunisia", "TR": "Türkiye", "TV": "Tuvalu", "TW": "Taiwan", "TZ": "Tanzania", "UG": "Uganda", "UA": "Ukraine", "UM": "United States Minor Outlying Islands", "UY": "Uruguay", "US": "United States", "UZ": "Uzbekistan", "VA": "Holy See (Vatican City State)", "VC": "Saint Vincent and the Grenadines", "VE": "Venezuela", "VG": "Virgin Islands, British", "VI": "Virgin Islands, U.S.", "VN": "Vietnam", "VU": "Vanuatu", "WF": "Wallis and Futuna", "WS": "Samoa", "YE": "Yemen", "ZA": "South Africa", "ZM": "Zambia", "ZW": "Zimbabwe"}
    function countryList(){
      const code=country.value
      const locale=document.documentElement.lang
      const collator=new Intl.Collator(locale,{sensitivity:'base'})
      let names
      try {names=new Intl.DisplayNames([locale],{type:'region'})} catch {}
      const rows=Object.entries(regions).map(([id,fallback])=>[id,names?.of(id)||fallback])
      rows.sort((a,b)=>collator.compare(a[1],b[1]))
      const options=document.createDocumentFragment()
      options.append(new Option(t('Select a country'),'',true,false))
      for(const [id,name] of rows)options.append(new Option(name,id))
      country.replaceChildren(options)
      country.value=code && regions[code]?code:''
    }
    function syncPeriod(){
      const show=periods.value==='custom'
      custom.hidden=!show
      custom.querySelector('input').disabled=!show
    }
    countryList()
    syncPeriod()
    document.addEventListener('asephion:language',countryList)
    periods.addEventListener('change',syncPeriod)
    form.addEventListener('reset',()=>queueMicrotask(syncPeriod))
    window.addEventListener('pageshow',syncPeriod)
    form.addEventListener('formdata',e=>{
      if(country.value)e.formData.set('country',regions[country.value]+' ('+country.value+')')
      if(periods.value==='custom')e.formData.set('timeline',custom.querySelector('input').value.trim())
    })
    const config=window.ASEPHION_FORM || {}
    // Resolve relative form endpoints from contact/config.js, even on a subpath.
    const configScript = document.getElementById('contact-config')
    const endpoint = config.endpoint && new URL(config.endpoint, configScript ? configScript.src : document.baseURI)
    const enabled=endpoint && endpoint.origin===location.origin && (location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname))
    const button=$('[type=submit]',form),status=$('.form-status'),received=$('#received')
    const selected=new URLSearchParams(location.search).get('service')
    const needs=form.elements.service
    const pick=()=>{if(all('option',needs).some(o=>o.value===selected))needs.value=selected}
    let message='',busy=false
    function refresh(){
      status.textContent=t(message)
      button.textContent=t(busy?'Sending…':'Submit Project Enquiry')
      button.disabled=busy
    }
    $('#preview').hidden=!!enabled
    pick()
    refresh()
    document.addEventListener('asephion:language',refresh)
    form.addEventListener('input',event=>event.target.setCustomValidity(''))
    form.addEventListener('submit',async e=>{
      e.preventDefault()
      if(busy)return
      for(const field of all('[required]',form)){
        if(!field.value.trim()){
          field.setCustomValidity(t('Check the details in the form and try again.'))
          field.reportValidity()
          return
        }
      }
      if(!enabled){
        message='Form checked. Nothing was sent in preview mode.'
        refresh()
        return
      }
      const payload=Object.fromEntries(new FormData(form))
      busy=true;message='';refresh()
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000)
      try{
        const res=await fetch(endpoint,{method:'POST',signal:controller.signal,redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
        if(res.ok && (await res.json()).received===true){
          form.reset();form.hidden=true;received.hidden=false;received.focus()
        }else if(res.status===429)message='Please wait a minute and try again.'
        else if(res.status===422)message='Check the details in the form and try again.'
        else throw Error('Delivery')
      }catch{message='Delivery could not be confirmed. Your details are still here. Please try again.'}
      finally{clearTimeout(timeout);busy=false;refresh()}
    })
    $('#received button').addEventListener('click',()=>{
      form.hidden=false;received.hidden=true;pick();form.elements.namedItem('name').focus()
    })
  }
})()
// Animate each item once. Static content stays visible without JavaScript.
;(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return
  const queue=new Set(), active=new Map()
  // The card, photo and label enter as one. Nothing changes the scroll position.
  const compact = matchMedia('(max-width:760px), (pointer:coarse)')
  const inset = 36
  // The clock normally drives the fade. A quick flick can take a new card
  // to the reading area sooner. In that case advance it just enough to stay
  // legible. Never rewind or change the browser's native scrolling.
  function followScroll(){
    if(!active.size) return
    const y=window.scrollY
    for(const {anim,origin,delay,duration,height} of active.values()){
      const distance=(y-origin)/height
      if(distance<=.1) continue
      const floor=delay+duration*Math.min(1,(distance-.1)/.8)
      if(anim.currentTime<floor) anim.currentTime=floor
    }
  }

  const show = node => {
    node.removeAttribute('data-enter')
    active.get(node)?.anim.cancel()
  }
  const observer=new IntersectionObserver(entries=>{
    const mobile=compact.matches
    const height=document.documentElement.clientHeight
    const origin=window.scrollY
    const duration=mobile?1250:1350
    const rows=new Map()
    for(const {target,isIntersecting,boundingClientRect:r} of entries){
      if(!isIntersecting || !queue.delete(target)) continue
      observer.unobserve(target)
      show(target)
      // A deep link, restored scroll position or page jump needs readable text immediately.
      if(preference.matches || !r.width || r.top<height*.5 ||
         target.matches(':focus-within,:target')) continue
      if(target.matches('.lifecycle-steps')) target.classList.add('tracing')
      const row=Math.round(r.top)
      const column=rows.get(row)||0
      rows.set(row,column+1)
      const delay=mobile?0:Math.min(column,2)*110
      const anim=target.animate([
        {opacity:0,translate:mobile?'0 20px':'0 26px'},
        {opacity:1,translate:'0 0'}
      ],{
        duration,delay,
        fill:'backwards',easing:'cubic-bezier(.33,.14,.38,1)'
      })
      active.set(target,{anim,origin,delay,duration,height})
      anim.onfinish=anim.oncancel=()=>active.delete(target)
    }
  },{rootMargin:'0px 0px -'+inset+'px 0px'})
  const items=document.querySelectorAll(`
    .facts > div,.lifecycle-steps,.section .row,.section .caption,
    .all-title,.closing .row,.response,.grid > a,.grid > article,
    .directory > a,.topics > a,.footer-top > *,.position > *,
    .mission > p,.contact > div:first-child > :not(.faq),.faq details,
    .media > :not(.detail-media),.detail-media > *,.detail-body > *,
    .legal-copy > *`)
  const fold=document.documentElement.clientHeight-inset
  const pending=Array.from(items).filter(node=>{
    if(node.matches('form,.side,.picker,:focus-within,:target') || node.querySelector('input,textarea,select'))return false
    const r=node.getBoundingClientRect()
    return r.width && r.height && r.top>=fold
  })
  if(!pending.length) return
  window.addEventListener('scroll',followScroll,{passive:true})
  for(const node of pending){
    queue.add(node)
    node.setAttribute('data-enter','')
    observer.observe(node)
  }
  function expose(event){
    for(let n=event.target;n && n!==document;n=n.parentElement){
      if(queue.delete(n))observer.unobserve(n)
      if(n.nodeType===1)show(n)
    }
  }
  document.addEventListener('focusin',expose)
  // A swipe begins with pointerdown too. Only mouse presses should end an entry.
  document.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse') expose(event)
  },{passive:true,capture:true})

  function finishAll(){
    observer.disconnect()
    window.removeEventListener('scroll',followScroll)
    queue.forEach(show)
    queue.clear()
    active.forEach(({anim})=>anim.cancel())
    active.clear()
  }
  preference.addEventListener('change',()=>{if(preference.matches)finishAll()})
  addEventListener('beforeprint',finishAll)
})()

// Allow long German labels to break at compound-word boundaries.
;(() => {
  const labels = document.querySelectorAll('.milestone-label')
  if (!labels.length) return
  const breaks = {
    'Technologietransfer':'Technologie\u00adtransfer',
    'Produkteinführung':'Produkt\u00adeinführung',
    'Zulassungsantrag':'Zulassungs\u00adantrag',
    'Lebenszyklusmanagement':'Lebenszyklus\u00admanagement'
  }
  function markBreaks(){
    if (document.documentElement.lang !== 'de') return
    for (const label of labels){
      const text = label.firstChild
      if (text && breaks[text.data]) text.data = breaks[text.data]
    }
  }
  document.addEventListener('asephion:language',markBreaks)
  markBreaks()
})()
