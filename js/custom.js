

$.fn.exists = function () {
    return this.length > 0 ? this : false;
}
	//Handle window resize
	var resizeFlag=0;  
	$(window).resize(function(){
	    resizeFlag=1;
	})
	checkSizeChange();
	function checkSizeChange(){
	    if (resizeFlag) {
	      resizeFlag=0;
	      $(window).trigger('resized');
	    }
	    setTimeout(function(){
	      checkSizeChange();
	    }, 200);
	}

$(document).ready(function(){

	/*++++++++++++++++++++++++++++++++++++
		tooltips
	++++++++++++++++++++++++++++++++++++++*/
	$(".tooltips").tooltip();


	/*++++++++++++++++++++++++++++++++++++
		sidebar
	++++++++++++++++++++++++++++++++++++++*/
	var sideS, sidebar = {
		settings : {
			$side : $("#sidebar"),
			$main : $("#main"),
			$trigger : $("a.mobilemenu"),
			$totaltrigger : $(".social-icons, #main-nav, #main"),
			$sideFooter:$('#sidebar-footer'),
			$sideContent:$('#main-nav'),
			$sidebarWrapper:$('#sidebar-wrapper'),
			windowWidth:$(window).width()
			
		},

		init : function(){
			sideS = this.settings;
			sideS.contentPadding=parseInt(sideS.$sideContent.css('padding-bottom'));
			this.customScrollFlag=false;
			this.setScrollBar();
			this.setContentPadding();
			this.bindUiActions();
			this.setMobileSide();
		},

		isIn : function(){
			return (sideS.$main.hasClass("sideIn"));
		},

		bindUiActions : function(){
			var self = this;
			sideS.$trigger.click(function(e){
				e.preventDefault();
				if (self.isIn()){
					self.sideOut();
				}else{
					self.sideIn();
				}
			});
			sideS.$totaltrigger.click(function(){
				if ($(window).width() < 960 && self.isIn())
					self.sideOut(); 
			});

			sideS.$side.on('afterSlideIn',function(){
				if($(window).width()<=600){// under 600px sidebar will cover the whole screen
					sideS.$main.css('display','none');
				}
			});

			sideS.$side.on('beforeSlideOut',function(){
				if($(window).width()<=600){
					sideS.$main.css('display','block');
				}
			});

			$(window).on('resized',function(){
				sideS.windowWidth=$(window).width();
				self.setContentPadding();
				self.setScrollBar();
				if ( sideS.windowWidth > 991 ){
					self.reset();
				}else{
					self.gomobile();
				}

				self.setMobileSide();
			});
		},

		sideIn : function() {
			var self = this;
			var sWidth=sideS.$side.width();
			sideS.$side.trigger('beforeSlideIn');
			var SidebarAnimIn = new TimelineLite({onComplete:function(){
				sideS.$side.trigger('afterSlideIn');
			}});
			SidebarAnimIn.to(sideS.$main,0.5,{left:sWidth,right:-sWidth,ease:Power2.easeIn},"-=0.2");
			sideS.$main.addClass('sideIn');
		},

		sideOut : function(){
			var self = this;
			sideS.$side.trigger('beforeSlideOut');
			var SidebarAnimOut = new TimelineLite({onComplete:function(){
				sideS.$side.trigger('afterSlideOut');
			}});
			SidebarAnimOut
				//.to(sideS.$side,0.2,{left:-250})
				.to(sideS.$main,0.5,{left:0,right:0,ease:Power2.easeIn},"-=0.2");
			sideS.$main.removeClass('sideIn');
		},

		reset : function(){
			sideS.$main.css({left:250, right:0});
			sideS.$side.css({left:0});
			sideS.$main.addClass('sideIn');
		},

		gomobile : function (){
			sideS.$main.css({left:0, right:0});
			sideS.$side.css({left:0});	
			sideS.$main.removeClass('sideIn');
		},
		setMobileSide:function(){
			var self=this;

			var tWidth=$(window).width();
			
			if (tWidth<600){
				sideS.$side.width(tWidth);
			}else{
				sideS.$side.width('');
				sideS.$main.css('display','block');
			}
			
		},
		setContentPadding:function(){
			var self=this;
			var footerHeight=sideS.$sideFooter.outerHeight();
			sideS.$sideContent.css({paddingBottom:sideS.contentPadding+footerHeight});
			
		},
		setScrollBar:function(){
			var self=this;

			if ((sideS.windowWidth>1024 || !isTouchSupported()) && !self.customScrollFlag){//Considiton that we want custom scrollbar
				self.setCustomScroll();
			}else if(sideS.windowWidth<=1024 && isTouchSupported() && self.customScrollFlag){ // Condition that we don't want custom scrollbar
				self.destroyCustomScroll();
			}
			
		},
		setCustomScroll:function(){

			this.customScrollFlag=true;
			sideS.$sidebarWrapper.niceScroll({
				horizrailenabled:false,
				cursorwidth: '6px',
			    cursorborder: 'none',
			    cursorborderradius:'0px',
			    cursorcolor:"#aaa"
			});
		
		},destroyCustomScroll:function(){
			sideS.$sidebarWrapper.niceScroll('destroy');
			this.customScrollFlag=false;

		}

	}
	sidebar.init();

	/*++++++++++++++++++++++++++++++++++++
		click event on ul.timeline titles
	++++++++++++++++++++++++++++++++++++++*/
	//$("ul.timeline").children().eq(0)
	//	.find(".text").slideDown()
	//	.addClass("open");

	$("ul.timeline").on("click","li", function(){
		$this = $(this);
		$this.find(".text").slideDown();
		$this.addClass("open");
		$this.siblings('li.open').find(".text").slideUp();
		$this.siblings('li').removeClass("open");
	}).on('mouseenter','li',function(){
		$this = $(this);
		var anim = new TweenLite($(this).find(".subject"),0.4,{'padding-left':20, paused:true});
		($this.hasClass('open')) || anim.play();
	}).on('mouseleave','li',function(){
		var anim = new TweenLite($(this).find(".subject"),0.2,{'padding-left':0});
	});



	/*++++++++++++++++++++++++++++++++++++
		lab personnel carousel
	++++++++++++++++++++++++++++++++++++++*/
	function generateLabCarousel() {

		var defaultCss = {
			width: 100,
			height: 100,
			marginTop: 50,
			marginRight: 0,
			marginLeft: 0,
			opacity: 0.2
		};
		var selectedCss = {
			width: 150,
			height: 150,
			marginTop: 30,
			marginRight: -25,
			marginLeft: -25,
			opacity: 1
		};
		var aniOpts = {
			queue: false,
			duration: 300,
			//easing: 'cubic'
		};
		var $car = $('#lab-carousel');
		$car.find('img').css('zIndex', 1).css( defaultCss );

		$car.children('div').each(function(i){
			$(this).data('index',i);
		});

		$car.carouFredSel({
			circular: true,
			infinite: true,
			width: '100%',
			height: 250,
			items: {
				visible:3,
				start:1
			},
			prev: '#prev',
			next: '#next',
			auto: false,
			swipe : {
				onTouch :true,
				onMouse :true
			},
			scroll: {
				items: 1,
				duration: 300,
				//easing: 'cubic',
				onBefore: function( data ) {
					var $comming = data.items.visible.eq(1),
						$going = data.items.old.eq(1),
						$commingdetail = $("div#lab-details div").eq($comming.data('index')),
						$goingdetail = $("div#lab-details div").eq($going.data('index'));

					
					$goingdetail.fadeOut(100,function(){
						$goingdetail.siblings().hide();
						$commingdetail.fadeIn(300);
					});
					

					$comming.find('img').css('zIndex', 2).animate( selectedCss, aniOpts );
					data.items.old.eq(1).find('img').css('zIndex', 1).animate( defaultCss, aniOpts );
				}
			}

		});
	}
	//generateLabCarousel(); WARNING



	/*++++++++++++++++++++++++++++++++++++
		ul-withdetails details show/hide
	++++++++++++++++++++++++++++++++++++++*/
	$("ul.ul-withdetails li").find(".row").on('click',function(){
		// $this = $(this);
		$(this).closest("li").find(".details")
	        .stop(true, true)
	        .animate({
	            height:"toggle",
	            opacity:"toggle"
	        },300);
	}).on('mouseenter',function(){
		$this = $(this);
		var anim = new TweenLite($(this).closest("li").find(".imageoverlay"),0.4,{left:0});
	}).on('mouseleave', function(){
		var anim = new TweenLite($(this).closest("li").find(".imageoverlay"),0.2,{left:"-102%"});
	});



	/*++++++++++++++++++++++++++++++++++++
		Publications page categorization
	++++++++++++++++++++++++++++++++++++++*/
	
	
	$('div#pub-grid').on('click','div.pubmain',function(e){
		var $this = $(this),
			$item = $this.closest(".item");
		if ($(e.target).closest('a.pubcollapse').length) e.preventDefault();

		// Highlight the expand button and switch its icon only while the card is open
		var open = !$item.hasClass('pub-open'),
			label = open ? 'Hide abstract and BibTeX' : 'Show abstract and BibTeX';
		$item.toggleClass('pub-open', open);
		$item.find('a.pubcollapse').attr({title: label, 'aria-label': label, 'aria-expanded': open ? 'true' : 'false'})
			.children('i').toggleClass('fa-expand', !open).toggleClass('fa-compress', open);
		$item.find('div.pubdetails').stop(true, true).slideToggle();
	});

	// External paper link: open it without also expanding/collapsing the card
	$('div#pub-grid').on('click', '.pubassets a:not(.pubcollapse)', function(e){
		e.stopPropagation();
	});

	// Copy a publication's BibTeX to the clipboard
	$('div#pub-grid').on('click', '.pubbib-copy', function(e){
		e.stopPropagation();
		var $btn = $(this),
			text = $btn.closest('.pubbib').find('pre').text();

		function done(){
			$btn.addClass('copied').find('span').text('Copied');
			setTimeout(function(){
				$btn.removeClass('copied').find('span').text('Copy');
			}, 1500);
		}

		function fallback(){
			var $tmp = $('<textarea>').val(text).css({position: 'fixed', top: 0, left: 0, opacity: 0}).appendTo('body');
			$tmp[0].select();
			try { document.execCommand('copy'); done(); } catch (err) {}
			$tmp.remove();
		}

		if (navigator.clipboard && window.isSecureContext) {
			navigator.clipboard.writeText(text).then(done, fallback);
		} else {
			fallback();
		}
	});

	/*++++++++++++++++++++++++++++++++++++
		Publications filters: type, venue, award, year range, sort
		(cards carry data-type / data-venue / data-award / data-year)
	++++++++++++++++++++++++++++++++++++++*/

	(function(){
		var $panel = $('#pubfilters');
		if (!$panel.length) return;

		var $list = $('#pub-grid .pitems'),
			$items = $list.children('.item'),
			pubs = $items.map(function(i){
				var $el = $(this);
				return {
					el: this, idx: i,
					year: parseInt($el.attr('data-year'), 10),
					type: $el.attr('data-type'),
					venue: $el.attr('data-venue'),
					award: $el.attr('data-award') === 'true'
				};
			}).get();

		var TYPES = [
			{key: 'journal', label: 'Journal'},
			{key: 'conference', label: 'Conference'},
			{key: 'workshop', label: 'Workshop'},
			{key: 'preprint', label: 'Preprint'}
		];
		var OTHER = '__other__';

		function countBy(fn){
			var c = {};
			pubs.forEach(function(p){ var k = fn(p); c[k] = (c[k] || 0) + 1; });
			return c;
		}
		var typeCounts = countBy(function(p){ return p.type; }),
			venueCounts = countBy(function(p){ return p.venue; }),
			yearCounts = countBy(function(p){ return p.year; }),
			awardCount = pubs.filter(function(p){ return p.award; }).length;

		// Venues with 2+ papers get their own chip; the rest are grouped as "Other"
		// (preprints have an empty venue and no venue chip)
		// Venues always grouped under "Other", even with several papers:
		var OTHER_VENUES = ['CP', 'SAT', 'VLDB'];
		var mainVenues = Object.keys(venueCounts).filter(function(v){
				return v && venueCounts[v] > 1 && OTHER_VENUES.indexOf(v) < 0;
			})
			.sort(function(a, b){ return venueCounts[b] - venueCounts[a] || a.localeCompare(b); });
		function venueKey(p){
			if (!p.venue) return '';
			return mainVenues.indexOf(p.venue) >= 0 ? p.venue : OTHER;
		}
		var otherCount = pubs.filter(function(p){ return venueKey(p) === OTHER; }).length;

		var years = pubs.map(function(p){ return p.year; }),
			minYear = Math.min.apply(null, years),
			maxYear = Math.max.apply(null, years);

		var state = {types: [], venues: [], award: false, from: minYear, to: maxYear, order: 'desc'};

		function chip(group, key, label, count, extraClass, icon){
			return $('<button type="button" class="pf-chip" aria-pressed="false">')
				.addClass(extraClass || '')
				.attr({'data-group': group, 'data-key': key})
				.append(icon ? $('<i class="fa">').addClass(icon) : null)
				.append($('<span class="pf-chip-label">').text(label))
				.append($('<span class="pf-chip-count">').text(count));
		}

		var $types = $('#pf-types');
		TYPES.forEach(function(t){
			if (typeCounts[t.key]) $types.append(chip('types', t.key, t.label, typeCounts[t.key]));
		});
		if (awardCount) $types.append($('<span class="pf-sep" aria-hidden="true">'))
			.append(chip('award', 'award', 'Award-winning', awardCount, 'pf-chip-award', 'fa-trophy'));

		var $venues = $('#pf-venues');
		mainVenues.forEach(function(v){ $venues.append(chip('venues', v, v, venueCounts[v])); });
		if (otherCount) $venues.append(chip('venues', OTHER, 'Other', otherCount));

		// Year histogram + dual range slider
		var maxPerYear = Math.max.apply(null, Object.keys(yearCounts).map(function(y){ return yearCounts[y]; })),
			$hist = $('#pf-hist');
		function barHeight(n){ return n ? Math.max(8, Math.round(100 * n / maxPerYear)) + '%' : '0'; }
		for (var y = minYear; y <= maxYear; y++){
			// faint bar = all publications that year; solid bar = those matching the other filters
			$('<button type="button" class="pf-bar">')
				.attr('data-year', y)
				.append($('<span class="pf-bar-all">').css('height', barHeight(yearCounts[y] || 0)))
				.append($('<span class="pf-bar-match">'))
				.appendTo($hist);
		}
		var $from = $('#pf-from'), $to = $('#pf-to');
		$from.add($to).attr({min: minYear, max: maxYear, step: 1});
		$from.val(minYear); $to.val(maxYear);

		function matches(p, skip){
			if (skip !== 'types' && state.types.length && state.types.indexOf(p.type) < 0) return false;
			if (skip !== 'venues' && state.venues.length && state.venues.indexOf(venueKey(p)) < 0) return false;
			if (skip !== 'award' && state.award && !p.award) return false;
			if (skip !== 'years' && (p.year < state.from || p.year > state.to)) return false;
			return true;
		}

		function isFiltered(){
			return state.types.length || state.venues.length || state.award ||
				state.from !== minYear || state.to !== maxYear;
		}

		// Card animation (FLIP): remaining cards glide to their new place, filtered-out
		// cards fade out where they were, and returning cards fade in.
		var ANIM_MS = 380, EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)',
			reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
			canAnimate = !reduceMotion && typeof Element.prototype.animate === 'function',
			initialized = false;
		pubs.forEach(function(p){ p.visible = true; p.leaving = null; });

		function finishLeaving(p){
			if (!p.leaving) return;
			p.leaving.cancel();
			p.leaving = null;
			p.el.style.cssText = '';
			p.el.classList.add('pf-hidden');
		}

		function render(){
			var animate = canAnimate && initialized, listEl = $list[0], first = new Map();

			if (animate) {
				// where every visible card is on screen right now (mid-animation included)
				pubs.forEach(function(p){
					if (p.visible && !p.leaving) first.set(p, p.el.getBoundingClientRect());
				});
			}
			pubs.forEach(function(p){
				finishLeaving(p);
				if (p.el.getAnimations) p.el.getAnimations().forEach(function(a){ a.cancel(); });
			});

			// new visibility; remember where leaving cards sit before the layout changes
			var shown = 0, leaving = [];
			pubs.forEach(function(p){
				var ok = matches(p);
				if (animate && p.visible && !ok && first.has(p)) {
					leaving.push({p: p, top: p.el.offsetTop, left: p.el.offsetLeft, width: p.el.offsetWidth});
				}
				p.entering = animate && ok && !p.visible;
				p.visible = ok;
				if (ok) shown++;
			});

			// order + show/hide
			var sorted = pubs.slice().sort(function(a, b){
				return state.order === 'desc' ? (b.year - a.year) || (a.idx - b.idx)
				                              : (a.year - b.year) || (a.idx - b.idx);
			});
			var frag = document.createDocumentFragment();
			sorted.forEach(function(p){ frag.appendChild(p.el); });
			$list.find('#pf-empty').after(frag);
			pubs.forEach(function(p){ p.el.classList.toggle('pf-hidden', !p.visible); });

			if (animate) {
				// leaving cards: lift out of the flow at their old spot and fade away
				leaving.forEach(function(l){
					var el = l.p.el;
					el.classList.remove('pf-hidden');
					el.style.cssText = 'position:absolute;top:' + l.top + 'px;left:' + l.left + 'px;width:' +
						l.width + 'px;margin:0;pointer-events:none;z-index:0;';
					l.p.leaving = el.animate(
						[{opacity: 1, transform: 'scale(1)'}, {opacity: 0, transform: 'scale(0.97)'}],
						{duration: ANIM_MS * 0.6, easing: 'ease-out', fill: 'forwards'});
					var anim = l.p.leaving, done = function(){ if (l.p.leaving === anim) finishLeaving(l.p); };
					anim.onfinish = done;
					setTimeout(done, ANIM_MS + 150); // in case onfinish is delayed (e.g. background tab)
				});

				var viewTop = -200, viewBottom = window.innerHeight + 200;
				pubs.forEach(function(p){
					if (!p.visible) return;
					if (p.entering) {
						p.el.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}],
							{duration: ANIM_MS, easing: EASE, delay: ANIM_MS * 0.25, fill: 'backwards'});
						return;
					}
					var a = first.get(p);
					if (!a) return;
					var b = p.el.getBoundingClientRect(), dy = a.top - b.top, dx = a.left - b.left;
					// only animate cards that start or end near the viewport
					if ((dy || dx) && Math.min(a.bottom, b.bottom) > viewTop && Math.max(a.top, b.top) < viewBottom) {
						p.el.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px)'}, {transform: 'none'}],
							{duration: ANIM_MS, easing: EASE});
					}
				});
			}
			initialized = true;

			// chips: pressed state, and dim the ones that would give no results
			$panel.find('.pf-chip').each(function(){
				var $c = $(this), g = $c.attr('data-group'), k = $c.attr('data-key'), on, n;
				if (g === 'award') {
					on = state.award;
					n = pubs.filter(function(p){ return p.award && matches(p, 'award'); }).length;
				} else {
					on = state[g].indexOf(k) >= 0;
					n = pubs.filter(function(p){
						return (g === 'types' ? p.type === k : venueKey(p) === k) && matches(p, g);
					}).length;
				}
				$c.toggleClass('active', on).attr('aria-pressed', on ? 'true' : 'false')
				  .toggleClass('pf-dim', !on && n === 0);
				$c.find('.pf-chip-count').text(n);
			});

			// histogram: per-year matches (ignoring the year range), highlighted inside the range
			$hist.children().each(function(){
				var $b = $(this), yr = parseInt($b.attr('data-year'), 10),
					n = pubs.filter(function(p){ return p.year === yr && matches(p, 'years'); }).length,
					label = yr + ': ' + n + (n === 1 ? ' publication' : ' publications');
				$b.toggleClass('in-range', yr >= state.from && yr <= state.to)
				  .attr({title: label, 'aria-label': label + '. Click to show only ' + yr})
				  .children('.pf-bar-match').css('height', barHeight(n));
			});

			// slider fill + labels under the handles (merged when the handles are close)
			var span = maxYear - minYear || 1,
				fromPct = 100 * (state.from - minYear) / span,
				toPct = 100 * (state.to - minYear) / span,
				rangeWidth = $('.pf-range').width() || 1,
				close = (toPct - fromPct) * rangeWidth / 100 < 44;
			// The track is wider than the slider by one inset on each side, so a stop at
			// fraction p sits at p*W + inset*(1-2p) along it. At either end, fill to the edge.
			function trackPos(pct){
				var p = pct / 100;
				return 'calc(' + pct + '% + var(--pf-inset, 9px) * ' + (1 - 2 * p) + ')';
			}
			$('#pf-fill').css({
				left: state.from === minYear ? '0' : trackPos(fromPct),
				right: state.to === maxYear ? '0' : trackPos(100 - toPct)
			});
			$('#pf-from-label').text(close && state.from !== state.to ? state.from + '–' + state.to : state.from)
				.css('left', (close ? (fromPct + toPct) / 2 : fromPct) + '%');
			$('#pf-to-label').text(state.to).css('left', toPct + '%').prop('hidden', close);

			$('#pf-count').html(isFiltered()
				? 'Showing <strong>' + shown + '</strong> of ' + pubs.length + ' publications'
				: '<strong>' + pubs.length + '</strong> publications');
			$('#pf-reset').prop('hidden', !isFiltered());
			$('#pf-empty').prop('hidden', shown !== 0);
		}

		$panel.on('click', '.pf-chip', function(){
			var g = $(this).attr('data-group'), k = $(this).attr('data-key');
			if (g === 'award') {
				state.award = !state.award;
			} else {
				var i = state[g].indexOf(k);
				if (i >= 0) state[g].splice(i, 1); else state[g].push(k);
			}
			render();
		});

		$from.on('input', function(){
			state.from = Math.min(parseInt(this.value, 10), state.to);
			this.value = state.from; render();
		});
		$to.on('input', function(){
			state.to = Math.max(parseInt(this.value, 10), state.from);
			this.value = state.to; render();
		});

		// Click a bar to select that single year; click it again to clear
		$hist.on('click', '.pf-bar', function(){
			var yr = parseInt($(this).attr('data-year'), 10);
			if (state.from === yr && state.to === yr) { state.from = minYear; state.to = maxYear; }
			else { state.from = yr; state.to = yr; }
			$from.val(state.from); $to.val(state.to); render();
		});

		$panel.on('click', '.pf-sort button', function(){
			state.order = $(this).attr('data-order');
			$panel.find('.pf-sort button').each(function(){
				var on = $(this).attr('data-order') === state.order;
				$(this).toggleClass('active', on).attr('aria-pressed', on ? 'true' : 'false');
			});
			render();
		});

		function reset(){
			state.types = []; state.venues = []; state.award = false;
			state.from = minYear; state.to = maxYear;
			$from.val(minYear); $to.val(maxYear); render();
		}
		$('#pf-reset').on('click', reset);
		$list.on('click', '.pf-reset-inline', reset);

		// Inset the slider by half a bar so its stops line up with the bar centres.
		function layoutYears(){
			var bar = $hist.children()[0];
			if (bar) $panel[0].style.setProperty('--pf-inset', (bar.offsetWidth / 2) + 'px');
			render();
		}
		$(window).on('resize', layoutYears);
		if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutYears);

		layoutYears();
	})();

	

	/*++++++++++++++++++++++++++++++++++++
		gallery overlays and popups
	++++++++++++++++++++++++++++++++++++++*/ 

	$(".grid").on("mouseenter","li",function(){
		new TweenLite($(this).find(".over"),0.4,{bottom:0,top:0});
	}).on("mouseleave","li",function(){
		new TweenLite($(this).find(".over"),0.4,{bottom:"-100%", top:"100%"});
	});

	$('.popup-with-move-anim').magnificPopup({
		type: 'image',

		fixedContentPos: false,
		fixedBgPos: true,

		overflowY: 'auto',

		closeBtnInside: true,
		preloader: false,
		
		midClick: true,
		removalDelay: 400,
		mainClass: 'my-mfp-slide-bottom'
	});

	/* Detect touch devices*/
	function isTouchSupported(){
        //check if device supports touch
        var msTouchEnabled = window.navigator.msMaxTouchPoints;
        var generalTouchEnabled = "ontouchstart" in document.createElement("div");
     
        if (msTouchEnabled || generalTouchEnabled) {
            return true;
        }
        return false;

  	}

});


$(window).load(function(){

	/*++++++++++++++++++++++++++++++++++++
		gallery masonry layout
	++++++++++++++++++++++++++++++++++++++*/
	var $container = $('#grid');
	// initialize
	$container.masonry({
	  itemSelector: 'li'
	});
	
});
