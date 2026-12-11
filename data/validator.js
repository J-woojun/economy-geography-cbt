(function(root){
  const labels=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ'];
  function validateSets(input){
    const errors=[]; const sets=Array.isArray(input)?input:[input]; const ids=new Set();
    if(!sets.length) errors.push('세트가 비어 있습니다.');
    sets.forEach((s,si)=>{
      const sid=s&&s.id||`세트 ${si+1}`;
      if(!s||typeof s!=='object'||Array.isArray(s)){errors.push(`${sid}: 세트는 객체여야 합니다.`);return;}
      for(const k of ['id','title','range']) if(typeof s[k]!=='string'||!s[k].trim()) errors.push(`${sid}: 필수 필드 ${k}가 없습니다.`);
      if(s.id){if(ids.has(s.id)) errors.push(`${sid}: 중복 세트 ID`);ids.add(s.id);}
      if(!Array.isArray(s.questions)||!s.questions.length){errors.push(`${sid}: questions 배열이 비어 있습니다.`);return;}
      s.questions.forEach((q,qi)=>{
        const qid=q&&q.id||`${sid} ${qi+1}번`;
        const err=m=>errors.push(`${sid} ${qid}: ${m}`);
        if(!q||typeof q!=='object'||Array.isArray(q)){err('문항은 객체여야 합니다.');return;}
        for(const k of ['id','type','topic','ref','stem','explanation']) if(typeof q[k]!=='string'||!q[k].trim()) err(`필수 필드 ${k}가 없습니다.`);
        if(q.id){if(ids.has(q.id)) err('중복 ID');ids.add(q.id);}
        if(q.type==='combination'){
          if(!Array.isArray(q.statements)||q.statements.length!==6){err('조합형은 보기 6개가 필요합니다.');return;}
          const seenLabels=new Set();
          q.statements.forEach(st=>{if(!st||!labels.includes(st.label)||seenLabels.has(st.label)) err('보기 라벨은 ㄱ~ㅂ 각각 한 번씩이어야 합니다.'); else seenLabels.add(st.label); if(typeof st.text!=='string'||!st.text.trim()) err(`${st.label||'보기'} 문장이 비었습니다.`); if(typeof st.isTrue!=='boolean') err(`${st.label||'보기'}의 isTrue가 boolean이 아닙니다.`); if(typeof st.why!=='string'||!st.why.trim()) err(`${st.label||'보기'}의 why가 없습니다.`);});
          const truths=q.statements.filter(x=>x&&x.isTrue).map(x=>x.label).sort();
          if(truths.length<2||truths.length>4) err(`옳은 보기 수는 2~4개여야 합니다(현재 ${truths.length}).`);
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
    });
    return {ok:errors.length===0,errors,sets};
  }
  root.CBTValidator={validateSets,labels};
  if(typeof module!=='undefined'&&module.exports) module.exports={validateSets,labels};
})(typeof window!=='undefined'?window:globalThis);
