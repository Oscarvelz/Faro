(module (import "e" "m" (memory 1))
 ;; y[i][j] = e[j]*sum_k x[i][k]*W[j][k] + s[j];  W int8, c multiplo de 16
 (func (export "lin") (param $x i32) (param $n i32) (param $w i32) (param $e i32) (param $s i32) (param $f i32) (param $c i32) (param $y i32)
  (local $i i32) (local $j i32) (local $p i32) (local $q i32) (local $fin i32) (local $a v128) (local $b v128) (local $g v128) (local $h v128) (local $u v128) (local $v v128)
  (loop $I
   (local.set $q (local.get $w)) (local.set $j (i32.const 0))
   (loop $J
    (local.set $p (local.get $x)) (local.set $fin (i32.add (local.get $q) (local.get $c)))
    (local.set $a (v128.const f32x4 0 0 0 0)) (local.set $b (v128.const f32x4 0 0 0 0)) (local.set $g (v128.const f32x4 0 0 0 0)) (local.set $h (v128.const f32x4 0 0 0 0))
    (loop $K
     (local.set $u (v128.load8x8_s (local.get $q))) (local.set $v (v128.load8x8_s offset=8 (local.get $q)))
     (local.set $a (f32x4.add (local.get $a) (f32x4.mul (v128.load (local.get $p)) (f32x4.convert_i32x4_s (i32x4.extend_low_i16x8_s (local.get $u))))))
     (local.set $b (f32x4.add (local.get $b) (f32x4.mul (v128.load offset=16 (local.get $p)) (f32x4.convert_i32x4_s (i32x4.extend_high_i16x8_s (local.get $u))))))
     (local.set $g (f32x4.add (local.get $g) (f32x4.mul (v128.load offset=32 (local.get $p)) (f32x4.convert_i32x4_s (i32x4.extend_low_i16x8_s (local.get $v))))))
     (local.set $h (f32x4.add (local.get $h) (f32x4.mul (v128.load offset=48 (local.get $p)) (f32x4.convert_i32x4_s (i32x4.extend_high_i16x8_s (local.get $v))))))
     (local.set $p (i32.add (local.get $p) (i32.const 64)))
     (br_if $K (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 16))) (local.get $fin))))
    (local.set $a (f32x4.add (f32x4.add (local.get $a) (local.get $b)) (f32x4.add (local.get $g) (local.get $h))))
    (f32.store (local.get $y) (f32.add (f32.load (i32.add (local.get $s) (i32.shl (local.get $j) (i32.const 2)))) (f32.mul (f32.load (i32.add (local.get $e) (i32.shl (local.get $j) (i32.const 2)))) (f32.add (f32.add (f32x4.extract_lane 0 (local.get $a)) (f32x4.extract_lane 1 (local.get $a))) (f32.add (f32x4.extract_lane 2 (local.get $a)) (f32x4.extract_lane 3 (local.get $a)))))))
    (local.set $y (i32.add (local.get $y) (i32.const 4)))
    (br_if $J (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $f))))
   (local.set $x (i32.add (local.get $x) (i32.shl (local.get $c) (i32.const 2))))
   (br_if $I (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))))
