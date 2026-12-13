exports.inject=['tools'];
exports.apply = async ctx => {
  const signal=AbortSignal.timeout(5000);
  while (!ctx.tools.get('lab_check') || !ctx.tools.get('job_list')) {
    signal.throwIfAborted();
    await new Promise(resolve => setTimeout(resolve,30));
  }
  const reply=await ctx.tools.execute({
    calls:[{id:'lab_demo',type:'tool_call',name:'lab_check',arguments:'{}'}],signal
  });
  const {result} = reply.results[0];
  if(result.isError) throw Error(JSON.stringify(result.content));
  console.log('[DSH] lab_check via ctx.tools.execute');
  console.log(result.value);
};
