extends RefCounted

# Time in seconds. Angles below are in degrees, converted to radians for both engines.
const CUES = [
	# prop lift, swing, gaze yaw, nod, torso lean, beat
	[0.35, 24, -32, 23, -10, 1.18], # watch
	[0.39, 12, 18, 16, -6, 1.64], # charts
	[1.19, 4, 10, 9, 2, 1.65], # magnifier
	[0.2, -9, 25, 21, -6, 1.56], # globe
	[1.31, 0, 0, 2, 0, 1.29], # binoculars
	[0.48, -8, 16, 20, 8, 1.72], # coin
	[0.22, 0, 12, 13, 5, 1.84], # sapling
	[0.37, -14, -18, -6, 7, 1.68], # question
	[0.12, 0, 21, 7, 9, 1.58], # board
	[0.42, -7, 19, 12, -5, 1.45], # phone
	[0.12, 3, -18, -10, 6, 1.63], # flag
	[0.34, 0, -8, 19, 3, 1.8], # safe
	[0.22, -14, -27, 18, -9, 1.57], # time card
	[0.1, 8, 31, -10, 8, 1.42], # bell
	[0.82, 13, 8, 8, -4, 1.82], # tea
	[0.33, -9, 13, 11, 4, 1.47], # stars
]

static func track(anim: Animation, path: String, times: Array, values: Array):
	var index = anim.add_track(Animation.TYPE_VALUE)
	anim.track_set_path(index, NodePath("Figure/" + path))
	anim.track_set_interpolation_type(index, Animation.INTERPOLATION_CUBIC)
	anim.track_set_interpolation_loop_wrap(index, false)
	for i in times.size():
		anim.track_insert_key(index, float(times[i]), float(values[i]))

static func make(id: int) -> Animation:
	var anim = Animation.new()
	anim.length = 4.3
	var cue = CUES[id-1]
	var peak = cue[5]
	var t = [0, 0.45, 0.74, peak, peak+0.31, 2.59, 3.23, 3.7, 4.3]
	var heights = [0.0,0.02,0.0,0.04,0.0,0.05,0.0,0.0,0.0]
	if id == 14:
		heights = [0,0.04,0,0.38,0,0.12,0,0,0]
	if id == 16:
		heights = [0,0.13,0.04,0.24,0.2,0.07,0.09,0.02,0]
	track(anim, "Body:position:y", t, heights)
	var lean = deg_to_rad(cue[4])
	track(anim, "Body:rotation:z", t, [-lean,0, -lean*0.5,lean,lean*0.84,-lean*0.34,0.018,0,0])
	var yaw = deg_to_rad(cue[2])
	var look = [0.18,0.02,-yaw*0.35,yaw,yaw*0.91,-yaw*0.49,0.034,0,0]
	if id == 5:
		look = [0,0.07,0,-0.34,-0.35,0.35,0.1,0,0]
	track(anim, "Body/Head:rotation:y", t, look)
	var nod = deg_to_rad(cue[3])
	track(anim, "Body/Head:rotation:x", t, [0.16,-0.08,0,nod,nod*0.83,-0.11,0.02,0,0])
	var lift = cue[0]
	var swing = deg_to_rad(cue[1])
	track(anim, "Body/Prop:position:y", t, [-0.07,0.07,0,lift,lift,lift*0.58,0.02,0,0])
	track(anim, "Body/Prop:rotation:z", t, [0.14,0,-0.06,swing,swing*0.91,-0.09,0,0,0])
	var hand = 1.42 if id in [2,8,13] else 0.42
	track(anim, "Body/Free:rotation:z", t, [0,0.2,0,-hand,-hand*0.85,-0.18,0.02,0,0])
	var reach = [0,0.04,0,1,1,0.75,0.14,0,0]
	track(anim, "Body/Prop:position:z", t, reach.map(func(x): return float(x)*(0.55 if id in [3,5,15] else 0.14)))
	if id == 9:
		track(anim,"Body/Prop/Accessory:rotation:z",t,[-0.52,-0.52,-0.52,-1.5,-1.67,-1.45,-0.52,-0.52,-0.52])
		track(anim,"Body/Prop/Accessory:position:x",t,[0.56,0.56,0.7,0,0.06,0.22,0.56,0.56,0.56])
		track(anim,"Body/Prop/Accessory:position:y",t,[1.067,1.067,0.98,-0.09,-0.09,0.03,1.067,1.067,1.067])
		track(anim,"Body/Prop/Accessory:position:z",t,[0.621,0.621,0.62,0.03,0.03,0.04,0.621,0.621,0.621])
	if id == 5:
		track(anim,"Body/Prop:position:x",t,[0,0,0,-0.22,-0.22,0.20,0,0,0])
	if id == 15:
		track(anim,"Body/Prop:position:x",t,[0,0,0,-0.48,-0.48,-0.32,0,0,0])
	if id in [1,9,10,13]:
		for side in ["Left","Right"]:
			var stride = 0.56 if side == "Left" else -0.56
			track(anim, "Body/"+side+":rotation:x",[0,0.38,0.79,1.08,1.37,1.67,1.97,2.28,2.6,3.18,4.3],[0,0,0,stride,-stride,stride,-stride,stride*0.6,0,0,0])
	return anim
