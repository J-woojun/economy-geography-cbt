(function(root){
  const labels=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ'];
  function validateSets(input){
    const errors=[]; const sets=Array.isArray(input)?input:[input]; const ids=new Set(); const questionSignatures=new Map();
    if(!sets.length) errors.push('세트가 비어 있습니다.');
    sets.forEach((s,si)=>{
      const sid=s&&s.id||`세트 ${si+1}`;
      if(!s||typeof s!=='object'||Array.isArray(s)){errors.push(`${sid}: 세트는 객체여야 합니다.`);return;}
      for(const k of ['id','title','range']) if(typeof s[k]!=='string'||!s[k].trim()) errors.push(`${sid}: 필수 필드 ${k}가 없습니다.`);
      if(s.difficulty!==undefined&&!['low','medium','high'].includes(s.difficulty)) errors.push(`${sid}: difficulty는 low/medium/high 중 하나여야 합니다.`);
      if(s.round!==undefined&&(!Number.isInteger(s.round)||s.round<1)) errors.push(`${sid}: round는 1 이상의 정수여야 합니다.`);
      if(s.id){if(ids.has(s.id)) errors.push(`${sid}: 중복 세트 ID`);ids.add(s.id);}
      if(!Array.isArray(s.questions)||!s.questions.length){errors.push(`${sid}: questions 배열이 비어 있습니다.`);return;}
      s.questions.forEach((q,qi)=>{
        const qid=q&&q.id||`${sid} ${qi+1}번`;
        const err=m=>errors.push(`${sid} ${qid}: ${m}`);
        if(!q||typeof q!=='object'||Array.isArray(q)){err('문항은 객체여야 합니다.');return;}
        for(const k of ['id','type','topic','ref','stem','explanation']) if(typeof q[k]!=='string'||!q[k].trim()) err(`필수 필드 ${k}가 없습니다.`);
        if(q.id){if(ids.has(q.id)) err('중복 ID');ids.add(q.id);}
        const signature=typeof q.contentKey==='string'&&q.contentKey?`key:${q.contentKey}`:q.type==='combination'?`combo:${q.stem.trim().toLocaleLowerCase()}|${(q.statements||[]).map(x=>x.text?.trim().toLocaleLowerCase()).sort().join('|')}`:q.type==='short'?`short:${q.stem.trim().toLocaleLowerCase()}|${(q.answers||[]).map(x=>String(x).trim().toLocaleLowerCase()).sort().join('|')}`:`${q.type}:${q.stem}`;
        if(questionSignatures.has(signature)) err(`이전 세트 ${questionSignatures.get(signature)}와 중복 문항입니다.`); else questionSignatures.set(signature,`${sid} ${qid}`);
        if(q.type==='combination'){
          if(q.stem!=='다음 설명 중 옳은 것을 모두 고르시오.') err('조합형 발문은 개념명을 드러내지 않는 표준 형식이어야 합니다.');
          if(q.topics!==undefined&&(!Array.isArray(q.topics)||q.topics.length!==1||q.topics[0]!==q.topic)) err('조합형 보기들은 하나의 단원 개념만 다뤄야 합니다.');
          if(!Array.isArray(q.statements)||q.statements.length!==6){err('조합형은 보기 6개가 필요합니다.');return;}
          const seenLabels=new Set();
          q.statements.forEach(st=>{if(!st||!labels.includes(st.label)||seenLabels.has(st.label)) err('보기 라벨은 ㄱ~ㅂ 각각 한 번씩이어야 합니다.'); else seenLabels.add(st.label); if(typeof st.text!=='string'||!st.text.trim()) err(`${st.label||'보기'} 문장이 비었습니다.`); if(typeof st.isTrue!=='boolean') err(`${st.label||'보기'}의 isTrue가 boolean이 아닙니다.`); if(typeof st.why!=='string'||!st.why.trim()) err(`${st.label||'보기'}의 why가 없습니다.`);});
          const truths=q.statements.filter(x=>x&&x.isTrue).map(x=>x.label).sort();
          if(truths.length<1||truths.length>6) err(`옳은 보기 수는 1~6개여야 합니다(현재 ${truths.length}).`);
          if((q.statements||[]).some(st=>/함께 고려하면|관련 특성이 있으므로|설명도 타당하다|결론도 타당하다|라는 특성은 해당 개념에서 나타나지 않는다/.test(st.text||''))) err('전제 문장으로 오답을 유도하는 반복 문장 틀은 사용할 수 없습니다.');
          if(!Array.isArray(q.choices)||q.choices.length!==5) err('조합형은 선택지 5개가 필요합니다.');
          const choiceKeys=new Set(); let exact=0; let exactIndex=0;
          (Array.isArray(q.choices)?q.choices:[]).forEach((c,ci)=>{
            if(!Array.isArray(c)||!c.length){err(`${ci+1}번 선택지는 보기 라벨 배열이어야 합니다.`);return;}
            if(c.some(x=>!labels.includes(x))||new Set(c).size!==c.length) err(`${ci+1}번 선택지에 잘못되거나 중복된 라벨이 있습니다.`);
            const k=[...c].sort().join('|'); if(choiceKeys.has(k)) err(`${ci+1}번 선택지가 다른 선택지와 중복됩니다.`); choiceKeys.add(k);
            if(k===truths.join('|')){exact++;exactIndex=ci+1;}
          });
          if(exact!==1) err(`옳은 보기 조합과 정확히 일치하는 선택지가 ${exact}개입니다(1개여야 함).`);
          if(!Number.isInteger(q.answer)||q.answer<1||q.answer>5) err('answer는 1~5 정수여야 합니다.');
          else if(exact===1&&q.answer!==exactIndex) err(`answer ${q.answer}가 실제 정답 선택지 ${exactIndex}와 다릅니다.`);
        } else if(q.type==='short'){
          if(!Array.isArray(q.answers)||!q.answers.length||q.answers.some(x=>typeof x!=='string'||!x.trim())) err('단답형 answers에 허용 답안을 하나 이상 넣어야 합니다.');
        } else if(q.type==='essay'){
          if(typeof q.modelAnswer!=='string'||!q.modelAnswer.trim()) err('서술형 modelAnswer가 없습니다.');
          if(!Array.isArray(q.rubric)||!q.rubric.length) err('서술형 rubric 채점 포인트가 없습니다.');
        } else err(`지원하지 않는 type: ${q.type}`);
      });
      if(s.difficulty!==undefined&&s.round!==undefined){
        const comboQuestions=s.questions.filter(q=>q&&q.type==='combination');
        if(comboQuestions.length){
          const truthFrequency=Object.fromEntries(labels.map(label=>[label,0]));
          comboQuestions.forEach(q=>(q.statements||[]).filter(st=>st&&st.isTrue).forEach(st=>{if(labels.includes(st.label))truthFrequency[st.label]++;}));
          const counts=Object.values(truthFrequency);
          if(Math.max(...counts)-Math.min(...counts)>1) errors.push(`${sid}: 옳은 보기 라벨 분포가 불균형합니다(${labels.map(label=>`${label} ${truthFrequency[label]}회`).join(', ')}). 각 라벨의 정답 횟수 차이는 최대 1회여야 합니다.`);
        }
      }
    });
    const byDifficulty={};
    sets.forEach(s=>{if(!s||!s.difficulty||!Array.isArray(s.questions))return;const bank=byDifficulty[s.difficulty]||(byDifficulty[s.difficulty]={total:0,counts:new Set()});s.questions.filter(q=>q&&q.type==='combination').forEach(q=>{bank.total++;bank.counts.add(q.statements.filter(st=>st&&st.isTrue).length)});});
    for(const [difficulty,bank] of Object.entries(byDifficulty))if(bank.total>=100)for(let n=1;n<=6;n++)if(!bank.counts.has(n))errors.push(`${difficulty}: 전체 문제은행에 정답 진술 수 ${n}개인 조합형 문항이 없습니다.`);
    return {ok:errors.length===0,errors,sets};
  }
  root.CBTValidator={validateSets,labels};
  if(typeof module!=='undefined'&&module.exports) module.exports={validateSets,labels};
})(typeof window!=='undefined'?window:globalThis);
