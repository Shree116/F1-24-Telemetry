# Responsive Design Testing Checklist

## Quick Access URLs

- **Local Development**: http://localhost:3000
- **Network (Same WiFi)**: http://192.168.0.5:3000
- **Chrome DevTools**: Press F12, then Cmd+Shift+M (Mac) or Ctrl+Shift+M (Windows)

## Testing Breakpoints

### 1. Small Phone (320px - 480px)
Test on: iPhone 12 mini (375px), iPhone SE (375px), older Android phones

**Landing Page** ☐
- [ ] Hero title displays at 1.8rem (should be readable)
- [ ] Navigation cards stack vertically (1 column)
- [ ] "Get Started" button full width
- [ ] No horizontal scroll
- [ ] Proper padding (10px sides)

**Dashboard Page** ☐
- [ ] Speed display at 2.5rem (compact)
- [ ] Current gear at 10rem (readable but small)
- [ ] Suggested gear at 7rem
- [ ] Rev lights 30px circles (visible)
- [ ] Lap times single column
- [ ] Fuel/ERS display at 1.5rem font
- [ ] Connection indicator visible (0.7rem font)
- [ ] Overtake bar 40px width
- [ ] Tyre wear 50px (visible)
- [ ] All sections visible without scrolling horizontally
- [ ] No overlapping elements

**Mini-Map Page** ☐
- [ ] Header stacked (title on top, back button full width)
- [ ] Back button full width
- [ ] Track map and leaderboard single column
- [ ] Track map min 300px height
- [ ] Proper padding (10px)
- [ ] No horizontal scroll

**Performance Page** ☐
- [ ] Header properly stacked
- [ ] Placeholder centered and readable
- [ ] Proper padding (15px)
- [ ] No horizontal scroll

---

### 2. Medium Phone (481px - 768px)
Test on: iPhone 14 (390px), Samsung Galaxy S22 (360px), tablet in portrait

**Landing Page** ☐
- [ ] Hero title at 2.2rem
- [ ] Navigation cards still vertical (1 column)
- [ ] Better spacing than small phone
- [ ] Readability improved

**Dashboard Page** ☐
- [ ] Speed display at 3rem
- [ ] Current gear at 12rem (more readable)
- [ ] Suggested gear at 8rem
- [ ] Rev lights 38px circles
- [ ] Fuel/ERS at 2rem font
- [ ] Connection indicator at 0.8rem font
- [ ] Better spacing than small phone
- [ ] All sections still single column

**Mini-Map Page** ☐
- [ ] Header in single column with better spacing
- [ ] Track map min 350px height
- [ ] Leaderboard section visible
- [ ] Better padding (15px)

**Performance Page** ☐
- [ ] Header stacked with better spacing
- [ ] Placeholder padding at 40px 25px
- [ ] More breathing room than small phone

---

### 3. Large Tablet (769px - 1024px)
Test on: iPad Air (1024px), iPad mini (768px+), large tablet devices

**Landing Page** ☐
- [ ] Hero title at 3rem
- [ ] Navigation cards in 2-column grid
- [ ] Center-aligned layout
- [ ] Professional appearance

**Dashboard Page** ☐
- [ ] Speed display at full size
- [ ] Current gear at 14rem (full size)
- [ ] Suggested gear at 10rem
- [ ] Rev lights at 45px circles (full size)
- [ ] Fuel/ERS at 2.2rem font
- [ ] Connection indicator at 0.95rem font
- [ ] Lap times in 3-column grid (if applicable)
- [ ] All sections visible and properly spaced

**Mini-Map Page** ☐
- [ ] Header with better spacing
- [ ] Track map and leaderboard still single column
- [ ] Track map min 400px height
- [ ] Proper padding (15px)
- [ ] Professional layout

**Performance Page** ☐
- [ ] Header horizontal layout
- [ ] Placeholder padding at 50px 35px
- [ ] Professional appearance

---

### 4. Desktop (1025px+)
Test on: Laptop, monitor (1920px+)

**Landing Page** ☐
- [ ] Hero title at 4rem
- [ ] Navigation cards in 3-column grid
- [ ] Center alignment with max-width constraint
- [ ] Full professional appearance

