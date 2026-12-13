exports.inject=['tools'];
exports.apply = async ctx => {
  // Registration of the tool and the native executor can finish in either order.
  const signal=AbortSignal.timeout(5000);
  const calls=[{id:'lab_demo',type:'tool_call',name:'lab_check',arguments:'{}'}];
  for (;;) {
    signal.throwIfAborted();
    if (ctx.tools.get('lab_check')) {
      try {
        const reply=await ctx.tools.execute({calls,signal});
        const {result} = reply.results[0];
        if(result.isError) throw Error(JSON.stringify(result.content));
        console.log('[DSH] lab_check via ctx.tools.execute');
        console.log(result.value);
        return;
      } catch (error) {
        if (error.name!=='ToolExecutorUnavailableError') throw error;
      }
    }
    await new Promise(resolve=>setTimeout(resolve,30));
  }
};
