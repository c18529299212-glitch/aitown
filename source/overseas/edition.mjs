// Only reviewed reporting goes into the reader. Discovery data stays in build/audit.
export function overseas(d){
 const by=['MableCookie','peter_d_sherman','droidjj']
 for(const x of [...d.news,...d.archive]){
  const i=['hn-51071424','hn-51070459','hn-51070142'].indexOf(x.id)
  if(i<0||d.translations[x.url]?.original!==x.title)continue
  x.illustration=true
  d.translations[x.url].sourceInfo={author:[by[i]],published:x.time.slice(0,10),publishedUtc:x.time.slice(11,16)}
 }
 const url='https://tianxingwu.github.io/pages/WorldFlow/'
 const title='WorldFlow 先生成运动，再给画面上色。换了外观，动作还能保留吗？'
 const titleEn='Can a video keep the same motion when its appearance changes?'
 const summary='WorldFlow 将视频生成拆成两步。研究人员先用文字生成场景结构和运动，再渲染颜色与纹理。12 月 27 日的社区讨论追问，第二步能否忠实保留第一步的动作。'
 const summaryEn='WorldFlow separates scene structure and motion from the final rendering. A December 27 discussion asks how faithfully a new rendering preserves the original action.'
 const sections=[
 ['先确定什么在动','Decide what moves','Tianxing Wu 等人在 12 月 21 日提交的论文里，把视频分成两类信息。先用文字预测 V-JEPA 2.1 表征中的场景状态，再让第二个模型结合文字和这些状态，渲染出能还原成画面的视频。','In a paper submitted on December 21, Tianxing Wu and colleagues describe two stages. The first uses a prompt to predict scene states in V-JEPA 2.1 representations. A second model combines those states with text to render a video in a space designed for image reconstruction.'],
 ['白猫更像黑猫还是白毯子？','A black cat or a white blanket?','作者在项目页选中白猫的一小片毛发。按偏重物体含义的表征找相似区域，黑猫更接近。按偏重画面还原的表征寻找，白色毯子更接近。这个例子说明，保存物体身份和重现表面颜色需要的信息不同。','The team selects a patch of a white cat’s fur. In the representation used for scene structure, the closer match is a black cat. In the reconstruction representation, a white blanket is closer. Keeping track of the subject and reproducing surface color reward different similarities.'],
 ['实验给出了哪些证据','What the comparison covers','团队报告，在其比较的七个模型中，WorldFlow 的 VBench 语义得分最高，为 83.00。项目页还展示了从同一状态生成深度、运动方向和人体姿态等结果。语义得分不能说明每帧都延续了同一个动作，也不能当作所有视频模型的排名。','The authors report a VBench semantic score of 83.00, the highest among the seven models in their comparison. They also show depth, optical flow and pose derived from the same states. The semantic score cannot establish frame-by-frame motion fidelity or rank models outside that comparison.'],
 ['换外观时检查三个位置','Three checks for a new rendering','Hacker News 有读者质疑重新渲染时动作会偏移。以一辆穿过路口的自行车为例，固定场景状态，只改变车架颜色。逐帧记录前轮越线、后轮离线以及被遮挡后重现的位置。若变化影响剪辑点，就不能直接替换镜头。这是 Aitown 的测试建议，未做模型实测，封面为概念图。','A Hacker News reader questioned how far a rendering can drift. For a bicycle crossing a junction, hold the scene state fixed and change the frame color. Compare when the front wheel crosses a line, when the rear wheel clears it and where the bike reappears after occlusion. A shift at a cut could rule out swapping shots. Aitown has not run this test. The cover is an illustration.']
 ].map(([heading,headingEn,body,bodyEn])=>({heading,headingEn,body,bodyEn}))
 const x={id:'worldflow-motion',kind:'company',source:'WorldFlow',channel:'research',url,time:'2026-12-21',checked:'2026-12-27',title:titleEn,summary:summaryEn,illustration:true,
 focus:['先设计动作<br>再渲染视频','Motion first,<br>pixels second'],deck:['WorldFlow 把运动和外观分开，重绘之后动作会变吗？','Can WorldFlow change the look of a shot and keep the action intact?']}
 const prior=d.news.find(y=>y.url.replace(/\/$/,'')===url.slice(0,-1))
 if(prior)Object.assign(prior,x)
 else d.news.splice(2,0,x)
 d.translations[url]={original:titleEn,title,titleEn,summary,summaryEn,sections,
 sourceInfo:{author:['Tianxing Wu','Yuanzheng Ci','Kaixin Ding','Xin Tao','Pengfei Wan','Ziwei Liu'],published:'2026-12-21'},
 links:[['https://arxiv.org/abs/2612.35523','论文与提交日期','Paper and submission date'],['https://github.com/KlingAIResearch/WorldFlow','研究仓库','Research repository'],['https://news.ycombinator.com/item?id=51070392','12 月 27 日社区讨论','December 27 discussion']]}
 return d
}
