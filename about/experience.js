(() => {
  const count = document.getElementById('experience-count')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (!count || reduced.matches || !('IntersectionObserver' in window)) return

  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.intersectionRatio >= 0.45)) return
    observer.disconnect()
    let start
    function tick(now) {
      start ??= now
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 1400)
      const value = Math.round(20 * (1 - (1 - t) ** 3))
      const label = value + '+'
      if (count.textContent !== label) count.textContent = label
      if (t < 1) requestAnimationFrame(tick)
      else if (!reduced.matches) count.classList.add("experience-complete")
    }
    requestAnimationFrame(tick)
  }, { threshold: 0.45 })
  observer.observe(count)
})()
