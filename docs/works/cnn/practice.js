(() => {
  let lang;
  const t=(zh,en)=>lang==='zh'?zh:en;
  function question(pool,round) {
    const start=1+Math.floor(Math.random()*5);
    if (pool) {
      const cells=[start,start+2,start+5,start+1];
      const avg=start+2, max=start+5;
      const useMax=round%2===0;
      const operation=useMax?'max('+cells.join(', ')+') = '+max:'('+cells.join(' + ')+') ÷ 4 = '+avg;
      return {
        diagram:cells.map(v=>'<span>'+v+'</span>').join(''),
        prompt:()=>useMax?t('这个窗口经过最大池化，输出是多少？','What does max pooling return for this window?'):t('这个窗口经过平均池化，输出是多少？','What does average pooling return for this window?'),
        choices:[start,avg,max],
        answer:useMax?max:avg,
        explanation:()=>operation+(useMax?t('。只保留最大的响应。','. Only the largest response survives.'):t('。四个值的权重相同。','. All four values have equal weight.'))
      };
    }
    const x=start*2+2, f=round%2===0?-start:-(x+1);
    const answer=Math.max(0,x+f);
    return {
      diagram:'<b>x = '+x+'</b><b>F(x) = '+f+'</b>',
      prompt:()=>t('捷径系数为 1，经过相加和 ReLU 后输出多少？','At a shortcut weight of 1, what comes out after addition and ReLU?'),
      choices:[x,answer,answer?0:x+f],
      answer,
      explanation:()=>'ReLU('+x+' − '+Math.abs(f)+') = ReLU('+(x+f)+') = '+answer+t('。ReLU 保留正数，把负数变成 0。','. ReLU keeps positive values and clips negative ones to zero.')
    };
  }

  function exercise(trigger) {
    const box=document.getElementById(trigger.getAttribute('aria-controls'));
    const pool=box.id==='pool-test';
    let round=0, q=question(pool,round), selected=null;
    function feedback() {
      const correct=selected===q.answer;
      box.querySelectorAll('.answers button').forEach(el=>{
        const n=Number(el.textContent);
        if(n===selected||n===q.answer) el.dataset.right=n===q.answer;
        else delete el.dataset.right;
        el.setAttribute('aria-pressed',n===selected);
      });
      box.querySelector('p').textContent=(correct?t('答对了！','Correct! '):t('再看一步计算。','Check the calculation. '))+q.explanation();
    }
    function render() {
      const choices=q.choices.map((_,i)=>q.choices[(i+round)%3]);
      box.innerHTML='<div class="numbers">'+q.diagram+'</div><h3 tabindex="-1">'+q.prompt()+'</h3><div class="answers">'+
        choices.map(n=>'<button>'+n+'</button>').join('')+'</div><button class="next">'+t('换一题','Next')+'</button><p role="status"></p>';
      box.querySelectorAll('.answers button').forEach(el=>el.onclick=()=>{
        selected=Number(el.textContent);
        feedback();
      });
      box.querySelector('.next').onclick=()=>{
        q=question(pool,++round);selected=null;render();box.querySelector('h3').focus({preventScroll:true});
      };
      if(selected!==null) feedback();
    }
    trigger.onclick=()=>{
      box.hidden=!box.hidden;
      trigger.setAttribute('aria-expanded',!box.hidden);
      if(!box.hidden) {
        if(!box.children.length)render();
        box.scrollIntoView({block:'nearest'});
      }
    };
    return ()=>{ if(box.children.length)render(); };
  }
  const exercises=Array.from(document.querySelectorAll('.practice'),exercise);
  window.CNNPractice={translate(value){lang=value;exercises.forEach(refresh=>refresh());}};
})();
