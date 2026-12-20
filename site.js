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

  const hero=$('.hero')
  if(hero){
    const scenes=all('.hero-picture',hero)
    const slides=all('.hero-slide',hero)
    const picks=all('[data-shot]',hero)
    const caption=$('.shot-title',hero)
    const play=$('.playback',hero)
    const duration=4000
    let current=0, requested=0, elapsed=0, frame=0, previous=0
    let running=!reduced.matches, inView=true, hovering=false, revision=0
    const draw=()=>picks[current].style.setProperty('--progress',running?Math.max(.035,elapsed/duration):1)
    function sync(){
      cancelAnimationFrame(frame)
      previous=0
      play.classList.toggle('stopped',!running)
      play.setAttribute('aria-label',t(running?'Pause slideshow':'Play slideshow'))
      caption.setAttribute('aria-live',running?'off':'polite')
      draw()
      if(running && !hovering && inView && !document.hidden && requested===current)
        frame=requestAnimationFrame(tick)
    }
    function tick(time){
      if(previous) elapsed+=Math.min(250,time-previous)
      previous=time
      if(elapsed>=duration){choose(current+1);return}
      draw()
      frame=requestAnimationFrame(tick)
    }
    async function choose(index){
      const token=++revision
      requested=(index+slides.length)%slides.length
      elapsed=0
      sync()
      if(requested===current) return
      // Only reveal a panel after its responsive image is ready.
      const photo=$('img',scenes[requested])
      if(photo.decode){
        try{await photo.decode()}catch{}
      }
      if(token!==revision) return
      if(!photo.naturalWidth){
        requested=current
        running=false
        sync()
        return
      }
      current=requested
      slides.forEach((slide,i)=>{
        const active=i===current
        slide.toggleAttribute('inert',!active)
        for(const element of [slide,scenes[i]]){
          element.classList.toggle('current',active)
          element.setAttribute('aria-hidden',String(!active))
        }
        picks[i].setAttribute('aria-pressed',String(active))
      })
      caption.textContent=scenes[current].dataset.label
      sync()
    }
    function pause(){
      running=false
      if(requested!==current){revision++;requested=current}
      sync()
    }
    picks.forEach((button,i)=>button.addEventListener('click',()=>choose(i)))
    play.addEventListener('click',()=>{if(running) pause();else{running=true;sync()}})
    hero.addEventListener('focusin',e=>{
      if(e.target!==play && e.target.matches(':focus-visible')) pause()
    })
    hero.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return
      e.preventDefault()
      const i=(requested+((e.key==='ArrowRight')!==rtl()?1:-1)+slides.length)%slides.length
      picks[i].focus({preventScroll:true})
      running=false
      choose(i)
    })
    for(const group of all('.hero-topics,.hero-buttons',hero)){
      group.addEventListener('pointerenter',e=>{
        if(e.pointerType==='mouse'){hovering=true;sync()}
      })
      group.addEventListener('pointerleave',()=>{hovering=false;sync()})
    }
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',()=>{if(reduced.matches) pause()})
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(hero)
    }
    let start=null
    hero.addEventListener('touchstart',e=>{
      start=e.touches.length===1 && !e.target.closest('a,button')?e.touches[0]:null
    },{passive:true})
    hero.addEventListener('touchcancel',()=>{start=null},{passive:true})
    hero.addEventListener('touchend',e=>{
      if(!start) return
      const end=e.changedTouches[0]
      const dx=end.clientX-start.clientX
      const dy=end.clientY-start.clientY
      if(Math.abs(dx)>55 && Math.abs(dx)>1.65*Math.abs(dy)) choose(requested+((dx<0)!==rtl()?1:-1))
      start=null
    },{passive:true})
    document.addEventListener('asephion:language',()=>{
      play.setAttribute('aria-label', t(running?'Pause slideshow':'Play slideshow'))
      caption.textContent=scenes[current].dataset.label
    })
    hero.classList.add('ready')
    sync()
  }

  // Each leg starts and ends at the edge of a stage icon.
  const track=$('.lifecycle-track')
  if(track && 'IntersectionObserver' in window && 'ResizeObserver' in window){
    const steps=all('.lifecycle-steps li',track)
    const ns='http://www.w3.org/2000/svg'
    const route=document.createElementNS(ns,'svg')
    route.setAttribute('class','lifecycle-route')
    route.setAttribute('aria-hidden','true')
    route.setAttribute('focusable','false')
    const legs=steps.slice(1).map(()=>{
      const base=document.createElementNS(ns,'path')
      base.setAttribute('pathLength','1')
      const progress=base.cloneNode()
      progress.setAttribute('class','lifecycle-progress')
      route.append(base,progress)
      return {base,progress}
    })
    track.prepend(route)

    function measureRoute(){
      const frame=track.getBoundingClientRect()
      if(!frame.width) return
      const points=steps.map(step=>{
        const icon=$('span',step).getBoundingClientRect()
        return {left:rtl()?frame.right-icon.right:icon.left-frame.left,
                right:rtl()?frame.right-icon.left:icon.right-frame.left,
                y:icon.top-frame.top+icon.height/2}
      })
      let delay=220
      legs.forEach(({base,progress},i)=>{
        const a=points[i], b=points[i+1]
        const wrap=b.y>a.y+1
        let d='M '+a.right+' '+a.y+' H '+b.left
        if(wrap){
          // Turn through the gap between the rows, clear of the labels.
          const mid=(steps[i].getBoundingClientRect().bottom+steps[i+1].getBoundingClientRect().top)/2-frame.top
          const x=frame.width
          const r=Math.min(9,a.left/2,b.left/2)
          d='M '+a.right+' '+a.y+' H '+(x-r)+' Q '+x+' '+a.y+' '+x+' '+(a.y+r)+
            ' V '+(mid-r)+' Q '+x+' '+mid+' '+(x-r)+' '+mid+
            ' H '+r+' Q 0 '+mid+' 0 '+(mid+r)+' V '+(b.y-r)+' Q 0 '+b.y+' '+r+' '+b.y+' H '+b.left
        }
        base.setAttribute('d',d)
        progress.setAttribute('d',d)
        const duration=wrap?1250:frame.width<720?560:760
        progress.style.setProperty('--start',delay+'ms')
        progress.style.setProperty('--travel',duration+'ms')
        delay+=duration
        steps[i+1].style.setProperty('--arrival',delay+'ms')
        delay+=190
      })
      track.classList.add('has-route')
    }
    measureRoute()
    document.addEventListener('asephion:language',()=>{
      measureRoute()
      document.fonts?.ready.then(measureRoute)
    })
    new ResizeObserver(measureRoute).observe(track)
    document.fonts?.ready.then(measureRoute)
    new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio>=.38) track.classList.add('tracing')
      else if(!entry.isIntersecting) track.classList.remove('tracing')
    },{threshold:[0,.38]}).observe(track)
  }

  const search=$('.search input')
  if(search){
    const topics=all('[data-topic]')
    const empty=$('.empty')
    const indexText = value => value.toLocaleLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/gu,'')
    const index = topics.map(row => indexText(row.dataset.topic))
    function filter(){
      const words=indexText(search.value).trim().split(/\s+/)
      let count=0
      topics.forEach((row,i)=>{
        const text=index[i]+' '+indexText(row.textContent)
        row.hidden=!words.every(word=>text.includes(word))
        if(!row.hidden) count++
      })
      empty.hidden=count!==0
      $('.result-count').textContent=t(count===topics.length?'All topics':count===1?'1 topic':'{n} topics').replace('{n}',count)
    }
    search.addEventListener('input',filter)
    $('button',empty).addEventListener('click',()=>{search.value='';filter();search.focus()})
    filter()
    document.addEventListener('asephion:language',filter)
    window.addEventListener('pageshow',filter)
  }

  // The same deep links drive the desktop list and the mobile accordions.
  const panels = [...document.querySelectorAll('.service-detail')]
  if (panels.length) {
    const mobile = matchMedia('(max-width: 760px)')
    const links = [...document.querySelectorAll('.service-nav a')]
    const findPanel = () => panels.find(p => '#'+p.id === location.hash)
    function show(panel, scroll, focus=false) {
      panels.forEach(p => {p.open = p === panel})
      links.forEach(a => {
        if (a.hash === '#'+panel.id) a.setAttribute('aria-current','location')
        else a.removeAttribute('aria-current')
      })
      if (focus) $('h2',panel).focus({preventScroll:true})
      if (scroll) panel.scrollIntoView({block:'start'})
    }
    // When arriving via the featured cards, present the complete service menu.
    function showDirectory(scroll) {
      if (location.hash === '#all-services') {
        if (mobile.matches) {
          panels.forEach(panel => {panel.open = false})
          links.forEach(link => link.removeAttribute('aria-current'))
        } else {
          show(document.getElementById('annex-1-contamination-control') || panels[0],false)
        }
        if (scroll) document.getElementById('all-services').scrollIntoView({block:'start'})
        return
      }
      const selected=findPanel()
      show(selected || panels[0],scroll && Boolean(selected))
    }
    const followLocation=() => showDirectory(true)
    links.forEach(link=>link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button) return
      e.preventDefault()
      if(location.hash!==link.hash) history.pushState(null,'',link.hash)
      show(findPanel(),true,e.detail===0)
    }))
    panels.forEach(panel=>{
      $('summary',panel).addEventListener('click',e=>{
        if (!mobile.matches) return
        e.preventDefault()
        if(panel.open){
          panel.open=false
          history.replaceState(null,'',location.pathname+location.search)
        }else{
          history.pushState(null,'','#'+panel.id)
          show(panel,true)
        }
      })
    })
    window.addEventListener('hashchange',followLocation)
    mobile.addEventListener('change',()=>showDirectory(false))
    followLocation()
  }

  const form=$('#enquiry')
  if(!form) return
  const support=form.elements.namedItem('service')
  const platform=form.elements.namedItem('platform')
  const requested=new URLSearchParams(location.search).get('service')
  if(requested && [...support.options].some(o=>o.value===requested)) support.value=requested
  const status=$('.form-status',form)
  const submit=$('button[type="submit"]',form)
  const thanks=$('.thank-you')
  const config=window.ASEPHION_FORM || {}
  const portable=form.dataset.portable==='true'
  const recipient=typeof config.email==='string' && /^[^\s<>?@]+@[^\s<>?@]+\.[^\s<>?@]+$/.test(config.email) ? config.email : ''
  const endpoint=portable ? config.endpoint : form.action
  const draft=portable && !endpoint
  const sendLabel=draft ? (recipient?'Open Email Draft':'Save Project Enquiry') : 'Submit Project Enquiry'
  let statusKey=draft ? (recipient?'Your email app will open with a draft for you to send.':'Preview only. Save a draft on this device. No message will be sent.') : ''
  const email=form.elements.namedItem('email')
  email.pattern='[^\\s@]+@[^\\s@]+\\.[^\\s@]+'
  const emailHint='Enter a complete email address, for example name@company.com.'
  function formLabels(){
    submit.textContent=t(submit.disabled?'Submitting…':sendLabel)
    status.textContent=t(statusKey)
    email.title=t(emailHint)
    for(const field of form.elements) field.setCustomValidity?.('')
  }
  formLabels()
  document.addEventListener('asephion:language',formLabels)
  form.addEventListener('invalid', event=>{
    const field=event.target
    const key=field===email && field.value ? emailHint : field.tagName==='SELECT' ? 'Please select an option.' : 'Please complete this field.'
    field.setCustomValidity(t(key))
  },true)
  form.addEventListener('input',e=>e.target.setCustomValidity(''))
  form.addEventListener('change',e=>e.target.setCustomValidity(''))
  form.addEventListener('submit',async e=>{
    e.preventDefault()
    if(submit.disabled) return
    const values=Object.fromEntries(new FormData(form))
    for(const [key,value] of Object.entries(values)){
      values[key]=value.trim()
      if(key!=='phone' && !values[key]){
        const field=form.elements.namedItem(key)
        field.setCustomValidity(t('Please complete this field.'))
        field.reportValidity()
        return
      }
    }
    status.classList.remove('error')
    if(portable && !endpoint) {
      const message=[['Name',values.name],['Company',values.company],['Business email',values.email],
        ['Country',values.country],['Telephone',values.phone],['Area of support',support.selectedOptions[0].textContent],
        ['Platform',platform.selectedOptions[0].textContent],['Stage',form.elements.namedItem('stage').selectedOptions[0].textContent],['Timeline',values.timeline],['Description',values.description]]
        .filter(item=>item[1]).map(([key,value])=>t(key)+' — '+value).join('\r\n')
      if(recipient){
        location.href='mailto:'+recipient+'?subject='+encodeURIComponent(t('Project enquiry —')+' '+values.company)+'&body='+encodeURIComponent(message)
      }else{
        const file=URL.createObjectURL(new Blob([message],{type:'text/plain;charset=utf-8'}))
        const a=document.createElement('a')
        a.href=file
        a.download='ASEPHION-enquiry.txt'
        a.click()
        setTimeout(()=>URL.revokeObjectURL(file),3000)
      }
      return
    }
    submit.disabled=true
    submit.textContent=t('Submitting…')
    statusKey=''
    status.textContent=''
    try{
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(values),signal:AbortSignal.timeout(18000)
      })
      const result=await response.json().catch(()=>({}))
      if(!response.ok || !(result.received===true || result.success===true)){
        if(response.status===429) throw new Error('Please wait a minute and try again.')
        if(response.status===422) throw new Error('Check the details in the form and try again.')
        throw new Error('Delivery could not be confirmed. Your details are still here. Please try again.')
      }
      form.reset()
      form.hidden=true
      thanks.hidden=false
      thanks.focus({preventScroll:true})
      thanks.scrollIntoView({block:'center'})
    }catch(error){
      status.classList.add('error')
      const message=error instanceof Error ? error.message : ''
      statusKey=['Please wait a minute and try again.','Check the details in the form and try again.'].includes(message)
        ? message : 'Delivery could not be confirmed. Your details are still here. Please try again.'
      status.textContent=t(statusKey)
    }finally{
      submit.disabled=false
      submit.textContent=t(sendLabel)
    }
  })
  $('button',thanks).addEventListener('click',()=>{
    thanks.hidden=true
    form.hidden=false
    form.elements.namedItem('name').focus()
  })
})()

