extends SceneTree

func _initialize():
	var result = []
	for id in range(1,17):
		var anim = preload("res://choreography.gd").make(id)
		var tracks = {}
		for i in anim.get_track_count():
			var path = str(anim.track_get_path(i)).trim_prefix("Figure/").replace("/", "__")
			var frames = []
			for frame in 130:
				var value = anim.value_track_interpolate(i,frame/30.0)
				frames.append(roundi(value*10000))
			tracks[path] = frames
		result.append(tracks)
	var out = FileAccess.open("res://../clips.json",FileAccess.WRITE)
	if not out:
		printerr("Unable to write clips")
		quit(1)
		return
	out.store_string(JSON.stringify(result))
	out.close()
	print("Baked 16 character clips")
	quit()
