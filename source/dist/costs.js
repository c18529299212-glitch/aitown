'use strict'
// Same rate selection for the SPA, the static examples and the standalone calculator.
function textQuote(model,{input,output,count},en){
 const rate=model.tiers.find(tier=>input>=tier.min)||model
 const error=input+output>model.context?(en?'Context exceeded':'超过上下文'):
  model.max&&output>model.max?(en?'Output limit exceeded':'超过输出上限'):''
 const a=rate.input*input*count/1e6,b=rate.output*output*count/1e6
 return {a,b,total:error?null:a+b,rate,error}
}
function costAmount(n){
 if(n==null)return '—'
 if(n>0&&n<1e-7)return '<$0.0000001'
 return '$'+n.toLocaleString('en-US',{maximumFractionDigits:n<.01?7:n<10?5:3})
}
function providerExamples(models){
 // Flagship example per provider = its newest catalogue entry. The catalogue
 // itself is price-sorted (P0-01), so first-match would pick the cheapest.
 return ['openai','anthropic','google','x-ai'].map(id=>
  models.filter(m=>m.provider===id).sort((a,b)=>(b.created||0)-(a.created||0))[0]).filter(Boolean)
}