**Dashboard Page** ☐
- [ ] 3-column layout: Left panel (L#+temps) | Center gears | Right panel (P#+temps)
- [ ] Optimal use of screen width
- [ ] All metrics visible without scrolling
- [ ] Professional dashboard appearance
- [ ] Proper spacing between sections

**Mini-Map Page** ☐
- [ ] 2-column layout: Track map (2fr) | Leaderboard (1fr)
- [ ] Track map min 500px height
- [ ] Leaderboard properly aligned
- [ ] Optimal space utilization

**Performance Page** ☐
- [ ] Full-width placeholder
- [ ] Padding at 60px 40px
- [ ] Professional appearance

---

## Cross-Browser Testing

### Chrome/Edge
- [ ] Windows desktop
- [ ] DevTools device emulation (multiple presets)
- [ ] Responsive mode testing

### Safari
- [ ] macOS
- [ ] iPad/iPhone (if available)
- [ ] Check Webkit-specific rendering

### Firefox
- [ ] Cross-browser compatibility
- [ ] Responsive design mode testing

### Mobile Browsers
- [ ] Safari on iPhone
- [ ] Chrome on Android
- [ ] Samsung Internet (if available)

---

## Orientation Testing

### Portrait Mode (All Devices)
- [ ] Landing Page responsive
- [ ] Dashboard fully visible
- [ ] All metrics readable
- [ ] No horizontal scroll
- [ ] Navigation accessible

### Landscape Mode (Phones & Tablets)
- [ ] Dashboard optimized for width
- [ ] Height properly managed
- [ ] Connection indicator visible (top-right)
- [ ] No vertical scroll if possible
- [ ] Back button accessible

---

## Visual Quality Checks

### Font Sizes
- [ ] Small phone: All text readable (no tiny fonts < 14px actual)
- [ ] Medium phone: Good readability (14-16px actual)
- [ ] Tablet: Comfortable reading (16px+)
- [ ] Desktop: Professional appearance (18px+)

### Colors & Contrast
- [ ] Cyan colors (#00d4ff) visible on all backgrounds
- [ ] Yellow colors (#ffdd00) properly visible
- [ ] Text contrast sufficient on all backgrounds
- [ ] No visual glitches with color transitions

### Spacing
- [ ] No cramped layouts on small screens
- [ ] Proper breathing room on all devices
- [ ] Padding consistent and appropriate
- [ ] Gap between elements suitable

### Images & Borders
- [ ] Borders scale appropriately (2px → 3px → 4px)
- [ ] Border radius maintains proportions
- [ ] No distorted circular elements (rev lights)

---

## Interaction Testing

### Touch Targets (Mobile)
- [ ] Back buttons large enough to tap (40px+)
- [ ] Navigation cards tappable without missing
- [ ] Connection indicator visible but not blocking interactive elements

### Scrolling
- [ ] Smooth scrolling on all devices
- [ ] No jank or stuttering
- [ ] Fixed elements (connection indicator) don't interfere

### Performance
- [ ] Page load fast on mobile
- [ ] No layout shift when elements load
- [ ] Smooth transitions between breakpoints

---

## Accessibility Testing

### Keyboard Navigation
- [ ] All elements reachable via tab key
- [ ] Back button accessible (if JavaScript-based)
- [ ] Links properly focused

### Screen Reader
- [ ] Labels readable by screen readers
- [ ] Semantic HTML properly used
- [ ] Color not only differentiator

### Zoom
- [ ] Works at 100% zoom
- [ ] Works at 110% zoom
- [ ] No overflow at higher zoom levels
- [ ] Text remains readable when zoomed

---

## Problem-Solving Guide

### Issue: Horizontal Scroll on Mobile
**Solution**: Check for `overflow-x: hidden` on body, verify no width: 100vw (use 100% instead)

### Issue: Text Too Small
**Solution**: Check media query breakpoint, verify font-size set appropriately for screen size

### Issue: Overlapping Elements
**Solution**: Check flexbox/grid layouts, verify padding/margin not conflicting, review z-index values

### Issue: Connection Indicator Blocking Content
**Solution**: Verify position: fixed and top: 15px, right: 15px settings, adjust if needed

### Issue: Rev Lights Not Circular
**Solution**: Check border-radius: 50%, verify width equals height, check overflow: hidden not present

### Issue: Navigation Cards Not Stacking
**Solution**: Check grid-template-columns at breakpoint, verify gap property, check width constraints

---

## Regression Testing

After each change, verify:
- [ ] Small phone layout still works
- [ ] Medium phone layout still works
- [ ] Tablet layout properly optimized
- [ ] Desktop layout takes full advantage of space
- [ ] Landscape orientation handled
- [ ] No new horizontal scrolling introduced
- [ ] Connection indicator still visible
- [ ] All metrics still readable

---

## Sign-Off Checklist

- [ ] All breakpoints tested
- [ ] All pages responsive
- [ ] No horizontal scroll on small screens
- [ ] Text readable on all devices
- [ ] Colors consistent
- [ ] Spacing appropriate
- [ ] Touch targets adequate
- [ ] Performance acceptable
- [ ] Accessibility considerations met
- [ ] Cross-browser testing complete

---

## Notes

**Tested on:**
- Date: _____________
- Devices: _____________
- Issues Found: _____________
- Resolution: _____________

**Ready for Production**: ☐ YES ☐ NO