// One entrance per block. The slideshow and page banners have their own motion.
;(() => {
  'use strict'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches || !('IntersectionObserver' in window)) return

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (!reduced.matches && !target.matches(':focus-within')) {
        target.classList.add('enter-view')
      }
      target.classList.remove('await-view')
    }
  })

  function reveal(selector, direction = 'up', interval = 0, cycle = 4) {
    document.querySelectorAll(selector).forEach((el, index) => {
      if (el.closest('.hero, .intro, .masthead')) return
      el.dataset.entrance = direction
      if (interval) el.style.setProperty('--enter-delay', (index % cycle) * interval + 'ms')
      el.classList.add('await-view')
      observer.observe(el)
    })
  }

  reveal('.highlights dl > div', 'up', 110)
  reveal('.catalog .section-title, .catalog-action, .lifecycle > .wrap, .cta-band > .wrap')
  reveal('.service-grid > .service-card', 'up', 95, 3)
  reveal('.milestone-heading, .story-copy, .faq-intro, .faq-layout > .approach-link', 'left')
  reveal('.milestone-list > li', 'right', 135)
  reveal('.story .story-picture', 'right')
  reveal('.faq-list > details', 'right', 100)

  // Service directory and the contents of each expandable service.
  reveal('.service-nav', 'left')
  reveal('.service-detail > summary', 'up', 75)
  reveal('.detail-body > .eyebrow, .detail-body > h2, .service-intro, .detail-body > h3, .detail-body > .bullets, .detail-body > .value, .detail-body > .scope, .osd-grid, .detail-body > .process, .detail-cta, .guide > .wrap')
  reveal('.detail-media > figure, .detail-media > .deliverables', 'right')

  reveal('.mission > div:first-child, .approach .story-picture, .market-copy, .contact-side', 'left')
  reveal('.mission > div:last-child, .approach .story-picture + div, .form-area', 'right')
  reveal('.market-list > section', 'right', 100)
  reveal('.platforms .eyebrow, .platforms h2, .topic-tools, .legal-copy > h2, .legal-copy > p')
  reveal('.platform-grid > a', 'up', 95)
  reveal('.topic-list > .topic', 'up', 75)
  reveal('.footer-top > *', 'up', 80)

  // A keyboard jump should show its destination immediately.
  document.addEventListener('focusin', event => {
    const block = event.target.closest('.await-view, .enter-view')
    if (!block) return
    observer.unobserve(block)
    block.classList.remove('await-view', 'enter-view')
  })
  document.addEventListener('animationend', event => {
    if (event.animationName === 'section-arrival') event.target.classList.remove('enter-view')
  })
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return
    observer.disconnect()
    document.querySelectorAll('.await-view, .enter-view').forEach(el => {
      el.classList.remove('await-view', 'enter-view')
    })
  })
})()
