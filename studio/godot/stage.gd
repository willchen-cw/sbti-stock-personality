extends Node3D

var selected = 1

func _ready():
	RenderingServer.set_default_clear_color(Color("#e6eff9"))
	if "--verify" in OS.get_cmdline_user_args():
		for n in range(1,17):
			if not show_character(n):
				get_tree().quit(1)
				return
			$Player.seek(1.5,true)
		print("Validated 16 animated GLBs")
		get_tree().quit()
	else:
		show_character(1)

func show_character(id: int) -> bool:
	var doc = GLTFDocument.new()
	var state = GLTFState.new()
	var filepath = "res://models/%02d.glb" % id
	if doc.append_from_file(filepath,state) != OK:
		$Legend.text = "Missing model: "+filepath
		return false
	var scene = doc.generate_scene(state)
	var figure = scene.find_child("Figure",true,false)
	if not figure:
		scene.free()
		return false
	$Player.stop()
	if has_node("Figure"):
		$Player.remove_animation_library("")
		$Figure.free()
	figure.owner = null
	figure.get_parent().remove_child(figure)
	add_child(figure)
	scene.free()
	var library = AnimationLibrary.new()
	var clip = preload("res://choreography.gd").make(id)
	for n in clip.get_track_count():
		if not has_node(str(clip.track_get_path(n)).split(":")[0]):
			return false
	library.add_animation("reveal",clip)
	$Player.add_animation_library("",library)
	$Player.play("reveal")
	_update_arms()
	selected = id
	$Legend.text = "NO.%03d      [ ← / → ]  Switch       [ Space ]  Replay" % id
	return true

func _process(_delta):
	if has_node("Figure"):
		_update_arms()

func _update_arms():
	var body = $Figure/Body
	for index in [0,2]:
		var arm = body.get_node("Arm"+str(index))
		var grip = body.find_child("Grip"+str(index),true,false)
		var start = Vector3((index-1)*0.52,1.57,0.04)
		var end = body.to_local(grip.global_position)
		arm.position = (start+end)*0.5
		arm.quaternion = Quaternion(Vector3.UP,(end-start).normalized())
		arm.scale = Vector3(0.18,(end-start).length()*0.5+0.09,0.18)

func _unhandled_key_input(event):
	if event.pressed and not event.echo:
		match event.keycode:
			KEY_SPACE:
				$Player.stop()
				$Player.play("reveal")
			KEY_LEFT: show_character(wrapi(selected-1,1,17))
			KEY_RIGHT: show_character(wrapi(selected+1,1,17))
