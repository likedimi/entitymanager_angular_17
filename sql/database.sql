USE [master]
GO
/****** Object:  Database [devvex]    Script Date: 24/04/2026 16:57:02 ******/
CREATE DATABASE [devvex]
 CONTAINMENT = NONE
 ON  PRIMARY 
( NAME = N'schoolManager', FILENAME = N'C:\Program Files\Microsoft SQL Server\MSSQL16.SQLEXPRESS\MSSQL\DATA\schoolManager_devvex.mdf' , SIZE = 1449984KB , MAXSIZE = UNLIMITED, FILEGROWTH = 65536KB )
 LOG ON 
( NAME = N'schoolManager_log', FILENAME = N'C:\Program Files\Microsoft SQL Server\MSSQL16.SQLEXPRESS\MSSQL\DATA\schoolManager_log_devvex.ldf' , SIZE = 860160KB , MAXSIZE = 2048GB , FILEGROWTH = 65536KB )
 WITH CATALOG_COLLATION = DATABASE_DEFAULT, LEDGER = OFF
GO
ALTER DATABASE [devvex] SET COMPATIBILITY_LEVEL = 140
GO
IF (1 = FULLTEXTSERVICEPROPERTY('IsFullTextInstalled'))
begin
EXEC [devvex].[dbo].[sp_fulltext_database] @action = 'enable'
end
GO
ALTER DATABASE [devvex] SET ANSI_NULL_DEFAULT OFF 
GO
ALTER DATABASE [devvex] SET ANSI_NULLS OFF 
GO
ALTER DATABASE [devvex] SET ANSI_PADDING OFF 
GO
ALTER DATABASE [devvex] SET ANSI_WARNINGS OFF 
GO
ALTER DATABASE [devvex] SET ARITHABORT OFF 
GO
ALTER DATABASE [devvex] SET AUTO_CLOSE ON 
GO
ALTER DATABASE [devvex] SET AUTO_SHRINK OFF 
GO
ALTER DATABASE [devvex] SET AUTO_UPDATE_STATISTICS ON 
GO
ALTER DATABASE [devvex] SET CURSOR_CLOSE_ON_COMMIT OFF 
GO
ALTER DATABASE [devvex] SET CURSOR_DEFAULT  GLOBAL 
GO
ALTER DATABASE [devvex] SET CONCAT_NULL_YIELDS_NULL OFF 
GO
ALTER DATABASE [devvex] SET NUMERIC_ROUNDABORT OFF 
GO
ALTER DATABASE [devvex] SET QUOTED_IDENTIFIER OFF 
GO
ALTER DATABASE [devvex] SET RECURSIVE_TRIGGERS OFF 
GO
ALTER DATABASE [devvex] SET  DISABLE_BROKER 
GO
ALTER DATABASE [devvex] SET AUTO_UPDATE_STATISTICS_ASYNC OFF 
GO
ALTER DATABASE [devvex] SET DATE_CORRELATION_OPTIMIZATION OFF 
GO
ALTER DATABASE [devvex] SET TRUSTWORTHY OFF 
GO
ALTER DATABASE [devvex] SET ALLOW_SNAPSHOT_ISOLATION OFF 
GO
ALTER DATABASE [devvex] SET PARAMETERIZATION SIMPLE 
GO
ALTER DATABASE [devvex] SET READ_COMMITTED_SNAPSHOT OFF 
GO
ALTER DATABASE [devvex] SET HONOR_BROKER_PRIORITY OFF 
GO
ALTER DATABASE [devvex] SET RECOVERY SIMPLE 
GO
ALTER DATABASE [devvex] SET  MULTI_USER 
GO
ALTER DATABASE [devvex] SET PAGE_VERIFY CHECKSUM  
GO
ALTER DATABASE [devvex] SET DB_CHAINING OFF 
GO
ALTER DATABASE [devvex] SET FILESTREAM( NON_TRANSACTED_ACCESS = OFF ) 
GO
ALTER DATABASE [devvex] SET TARGET_RECOVERY_TIME = 60 SECONDS 
GO
ALTER DATABASE [devvex] SET DELAYED_DURABILITY = DISABLED 
GO
ALTER DATABASE [devvex] SET ACCELERATED_DATABASE_RECOVERY = OFF  
GO
EXEC sys.sp_db_vardecimal_storage_format N'devvex', N'ON'
GO
ALTER DATABASE [devvex] SET QUERY_STORE = OFF
GO
USE [devvex]
GO
/****** Object:  User [cimanlleu]    Script Date: 24/04/2026 16:57:02 ******/
CREATE USER [cimanlleu] FOR LOGIN [cimanlleu] WITH DEFAULT_SCHEMA=[dbo]
GO
ALTER ROLE [db_owner] ADD MEMBER [cimanlleu]
GO
/****** Object:  UserDefinedFunction [dbo].[codigo_as_char]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[codigo_as_char] (@NUM_PERSONA VARCHAR(5))
RETURNS CHAR(5) AS
BEGIN
	DECLARE @LEN INT

	SELECT @LEN = LEN(@NUM_PERSONA)

	WHILE 5 - @LEN > 0
		BEGIN
			SELECT @NUM_PERSONA = '0' + @NUM_PERSONA;
			SET @LEN = @LEN + 1;
		END

	RETURN @NUM_PERSONA;
END;
GO
/****** Object:  UserDefinedFunction [dbo].[div]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE function [dbo].[div](@numerador decimal(18,2), @denominador decimal(18,2)) returns decimal(18,2) 
BEGIN

	DECLARE @resultado decimal(18,2)
	SELECT @resultado = CASE ISNULL(@DENOMINADOR,0) WHEN 0 THEN 0 ELSE ISNULL(@numerador,0) / ISNULL(@denominador,0) END
	RETURN @resultado
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_calcInscriptionRating]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE function [dbo].[f_calcInscriptionRating](@id_curso_matricula int, @id_prematricula_alumno int) returns int as
begin
	
	DECLARE @punto_socio INT = 0
	DECLARE @puntos_asegurado INT = 0
	DECLARE @puntos_hermanos INT = 0
	DECLARE @puntos_nota INT = 0
	DECLARE @puntos_antiguedad INT = 0
	DECLARE @puntos_residencia_local INT = 0
	DECLARE @puntos_penalizacion_asistencia INT = 0
	DECLARE @puntos_penalizacion_deuda INT = 0

	DECLARE @qtt INT = 0
	DECLARE @qtt_hijos INT = 0
	DECLARE @puntos_obtenidos INT = 0
	DECLARE @id_tutor INT = NULL
	DECLARE @id_alumno INT = NULL
	DECLARE @id_curso_matricula_prv INT = -1
	DECLARE @deuda DECIMAL(18,2) = 0
	DECLARE @es_socio INT = 0
	
	-- Variables para datos de prematrícula (usados cuando alumno/tutor son nuevos)
	DECLARE @alumno_cod_post VARCHAR(25) = NULL

	SELECT 
		@punto_socio = puntos_socio
		, @puntos_asegurado = puntos_asegurado
		, @puntos_hermanos = puntos_por_hermano
		, @puntos_nota = factor_nota
		, @puntos_antiguedad = anyos_antiguedad
		, @puntos_residencia_local = residencia_local
		, @puntos_penalizacion_asistencia = asistencia
		, @puntos_penalizacion_deuda = penalizacion_deuda
	FROM prematricula_config

	-- Obtener id_alumno y código postal desde prematricula_alumno
	SELECT 
		@id_alumno = pa.id_alumno,
		@alumno_cod_post = pa.alumno_cod_post
	FROM prematricula_alumno pa
	WHERE pa.id_prematricula_alumno = @id_prematricula_alumno

	-- Intentar obtener id_tutor desde la tabla alumno (si el alumno existe)
	IF @id_alumno IS NOT NULL AND @id_alumno > 0
	BEGIN
		SELECT @id_tutor = id_tutor FROM alumno WHERE id_alumno = @id_alumno
	END

	-- Si no se obtuvo tutor desde alumno, intentar desde prematricula_solicitud
	IF @id_tutor IS NULL OR @id_tutor < 1
	BEGIN
		SELECT @id_tutor = ps.id_tutor
		FROM prematricula_alumno pa
			JOIN prematricula_solicitud ps ON ps.id_solicitud = pa.id_solicitud
		WHERE pa.id_prematricula_alumno = @id_prematricula_alumno
	END

	-- Puntos por ser socio.
	SELECT @qtt = COUNT(1) FROM socio WHERE activo = 1 AND id_socio = @id_tutor

	SET @es_socio = @qtt

	IF @qtt > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos + @punto_socio
	END

	-- Puntos por ser asegurado
	SELECT @qtt = COUNT(1) 
	FROM asegurado 
		JOIN renovacion_asegurado ra ON ra.id_asegurado = asegurado.id_asegurado
	WHERE asegurado.activo = 1 
		AND GETDATE() <= ra.fecha_expire
		AND asegurado.id_asegurado = @id_tutor

	IF @qtt > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos + @puntos_asegurado
	END

	-- Puntos por cada hermano en el centro
	SELECT @qtt = COUNT(1) - 1
	FROM alumno
	WHERE activo = 1
		AND id_tutor = @id_tutor

	IF @qtt > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos + (@puntos_hermanos * @qtt)
	END

	-- Puntos por nota obtenida.
	SELECT @qtt = CEILING(nota_final_curso_peso) FROM dbo.f_getAlumnosFinalMarks(@id_curso_matricula_prv,0,0,0,0,@id_alumno)
	
	IF @qtt > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos + (@qtt * @puntos_nota)
	END

	-- Puntos por residencia local.
	-- Si el alumno existe, usar datos de persona; si no, usar código postal de prematrícula
	IF @id_alumno IS NOT NULL AND @id_alumno > 0
	BEGIN
		SELECT @qtt = COUNT(1) 
		FROM persona JOIN centro ON 1=1 
		WHERE RIGHT('0000000000' + LTRIM(RTRIM(ISNULL(persona.cod_post, '0'))), 10) = RIGHT('0000000000' + LTRIM(RTRIM(ISNULL(centro.cod_post, '0'))), 10)
			AND persona.id_persona = @id_alumno
	END
	ELSE
	BEGIN
		-- Alumno nuevo: usar código postal de prematrícula
		SELECT @qtt = COUNT(1) 
		FROM centro 
		WHERE RIGHT('0000000000' + LTRIM(RTRIM(ISNULL(@alumno_cod_post, '0'))), 10) = RIGHT('0000000000' + LTRIM(RTRIM(ISNULL(centro.cod_post, '0'))), 10)
	END

	IF @qtt > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos + @puntos_residencia_local
	END

	-- Puntos por cada año de antiguedad en el centro
	SELECT @qtt =  COUNT(DISTINCT id_curso_matricula) FROM alumno_clase WHERE id_alumno = @id_alumno

	IF @qtt > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos + (@qtt * @puntos_antiguedad)
	END

	-- Penalización por cada ausencia o retraso.
	SELECT @qtt = COUNT(1) FROM asistencia WHERE id_curso_matricula = @id_curso_matricula_prv AND id_alumno = @id_alumno AND (asistio = 0 or retraso > 0)

	IF @qtt > 0 BEGIN
		
		-- Penalizamos un máximo de 20 asistencias o retrasos
		IF @qtt > 20 BEGIN
			SET @qtt = 20
		END

		SET @puntos_obtenidos = @puntos_obtenidos - (@qtt * @puntos_penalizacion_asistencia)
	END

	-- Penalización por cada 
	SELECT @deuda = MAX(ISNULL(cp.tarifa,CASE WHEN @es_socio = 1 THEN ISNULL(tarifa.qtt_tarifa_socio,0) ELSE ISNULL(tarifa.qtt_tarifa,0) END)) - SUM(hcla.qtt_pagada)
	FROM histo_cuotas hc
		JOIN histo_cuotas_linea_alumno hcla ON hcla.id_histo_cuota = hc.id_histo_cuota
		LEFT JOIN tarifa ON tarifa.id_tarifa = hc.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
	WHERE 
		hc.id_tipopersona = 2
		AND hc.id_persona = @id_tutor

	IF @deuda > 0 BEGIN
		SET @puntos_obtenidos = @puntos_obtenidos - @puntos_penalizacion_deuda
	END

	return @puntos_obtenidos
end
GO
/****** Object:  UserDefinedFunction [dbo].[f_dashboard_educacion]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE FUNCTION [dbo].[f_dashboard_educacion](
  @id_curso_matricula INT
)
RETURNS @resultado TABLE (
  valor_parametro DECIMAL(18,2),
  variacion_porcentual DECIMAL(8,2)
)
AS
BEGIN

declare @id_curso_matricula_anterior int

-- Obtenemos el curso anterior al que nos han pasado por parámetro
SELECT @id_curso_matricula_anterior = ISNULL((
    SELECT TOP 1 cm2.id_curso_matricula
    FROM curso_matricula cm2
    WHERE cm2.fecha_ini < (
        SELECT fecha_ini FROM curso_matricula WHERE id_curso_matricula = @id_curso_matricula
    )
    ORDER BY cm2.fecha_ini DESC
), @id_curso_matricula);

-- Número de alumnos total matriculados en el curso.
INSERT INTO @resultado
SELECT 
  (SELECT COUNT(id_alumno) 
   FROM alumno_clase 
   WHERE activo=1 AND id_curso_matricula = @id_curso_matricula) AS valor_parametro,

  CAST(
    dbo.div(
      1.0 * (
        (SELECT COUNT(id_alumno) 
         FROM alumno_clase 
         WHERE activo = 1 AND id_curso_matricula = @id_curso_matricula) -
        (SELECT COUNT(id_alumno) 
         FROM alumno_clase 
         WHERE activo=1 AND id_curso_matricula = @id_curso_matricula_anterior)
      ),
      (SELECT COUNT(id_alumno) 
       FROM alumno_clase 
       WHERE activo=1 AND id_curso_matricula = @id_curso_matricula_anterior)
    ) * 100
  AS DECIMAL(5,2)) AS variacion_porcentual

-- Número de profesores que imparten clase en el curso.
INSERT INTO @resultado
SELECT
  (SELECT COUNT(DISTINCT id_profesor) 
   FROM horario_curso 
   WHERE activo=1 AND id_curso_matricula = @id_curso_matricula) AS valor_parametro,

  CAST((
    CASE 
      WHEN (SELECT COUNT(DISTINCT id_profesor) 
            FROM horario_curso 
            WHERE activo=1 AND id_curso_matricula = @id_curso_matricula_anterior) = 0 THEN 0
      ELSE
        (
          (1.0 * 
            ((SELECT COUNT(DISTINCT id_profesor) 
              FROM horario_curso 
              WHERE activo=1 AND id_curso_matricula = @id_curso_matricula) -
             (SELECT COUNT(DISTINCT id_profesor) 
              FROM horario_curso 
              WHERE activo=1 AND id_curso_matricula = @id_curso_matricula_anterior))
          ) /
          (SELECT COUNT(DISTINCT id_profesor) 
           FROM horario_curso 
           WHERE activo=1 AND id_curso_matricula = @id_curso_matricula_anterior)
        )
    END
  ) * 100 AS DECIMAL(5,2)) AS variacion_porcentual

-- Número de clases totales en las que se imparten clases en el curso.
INSERT INTO @resultado
SELECT 
  (SELECT COUNT(DISTINCT id_clase) 
   FROM horario_curso 
   WHERE activo = 1 AND id_curso_matricula = @id_curso_matricula) AS valor_parametro,

  CAST(
    dbo.div(
      1.0 * (
        (SELECT COUNT(DISTINCT id_clase) 
         FROM horario_curso 
         WHERE activo = 1 AND id_curso_matricula = @id_curso_matricula) -
        (SELECT COUNT(DISTINCT id_clase) 
         FROM horario_curso 
         WHERE activo = 1 AND id_curso_matricula = @id_curso_matricula_anterior)
      ),
      (SELECT COUNT(DISTINCT id_clase) 
       FROM horario_curso 
       WHERE activo = 1 AND id_curso_matricula = @id_curso_matricula_anterior)
    ) * 100
  AS DECIMAL(5,2)) AS variacion_porcentual

  -- Deuda total de totdos los tutores que han matriculado alumnos en el curso
  INSERT INTO @resultado
  SELECT
  ISNULL((
    SELECT SUM(deuda)
    FROM (
      SELECT 
        hc.id_persona,
        MAX(
          ISNULL(cp.tarifa,
            CASE 
              WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
              ELSE ISNULL(tarifa.qtt_tarifa, 0)
            END)
        ) - SUM(hcla.qtt_pagada) AS deuda
      FROM histo_cuotas hc
        JOIN histo_cuotas_linea_alumno hcla ON hcla.id_histo_cuota = hc.id_histo_cuota
        LEFT JOIN tarifa ON tarifa.id_tarifa = hc.id_tarifa
        LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
      WHERE hc.activo = 1
        AND hc.id_tipopersona = 2
        AND hc.id_curso_matricula = @id_curso_matricula
      GROUP BY hc.id_persona
      HAVING MAX(ISNULL(cp.tarifa,
            CASE 
              WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
              ELSE ISNULL(tarifa.qtt_tarifa, 0)
            END)) - SUM(hcla.qtt_pagada) > 0
    ) AS t1
  ), 0) AS valor_parametro,

  CAST(
    dbo.div(
      1.0 * (
        ISNULL((
          SELECT SUM(deuda)
          FROM (
            SELECT 
              hc.id_persona,
              MAX(
                ISNULL(cp.tarifa,
                  CASE 
                    WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
                    ELSE ISNULL(tarifa.qtt_tarifa, 0)
                  END)
              ) - SUM(hcla.qtt_pagada) AS deuda
            FROM histo_cuotas hc
              JOIN histo_cuotas_linea_alumno hcla ON hcla.id_histo_cuota = hc.id_histo_cuota
              LEFT JOIN tarifa ON tarifa.id_tarifa = hc.id_tarifa
              LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
            WHERE hc.activo = 1
              AND hc.id_tipopersona = 2
              AND hc.id_curso_matricula = @id_curso_matricula
            GROUP BY hc.id_persona
            HAVING MAX(ISNULL(cp.tarifa,
                  CASE 
                    WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
                    ELSE ISNULL(tarifa.qtt_tarifa, 0)
                  END)) - SUM(hcla.qtt_pagada) > 0
          ) AS t1
        ), 0) -
        ISNULL((
          SELECT SUM(deuda)
          FROM (
            SELECT 
              hc.id_persona,
              MAX(
                ISNULL(cp.tarifa,
                  CASE 
                    WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
                    ELSE ISNULL(tarifa.qtt_tarifa, 0)
                  END)
              ) - SUM(hcla.qtt_pagada) AS deuda
            FROM histo_cuotas hc
              JOIN histo_cuotas_linea_alumno hcla ON hcla.id_histo_cuota = hc.id_histo_cuota
              LEFT JOIN tarifa ON tarifa.id_tarifa = hc.id_tarifa
              LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
            WHERE hc.activo = 1
              AND hc.id_tipopersona = 2
              AND hc.id_curso_matricula = @id_curso_matricula_anterior
            GROUP BY hc.id_persona
            HAVING MAX(ISNULL(cp.tarifa,
                  CASE 
                    WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
                    ELSE ISNULL(tarifa.qtt_tarifa, 0)
                  END)) - SUM(hcla.qtt_pagada) > 0
          ) AS t2
        ), 0)
      ),
      ISNULL((
        SELECT SUM(deuda)
        FROM (
          SELECT 
            hc.id_persona,
            MAX(
              ISNULL(cp.tarifa,
                CASE 
                  WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
                  ELSE ISNULL(tarifa.qtt_tarifa, 0)
                END)
            ) - SUM(hcla.qtt_pagada) AS deuda
          FROM histo_cuotas hc
            JOIN histo_cuotas_linea_alumno hcla ON hcla.id_histo_cuota = hc.id_histo_cuota
            LEFT JOIN tarifa ON tarifa.id_tarifa = hc.id_tarifa
            LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
          WHERE hc.activo = 1
            AND hc.id_tipopersona = 2
            AND hc.id_curso_matricula = @id_curso_matricula_anterior
          GROUP BY hc.id_persona
          HAVING MAX(ISNULL(cp.tarifa,
                CASE 
                  WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tarifa.qtt_tarifa_socio, 0)
                  ELSE ISNULL(tarifa.qtt_tarifa, 0)
                END)) - SUM(hcla.qtt_pagada) > 0
        ) AS t2
      ), 0)
    ) * 100
  AS DECIMAL(8,2)) AS variacion_porcentual

  -- Nota media curso
	INSERT INTO @resultado
SELECT 
  CAST(
    dbo.div(
      1.0 * (
        SELECT COUNT(*) 
        FROM asistencia 
        WHERE id_curso_matricula = @id_curso_matricula AND asistio = 1
      ),
      (
        SELECT COUNT(*) 
        FROM asistencia 
        WHERE id_curso_matricula = @id_curso_matricula AND asistio IN (0, 1)
      )
    ) * 100
  AS DECIMAL(5,2)) AS valor_parametro,

  -- Diferencial %
  CAST(
    dbo.div(
      (
        CAST(
          dbo.div(
            1.0 * (
              SELECT COUNT(*) 
              FROM asistencia 
              WHERE id_curso_matricula = @id_curso_matricula AND asistio = 1
            ),
            (
              SELECT COUNT(*) 
              FROM asistencia 
              WHERE id_curso_matricula = @id_curso_matricula AND asistio IN (0, 1)
            )
          ) * 100 AS DECIMAL(10,4)
        )
        -
        CAST(
          dbo.div(
            1.0 * (
              SELECT COUNT(*) 
              FROM asistencia 
              WHERE id_curso_matricula = @id_curso_matricula_anterior AND asistio = 1
            ),
            (
              SELECT COUNT(*) 
              FROM asistencia 
              WHERE id_curso_matricula = @id_curso_matricula_anterior AND asistio IN (0, 1)
            )
          ) * 100 AS DECIMAL(10,4)
        )
      ),
      CAST(
        dbo.div(
          1.0 * (
            SELECT COUNT(*) 
            FROM asistencia 
            WHERE id_curso_matricula = @id_curso_matricula_anterior AND asistio = 1
          ),
          (
            SELECT COUNT(*) 
            FROM asistencia 
            WHERE id_curso_matricula = @id_curso_matricula_anterior AND asistio IN (0, 1)
          )
        ) * 100 AS DECIMAL(10,4)
      )
    ) * 100 AS DECIMAL(8,2)
  ) AS variacion_porcentual


	INSERT INTO @resultado
	SELECT 
	  ROUND(
		AVG(CAST(nota_final_curso AS DECIMAL(10,4))), 2
	  ) AS valor_parametro,

	  CAST(
		dbo.div(
		  1.0 * (
			ROUND(
			  AVG(CAST(nota_final_curso AS DECIMAL(10,4))), 4
			) -
			(
			  SELECT ROUND(AVG(CAST(nota_final_curso AS DECIMAL(10,4))), 4)
			  FROM dbo.f_getAlumnosFinalMarks(@id_curso_matricula_anterior, 0, 0, 0, 0, 0)
			)
		  ),
		  NULLIF((
			SELECT ROUND(AVG(CAST(nota_final_curso AS DECIMAL(10,4))), 4)
			FROM dbo.f_getAlumnosFinalMarks(@id_curso_matricula_anterior, 0, 0, 0, 0, 0)
		  ), 0)
		) * 100
	  AS DECIMAL(8,2)) AS variacion_porcentual
	FROM dbo.f_getAlumnosFinalMarks(@id_curso_matricula, 0, 0, 0, 0, 0)

return 
END
GO
/****** Object:  UserDefinedFunction [dbo].[F_dia_semana_string]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[F_dia_semana_string](@dia_semana INT) RETURNS VARCHAR(25)
BEGIN
	DECLARE @dia_semana_string VARCHAR(25);

	SELECT @dia_semana_string = 
	CASE @dia_semana 
		WHEN 1 THEN 'LUNES'
		WHEN 2 THEN 'MARTES'
		WHEN 3 THEN 'MIERCOLES'
		WHEN 4 THEN 'JUEVES'
		WHEN 5 THEN 'VIERNES'
		WHEN 6 THEN 'SABADO'
		When 7 THEN 'DOMINGO'
		ELSE 'INDEFINIDO'
	END  

	RETURN @dia_semana_string
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_firstCapitalLetter]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE function [dbo].[f_firstCapitalLetter](@Text as varchar(8000))

returns varchar(8000)

as

begin

  declare @Reset bit;

  declare @Ret varchar(8000);

  declare @i int;

  declare @c char(1);

 

  if @Text is null

    return null;

  select @Reset = 1, @i = 1, @Ret = '';

 

 while (@i <= len(@Text))

    select @c = substring(@Text, @i, 1),

      @Ret = @Ret + case when @Reset = 1 then UPPER(@c) else LOWER(@c) end,

      @Reset = case when @c like '[a-zA-Z]' then 0 else 1 end,

      @i = @i + 1

  return @Ret

end
GO
/****** Object:  UserDefinedFunction [dbo].[F_get_parent_desc]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE function [dbo].[F_get_parent_desc](@id_parent INT, @lang CHAR(2)) RETURNS VARCHAR(50) AS 
BEGIN
	DECLARE @desc VARCHAR(50)

	SELECT @desc = 
		CASE UPPER(@lang)
			WHEN 'ES' THEN
				CASE @id_parent 
					WHEN 1 THEN 'Abuelo/a'
					WHEN 2 THEN 'Esposa'
					WHEN 3 THEN 'Hermano/a'
					WHEN 4 THEN 'Hijo/a'
					WHEN 5 THEN 'Madre'
					WHEN 6 THEN 'Marido'
					WHEN 7 THEN 'Nieto/a'
					WHEN 8 THEN 'Padre'
					WHEN 9 THEN 'Tío/a'
					ELSE 'INDEFINIDO'
				END
			ELSE 
				'UNDEFINED'
			END

		RETURN @desc;
END
GO
/****** Object:  UserDefinedFunction [dbo].[F_get_tipopersona_desc]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE FUNCTION [dbo].[F_get_tipopersona_desc](@id_tipopersona INT) RETURNS VARCHAR(75)
BEGIN
	DECLARE @tipopersona_desc VARCHAR(75);

	SELECT @tipopersona_desc = 
	CASE @id_tipopersona 
		WHEN 1 THEN 'Alumno'
		WHEN 2 THEN 'Tutor'
		WHEN 3 THEN 'Profesor'
		WHEN 4 THEN 'Socio'
		WHEN 5 THEN 'Asegurado'
		ELSE 'INDEFINIDO'
	END  

	RETURN @tipopersona_desc
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_getBeneficioOfMultiYearRenovation]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_getBeneficioOfMultiYearRenovation](@id_renovacion_asegurado INT) returns decimal(18,2) 
BEGIN
	DECLARE @id_asegurado INT
	DECLARE @fecha_expire DATE
	DECLARE @fecha_nacimiento DATE
	DECLARE @years INT
	DECLARE @years_iterator INT = 0
	DECLARE @beneficio DECIMAL(18,2)
	DECLARE @qtt_beneficio_aux DECIMAL(18,2)
	DECLARE @qtt INT = 0
	DECLARE @family_members INT = 0
	DECLARE @age INT = 0
	DECLARE @max_age INT  = 0
	DECLARE @modelo_seguro INT = 0
	DECLARE @mantener_tarifa_alta INT = 0
	DECLARE @anyo_id_param INT = 0
	DECLARE @comision DECIMAL(18,2) = 0


	-- Un asegurado se le puede mantener la tarifa al precio proporcionado en la primera renovación o no, según la
	-- configuración del campo system.mantener_tarifa_alta. Además, la tarifa puede ser individual (multiplica por cada miembro de la familia) o
	-- conjunta (precio por toda la familia incluida).
	-- En caso de que la persona tenga una tarifa personalizada se devuelve el valor de esta tarifa.

	-- Comprovamos si el asegurado tiene una tarifa personalizada.
	SELECT @beneficio = 0
		
	SELECT @qtt = COUNT(1), @beneficio = MAX(ISNULL(cp.tarifa,0))
	FROM renovacion_asegurado ra 
		JOIN histo_cuotas hc ON hc.id_renovacion_asegurado = ra.id_renovacion_asegurado
		JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
	WHERE ra.id_renovacion_asegurado = @id_renovacion_asegurado

	IF @qtt > 0
	BEGIN
		-- El asegurado tiene tarifa personalizada. Devolvemos la tarifa que hemos encontrado
		RETURN ISNULL(@beneficio,0)
	END 
	ELSE 
	BEGIN

		-- Comprovamos si el asegurado pertenece a nuestra entidad o, aunque haya sido dado de alta en nuestra entidad venga de una entidad comisionista.
		-- Si es el caso, después de calcular el beneficio, deberemos restarle la comisión. La comisión suma una vez por renovación, independientemente de
		-- los años que cubra la renovacióm.
		SELECT @comision = comision
		FROM renovacion_asegurado ra 
			JOIN asegurado a ON a.id_asegurado = ra.id_asegurado
			JOIN origen_seguro os ON os.id_origen_seguro = a.id_origen_seguro
		WHERE ra.id_renovacion_asegurado = @id_renovacion_asegurado

		SELECT @id_asegurado = id_asegurado FROM renovacion_asegurado WHERE id_renovacion_asegurado = @id_renovacion_asegurado
		SELECT @anyo_id_param = hc.anyo FROM histo_cuotas hc WHERE id_tipopersona=5 AND id_renovacion_asegurado = @id_renovacion_asegurado

		SELECT
			@beneficio = 
			CASE
			WHEN t.tarifa_individual = 1 THEN
				CASE WHEN ultima_renovacion.id_renovacion_asegurado_min = ultima_renovacion.id_renovacion_asegurado_max THEN 
					(ISNULL(t.beneficio_seguro,0) * (ISNULL(f.cantidad_familiares, 0) + 1)) + ISNULL(t.entrada,0)
					ELSE ISNULL(t.beneficio_seguro,0) * (ISNULL(f.cantidad_familiares, 0) + 1) END
			ELSE 
				CASE WHEN ultima_renovacion.id_renovacion_asegurado_min = ultima_renovacion.id_renovacion_asegurado_max THEN
					ISNULL(t.beneficio_seguro,0) + ISNULL(t.entrada,0)
					ELSE ISNULL(t.beneficio_seguro,0) END
			END  
		FROM renovacion_asegurado ra
			JOIN persona p ON ra.id_asegurado = p.id_persona
			JOIN (
				SELECT id_asegurado
					, MIN(id_renovacion_asegurado) id_renovacion_asegurado_min
					, MAX(id_renovacion_asegurado) id_renovacion_asegurado_max
					, MIN(anyo) anyo_min
					, MAX(anyo) anyo_max
				FROM(
					SELECT
						ra.id_asegurado
						, ra.id_renovacion_asegurado
						, hc.anyo
					FROM renovacion_asegurado ra
						JOIN histo_cuotas hc ON hc.id_tipopersona=5 
							AND hc.id_persona = ra.id_asegurado
							AND hc.id_renovacion_asegurado = ra.id_renovacion_asegurado
					WHERE id_asegurado = @id_asegurado
						AND hc.anyo <= @anyo_id_param
				) t
				GROUP BY id_asegurado
			) ultima_renovacion ON (
				(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
				OR
				(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
			) 
			LEFT JOIN tarifa t ON id_tipopersona = 5
				AND (estado=1 OR (estado=0 AND (
								DATEDIFF(YEAR, p.fecha_nacimiento, GETDATE()) - 
								CASE 
									WHEN DATEADD(YEAR, DATEDIFF(YEAR, p.fecha_nacimiento, GETDATE()), p.fecha_nacimiento) > GETDATE() 
									THEN 1
									ELSE 0
								END
						) BETWEEN t.edad_ini AND t.edad_fin))
				AND t.modelo_seguro = @modelo_seguro
				AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
			LEFT JOIN (
				SELECT
					raf.id_renovacion_asegurado,
					COUNT(*) as cantidad_familiares
				FROM renovacion_asegurado_familiar raf
				WHERE id_renovacion_asegurado IN (SELECT id_renovacion_asegurado FROM renovacion_asegurado WHERE id_asegurado = @id_asegurado)
				GROUP BY raf.id_renovacion_asegurado
			) f ON (
				(@mantener_tarifa_alta = 1 AND f.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
				OR
				(@mantener_tarifa_alta = 2 AND f.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
			) 
		WHERE
		(
			(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
			OR
			(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
		) 
		AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
	END

	RETURN ISNULL(@beneficio,0) - ISNULL(@comision,0)
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_getDatesBetweenDates]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE function [dbo].[f_getDatesBetweenDates] (
       @FECHA_INI DATE,
	   @FECHA_FIN DATE
) returns @Calendar table (
        fecha DATE
) as begin

	WITH ListDates(AllDates) AS
	(    
		SELECT @FECHA_INI AS DATE
		UNION ALL
		SELECT DATEADD(DAY,1,AllDates)
		FROM ListDates 
		WHERE AllDates < @FECHA_FIN
		
	) 

	Insert Into @Calendar
	SELECT AllDates fecha
	FROM ListDates
	OPTION (MAXRECURSION 365);

	RETURN
end
GO
/****** Object:  UserDefinedFunction [dbo].[f_getPersonas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE function [dbo].[f_getPersonas] (
        @ID_TIPOPERSONA INT
) returns @Personas table (
        id_persona INT
) as begin

	IF @ID_TIPOPERSONA = 1
	BEGIN
		INSERT INTO @Personas
		SELECT id_alumno FROM alumno
	END
	ELSE IF @ID_TIPOPERSONA = 2
	BEGIN 
		INSERT INTO @Personas
		SELECT id_tutor FROM tutor
	END
	ELSE IF @ID_TIPOPERSONA = 3
	BEGIN 
		INSERT INTO @Personas
		SELECT id_profesor FROM profesor
	END
	ELSE IF @ID_TIPOPERSONA = 4
	BEGIN 
		INSERT INTO @Personas
		SELECT id_socio FROM socio
	END
	ELSE IF @ID_TIPOPERSONA = 5
	BEGIN 
		INSERT INTO @Personas
		SELECT id_asegurado FROM asegurado
	END
	ELSE IF @ID_TIPOPERSONA = 6
	BEGIN 
		INSERT INTO @Personas
		SELECT id_usr FROM usr
	END
	ELSE IF @ID_TIPOPERSONA = 0
	BEGIN 
		INSERT INTO @Personas
		SELECT id_alumno FROM alumno
		UNION
		SELECT id_tutor FROM tutor
		UNION
		SELECT id_profesor FROM profesor
		UNION
		SELECT id_socio FROM socio
		UNION
		SELECT id_asegurado FROM asegurado
		UNION
		SELECT id_usr FROM usr
	END


    return
end
GO
/****** Object:  UserDefinedFunction [dbo].[f_getTarifaOfMultiYearRenovation]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE FUNCTION [dbo].[f_getTarifaOfMultiYearRenovation](@id_renovacion_asegurado INT) returns decimal(18,2)
BEGIN
	DECLARE @id_asegurado INT
	DECLARE @fecha_expire DATE
	DECLARE @fecha_nacimiento DATE
	DECLARE @years INT
	DECLARE @years_iterator INT = 0
	DECLARE @qtt_tarifa DECIMAL(18,2)
	DECLARE @qtt_tarifa_aux DECIMAL(18,2)
	DECLARE @qtt INT = 0
	DECLARE @family_members INT = 0
	DECLARE @age INT = 0
	DECLARE @max_age INT  = 0
	DECLARE @modelo_seguro INT = 0
	DECLARE @mantener_tarifa_alta INT = 0
	DECLARE @anyo_id_param INT = 0
	DECLARE @edad_asegurado INT = 0
	DECLARE @first_iteration TINYINT = 1

	SELECT @modelo_seguro = modelo_seguro, @mantener_tarifa_alta = mantener_tarifa_alta FROM system

	IF @modelo_seguro = 1
	BEGIN
		SELECT
			@id_asegurado = renovacion_asegurado.id_asegurado
			, @fecha_expire = renovacion_asegurado.fecha_expire
			, @years = ISNULL(DATEDIFF(DAY,fecha_renovacion,fecha_expire) / 364,0)
			, @qtt_tarifa = ISNULL(cuotas_personalizadas.tarifa,ISNULL(tarifa.qtt_tarifa,0)) 
		FROM renovacion_asegurado
			JOIN histo_cuotas ON histo_cuotas.id_renovacion_asegurado = renovacion_asegurado.id_renovacion_asegurado
			LEFT JOIN tarifa ON tarifa.id_tarifa = histo_cuotas.id_tarifa
			LEFT JOIN cuotas_personalizadas ON cuotas_personalizadas.id_cuota_personalizada = histo_cuotas.id_cuota_personalizada
		WHERE renovacion_asegurado.id_renovacion_asegurado = @id_renovacion_asegurado
	
		IF @years < 2
		BEGIN
			RETURN @qtt_tarifa
		END

		SET @qtt_tarifa = 0

		WHILE @years_iterator < @years
		BEGIN
			SELECT @qtt = COUNT(1) 
			FROM cuotas_personalizadas 
			WHERE id_tipopersona = 5 
				AND id_persona = @id_asegurado 
				AND anyo = YEAR(@fecha_expire) - @years_iterator

			IF @qtt > 0 
			BEGIN
				SELECT @qtt_tarifa_aux = tarifa
				FROM cuotas_personalizadas 
				WHERE id_tipopersona = 5 
					AND id_persona = @id_asegurado 
					AND anyo = YEAR(@fecha_expire) - @years_iterator
			END
			ELSE 
			BEGIN
				SELECT @fecha_nacimiento = fecha_nacimiento
				FROM persona 
				WHERE id_persona = @id_asegurado

				SELECT @family_members = COUNT(1)
				FROM renovacion_asegurado_familiar
				WHERE id_renovacion_asegurado = @id_renovacion_asegurado

				SELECT @age = DATEDIFF(DAY,@fecha_nacimiento, @fecha_expire) / 364

				SELECT @max_age = edad_asegurado
				FROM tarifa 
				WHERE id_tipopersona = 5 
					AND anyo = YEAR(@fecha_expire) - @years_iterator
					AND estado = 1

				IF @family_members = 0 AND @age <= @max_age
				BEGIN
					-- Es soltero y no llega a la edad máxima. Aplicamos tarifa reducida.
					SELECT @qtt_tarifa_aux = qtt_tarifa
					FROM tarifa 
					WHERE id_tipopersona = 5 
						AND anyo = YEAR(@fecha_expire) - @years_iterator
						AND estado = 1
				END
				ELSE 
				BEGIN 
					-- Tiene familiares a cargo.
					SELECT @qtt_tarifa_aux = qtt_tarifa
					FROM tarifa 
					WHERE id_tipopersona = 5 
						AND anyo = YEAR(@fecha_expire) - @years_iterator
						AND estado = 0
				END
			END
		
			SELECT @qtt_tarifa = @qtt_tarifa + @qtt_tarifa_aux
			SELECT @years_iterator = @years_iterator + 1
		END
	END
	ELSE IF @modelo_seguro = 2
	BEGIN
		-- En este modelo, a un asegurado se le puede mantener la tarifa al precio proporcionado al darse de alta, según la
		-- configuración del campo system.mantener_tarifa_alta. Además, la tarifa puede ser individual (multiplica por cada miembro de la familia) o
		-- conjunta (precio por toda la familia incluida). Se diferencia entre tarifa para soltero y para casado.
		-- En caso de que la persona tenga una tarifa personalizada se devuelve el valor de esta tarifa.

		-- Comprovamos si el asegurado tiene una tarifa personalizada.
		SELECT @qtt_tarifa = 0
		
		SELECT @qtt = COUNT(1), @qtt_tarifa = MAX(ISNULL(cp.tarifa,0))
		FROM renovacion_asegurado ra 
			JOIN histo_cuotas hc ON hc.id_renovacion_asegurado = ra.id_renovacion_asegurado
			JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
		WHERE ra.id_renovacion_asegurado = @id_renovacion_asegurado

		IF @qtt > 0
		BEGIN
			-- El asegurado tiene tarifa personalizada. Devolvemos la tarifa que hemos encontrado
			RETURN ISNULL(@qtt_tarifa,0)
		END 
		ELSE 
		BEGIN

			-- El asegurado tiene una tarifa estandar, NO personalizada.
			SELECT @id_asegurado = id_asegurado, @years = ISNULL(DATEDIFF(DAY,fecha_renovacion,fecha_expire) / 364,0)  FROM renovacion_asegurado WHERE id_renovacion_asegurado = @id_renovacion_asegurado
			SELECT @anyo_id_param = hc.anyo FROM histo_cuotas hc WHERE id_tipopersona=5 AND id_renovacion_asegurado = @id_renovacion_asegurado

			SELECT @qtt_tarifa = 0
			IF @years = 0 BEGIN SET @years = 1 END
			
			WHILE @years >= 1 
			BEGIN
				-- Comprobamos si es soltero o casado.
				SELECT @qtt = COUNT(1)
				FROM renovacion_asegurado
				WHERE id_renovacion_asegurado = @id_renovacion_asegurado
					AND id_renovacion_asegurado NOT IN (SELECT id_renovacion_asegurado FROM renovacion_asegurado_familiar WHERE id_renovacion_asegurado = @id_renovacion_asegurado)

				IF(@qtt > 0)
				BEGIN
					-- Es soltero. Comprovamos si ha llegado a la edad máxima o no.
					SELECT @edad_asegurado = edad_asegurado
					FROM tarifa
					WHERE id_tipopersona = 5
						AND anyo = @anyo_id_param
						AND estado = 1
						AND activo = 1
						AND modelo_seguro = 2

					SELECT @qtt = count(1)
					FROM renovacion_asegurado
						JOIN persona ON persona.id_persona = renovacion_asegurado.id_asegurado
					WHERE id_renovacion_asegurado NOT IN (SELECT id_renovacion_asegurado FROM renovacion_asegurado_familiar)
						AND renovacion_asegurado.id_renovacion_asegurado = @ID_RENOVACION_ASEGURADO
						AND (
							DATEDIFF(YEAR, persona.fecha_nacimiento, GETDATE()) - 
							CASE 
								WHEN DATEADD(YEAR, DATEDIFF(YEAR, persona.fecha_nacimiento, GETDATE()), persona.fecha_nacimiento) > GETDATE() 
								THEN 1
								ELSE 0
							END
					) <= @edad_asegurado

					IF @qtt > 0
					BEGIN
						-- No ha llegado aún a la edad límite.
						SELECT
							@qtt_tarifa = @qtt_tarifa + (CASE WHEN ultima_renovacion.id_renovacion_asegurado_min = ultima_renovacion.id_renovacion_asegurado_max AND @first_iteration = 1 THEN
											ISNULL(t.qtt_tarifa,0) + ISNULL(t.entrada,0)
										ELSE ISNULL(t.qtt_tarifa,0) END)
						FROM renovacion_asegurado ra
							JOIN persona p ON ra.id_asegurado = p.id_persona
							JOIN (
								SELECT id_asegurado
									, MIN(id_renovacion_asegurado) id_renovacion_asegurado_min
									, MAX(id_renovacion_asegurado) id_renovacion_asegurado_max
									, MIN(anyo) anyo_min
									, MAX(anyo) anyo_max
								FROM(
									SELECT
										ra.id_asegurado
										, ra.id_renovacion_asegurado
										, hc.anyo
									FROM renovacion_asegurado ra
										JOIN histo_cuotas hc ON hc.id_tipopersona=5 
											AND hc.id_persona = ra.id_asegurado
											AND hc.id_renovacion_asegurado = ra.id_renovacion_asegurado
									WHERE id_asegurado = @id_asegurado
										AND hc.anyo <= @anyo_id_param
								) t
								GROUP BY id_asegurado
							) ultima_renovacion ON (
								(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
								OR
								(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
							)
							JOIN tarifa t ON id_tipopersona = 5
								AND t.modelo_seguro = @modelo_seguro
								AND estado = 1
								AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
						WHERE
						(
							(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
							OR
							(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
						) 
						AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
					END
					ELSE 
					BEGIN
						-- Es soltero, pero ha llegado a la edad máxima.
						SELECT @edad_asegurado = (
								DATEDIFF(YEAR, persona.fecha_nacimiento, GETDATE()) - 
								CASE 
									WHEN DATEADD(YEAR, DATEDIFF(YEAR, persona.fecha_nacimiento, GETDATE()), persona.fecha_nacimiento) > GETDATE() 
									THEN 1
									ELSE 0
								END
						)
						FROM renovacion_asegurado
							JOIN persona ON persona.id_persona = renovacion_asegurado.id_asegurado
						WHERE id_renovacion_asegurado NOT IN (SELECT id_renovacion_asegurado FROM renovacion_asegurado_familiar WHERE id_renovacion_asegurado = @id_renovacion_asegurado)
							AND renovacion_asegurado.id_renovacion_asegurado = @id_renovacion_asegurado

						SELECT
							@qtt_tarifa = @qtt_tarifa + (CASE WHEN ultima_renovacion.id_renovacion_asegurado_min = ultima_renovacion.id_renovacion_asegurado_max AND @first_iteration = 1 THEN
											ISNULL(t.qtt_tarifa,0) + ISNULL(t.entrada,0)
											ELSE ISNULL(t.qtt_tarifa,0) END)
						FROM renovacion_asegurado ra
							JOIN persona p ON ra.id_asegurado = p.id_persona
							JOIN (
								SELECT id_asegurado
									, MIN(id_renovacion_asegurado) id_renovacion_asegurado_min
									, MAX(id_renovacion_asegurado) id_renovacion_asegurado_max
									, MIN(anyo) anyo_min
									, MAX(anyo) anyo_max
								FROM(
									SELECT
										ra.id_asegurado
										, ra.id_renovacion_asegurado
										, hc.anyo
									FROM renovacion_asegurado ra
										JOIN histo_cuotas hc ON hc.id_tipopersona=5 
											AND hc.id_persona = ra.id_asegurado
											AND hc.id_renovacion_asegurado = ra.id_renovacion_asegurado
									WHERE id_asegurado = @id_asegurado
										AND hc.anyo <= @anyo_id_param
								) t
								GROUP BY id_asegurado
							) ultima_renovacion ON (
								(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
								OR
								(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
							) 
							JOIN tarifa t ON id_tipopersona = 5
								AND (
										DATEDIFF(YEAR, p.fecha_nacimiento, GETDATE()) - 
										CASE 
											WHEN DATEADD(YEAR, DATEDIFF(YEAR, p.fecha_nacimiento, GETDATE()), p.fecha_nacimiento) > GETDATE() 
											THEN 1
											ELSE 0
										END
								) BETWEEN t.edad_ini AND t.edad_fin
								AND t.modelo_seguro = @modelo_seguro
								AND estado = 0
								AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
						WHERE
						(
							(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
							OR
							(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
						) 
						AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
					END
				END
				ELSE
				BEGIN

					SELECT
						@qtt_tarifa = @qtt_tarifa +
						(CASE
						WHEN t.tarifa_individual = 1 THEN
							CASE WHEN ultima_renovacion.id_renovacion_asegurado_min = ultima_renovacion.id_renovacion_asegurado_max AND @first_iteration = 1 THEN 
								(ISNULL(t.qtt_tarifa,0) * (ISNULL(f.cantidad_familiares, 0) + 1)) + ISNULL(t.entrada,0)
								ELSE ISNULL(t.qtt_tarifa,0) * (ISNULL(f.cantidad_familiares, 0) + 1) END
						ELSE 
							CASE WHEN ultima_renovacion.id_renovacion_asegurado_min = ultima_renovacion.id_renovacion_asegurado_max AND @first_iteration = 1 THEN
								ISNULL(t.qtt_tarifa,0) + ISNULL(t.entrada,0)
								ELSE ISNULL(t.qtt_tarifa,0) END
						END)  
					FROM renovacion_asegurado ra
						JOIN persona p ON ra.id_asegurado = p.id_persona
						JOIN (
							SELECT id_asegurado
								, MIN(id_renovacion_asegurado) id_renovacion_asegurado_min
								, MAX(id_renovacion_asegurado) id_renovacion_asegurado_max
								, MIN(anyo) anyo_min
								, MAX(anyo) anyo_max
							FROM(
								SELECT
									ra.id_asegurado
									, ra.id_renovacion_asegurado
									, hc.anyo
								FROM renovacion_asegurado ra
									JOIN histo_cuotas hc ON hc.id_tipopersona=5 
										AND hc.id_persona = ra.id_asegurado
										AND hc.id_renovacion_asegurado = ra.id_renovacion_asegurado
								WHERE id_asegurado = @id_asegurado
									AND hc.anyo <= @anyo_id_param
							) t
							GROUP BY id_asegurado
						) ultima_renovacion ON (
							(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
							OR
							(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
						) 
						JOIN tarifa t ON id_tipopersona = 5
							AND (
									DATEDIFF(YEAR, p.fecha_nacimiento, GETDATE()) - 
									CASE 
										WHEN DATEADD(YEAR, DATEDIFF(YEAR, p.fecha_nacimiento, GETDATE()), p.fecha_nacimiento) > GETDATE() 
										THEN 1
										ELSE 0
									END
							) BETWEEN t.edad_ini AND t.edad_fin
							AND t.modelo_seguro = @modelo_seguro
							AND estado = 0
							AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
						LEFT JOIN (
							SELECT
								raf.id_renovacion_asegurado,
								COUNT(*) as cantidad_familiares
							FROM renovacion_asegurado_familiar raf
							WHERE id_renovacion_asegurado IN (SELECT id_renovacion_asegurado FROM renovacion_asegurado WHERE id_asegurado = @id_asegurado)
							GROUP BY raf.id_renovacion_asegurado
						) f ON (
							(@mantener_tarifa_alta = 1 AND f.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
							OR
							(@mantener_tarifa_alta = 2 AND f.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
						) 
					WHERE
					(
						(@mantener_tarifa_alta = 1 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_min)
						OR
						(@mantener_tarifa_alta = 2 AND ra.id_renovacion_asegurado = ultima_renovacion.id_renovacion_asegurado_max)
					) 
					AND ((@mantener_tarifa_alta = 1 AND t.anyo = ultima_renovacion.anyo_min) OR (@mantener_tarifa_alta = 2 AND t.anyo = ultima_renovacion.anyo_max))
				END

				SET @years = @years - 1 
				SET @first_iteration = 0
			END
		END
	END

	RETURN ISNULL(@qtt_tarifa,0)
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_getWeekendsBetweenGivenDates]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE function [dbo].[f_getWeekendsBetweenGivenDates] (
    @id_clase INT   
	, @monthOfExtract INT
) returns @Calendar table (
        fecha VARCHAR(5)
) as begin

	DECLARE @beginDate DATE, @endDate DATE;
	DECLARE @stringDays VARCHAR(100);
	DECLARE @beginCourse DATE, @endCourse DATE;

	SET @monthOfExtract = RIGHT('0' + @monthOfExtract, 2);
	SELECT @beginCourse = fecha_ini, @endCourse = fecha_fin FROM curso_matricula WHERE GETDATE() BETWEEN fecha_ini AND fecha_fin;

	SELECT @stringDays = COALESCE(@stringDays + ',', '') + RIGHT('0' + CAST((dia_semana % 7 + 1) AS VARCHAR(2)), 2)
	FROM horario_curso
	WHERE id_curso_matricula = (SELECT id_curso_matricula FROM curso_matricula WHERE GETDATE() BETWEEN fecha_ini AND fecha_fin)
		  AND id_evaluacion = (SELECT id_evaluacion FROM evaluacion WHERE GETDATE() BETWEEN fecha_ini AND fecha_fin)
		  AND id_clase = @id_clase;

	-- Iniciar la iteración desde la fecha de inicio del curso hasta la fecha de fin del curso
	SELECT @beginDate = DATEADD(DAY, 1, DATEADD(MONTH, DATEDIFF(MONTH, 0, @beginCourse), 0)),
		   @endDate = DATEADD(DAY, -1, DATEADD(MONTH, DATEDIFF(MONTH, 0, @endCourse) + 1, 0));

	WHILE @beginDate <= @endDate
	BEGIN
		-- Verificar si el mes actual coincide con @monthOfExtract
		IF FORMAT(@beginDate, 'MM') = @monthOfExtract
		BEGIN
			-- Verificar si el día actual está en la cadena de días
			IF CHARINDEX(CAST(DATEPART(WEEKDAY, @beginDate) AS VARCHAR(2)), @stringDays) > 0
			BEGIN
				-- Insertar el día actual
				INSERT INTO @Calendar
				SELECT CONVERT(VARCHAR(5), @beginDate, 103);
			END
		END

		SET @beginDate = DATEADD(DAY, 1, @beginDate);
	END

	RETURN
END

GO
/****** Object:  UserDefinedFunction [dbo].[f_horario_verano]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE FUNCTION [dbo].[f_horario_verano](@DESDE VARCHAR(5), @HASTA VARCHAR(5)) RETURNS VARCHAR(13)
BEGIN
	DECLARE @DESDE_SAVE INT;
	DECLARE @HASTA_SAVE INT;
	DECLARE @DESDE_SAVE_CHAR CHAR(2);
	DECLARE @HASTA_SAVE_CHAR CHAR(2);
	DECLARE @HORARIO_VERANO TINYINT; 

	SELECT @HORARIO_VERANO = horario_verano FROM franja WHERE desde = @DESDE AND hasta = @HASTA;

	IF(@HORARIO_VERANO = 1)
	BEGIN
		IF(MONTH(GETDATE()) IN (4,5,6,7,8,9,10))
		BEGIN
			IF(SUBSTRING(@DESDE,1,2) = 23)
			BEGIN
				SET @DESDE_SAVE = 0
			END
			ELSE 
			BEGIN
				SET @DESDE_SAVE = SUBSTRING(@DESDE,1,2) + 1
			END 
	
			IF(SUBSTRING(@HASTA,1,2) = 23)
			BEGIN
				SET @HASTA_SAVE = 0
			END
			ELSE 
			BEGIN
				SET @HASTA_SAVE = SUBSTRING(@HASTA,1,2) + 1
			END 

			IF(@DESDE_SAVE) < 10 
			BEGIN
				SET @DESDE_SAVE_CHAR = '0' + @DESDE_SAVE
			END
			ELSE
			BEGIN
				SET @DESDE_SAVE_CHAR = @DESDE_SAVE
			END

			IF(@HASTA_SAVE) < 10 
			BEGIN
				SET @HASTA_SAVE_CHAR = '0' + @HASTA_SAVE
			END
			ELSE
			BEGIN
				SET @HASTA_SAVE_CHAR = @HASTA_SAVE
			END
		END 
		ELSE
		BEGIN
			SET @DESDE_SAVE_CHAR = @DESDE
			SET @HASTA_SAVE_CHAR = @HASTA
		END
	END
	ELSE 
	BEGIN
		SET @DESDE_SAVE_CHAR = @DESDE
		SET @HASTA_SAVE_CHAR = @HASTA
	END

	RETURN TRIM(@DESDE_SAVE_CHAR + SUBSTRING(@DESDE,3,3)) + ' - ' + TRIM(@HASTA_SAVE_CHAR + + SUBSTRING(@HASTA,3,3))
END

GO
/****** Object:  UserDefinedFunction [dbo].[f_is_partner]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE FUNCTION [dbo].[f_is_partner](@id_persona INT, @activo TINYINT) RETURNS INT
BEGIN
	DECLARE @is_partner INT;
	DECLARE @qtt INT;

	SELECT @qtt = COUNT(1) 
	FROM socio 
	WHERE activo = @activo
		AND socio.id_socio = @id_persona

	IF @qtt > 0
	BEGIN
		SET @is_partner = 1
	END
	ELSE
	BEGIN
		SET @is_partner = 0
	END

	RETURN @is_partner
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_isAllEnrolledMarksAbaliable]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_isAllEnrolledMarksAbaliable] (
    @id_curso_matricula INT, 
    @id_alumno INT
) RETURNS CHAR(5) AS
BEGIN
    DECLARE @isAllEnrolledMarksAbaliable TINYINT;

    -- Usamos un CTE para identificar las materias matriculadas sin nota
    WITH MatriculatedSubjects AS (
        SELECT 
            ac.id_curso_matricula,
            ac.id_clase,
            acm.id_materia,
            ac.id_alumno
        FROM 
            alumno_clase ac
            JOIN alumno_clase_materia acm ON ac.id_alumno_clase = acm.id_alumno_clase
        WHERE 
            ac.id_curso_matricula = @id_curso_matricula 
            AND ac.id_alumno = @id_alumno
    ),
    MissingMarks AS (
        SELECT 
            ms.id_curso_matricula,
            ms.id_clase,
            ms.id_materia,
            ms.id_alumno
        FROM 
            MatriculatedSubjects ms
            LEFT JOIN histo_notas hn ON 
                hn.id_curso_matricula = ms.id_curso_matricula
                AND hn.id_clase = ms.id_clase
                AND hn.id_materia = ms.id_materia
                AND hn.id_alumno = ms.id_alumno
        WHERE 
            hn.id_histo_notas IS NULL
    )
    SELECT 
        @isAllEnrolledMarksAbaliable = CASE WHEN COUNT(1) = 0 THEN 1 ELSE 0 END 
    FROM 
        MissingMarks;

    -- Si el resultado es NULL, asumimos que todas las notas están disponibles
    IF @isAllEnrolledMarksAbaliable IS NULL
    BEGIN
        SET @isAllEnrolledMarksAbaliable = 1;
    END

    RETURN @isAllEnrolledMarksAbaliable;
END;
GO
/****** Object:  UserDefinedFunction [dbo].[f_isAllMarksAbaliable]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_isAllMarksAbaliable] (
    @id_curso_matricula INT, 
    @id_alumno INT
) RETURNS CHAR(5) AS
BEGIN
    DECLARE @isAllMarksAbaliable TINYINT;

    -- CASO 1: No hay todas las notas de todo lo matriculado
    WITH MatriculatedSubjects AS (
        SELECT 
            ac.id_curso_matricula,
            ac.id_clase,
            acm.id_materia,
            ac.id_alumno
        FROM 
            alumno_clase ac
            JOIN alumno_clase_materia acm ON ac.id_alumno_clase = acm.id_alumno_clase
        WHERE 
            ac.id_curso_matricula = @id_curso_matricula 
            AND ac.id_alumno = @id_alumno
    ),
    MissingMarks AS (
        SELECT 
            ms.id_curso_matricula,
            ms.id_clase,
            ms.id_materia,
            ms.id_alumno
        FROM 
            MatriculatedSubjects ms
            LEFT JOIN histo_notas hn ON 
                hn.id_curso_matricula = ms.id_curso_matricula
                AND hn.id_clase = ms.id_clase
                AND hn.id_materia = ms.id_materia
                AND hn.id_alumno = ms.id_alumno
        WHERE 
            hn.id_histo_notas IS NULL
    )
    SELECT 
        @isAllMarksAbaliable = CASE WHEN COUNT(1) = 0 THEN 1 ELSE 0 END 
    FROM 
        MissingMarks;

    IF @isAllMarksAbaliable = 1
    BEGIN
        -- CASO 2: Hay todas las notas de todo lo matriculado, pero hay más materias y/o evaluaciones configuradas en el sistema (en horarios)
        WITH ConfiguredSubjects AS (
            SELECT 
                hc.id_curso_matricula,
                hc.id_clase,
                hc.id_materia
            FROM 
                horario_curso hc
            WHERE 
                hc.id_curso_matricula = @id_curso_matricula
        ),
        ConfiguredAndMissingMarks AS (
            SELECT 
                cs.id_curso_matricula,
                cs.id_clase,
                cs.id_materia
            FROM 
                ConfiguredSubjects cs
                LEFT JOIN histo_notas hn ON 
                    hn.id_curso_matricula = cs.id_curso_matricula
                    AND hn.id_clase = cs.id_clase
                    AND hn.id_materia = cs.id_materia
            WHERE 
                hn.id_histo_notas IS NULL
				AND hn.id_alumno = @id_alumno
        )
        SELECT 
            @isAllMarksAbaliable = CASE WHEN COUNT(1) = 0 THEN 1 ELSE 0 END 
        FROM 
            ConfiguredAndMissingMarks;
    END

    IF @isAllMarksAbaliable IS NULL
    BEGIN
        SET @isAllMarksAbaliable = 1;
    END

    RETURN @isAllMarksAbaliable;
END;
GO
/****** Object:  UserDefinedFunction [dbo].[f_mes_as_string]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_mes_as_string](@mes INT) RETURNS VARCHAR(25)
BEGIN
	DECLARE @mes_string VARCHAR(25);

	SELECT @mes_string = 
	CASE @mes
		WHEN 1 THEN 'Enero'
		WHEN 2 THEN 'Febrero'
		WHEN 3 THEN 'Marzo'
		WHEN 4 THEN 'Abril'
		WHEN 5 THEN 'Mayo'
		WHEN 6 THEN 'Junio'
		WHEN 7 THEN 'Julio'
		WHEN 8 THEN 'Agosto'
		WHEN 9 THEN 'Septiembre'
		WHEN 10 THEN 'Octurbre'
		WHEN 11 THEN 'Noviembre'
		WHEN 12 THEN 'Diciembre'
		ELSE 'Error'
	END  

	RETURN @mes_string
END
GO
/****** Object:  UserDefinedFunction [dbo].[f_validEmail]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_validEmail](@EMAIL varchar(100))RETURNS bit as
BEGIN     
  DECLARE @bitEmailVal as Bit
  DECLARE @EmailText varchar(100)

  SET @EmailText=ltrim(rtrim(isnull(@EMAIL,'')))

  SET @bitEmailVal = case when @EmailText = '' then 0
                          when @EmailText like '% %' then 0
                          when @EmailText like ('%["(),:;<>\]%') then 0
                          when substring(@EmailText,charindex('@',@EmailText),len(@EmailText)) like ('%[!#$%&*+/=?^`_{|]%') then 0
                          when (left(@EmailText,1) like ('[-_.+]') or right(@EmailText,1) like ('[-_.+]')) then 0                                                                                    
                          when (@EmailText like '%[%' or @EmailText like '%]%') then 0
                          when @EmailText LIKE '%@%@%' then 0
                          when @EmailText NOT LIKE '_%@_%._%' then 0
                          else 1 
                      end
  RETURN @bitEmailVal
END 
GO
/****** Object:  UserDefinedFunction [dbo].[f_validPhoneForWhatsapp]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   FUNCTION [dbo].[f_validPhoneForWhatsapp] (@PHONE VARCHAR(50))
RETURNS BIT
AS
BEGIN
    DECLARE @s VARCHAR(50) = LTRIM(RTRIM(ISNULL(@PHONE, '')));

    -- vacío
    IF @s = '' RETURN 0;

    -- no se permiten espacios ni caracteres no numéricos
    IF PATINDEX('%[^0-9]%', @s) > 0 RETURN 0;

    -- longitud MSISDN aceptada por WhatsApp (8–15 dígitos)
    IF LEN(@s) < 8 OR LEN(@s) > 15 RETURN 0;

    -- no puede empezar por 0 ni por 00 (debe ser código de país 1–9...)
    IF LEFT(@s,1) = '0' RETURN 0;
    IF LEFT(@s,2) = '00' RETURN 0;

    RETURN 1;
END
GO
/****** Object:  UserDefinedFunction [dbo].[perc]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE function [dbo].[perc](@numerador decimal(18,2), @denominador decimal(18,2)) returns decimal(18,2) 
BEGIN
	DECLARE @resultado decimal(18,2)
	SELECT @resultado = CASE ISNULL(@DENOMINADOR,0) WHEN 0 THEN 0 ELSE ISNULL(@numerador,0) / ISNULL(@denominador,0) END * 100
	RETURN @resultado
END
GO
/****** Object:  UserDefinedFunction [dbo].[rowsToStringExample]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE function [dbo].[rowsToStringExample](@id_curso_matricula INT, @id_materia INT) returns varchar(MAX) as
begin

DECLARE @temas nvarchar(max);

WITH CTE AS
(
	SELECT DISTINCT 
		id_materia
	FROM tema
	WHERE id_curso_matricula = @id_curso_matricula
		AND id_materia = @id_materia
)

SELECT
       @temas = STUFF((
                   SELECT ',' + codigo
                     FROM tema
                    WHERE id_materia = CTE.id_materia
                    ORDER BY codigo
                      FOR XML PATH(''), 
                              TYPE).value('.','varchar(max)'),1,1,'')
  FROM CTE

 return @temas
 end
GO
/****** Object:  ColumnMasterKey [CMK_Auto1]    Script Date: 24/04/2026 16:57:03 ******/
CREATE COLUMN MASTER KEY [CMK_Auto1]
WITH
(
	KEY_STORE_PROVIDER_NAME = N'MSSQL_CERTIFICATE_STORE',
	KEY_PATH = N'CurrentUser/my/3C1B604F2D992CB7A641A2358F3D49D0E926D6D2'
)
GO
/****** Object:  ColumnEncryptionKey [CEK_Auto1]    Script Date: 24/04/2026 16:57:03 ******/
CREATE COLUMN ENCRYPTION KEY [CEK_Auto1]
WITH VALUES
(
	COLUMN_MASTER_KEY = [CMK_Auto1],
	ALGORITHM = 'RSA_OAEP',
	ENCRYPTED_VALUE = 0x016E000001630075007200720065006E00740075007300650072002F006D0079002F003300630031006200360030003400660032006400390039003200630062003700610036003400310061003200330035003800660033006400340039006400300065003900320036006400360064003200A49888551B14239C0EE7ABDDCF1D5A5117FE08C03B477320D3D8948559B695F58D44F358B622F1B6AEE13C1BD6EA0616FEE3CC1A46E5A947574DDE9761733917B6F78A9F485E4865C2EE75A9F20232C4F3DF25B9615E98902BCD029497A21E51F1D369F71991F56EFE532052C3113856FF5D68368C286691780DFCC7EE12881946A0A4ED593FB7CCB9FED642A5D32351A84979B5B9F87D50CEDF6461336961915F0AF449CECA941579B6E6C1539A752BA51662BB29D5BA09F23DB45EF5B2A46E967D36EBED17DCBF20607ED53EBDE1EB19E6FCAE26653B2E927433DC2B92962BED47F123576823CEE5C3A653FC5ADFDCCE2CB88A8D903431EB5B2E3CC1E62D5FCEB92AED43F74CDFF28A2F44CDEC944A2290EB064F059A06B09D6951CF1644E353554E58EFE336121661329A3D209904539B79C569B92D8689AAB8FAF4F5EB5DF2840E6FAFC034314A835CAB1D9AA3EE27417ED6B8089616B3B70416A136C26A1DFCEB3F28A60BF3EB89C8039A434C0B6AD7FB3956E8645031EEE8529CF3485C73C91FEC18B94BEB6BA56760C151F738CF04F10FA1D5438C0A23A5EFC2057EE69916042F0F81113786D81363E6249AB62987C28324A8508772667D14192485E0198A32E5068FA67822286C218A8FD26BBA47DA18A911C8F21E7D60ABFF288D706AE86A69CD64E8D7C69C0379BB3E32F697C886171179C0162C2BAAEDDE9D7E6D
)
GO
/****** Object:  Table [dbo].[materia]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[materia](
	[id_curso_matricula] [int] NULL,
	[id_evaluacion] [int] NULL,
	[id_clase] [int] NULL,
	[id_materia] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NULL,
	[descripcion] [nvarchar](300) NULL,
	[peso] [decimal](5, 2) NOT NULL,
	[actitud] [decimal](5, 2) NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
	[nota_minima] [decimal](5, 2) NOT NULL,
 CONSTRAINT [PK__materia] PRIMARY KEY CLUSTERED 
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_codigo_materia] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[asistencia]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[asistencia](
	[id_asistencia] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[id_evaluacion] [int] NULL,
	[id_clase] [int] NULL,
	[id_materia] [int] NOT NULL,
	[id_alumno] [int] NOT NULL,
	[fecha] [date] NULL,
	[asistio] [int] NOT NULL,
	[retraso] [int] NOT NULL,
	[id_usr_trans] [int] NULL,
	[insert_date] [datetime] NOT NULL,
	[ignore_advise] [tinyint] NOT NULL,
	[firebase_tpn_att_sent] [tinyint] NOT NULL,
	[firebase_tpn_att_date_sent] [datetime] NULL,
	[firebase_tpn_dly_sent] [tinyint] NOT NULL,
	[firebase_tpn_dly_date_sent] [datetime] NULL,
	[email_att_sent] [tinyint] NOT NULL,
	[email_att_date_sent] [datetime] NULL,
	[email_dly_sent] [tinyint] NOT NULL,
	[email_dly_date_sent] [datetime] NULL,
	[email_att_inserted] [tinyint] NOT NULL,
	[email_dly_inserted] [tinyint] NOT NULL,
	[push_att_inserted] [tinyint] NOT NULL,
	[push_dly_inserted] [tinyint] NOT NULL,
	[whatsapp_att_inserted] [tinyint] NOT NULL,
	[whatsapp_dly_inserted] [tinyint] NOT NULL,
 CONSTRAINT [PK_asistencia] PRIMARY KEY CLUSTERED 
(
	[id_asistencia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_materia_alumno_fecha] UNIQUE NONCLUSTERED 
(
	[id_materia] ASC,
	[id_alumno] ASC,
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[valoracion_eval]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[valoracion_eval](
	[id_valoracion_eval] [int] IDENTITY(1,1) NOT NULL,
	[id_evaluacion] [int] NOT NULL,
	[id_materia] [int] NOT NULL,
	[id_alumno] [int] NOT NULL,
	[actitud] [decimal](4, 2) NOT NULL,
	[observaciones] [nvarchar](max) NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__valoracion_eval] PRIMARY KEY CLUSTERED 
(
	[id_valoracion_eval] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_id_eval_id_materia_id_alumno] UNIQUE NONCLUSTERED 
(
	[id_evaluacion] ASC,
	[id_materia] ASC,
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[alumno]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[alumno](
	[id_alumno] [int] NOT NULL,
	[id_tutor] [int] NOT NULL,
	[num_alumno] [nvarchar](50) NOT NULL,
	[activo] [int] NOT NULL,
	[fecha_baja] [datetime] NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_usr_trans] [int] NULL,
	[push_notif] [tinyint] NOT NULL,
	[email_notif] [tinyint] NOT NULL,
	[access] [tinyint] NOT NULL,
	[notif] [tinyint] NOT NULL,
 CONSTRAINT [PK__Alumno__6D77A7F1B36EA303] PRIMARY KEY CLUSTERED 
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_alumno_tutor] UNIQUE NONCLUSTERED 
(
	[id_alumno] ASC,
	[id_tutor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_num_alumno] UNIQUE NONCLUSTERED 
(
	[num_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[alumno_clase](
	[id_alumno_clase] [int] IDENTITY(1,1) NOT NULL,
	[id_alumno] [int] NOT NULL,
	[id_clase] [int] NOT NULL,
	[id_curso_matricula] [int] NULL,
	[fecha_alta] [datetime] NOT NULL,
	[Activo] [tinyint] NOT NULL,
	[forzar_curso] [tinyint] NOT NULL,
	[whatsapp_begin_course_inserted] [tinyint] NOT NULL,
	[push_begin_course_inserted] [tinyint] NOT NULL,
	[email_begin_course_inserted] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
	[boletin] [nvarchar](max) NULL,
	[email_boletin_sent] [tinyint] NOT NULL,
	[email_boletin_date_sent] [datetime] NULL,
 CONSTRAINT [PK__alumno_clase] PRIMARY KEY CLUSTERED 
(
	[id_alumno_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_id_curso_matricula__id_alumno] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC,
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[tema]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[tema](
	[id_tema] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[id_evaluacion] [int] NULL,
	[id_clase] [int] NULL,
	[id_materia] [int] NOT NULL,
	[codigo] [nvarchar](100) NULL,
	[peso] [decimal](5, 2) NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NOT NULL,
	[conversion] [decimal](5, 2) NOT NULL,
 CONSTRAINT [PK__tema__C6D2E69C332194D1] PRIMARY KEY CLUSTERED 
(
	[id_tema] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_curso_eval_clase_materia_tema] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_tema] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[horario_curso]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[horario_curso](
	[id_horario_curso] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[id_evaluacion] [int] NULL,
	[id_profesor] [int] NULL,
	[id_sala] [int] NOT NULL,
	[id_clase] [int] NOT NULL,
	[id_materia] [int] NULL,
	[id_horario] [int] NULL,
	[dia_semana] [int] NULL,
	[activo] [int] NOT NULL,
	[id_usr_trans] [int] NULL,
	[id_franja] [int] NULL,
 CONSTRAINT [PK__Horarios__905EE051EDE375C0] PRIMARY KEY CLUSTERED 
(
	[id_horario_curso] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[clase]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[clase](
	[id_clase] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
	[grupo] [nvarchar](25) NOT NULL,
	[prv_grupo] [nvarchar](25) NOT NULL,
	[orden_codigo] [int] NULL,
	[orden_grupo] [int] NULL,
	[id_nivel] [int] NULL,
	[orden] [int] NULL,
 CONSTRAINT [PK__Clase] PRIMARY KEY CLUSTERED 
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_codigo] UNIQUE NONCLUSTERED 
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_notas](
	[id_histo_notas] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[id_evaluacion] [int] NOT NULL,
	[id_clase] [int] NULL,
	[id_materia] [int] NOT NULL,
	[id_tema] [int] NOT NULL,
	[id_alumno] [int] NOT NULL,
	[descripcion] [nvarchar](200) NULL,
	[fecha] [datetime] NOT NULL,
	[nota_numerica] [decimal](18, 2) NOT NULL,
	[nota_cualitativa] [nvarchar](50) NULL,
	[nota_final] [decimal](18, 2) NOT NULL,
	[adjunto] [nvarchar](max) NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
	[insert_date] [datetime] NOT NULL,
 CONSTRAINT [PK__histo_notas] PRIMARY KEY CLUSTERED 
(
	[id_histo_notas] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_unique_mark] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_tema] ASC,
	[id_alumno] ASC,
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[franja]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[franja](
	[id_franja] [int] IDENTITY(1,1) NOT NULL,
	[desde] [nvarchar](50) NOT NULL,
	[hasta] [nvarchar](50) NOT NULL,
	[horario_verano] [tinyint] NOT NULL,
	[activo] [int] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__franja__C5836D69519D9ECA] PRIMARY KEY CLUSTERED 
(
	[id_franja] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_desde_hasta_franja] UNIQUE NONCLUSTERED 
(
	[desde] ASC,
	[hasta] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getExamsTemaFinalMarks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE function [dbo].[f_getExamsTemaFinalMarks](@id_curso_matricula int, @id_evaluacion int, @id_clase int, @id_materia int, @id_tema int, @id_alumno int) returns table as return
(
	SELECT
		tema.id_curso_matricula
		, tema.id_evaluacion
		, tema.id_clase
		, tema.id_materia
		, tema.id_tema
		, tema.codigo
		, histo_notas.id_alumno
		, CAST(histo_notas.nota_numerica AS DECIMAL(5,2)) nota_numerica
		, CONVERT(VARCHAR(10),histo_notas.fecha,103) fecha
		, clase.codigo codigo_clase
		, MIN(clase.codigo + ' - ' + dbo.f_horario_verano(franja.desde,franja.hasta)) codigo_clase_horario
    FROM histo_notas
		JOIN tema ON tema.id_curso_matricula = histo_notas.id_curso_matricula
			AND tema.id_evaluacion = histo_notas.id_evaluacion
			AND tema.id_clase = histo_notas.id_clase
			AND tema.id_materia = histo_notas.id_materia
			AND tema.id_tema = histo_notas.id_tema
		JOIN clase ON clase.id_clase = histo_notas.id_clase
		JOIN horario_curso hc ON hc.id_curso_matricula = tema.id_curso_matricula
			AND hc.id_evaluacion = tema.id_evaluacion
			AND hc.id_clase = tema.id_clase
			AND hc.id_materia = tema.id_materia
		JOIN franja ON franja.id_franja = hc.id_franja
		JOIN alumno a ON a.id_alumno = histo_notas.id_alumno
    WHERE (histo_notas.id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
		AND (histo_notas.id_evaluacion = @id_evaluacion OR 0 = @id_evaluacion)
		AND (histo_notas.id_clase = @id_clase OR 0 = @id_clase)
		AND (histo_notas.id_materia = @id_materia OR 0 = @id_materia)
		AND (histo_notas.id_tema = @id_tema OR 0 = @id_tema)
		AND (histo_notas.id_alumno = @id_alumno OR 0 = @id_alumno)
		AND histo_notas.activo = 1
		AND tema.activo = 1
		AND hc.activo = 1
		AND a.activo = 1
	GROUP BY 
		tema.id_curso_matricula
		, tema.id_evaluacion
		, tema.id_clase
		, tema.id_materia
		, tema.id_tema
		, tema.codigo
		, histo_notas.id_alumno
		, CAST(histo_notas.nota_numerica AS DECIMAL(5,2)) 
		, CONVERT(VARCHAR(10),histo_notas.fecha,103) 
		, clase.codigo
)
GO
/****** Object:  UserDefinedFunction [dbo].[f_getTemasFinalMarks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE function [dbo].[f_getTemasFinalMarks](@id_curso_matricula int,@id_evaluacion int, @id_clase int, @id_materia int, @id_tema int, @id_alumno int) returns table as return(
	WITH ExamsTemaFinalMarks AS (
        SELECT * 
        FROM [dbo].[f_getExamsTemaFinalMarks](
            @id_curso_matricula, 
            @id_evaluacion, 
            @id_clase, 
            @id_materia, 
            @id_tema, 
            @id_alumno
        )
    )
	SELECT
		tema.id_curso_matricula
		, tema.id_evaluacion
		, tema.id_clase
		, tema.id_materia
        , tema.id_tema
        , tema.codigo
		, ac.id_alumno
		, MIN(nota.codigo_clase) codigo_clase
		, MIN(codigo_clase_horario) codigo_clase_horario
        , CASE WHEN MAX(tema.conversion) = 0 THEN 0 ELSE cast((AVG(isnull(nota.nota_numerica,0)) / MAX(tema.conversion) * 10) as decimal(5,2)) END nota_tema
        , cast(MAX(tema.peso) as decimal(5,2)) config_peso_tema
		, CASE WHEN MAX(tema.conversion) = 0 THEN 0 ELSE cast((AVG(isnull(nota.nota_numerica,0)) / MAX(tema.conversion) * 10) * MAX(tema.peso) / 100 as decimal(5,2)) END nota_tema_peso
    from tema
        JOIN ExamsTemaFinalMarks nota ON nota.id_curso_matricula = tema.id_curso_matricula
			AND nota.id_evaluacion = tema.id_evaluacion
			AND nota.id_clase = tema.id_clase
			AND nota.id_materia = tema.id_materia
			AND nota.id_tema = tema.id_tema
			AND (nota.id_alumno = @id_alumno OR  0 = @id_alumno)
		JOIN alumno_clase ac ON ac.id_alumno = nota.id_alumno
			AND ac.id_clase = nota.id_clase
			AND ac.id_curso_matricula = nota.id_curso_matricula
		JOIN alumno a ON a.id_alumno = ac.id_alumno
    where tema.activo = 1
        AND (tema.id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
        AND (tema.id_evaluacion = @id_evaluacion OR 0=@id_evaluacion)
        AND (tema.id_clase = @id_clase OR 0 = @id_clase)
		AND (tema.id_tema = @id_tema OR 0 = @id_tema)
        AND (tema.id_materia = @id_materia OR 0 = @id_materia)
		AND ac.Activo = 1
		AND a.activo = 1
	GROUP BY tema.id_curso_matricula
		, tema.id_evaluacion
		, tema.id_clase
		, tema.id_materia
        , tema.id_tema
        , tema.codigo
		, ac.id_alumno
)
GO
/****** Object:  Table [dbo].[infraccion]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[infraccion](
	[id_infraccion] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NULL,
	[id_evaluacion] [int] NULL,
	[id_clase] [int] NULL,
	[id_materia] [int] NULL,
	[id_alumno] [int] NULL,
	[fecha_infraccion] [datetime] NOT NULL,
	[descripcion] [nvarchar](1000) NULL,
	[gravity] [decimal](2, 1) NOT NULL,
	[notif_sent] [tinyint] NOT NULL,
	[notif_date_sent] [datetime] NOT NULL,
	[notif_push_sent] [tinyint] NOT NULL,
	[notif_push_date_sent] [datetime] NOT NULL,
	[id_usr_trans] [int] NULL,
	[insert_date] [datetime] NOT NULL,
	[email_inserted] [tinyint] NOT NULL,
	[push_inserted] [tinyint] NOT NULL,
	[whatsapp_inserted] [tinyint] NOT NULL,
 CONSTRAINT [PK__infraccion] PRIMARY KEY CLUSTERED 
(
	[id_infraccion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_infraccion] UNIQUE NONCLUSTERED 
(
	[id_alumno] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_curso_matricula] ASC,
	[fecha_infraccion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getMateriasFinalMarks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE function [dbo].[f_getMateriasFinalMarks](@id_curso_matricula int,@id_evaluacion int, @id_clase int, @id_materia int, @id_tema int, @id_alumno int) returns table as return(
	WITH TemasFinalMarks AS (
        SELECT * 
        FROM [dbo].[f_getTemasFinalMarks](
            @id_curso_matricula, 
            @id_evaluacion, 
            @id_clase, 
            @id_materia, 
            @id_tema, 
            @id_alumno
        )
    )
	SELECT
		alumno_clase.id_curso_matricula
		, nota.id_evaluacion
		, alumno_clase.id_clase
		, materia.id_materia
		, materia.codigo
		, alumno_clase.id_alumno
		, materia.nota_minima 
		, MIN(nota.codigo_clase) codigo_clase
		, MIN(nota.codigo_clase_horario) codigo_clase_horario
		, MAX(materia.peso) config_peso_materia_vs_materias
		, 100 - MAX(materia.actitud) config_peso_materia
		, MAX(materia.actitud) config_peso_seguimiento_materia
		, MAX(ISNULL(valoracion_eval.actitud,0)) nota_seguimiento
		, CAST(SUM(ISNULL(nota.nota_tema_peso,0)) AS decimal(5,2)) nota_temas_peso
		, (CAST(SUM(ISNULL(nota.nota_tema_peso,0)) * (100 - MAX(materia.actitud)) / 100 as decimal(5,2))) nota_materia_peso
		, CAST(MAX(ISNULL(valoracion_eval.actitud,0)) * MAX(materia.actitud) / 100 AS DECIMAL(5,2)) nota_seguimiento_peso
		, CAST((((SUM(ISNULL(nota.nota_tema_peso,0)) * (100 - MAX(materia.actitud)) / 100)) + (MAX(ISNULL(valoracion_eval.actitud,0)) * MAX(materia.actitud) / 100)) AS DECIMAL(5,2)) nota_materia_peso_seguimiento
		, CAST((((SUM(ISNULL(nota.nota_tema_peso,0)) * (100 - MAX(materia.actitud)) / 100)) + (MAX(ISNULL(valoracion_eval.actitud,0)) * MAX(materia.actitud) / 100)) * MAX(materia.peso) / 100 AS DECIMAL(5,2)) nota_materia_peso_seguimiento_peso
		, CASE WHEN CAST((((SUM(ISNULL(nota.nota_tema_peso,0)) * (100 - MAX(materia.actitud)) / 100)) + (MAX(ISNULL(valoracion_eval.actitud,0)) * MAX(materia.actitud) / 100)) AS DECIMAL(5,2)) < materia.nota_minima THEN 1 ELSE 0 END no_nota_minima
		, MAX(ISNULL(valoracion_eval.observaciones,'')) observaciones
		, MAX(ISNULL(asistencias.ausencias,0)) ausencias
		, MAX(ISNULL(asistencias.retrasos,0)) retrasos
		, MAX(ISNULL(infracciones.infracciones,0)) infracciones
	FROM alumno_clase
		JOIN alumno a ON a.id_alumno = alumno_clase.id_alumno
		JOIN TemasFinalMarks nota ON nota.id_curso_matricula = alumno_clase.id_curso_matricula
			AND nota.id_clase = nota.id_clase
			AND nota.id_alumno = alumno_clase.id_alumno
			AND (nota.id_evaluacion = @id_evaluacion OR 0 = @id_evaluacion)
		JOIN materia ON materia.id_materia = nota.id_materia
		JOIN valoracion_eval ON valoracion_eval.id_evaluacion = nota.id_evaluacion
			AND valoracion_eval.id_materia = materia.id_materia
			AND valoracion_eval.id_alumno = nota.id_alumno
		LEFT JOIN (
			SELECT id_curso_matricula
				, id_evaluacion
				, id_clase
				, id_materia
				, id_alumno
				, SUM(CASE WHEN asistio = 0 THEN 1 ELSE 0 END) ausencias
				, SUM(CASE WHEN retraso > 0 THEN 1 ELSE 0 END) retrasos
			FROM asistencia
			WHERE (id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
				AND (id_evaluacion = @id_evaluacion OR 0 = @id_evaluacion)
				AND (id_clase = @id_clase OR 0 = @id_clase)
				AND (id_materia = @id_materia OR 0 = @id_materia) 
				AND (id_alumno = @id_alumno OR 0=@id_alumno)
			GROUP BY id_curso_matricula
				, id_evaluacion
				, id_clase
				, id_materia
				, id_alumno
		) asistencias ON asistencias.id_curso_matricula = alumno_clase.id_curso_matricula
			AND asistencias.id_evaluacion = nota.id_evaluacion
			AND asistencias.id_clase = nota.id_clase
			AND asistencias.id_alumno = alumno_clase.id_alumno
			AND asistencias.id_materia = materia.id_materia
		LEFT JOIN (
			SELECT id_curso_matricula
				, id_evaluacion
				, id_clase
				, id_materia
				, id_alumno
				, COUNT(1) infracciones
			FROM infraccion
			WHERE
				(id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
				AND (id_evaluacion = @id_evaluacion OR 0 = @id_evaluacion)
				AND (id_clase = @id_clase OR 0 = @id_clase)
				AND (id_materia = @id_materia OR 0 = @id_materia) 
				AND (id_alumno = @id_alumno OR 0=@id_alumno)
			GROUP BY id_curso_matricula
				, id_evaluacion
				, id_clase
				, id_materia
				, id_alumno
		) infracciones ON infracciones.id_curso_matricula = alumno_clase.id_curso_matricula
			AND infracciones.id_evaluacion = nota.id_evaluacion
			AND infracciones.id_clase = nota.id_clase
			AND infracciones.id_alumno = alumno_clase.id_alumno
			AND infracciones.id_materia = materia.id_materia
	WHERE (alumno_clase.id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
		AND (nota.id_evaluacion = @id_evaluacion OR 0 = @id_evaluacion)
		AND (alumno_clase.id_clase = @id_clase OR 0 = @id_clase)
		AND (nota.id_materia = @id_materia OR 0 = @id_materia)
		AND alumno_clase.activo = 1
		AND materia.activo = 1
		AND a.activo = 1
	GROUP BY alumno_clase.id_curso_matricula
		, nota.id_evaluacion
		, alumno_clase.id_clase
		, materia.id_materia
		, materia.codigo
		, alumno_clase.id_alumno
		, materia.nota_minima
)
GO
/****** Object:  Table [dbo].[histo_prevision]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_prevision](
	[id_histo_prevision] [int] IDENTITY(1,1) NOT NULL,
	[nombre] [nvarchar](150) NULL,
	[id_persona] [int] NULL,
	[qtt_pagar] [money] NOT NULL,
	[id_tipo_concepto_gasto] [int] NOT NULL,
	[descripcion] [nvarchar](1000) NULL,
	[anyo_fin] [int] NULL,
	[fecha_insert] [datetime] NOT NULL,
	[id_usr_trans] [int] NOT NULL,
 CONSTRAINT [PK__histo_pe__AB2C90042FDE226F] PRIMARY KEY CLUSTERED 
(
	[id_histo_prevision] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[persona]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[persona](
	[id_persona] [int] IDENTITY(1,1) NOT NULL,
	[dni] [varchar](25) NOT NULL,
	[nombre] [varchar](50) NOT NULL,
	[apellido1] [varchar](150) NOT NULL,
	[apellido2] [varchar](150) NULL,
	[fecha_nacimiento] [datetime] NULL,
	[direccion] [varchar](200) NULL,
	[cod_post] [varchar](25) NULL,
	[pueblo] [varchar](50) NULL,
	[provincia] [varchar](50) NULL,
	[tel] [varchar](25) NULL,
	[tel2] [varchar](25) NULL,
	[email] [varchar](50) NULL,
	[foto] [varchar](250) NULL,
	[sexo] [varchar](1) NULL,
	[fecha_alta] [datetime] NOT NULL,
	[observaciones] [varchar](max) NULL,
	[fecha_baja] [datetime] NULL,
	[adjunto] [varchar](max) NULL,
	[pass] [nvarchar](255) NULL,
	[access_token] [nvarchar](75) NULL,
	[activated_account] [tinyint] NOT NULL,
	[activation_key] [nvarchar](max) NULL,
	[activation_expire] [datetime] NULL,
	[recovery_key] [nvarchar](max) NULL,
	[recovery_expire] [datetime] NULL,
	[is_admin] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
	[lang] [varchar](5) NOT NULL,
	[colorScheme] [nvarchar](25) NULL,
	[themeClassName] [nvarchar](25) NULL,
	[value] [nvarchar](25) NULL,
	[unit] [nvarchar](25) NULL,
	[direction] [nvarchar](25) NULL,
	[toolbarPosition] [nvarchar](25) NULL,
	[footerVisible] [tinyint] NULL,
	[footerPosition] [nvarchar](25) NULL,
	[twofa_active] [tinyint] NULL,
	[twofa_secret] [varchar](256) NULL,
	[twofa_setup_done] [tinyint] NOT NULL,
	[layout] [nvarchar](25) NULL,
	[account_locked_until] [datetime2](7) NULL,
	[failed_login_count] [int] NULL,
 CONSTRAINT [PK__Persona__228148B061B30D98] PRIMARY KEY CLUSTERED 
(
	[id_persona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_dni] UNIQUE NONCLUSTERED 
(
	[dni] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_cuotas](
	[id_histo_cuota] [int] IDENTITY(1,1) NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[id_persona] [int] NOT NULL,
	[anyo] [int] NULL,
	[id_curso_matricula] [int] NULL,
	[id_renovacion_asegurado] [int] NULL,
	[id_tarifa] [int] NULL,
	[id_cuota_personalizada] [int] NULL,
	[observaciones] [varchar](max) NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__Histo_cu__FB564C1099C4DD7B] PRIMARY KEY CLUSTERED 
(
	[id_histo_cuota] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[cuotas_personalizadas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[cuotas_personalizadas](
	[id_cuota_personalizada] [int] IDENTITY(1,1) NOT NULL,
	[id_persona] [int] NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[id_curso_matricula] [int] NULL,
	[tarifa] [decimal](18, 2) NOT NULL,
	[observaciones] [nvarchar](max) NULL,
	[anyo] [int] NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__cuotas_personalizadas] PRIMARY KEY CLUSTERED 
(
	[id_cuota_personalizada] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_persona_tipopersona_curso] UNIQUE NONCLUSTERED 
(
	[id_persona] ASC,
	[id_tipopersona] ASC,
	[id_curso_matricula] ASC,
	[anyo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[asegurado]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[asegurado](
	[id_asegurado] [int] NOT NULL,
	[num_asegurado] [nvarchar](50) NOT NULL,
	[activo] [int] NOT NULL,
	[fecha_baja] [datetime] NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_usr_trans] [int] NULL,
	[push_notif] [tinyint] NOT NULL,
	[email_notif] [tinyint] NOT NULL,
	[access] [tinyint] NOT NULL,
	[tipo_asegurado] [int] NOT NULL,
	[id_erp_from_out] [int] NULL,
	[tipo_cobertura] [tinyint] NOT NULL,
	[id_origen_seguro] [int] NOT NULL,
	[estado_civil] [tinyint] NOT NULL,
	[notif] [tinyint] NOT NULL,
 CONSTRAINT [PK__Asegurad__E7FDBA99F0018670] PRIMARY KEY CLUSTERED 
(
	[id_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[histo_cuotas_linea_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_cuotas_linea_asegurado](
	[id_histo_cuota_linea_asegurado] [int] IDENTITY(1,1) NOT NULL,
	[id_histo_cuota] [int] NOT NULL,
	[qtt_pagada] [decimal](18, 2) NULL,
	[fecha_pago] [datetime] NULL,
	[observaciones] [nvarchar](max) NULL,
	[id_usr_trans] [int] NULL,
	[tipopago] [tinyint] NOT NULL,
 CONSTRAINT [PK__histo_cu__73B9940C54FD4A67] PRIMARY KEY CLUSTERED 
(
	[id_histo_cuota_linea_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[tarifa]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[tarifa](
	[id_tarifa] [int] IDENTITY(1,1) NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[qtt_tarifa] [decimal](18, 2) NOT NULL,
	[anyo] [int] NOT NULL,
	[id_curso_matricula] [int] NULL,
	[num_hijos] [int] NOT NULL,
	[activo] [int] NOT NULL,
	[estado] [int] NOT NULL,
	[edad_asegurado] [int] NOT NULL,
	[beneficio_seguro] [money] NOT NULL,
	[id_usr_trans] [int] NULL,
	[edad_ini] [int] NOT NULL,
	[edad_fin] [int] NOT NULL,
	[tarifa_individual] [smallint] NOT NULL,
	[entrada] [decimal](18, 2) NOT NULL,
	[modelo_seguro] [int] NOT NULL,
	[origen] [int] NOT NULL,
	[qtt_tarifa_socio] [decimal](18, 2) NULL,
 CONSTRAINT [PK__tarifa__747D038982DFF3D5] PRIMARY KEY CLUSTERED 
(
	[id_tarifa] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getAseguradoEstadoDeuda]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_getAseguradoEstadoDeuda](@anyo INT, @id_asegurado INT ) RETURNS TABLE AS RETURN (
	SELECT 
		hc.id_persona as id_asegurado,
		pa.dni,
		pa.foto,
		pa.nombre + ' ' + pa.apellido1 + ' ' + ISNULL(pa.apellido2,'') as nombre_asegurado,
		pa.tel,
		pa.tel2,
		pa.email,
		dbo.codigo_as_char(a.num_asegurado) num_asegurado,
		ISNULL(cp.tarifa, tar.qtt_tarifa) qtt_tarifa,
		ISNULL(pagos.total_pagado, 0) qtt_pagada,
		ISNULL(cp.tarifa, tar.qtt_tarifa) - ISNULL(pagos.total_pagado, 0) as qtt_pendiente,
		pagos.fecha_pago
	FROM histo_cuotas hc
		JOIN asegurado a ON a.id_asegurado = hc.id_persona
		JOIN persona pa ON pa.id_persona = a.id_asegurado
		LEFT JOIN tarifa tar ON tar.id_tarifa = hc.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
		LEFT JOIN (
			SELECT hcla.id_histo_cuota
				, MAX(fecha_pago) fecha_pago
				, SUM(ISNULL(hcla.qtt_pagada, 0)) as total_pagado
			FROM histo_cuotas_linea_asegurado hcla
			GROUP BY hcla.id_histo_cuota
		) pagos ON pagos.id_histo_cuota = hc.id_histo_cuota
	WHERE 
		(hc.anyo = @anyo OR 0 = @anyo)
		AND (hc.id_persona = @id_asegurado OR 0 = @id_asegurado)
		AND hc.id_tipopersona = 5
		AND hc.activo = 1
)
GO
/****** Object:  Table [dbo].[socio]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[socio](
	[id_socio] [int] NOT NULL,
	[num_socio] [nvarchar](50) NOT NULL,
	[activo] [int] NOT NULL,
	[fecha_baja] [datetime] NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_usr_trans] [int] NULL,
	[push_notif] [tinyint] NOT NULL,
	[email_notif] [tinyint] NOT NULL,
	[access] [tinyint] NOT NULL,
	[notif] [tinyint] NOT NULL,
 CONSTRAINT [PK__Socio__37185383633038AD] PRIMARY KEY CLUSTERED 
(
	[id_socio] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_num_socio] UNIQUE NONCLUSTERED 
(
	[num_socio] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[histo_cuotas_linea_socio]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_cuotas_linea_socio](
	[id_histo_cuota_linea_socio] [int] IDENTITY(1,1) NOT NULL,
	[id_histo_cuota] [int] NOT NULL,
	[mensualidad] [int] NULL,
	[qtt_pagada] [decimal](18, 2) NULL,
	[fecha_pago] [datetime] NULL,
	[observaciones] [nvarchar](max) NULL,
	[id_usr_trans] [int] NULL,
	[tipopago] [tinyint] NOT NULL,
 CONSTRAINT [PK__histo_cu__73B9940CB5C57A49] PRIMARY KEY CLUSTERED 
(
	[id_histo_cuota_linea_socio] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getSocioEstadoDeuda]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_getSocioEstadoDeuda](@anyo INT, @id_socio INT ) RETURNS TABLE AS RETURN (
	SELECT 
		hc.id_persona as id_socio,
		ps.dni,
		ps.foto,
		ps.nombre + ' ' + ps.apellido1 + ' ' + ISNULL(ps.apellido2,'') as nombre_socio,
		ps.tel,
		ps.tel2,
		ps.email,
		dbo.codigo_as_char(s.num_socio) num_socio,
		ISNULL(cp.tarifa, tar.qtt_tarifa) qtt_tarifa,
		ISNULL(pagos.total_pagado, 0) qtt_pagada,
		ISNULL(cp.tarifa, tar.qtt_tarifa) - ISNULL(pagos.total_pagado, 0) as qtt_pendiente,
		pagos.fecha_pago
	FROM histo_cuotas hc
		JOIN socio s ON s.id_socio = hc.id_persona
		JOIN persona ps ON ps.id_persona = s.id_socio
		LEFT JOIN tarifa tar ON tar.id_tarifa = hc.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
		LEFT JOIN (
			SELECT hcls.id_histo_cuota
				, MAX(fecha_pago) fecha_pago
				, SUM(ISNULL(hcls.qtt_pagada, 0)) as total_pagado
			FROM histo_cuotas_linea_socio hcls
			GROUP BY hcls.id_histo_cuota
		) pagos ON pagos.id_histo_cuota = hc.id_histo_cuota
	WHERE 
		(hc.anyo = @anyo OR 0 = @anyo)
		AND (hc.id_persona = @id_socio OR 0 = @id_socio)
		AND hc.id_tipopersona = 4 
		AND hc.activo = 1
)
GO
/****** Object:  Table [dbo].[tutor]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[tutor](
	[id_tutor] [int] NOT NULL,
	[num_tutor] [nvarchar](50) NOT NULL,
	[activo] [int] NOT NULL,
	[fecha_baja] [datetime] NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_usr_trans] [int] NULL,
	[push_notif] [tinyint] NOT NULL,
	[email_notif] [tinyint] NOT NULL,
	[access] [tinyint] NOT NULL,
	[notif] [tinyint] NOT NULL,
 CONSTRAINT [PK__Tutor__C176593DAC63C8EF] PRIMARY KEY CLUSTERED 
(
	[id_tutor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[histo_cuotas_linea_alumno]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_cuotas_linea_alumno](
	[id_histo_cuota_linea_alumno] [int] IDENTITY(1,1) NOT NULL,
	[id_histo_cuota] [int] NOT NULL,
	[qtt_pagada] [decimal](18, 2) NOT NULL,
	[fecha_pago] [datetime] NOT NULL,
	[observaciones] [nvarchar](max) NULL,
	[id_usr_trans] [int] NULL,
	[tipopago] [tinyint] NOT NULL,
 CONSTRAINT [PK__Histo_cu__6364BEDDF6DD1A32] PRIMARY KEY CLUSTERED 
(
	[id_histo_cuota_linea_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getTutorEstadoDeuda]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_getTutorEstadoDeuda]( @id_curso_matricula INT, @id_tutor INT ) RETURNS TABLE AS RETURN (

	SELECT 
		hc.id_persona as id_tutor,
		pt.dni,
		pt.foto,
		pt.nombre + ' ' + pt.apellido1 + ' ' + ISNULL(pt.apellido2,'') as nombre_tutor,
		pt.tel,
		pt.tel2,
		pt.email,
		dbo.codigo_as_char(t.num_tutor) num_tutor,
		(SELECT COUNT(DISTINCT ac2.id_alumno) 
			FROM alumno_clase ac2 
				JOIN alumno a2 ON a2.id_alumno = ac2.id_alumno 
			WHERE a2.id_tutor = hc.id_persona 
				AND ac2.id_curso_matricula = @id_curso_matricula 
				AND ac2.activo = 1
				AND a2.activo = 1
		) as hijos_a_cargo,
		ISNULL(cp.tarifa, CASE WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tar.qtt_tarifa_socio,ISNULL(tar.qtt_tarifa,0)) ELSE ISNULL(tar.qtt_tarifa,0) END) qtt_tarifa,
		ISNULL(pagos.total_pagado, 0) qtt_pagada,
		ISNULL(cp.tarifa, CASE WHEN dbo.f_is_partner(hc.id_persona, 1) = 1 THEN ISNULL(tar.qtt_tarifa_socio,ISNULL(tar.qtt_tarifa,0)) ELSE ISNULL(tar.qtt_tarifa,0) END) - ISNULL(pagos.total_pagado, 0) as qtt_pendiente,
		pagos.fecha_pago
	FROM histo_cuotas hc
		JOIN tutor t ON t.id_tutor = hc.id_persona 
		JOIN persona pt ON pt.id_persona = t.id_tutor
		LEFT JOIN tarifa tar ON tar.id_tarifa = hc.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = hc.id_cuota_personalizada
		LEFT JOIN (
			SELECT hcla.id_histo_cuota
				, MAX(fecha_pago) fecha_pago
				, SUM(ISNULL(hcla.qtt_pagada, 0)) as total_pagado
			FROM histo_cuotas_linea_alumno hcla
			GROUP BY hcla.id_histo_cuota
		) pagos ON pagos.id_histo_cuota = hc.id_histo_cuota
	WHERE (hc.id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
		AND (hc.id_persona = @id_tutor OR 0 = @id_tutor)
		AND hc.id_tipopersona = 2 
		AND hc.activo = 1
		AND (SELECT COUNT(DISTINCT ac2.id_alumno) 
			FROM alumno_clase ac2 
				JOIN alumno a2 ON a2.id_alumno = ac2.id_alumno 
			WHERE a2.id_tutor = hc.id_persona 
				AND ac2.id_curso_matricula = @id_curso_matricula 
				AND ac2.activo = 1
				AND a2.activo = 1
		) > 0
)

GO
/****** Object:  Table [dbo].[histo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[histo_gasto](
	[id_histo_gasto] [int] IDENTITY(1,1) NOT NULL,
	[id_tipogasto] [int] NOT NULL,
	[id_tipo_concepto_gasto] [int] NOT NULL,
	[descripcion] [nvarchar](max) NULL,
	[cantidad] [money] NOT NULL,
	[id_histo_prevision] [int] NULL,
	[adjunto] [nvarchar](max) NULL,
	[fecha] [datetime] NOT NULL,
	[fecha_insercion] [datetime] NOT NULL,
	[activo] [int] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__Histo_gasto] PRIMARY KEY CLUSTERED 
(
	[id_histo_gasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[tipo_concepto_gasto]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[tipo_concepto_gasto](
	[id_tipo_concepto_gasto] [int] IDENTITY(1,1) NOT NULL,
	[id_tipogasto] [int] NOT NULL,
	[concepto] [nvarchar](150) NULL,
	[incluir_en_prevision] [tinyint] NOT NULL,
	[incluir_en_histogasto] [tinyint] NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__tipo_concepto_gasto] PRIMARY KEY CLUSTERED 
(
	[id_tipo_concepto_gasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_histo_deuda]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE FUNCTION [dbo].[f_histo_deuda](
    @id_tipo_periodo		INT
	, @id_curso_matricula	INT
	, @anyo					INT
	, @group_reference		INT
)
RETURNS TABLE
AS RETURN(
	SELECT 
		CASE WHEN @group_reference = 1 THEN deuda.nombre_tutor ELSE '--' END nombre_completo
		, CASE WHEN @group_reference = 1 THEN deuda.dni ELSE '--' END dni
		, CASE WHEN @group_reference = 1 THEN deuda.tel ELSE '--' END tel
		, CASE WHEN @group_reference = 1 THEN deuda.tel2 ELSE '--' END tel2
		, 'CUOTA_DE_ALUMNO' concepto
		, SUM(deuda.qtt_tarifa) qtt_tarifa
		, SUM(deuda.qtt_pagada) qtt_pagada
		, SUM(deuda.qtt_pendiente) qtt_pendiente
	FROM dbo.f_getTutorEstadoDeuda(@id_curso_matricula,0) deuda
	WHERE @id_tipo_periodo = 1
		AND deuda.qtt_pendiente > 0
	GROUP BY 
		CASE WHEN @group_reference = 1 THEN deuda.nombre_tutor ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.dni ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.tel ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.tel2 ELSE '--' END
	
	UNION ALL

	SELECT 
		CASE WHEN @group_reference = 1 THEN TRIM(deuda.nombre_socio) ELSE '--' END nombre_completo
		, CASE WHEN @group_reference = 1 THEN deuda.dni ELSE '--' END dni
		, CASE WHEN @group_reference = 1 THEN deuda.tel ELSE '--' END tel
		, CASE WHEN @group_reference = 1 THEN deuda.tel2 ELSE '--' END tel2
		, 'CUOTA_DE_SOCIO' concepto
		, SUM(qtt_tarifa) qtt_tarifa
		, SUM(qtt_pagada) qtt_pagada
		, SUM(qtt_pendiente) qtt_pendiente
	FROM dbo.f_getSocioEstadoDeuda(@anyo,0) deuda
	WHERE @id_tipo_periodo = 2
		AND deuda.qtt_pendiente > 0
	GROUP BY 
		CASE WHEN @group_reference = 1 THEN TRIM(deuda.nombre_socio) ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.dni ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.tel ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.tel2 ELSE '--' END

	UNION ALL

	SELECT 
		CASE WHEN @group_reference = 1 THEN TRIM(deuda.nombre_asegurado) ELSE '--' END nombre_completo
		, CASE WHEN @group_reference = 1 THEN deuda.dni ELSE '--' END dni
		, CASE WHEN @group_reference = 1 THEN deuda.tel ELSE '--' END tel
		, CASE WHEN @group_reference = 1 THEN deuda.tel2 ELSE '--' END tel2
		, 'CUOTA_DE_ASEGURADO' concepto
		, SUM(qtt_tarifa) qtt_tarifa
		, SUM(qtt_pagada) qtt_pagada
		, SUM(qtt_pendiente) qtt_pendiente
	FROM dbo.f_getAseguradoEstadoDeuda(@anyo,0) deuda
	WHERE @id_tipo_periodo = 3
		AND deuda.qtt_pendiente > 0
	GROUP BY 
		CASE WHEN @group_reference = 1 THEN TRIM(deuda.nombre_asegurado) ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.dni ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.tel ELSE '--' END
		, CASE WHEN @group_reference = 1 THEN deuda.tel2 ELSE '--' END

	UNION ALL

	SELECT 
		CASE WHEN @group_reference = 1 THEN 
			CASE WHEN hp.id_persona IS NOT NULL THEN  
				TRIM(persona.nombre) + ' ' + TRIM(persona.apellido1) + (CASE WHEN persona.apellido2 IS NULL or persona.apellido2 = '' THEN '' ELSE ' ' + TRIM(persona.apellido2) END)
			ELSE 
				hp.nombre
			END 
		  ELSE '--' END nombre_completo
		, CASE WHEN @group_reference = 1 THEN persona.dni ELSE '--' END dni
		, CASE WHEN @group_reference = 1 THEN persona.tel ELSE '--' END tel
		, CASE WHEN @group_reference = 1 THEN persona.tel2 ELSE '--' END tel2
		, CASE WHEN @group_reference = 1 THEN tcg.concepto ELSE '--' END concepto
		, SUM(ISNULL(hp.qtt_pagar,0)) tarifa
		, SUM(ISNULL(histo_gasto.qtt_pagada,0)) qtt_pagada
		, SUM(CASE WHEN ISNULL(hp.qtt_pagar,0) - ISNULL(histo_gasto.qtt_pagada, 0) > 0 THEN ISNULL(hp.qtt_pagar,0) - ISNULL(histo_gasto.qtt_pagada, 0) ELSE 0 END) qtt_pendiente
	FROM histo_prevision hp
		JOIN tipo_concepto_gasto tcg ON tcg.id_tipo_concepto_gasto = hp.id_tipo_concepto_gasto
		LEFT JOIN (
			SELECT 
				id_histo_prevision
				, SUM(cantidad) qtt_pagada
			FROM histo_gasto
			WHERE id_histo_prevision IS NOT NULL
			GROUP BY id_histo_prevision
		) histo_gasto ON histo_gasto.id_histo_prevision = hp.id_histo_prevision
		LEFT JOIN persona ON persona.id_persona = hp.id_persona
	WHERE hp.anyo_fin <= @anyo
		AND @id_tipo_periodo = 4
        AND ISNULL(hp.qtt_pagar,0) - ISNULL(histo_gasto.qtt_pagada, 0) > 0
	GROUP BY 
		CASE WHEN @group_reference = 1 THEN 
			CASE WHEN hp.id_persona IS NOT NULL THEN  
				TRIM(persona.nombre) + ' ' + TRIM(persona.apellido1) + (CASE WHEN persona.apellido2 IS NULL or persona.apellido2 = '' THEN '' ELSE ' ' + TRIM(persona.apellido2) END)
			ELSE 
				hp.nombre
			END 
		  ELSE '--' END 
		, CASE WHEN @group_reference = 1 THEN persona.dni ELSE '--' END 
		, CASE WHEN @group_reference = 1 THEN persona.tel ELSE '--' END 
		, CASE WHEN @group_reference = 1 THEN persona.tel2 ELSE '--' END 
		, CASE WHEN @group_reference = 1 THEN tcg.concepto ELSE '--' END 
	HAVING SUM(CASE WHEN ISNULL(hp.qtt_pagar,0) - ISNULL(histo_gasto.qtt_pagada, 0) > 0 THEN ISNULL(hp.qtt_pagar,0) - ISNULL(histo_gasto.qtt_pagada, 0) ELSE 0 END) > 0
)
GO
/****** Object:  Table [dbo].[evaluacion]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[evaluacion](
	[id_evaluacion] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NULL,
	[codigo] [nvarchar](150) NULL,
	[fecha_ini] [datetime] NULL,
	[fecha_fin] [datetime] NULL,
	[peso] [decimal](5, 2) NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__evaluacion] PRIMARY KEY CLUSTERED 
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_codigo_eval] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getEvalsFinalMarks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE function [dbo].[f_getEvalsFinalMarks](@id_curso_matricula int,@id_evaluacion int, @id_clase int, @id_materia int, @id_tema int, @id_alumno int) returns table as return(
	WITH MateriasFinalMarks AS (
        SELECT * 
        FROM [dbo].[f_getMateriasFinalMarks](
            @id_curso_matricula, 
            @id_evaluacion, 
            @id_clase, 
            @id_materia, 
            @id_tema, 
            @id_alumno
        )
    )
	SELECT
		evaluacion.id_curso_matricula
		, evaluacion.id_evaluacion
		, nota.id_clase
		, evaluacion.codigo 
		, evaluacion.peso
		, nota.id_alumno
		, MIN(nota.codigo_clase) codigo_clase
		, MIN(nota.codigo_clase_horario) codigo_clase_horario
		, MAX(ISNULL(evaluacion.peso,0)) config_eval_peso
		, CAST(AVG(ISNULL(nota.nota_materia_peso_seguimiento,0)) AS DECIMAL(5,2)) nota_eval_avg
		, CAST(SUM(ISNULL(nota.nota_materia_peso_seguimiento_peso,0)) AS DECIMAL(5,2)) nota_eval
		, CAST(SUM(ISNULL(nota.nota_materia_peso_seguimiento_peso,0)) * evaluacion.peso / 100 AS DECIMAL(5,2)) nota_eval_peso
		, SUM(ISNULL(nota.ausencias,0)) ausencias
		, SUM(ISNULL(nota.retrasos,0)) retrasos
		, SUM(ISNULL(nota.infracciones,0)) infracciones
		, MAX(no_nota_minima) no_nota_minima
	from evaluacion
		JOIN MateriasFinalMarks nota ON nota.id_curso_matricula = evaluacion.id_curso_matricula
			AND nota.id_evaluacion = evaluacion.id_evaluacion
			AND (nota.id_clase = @id_clase OR 0 = @id_clase)
			AND (nota.id_materia = @id_materia OR 0 = @id_materia)
			AND (nota.id_alumno = @id_alumno OR 0 = @id_alumno)
	WHERE (evaluacion.id_curso_matricula = @id_curso_matricula OR @id_curso_matricula = 0)
		AND (evaluacion.id_evaluacion = @id_evaluacion OR @id_evaluacion = 0)
		AND evaluacion.activo = 1
	GROUP BY evaluacion.id_curso_matricula 
		, evaluacion.id_evaluacion
		, nota.id_clase
		, evaluacion.codigo
		, evaluacion.peso
		, nota.id_alumno
)
GO
/****** Object:  Table [dbo].[renovacion_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[renovacion_asegurado](
	[id_renovacion_asegurado] [int] IDENTITY(1,1) NOT NULL,
	[id_asegurado] [int] NOT NULL,
	[fecha_renovacion] [date] NOT NULL,
	[fecha_exped] [date] NULL,
	[fecha_expire] [date] NULL,
	[observaciones] [nvarchar](max) NULL,
	[activo] [int] NOT NULL,
	[acuerdo_legal] [nvarchar](75) NULL,
	[firebase_tpn_sent] [tinyint] NOT NULL,
	[firebase_tpn_date_sent] [date] NULL,
	[firebase_tpn_recived_sent] [tinyint] NOT NULL,
	[firebase_tpn_recived_date_sent] [date] NULL,
	[email_expire_sent] [tinyint] NOT NULL,
	[email_expire_date_sent] [date] NULL,
	[email_card_recived_sent] [tinyint] NOT NULL,
	[email_card_recived_date_sent] [datetime] NULL,
	[adjunto] [nvarchar](75) NULL,
	[id_erp_from_out] [int] NULL,
	[whatsapp_expire_inserted] [tinyint] NOT NULL,
	[whatsapp_card_inserted] [tinyint] NOT NULL,
	[email_expire_inserted] [tinyint] NOT NULL,
	[email_card_inserted] [tinyint] NOT NULL,
	[push_expire_inserted] [tinyint] NOT NULL,
	[push_card_inserted] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__renovacion_asegurado] PRIMARY KEY CLUSTERED 
(
	[id_renovacion_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[curso_matricula](
	[id_curso_matricula] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NOT NULL,
	[fecha_ini] [date] NOT NULL,
	[fecha_fin] [date] NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
	[cerrar_curso] [tinyint] NOT NULL,
 CONSTRAINT [PK_curso_matricula] PRIMARY KEY CLUSTERED 
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [u_codigo] UNIQUE NONCLUSTERED 
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[abono_profesor]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[abono_profesor](
	[id_abono_profesor] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[id_profesor] [int] NOT NULL,
	[mes_abono] [int] NOT NULL,
	[fecha_abono] [datetime] NOT NULL,
	[qtt_abono] [money] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__abono_profesor] PRIMARY KEY CLUSTERED 
(
	[id_abono_profesor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_curso_profe_mes] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC,
	[id_profesor] ASC,
	[mes_abono] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_histo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE FUNCTION [dbo].[f_histo_gasto](
    @group_concepto VARCHAR(10)
	, @group_desc VARCHAR(10)
	, @id_tipo_periodo INT
	, @group_tipogasto VARCHAR(10)
	, @id_tipogasto INT
	, @id_tipo_concepto_gasto INT
	, @fecha_ini VARCHAR(35)
	, @fecha_fin VARCHAR(35)
	, @include_alumnos VARCHAR(10)
	, @include_profesores VARCHAR(10)
	, @include_socios VARCHAR(10)
	, @include_asegurados VARCHAR(10)
	, @group_reference VARCHAR(10)
	, @inc_previsiones VARCHAR(10)
)
RETURNS TABLE
AS RETURN(
	SELECT concepto, descripcion, fecha, tipogasto, SUM(ISNULL(cantidad,0)) cantidad, referencia
    FROM ( 
		SELECT 
		CASE WHEN @group_concepto = 'true' THEN concepto ELSE '-' END concepto
		, CASE WHEN @group_desc = 'true' THEN descripcion ELSE '-' END descripcion
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(Histo_gasto.id_histo_gasto AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha) < 10 THEN '0'+CAST(MONTH(fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4))  ELSE CAST(MONTH(fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha) AS VARCHAR(4)) END fecha
		, CASE WHEN @group_tipogasto = 'true' THEN CASE histo_gasto.id_tipogasto WHEN 2 THEN 'INGRESO' WHEN 3 THEN 'GASTO' END ELSE '-' END tipogasto
		, SUM(CASE WHEN histo_gasto.id_tipogasto = 2 THEN ISNULL(cantidad,0) ELSE -1 * ISNULL(cantidad,0) END) cantidad
		, CASE WHEN @group_reference = 'true' THEN CAST(YEAR(histo_gasto.fecha) AS CHAR(4)) ELSE '-' END referencia
		FROM Histo_gasto 
			JOIN tipo_concepto_gasto ON tipo_concepto_gasto.id_tipo_concepto_gasto = histo_gasto.id_tipo_concepto_gasto
		WHERE (histo_gasto.id_tipogasto = @id_tipogasto OR @id_tipogasto = 0) 
			AND (@id_tipo_concepto_gasto=0 OR @id_tipo_concepto_gasto =Histo_gasto.id_tipo_concepto_gasto) 
			AND @id_tipogasto != -1
			AND histo_gasto.activo = 1
			AND histo_gasto.fecha BETWEEN @fecha_ini + ' 00:00:00' AND @fecha_fin + ' 23:59:59'
			AND histo_gasto.id_histo_prevision IS NULL
		GROUP BY CASE WHEN @group_concepto = 'true' THEN concepto ELSE '-' END
		, CASE WHEN @group_desc = 'true' THEN descripcion ELSE '-' END 
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(Histo_gasto.id_histo_gasto AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha) < 10 THEN '0'+CAST(DATEPART(WEEK,fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha) < 10 THEN '0' + CAST(MONTH(fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4))  ELSE CAST(MONTH(fecha) AS VARCHAR(2))+'/'+ CAST(YEAR(fecha) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha) AS VARCHAR(4)) END
		, CASE WHEN @group_tipogasto = 'true' THEN CASE histo_gasto.id_tipogasto WHEN 2 THEN 'INGRESO' WHEN 3 THEN 'GASTO' END ELSE '-' END
		, CASE WHEN @group_reference = 'true' THEN CAST(YEAR(histo_gasto.fecha) AS CHAR(4)) ELSE '-' END
		UNION ALL
		SELECT 
		CASE WHEN @group_concepto = 'true' THEN concepto ELSE '-' END concepto
		, CASE WHEN @group_desc = 'true' THEN descripcion ELSE '-' END descripcion
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(Histo_gasto.id_histo_gasto AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha) < 10 THEN '0'+CAST(MONTH(fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4))  ELSE CAST(MONTH(fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha) AS VARCHAR(4)) END fecha
		, CASE WHEN @group_tipogasto = 'true' THEN CASE histo_gasto.id_tipogasto WHEN 2 THEN 'INGRESO' WHEN 3 THEN 'GASTO' END ELSE '-' END tipogasto
		, SUM(CASE WHEN histo_gasto.id_tipogasto = 2 THEN ISNULL(cantidad,0) ELSE -1 * ISNULL(cantidad,0) END) cantidad
		, CASE WHEN @group_reference = 'true' THEN CAST(YEAR(histo_gasto.fecha) AS CHAR(4)) ELSE '-' END referencia
		FROM Histo_gasto 
			JOIN tipo_concepto_gasto ON tipo_concepto_gasto.id_tipo_concepto_gasto = histo_gasto.id_tipo_concepto_gasto
		WHERE (histo_gasto.id_tipogasto = @id_tipogasto OR @id_tipogasto = 0) 
			AND @id_tipogasto != -1
			AND histo_gasto.activo = 1
			AND histo_gasto.fecha BETWEEN @fecha_ini + ' 00:00:00' AND @fecha_fin + ' 23:59:59'
			AND histo_gasto.id_histo_prevision IS NOT NULL
			AND (@inc_previsiones = 'true')
		GROUP BY CASE WHEN @group_concepto = 'true' THEN concepto ELSE '-' END
		, CASE WHEN @group_desc = 'true' THEN descripcion ELSE '-' END 
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(Histo_gasto.id_histo_gasto AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha) < 10 THEN '0'+CAST(DATEPART(WEEK,fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha) < 10 THEN '0' + CAST(MONTH(fecha) AS VARCHAR(2))+'/'+CAST(YEAR(fecha) AS VARCHAR(4))  ELSE CAST(MONTH(fecha) AS VARCHAR(2))+'/'+ CAST(YEAR(fecha) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha) AS VARCHAR(4)) END
		, CASE WHEN @group_tipogasto = 'true' THEN CASE histo_gasto.id_tipogasto WHEN 2 THEN 'INGRESO' WHEN 3 THEN 'GASTO' END ELSE '-' END
		, CASE WHEN @group_reference = 'true' THEN CAST(YEAR(histo_gasto.fecha) AS CHAR(4)) ELSE '-' END
		UNION ALL
		SELECT
		CASE WHEN @group_concepto = 'true' THEN 'CUOTA_DE_ALUMNO' ELSE '-' END concepto
		, CASE WHEN @group_desc = 'true' THEN 'CUOTA_DE_ALUMNO' ELSE '-' END descripcion
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(hcla.id_histo_cuota_linea_alumno AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_pago,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_pago,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_pago) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_pago) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_pago) < 10 THEN '0'+CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_pago) AS VARCHAR(4)) END fecha
		, CASE WHEN @group_tipogasto = 'true' THEN 'INGRESO' ELSE '-' END tipogasto
		, SUM(ISNULL(qtt_pagada,0)) cantidad
		, CASE WHEN @group_reference = 'true' THEN curso_matricula.codigo ELSE '-' END referencia
		FROM histo_cuotas_linea_alumno hcla
			JOIN histo_cuotas hc ON hc.id_histo_cuota = hcla.id_histo_cuota
			JOIN curso_matricula ON curso_matricula.id_curso_matricula = hc.id_curso_matricula
		WHERE hcla.fecha_pago BETWEEN @fecha_ini + ' 00:00:00' AND @fecha_fin + ' 23:59:59'
			AND (@include_alumnos = 'true')
			AND @id_tipogasto != 3
		GROUP BY 
		CASE WHEN @id_tipo_periodo = 1 THEN CAST(hcla.id_histo_cuota_linea_alumno AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_pago,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_pago,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_pago) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_pago) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_pago) < 10 THEN '0'+CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
		, CASE WHEN @group_reference = 'true' THEN curso_matricula.codigo ELSE '-' END
		UNION ALL
		SELECT
		CASE WHEN @group_concepto = 'true' THEN 'ABONO_A_PROFESOR' ELSE '-' END concepto
		, CASE WHEN @group_desc = 'true' THEN 'ABONO_A_PROFESOR' ELSE '-' END descripcion
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(abono_profesor.id_abono_profesor AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_abono,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_abono,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_abono) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_abono) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_abono) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_abono) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_abono) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_abono) < 10 THEN '0'+CAST(MONTH(fecha_abono) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_abono) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_abono) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_abono) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_abono) AS VARCHAR(4)) END fecha
		, CASE WHEN @group_tipogasto = 'true' THEN UPPER('GASTO') ELSE '-' END tipogasto
		, -1 * SUM(ISNULL(qtt_abono,0)) cantidad
		, CASE WHEN @group_reference = 'true' THEN curso_matricula.codigo ELSE '-' END referencia
		FROM abono_profesor
			JOIN curso_matricula ON curso_matricula.id_curso_matricula = abono_profesor.id_curso_matricula
		WHERE abono_profesor.fecha_abono BETWEEN @fecha_ini + ' 00:00:00' AND @fecha_fin + ' 23:59:59'
			AND (@include_profesores = 'true')
			AND @id_tipogasto != 2
		GROUP BY 
		CASE WHEN @id_tipo_periodo = 1 THEN CAST(abono_profesor.id_abono_profesor AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_abono,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_abono,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_abono) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_abono) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_abono) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_abono) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_abono) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_abono) < 10 THEN '0'+CAST(MONTH(fecha_abono) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_abono) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_abono) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_abono) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_abono) AS VARCHAR(4)) END
		, CASE WHEN @group_reference = 'true' THEN curso_matricula.codigo ELSE '-' END
		UNION ALL 
		SELECT
		CASE WHEN @group_concepto = 'true' THEN 'CUOTA_DE_SOCIO' ELSE '-' END concepto
		, CASE WHEN @group_desc = 'true' THEN 'CUOTA_DE_SOCIO' ELSE '-' END descripcion
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(hcls.id_histo_cuota_linea_socio AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_pago,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_pago,103)
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_pago) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_pago) < 10 THEN '0'+CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_pago) AS VARCHAR(4)) END fecha
		, CASE WHEN @group_tipogasto = 'true' THEN 'INGRESO' ELSE '-' END tipogasto
		, SUM(ISNULL(qtt_pagada,0)) cantidad
		, CASE WHEN @group_reference = 'true' THEN CAST(hc.anyo AS VARCHAR(4)) ELSE '-' END referencia
		FROM histo_cuotas_linea_socio hcls
			JOIN histo_cuotas hc ON hc.id_histo_cuota = hcls.id_histo_cuota
		WHERE hcls.fecha_pago BETWEEN @fecha_ini + ' 00:00:00' AND @fecha_fin + ' 23:59:59'
			AND (@include_socios = 'true')
			AND @id_tipogasto != 3
		GROUP BY
		CASE WHEN @id_tipo_periodo = 1 THEN CAST(hcls.id_histo_cuota_linea_socio AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_pago,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_pago,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_pago) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_pago) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_pago) < 10 THEN '0'+CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
		, CASE WHEN @group_reference = 'true' THEN CAST(hc.anyo AS VARCHAR(4)) ELSE '-' END
		UNION ALL 
		SELECT
		CASE WHEN @group_concepto = 'true' THEN 'CUOTA_DE_ASEGURADO' ELSE '-' END concepto
		, CASE WHEN @group_desc = 'true' THEN 'CUOTA_DE_ASEGURADO' ELSE '-' END descripcion
		, CASE WHEN @id_tipo_periodo = 1 THEN CAST(hclas.id_histo_cuota_linea_asegurado AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_pago,103)
				WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_pago,103) 
				WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_pago) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_pago) AS VARCHAR(4))  END
				WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_pago) < 10 THEN '0'+CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
				WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_pago) AS VARCHAR(4)) END fecha
		, CASE WHEN @group_tipogasto = 'true' THEN 'INGRESO' ELSE '-' END tipogasto
		, SUM(CASE WHEN ISNULL(qtt_pagada,0) = 0 THEN 0 ELSE (CASE WHEN asegurado.id_origen_seguro = 1 THEN tarifa.qtt_tarifa ELSE dbo.f_getBeneficioOfMultiYearRenovation(ra.id_renovacion_asegurado) END) END) cantidad
		, CASE WHEN @group_reference = 'true' THEN CAST(YEAR(ra.fecha_renovacion) AS VARCHAR(4)) ELSE '-' END referencia
		FROM histo_cuotas_linea_asegurado hclas
			JOIN histo_cuotas hc ON hc.id_histo_cuota = hclas.id_histo_cuota 
			JOIN renovacion_asegurado ra ON ra.id_renovacion_asegurado = hc.id_renovacion_asegurado 
			JOIN asegurado ON asegurado.id_asegurado = ra.id_asegurado
			LEFT JOIN tarifa ON tarifa.id_tarifa = hc.id_tarifa
				AND hc.id_tipopersona = 5
		WHERE hclas.fecha_pago BETWEEN @fecha_ini + ' 00:00:00' AND @fecha_fin + ' 23:59:59'
			AND (@include_asegurados = 'true')
			AND @id_tipogasto != 3
		GROUP BY
		CASE WHEN @id_tipo_periodo = 1 THEN CAST(hclas.id_histo_cuota_linea_asegurado AS varchar(25)) + ' - ' + CONVERT(VARCHAR(10),fecha_pago,103)
			WHEN @id_tipo_periodo = 2 THEN CONVERT(VARCHAR(10),fecha_pago,103) 
			WHEN @id_tipo_periodo = 3 THEN CASE WHEN DATEPART(WEEK,fecha_pago) < 10 THEN '0' + CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) ELSE CAST(DATEPART(WEEK,fecha_pago) AS VARCHAR(2)) + '/' + CAST(YEAR(fecha_pago) AS VARCHAR(4))  END
			WHEN @id_tipo_periodo = 4 THEN CASE WHEN MONTH(fecha_pago) < 10 THEN '0'+CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4))  ELSE CAST(MONTH(fecha_pago) AS VARCHAR(2))+'/'+CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
			WHEN @id_tipo_periodo = 5 THEN CAST(YEAR(fecha_pago) AS VARCHAR(4)) END
		, CASE WHEN @group_reference = 'true' THEN CAST(YEAR(ra.fecha_renovacion) AS VARCHAR(4)) ELSE '-' END
	) t GROUP BY concepto, descripcion, fecha, tipogasto, referencia
)
GO
/****** Object:  UserDefinedFunction [dbo].[f_getDateWeekends]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE FUNCTION [dbo].[f_getDateWeekends](
    @CURSO VARCHAR(200)
)
RETURNS TABLE
AS RETURN(

	SELECT * FROM Curso_Matricula WHERE codigo = @CURSO


)
GO
/****** Object:  View [dbo].[v_pivot_ing_gast_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE view [dbo].[v_pivot_ing_gast_current_year] as (
	SELECT TOP (2) WITH TIES
		ISNULL([1],0) ENE, ISNULL([2],0) FEB, ISNULL([3],0) MAR, ISNULL([4],0) ABR
		, ISNULL([5],0) MAY, ISNULL([6],0) JUN, ISNULL([7],0) JUL, ISNULL([8],0) AGO
		, ISNULL([9],0) SEP, ISNULL([10],0) OCT, ISNULL([11],0) NOV, ISNULL([12],0) DIC
		, tipogasto
	FROM (
		SELECT tipogasto, CAST(LEFT(fecha, 2) AS INT) mes, SUM(ABS(ISNULL(cantidad, 0))) cantidad
		FROM dbo.f_histo_gasto(
			  'false'                                                   -- @group_concepto
			, 'false'                                                   -- @group_desc
			, 4                                                         -- @id_tipo_periodo (MM/YYYY)
			, 'true'                                                    -- @group_tipogasto
			, 0                                                         -- @id_tipogasto (INGRESO + GASTO)
			, 0                                                         -- @id_tipo_concepto_gasto (todos)
			, CAST(YEAR(GETDATE()) AS VARCHAR(4)) + '0101'				-- @fecha_ini
			, CAST(YEAR(GETDATE()) AS VARCHAR(4)) + '1231'				-- @fecha_fin
			, 'true'                                                    -- @include_alumnos
			, 'true'                                                    -- @include_profesores
			, 'true'                                                    -- @include_socios
			, 'true'                                                    -- @include_asegurados
			, 'false'                                                   -- @group_reference
			, 'false'                                                   -- @inc_previsiones
		)
		GROUP BY tipogasto, CAST(LEFT(fecha, 2) AS INT)
	) AS tabla
	PIVOT (
		SUM(cantidad)
		FOR mes IN ([1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12])
	) AS PivotTable
	ORDER BY CASE tipogasto WHEN 'INGRESO' THEN 1 WHEN 'GASTO' THEN 2 ELSE 3 END
)
GO
/****** Object:  View [dbo].[v_pivot_ing_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE view [dbo].[v_pivot_ing_current_year] as (
	SELECT ISNULL([1],0) ENE, ISNULL([2],0) FEB, ISNULL([3],0) MAR, ISNULL([4],0) ABR
		, ISNULL([5],0) MAY, ISNULL([6],0) JUN, ISNULL([7],0) JUL, ISNULL([8],0) AGO
		, ISNULL([9],0) SEP, ISNULL([10],0) OCT, ISNULL([11],0) NOV, ISNULL([12],0) DIC
	FROM (
		SELECT CAST(LEFT(fecha, 2) AS INT) mes, SUM(ISNULL(cantidad, 0)) cantidad
		FROM dbo.f_histo_gasto(
			  'false'                                                   -- @group_concepto
			, 'false'                                                   -- @group_desc
			, 4                                                         -- @id_tipo_periodo (MM/YYYY)
			, 'false'                                                   -- @group_tipogasto
			, 2                                                         -- @id_tipogasto (INGRESO)
			, 0                                                         -- @id_tipo_concepto_gasto (todos)
			, CAST(YEAR(GETDATE()) AS VARCHAR(4)) + '0101'				-- @fecha_ini
			, CAST(YEAR(GETDATE()) AS VARCHAR(4)) + '1231'				-- @fecha_fin
			, 'true'                                                    -- @include_alumnos
			, 'false'                                                   -- @include_profesores
			, 'true'                                                    -- @include_socios
			, 'true'                                                    -- @include_asegurados
			, 'false'                                                   -- @group_reference
			, 'false'                                                   -- @inc_previsiones
		)
		GROUP BY CAST(LEFT(fecha, 2) AS INT)
	) AS tabla
	PIVOT (
		SUM(cantidad)
		FOR mes IN ([1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12])
	) AS PivotTable
)
GO
/****** Object:  View [dbo].[v_pivot_gast_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE view [dbo].[v_pivot_gast_current_year] as (
	SELECT ISNULL([1],0) ENE, ISNULL([2],0) FEB, ISNULL([3],0) MAR, ISNULL([4],0) ABR
		, ISNULL([5],0) MAY, ISNULL([6],0) JUN, ISNULL([7],0) JUL, ISNULL([8],0) AGO
		, ISNULL([9],0) SEP, ISNULL([10],0) OCT, ISNULL([11],0) NOV, ISNULL([12],0) DIC
	FROM (
		SELECT CAST(LEFT(fecha, 2) AS INT) mes, -1 * SUM(ISNULL(cantidad, 0)) cantidad
		FROM dbo.f_histo_gasto(
			  'false'                                                   -- @group_concepto
			, 'false'                                                   -- @group_desc
			, 4                                                         -- @id_tipo_periodo (MM/YYYY)
			, 'false'                                                   -- @group_tipogasto
			, 3                                                         -- @id_tipogasto (GASTO)
			, 0                                                         -- @id_tipo_concepto_gasto (todos)
			, CAST(YEAR(GETDATE()) AS VARCHAR(4)) + '0101'				-- @fecha_ini
			, CAST(YEAR(GETDATE()) AS VARCHAR(4)) + '1231'				-- @fecha_fin
			, 'false'                                                   -- @include_alumnos
			, 'true'                                                    -- @include_profesores
			, 'false'                                                   -- @include_socios
			, 'false'                                                   -- @include_asegurados
			, 'false'                                                   -- @group_reference
			, 'false'                                                   -- @inc_previsiones
		)
		GROUP BY CAST(LEFT(fecha, 2) AS INT)
	) AS tabla
	PIVOT (
		SUM(cantidad)
		FOR mes IN ([1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12])
	) AS PivotTable
)
GO
/****** Object:  View [dbo].[v_pivot_balance_ing_gast_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
create view [dbo].[v_pivot_balance_ing_gast_current_year] as (
	SELECT 
		i.ENE - g.ENE ENE
		, i.FEB - g.FEB FEB
		, i.MAR - g.MAR MAR
		, i.ABR - g.ABR ABR
		, i.MAY - g.MAY MAY
		, i.JUN - g.JUN JUN
		, i.JUL - g.JUL JUL
		, i.AGO - g.AGO AGO
		, i.SEP - g.SEP SEP
		, i.OCT - g.OCT OCT
		, i.NOV - g.NOV NOV
		, i.DIC - g.DIC DIC
	FROM v_pivot_ing_current_year i, v_pivot_gast_current_year g
)



GO
/****** Object:  View [dbo].[v_ing_alumno_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE view [dbo].[v_ing_alumno_current_year] as (
	SELECT 
	SUM(ISNULL(ha.qtt_pagada,0)) pagado
	, SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END) - sum(isnull(ha.qtt_pagada,0)) Pendiente
	, SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END) total
    FROM histo_cuotas h
        LEFT JOIN tarifa ON tarifa.id_tarifa = h.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON h.id_cuota_personalizada = cp.id_cuota_personalizada
        LEFT JOIN (
			SELECT id_histo_cuota, SUM(ISNULL(qtt_pagada,0)) qtt_pagada
			FROM histo_cuotas_linea_alumno
			GROUP BY id_histo_cuota
		) ha ON ha.id_histo_cuota = h.id_histo_cuota
    WHERE h.id_curso_matricula = (SELECT id_curso_matricula FROM curso_matricula WHERE CAST(GETDATE() AS DATE) BETWEEN fecha_ini AND fecha_fin)
)
GO
/****** Object:  View [dbo].[v_percent_ing_alumno_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE view [dbo].[v_percent_ing_alumno_current_year] as (
	SELECT 
		CASE WHEN dbo.div(SUM(ISNULL(ha.qtt_pagada,0)),SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END)) <= 0 
		THEN 0 ELSE dbo.div(SUM(ISNULL(ha.qtt_pagada,0)),SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END)) * 100 END percent_pagado
		, case when (100 - CASE WHEN dbo.div(SUM(ISNULL(ha.qtt_pagada,0)),SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END)) <= 0 
		THEN 0 ELSE dbo.div(SUM(ISNULL(ha.qtt_pagada,0)),SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END)) * 100 END) <= 0 THEN 0 ELSE 
		(100 - CASE WHEN dbo.div(SUM(ISNULL(ha.qtt_pagada,0)),SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END)) <= 0 
		THEN 0 ELSE dbo.div(SUM(ISNULL(ha.qtt_pagada,0)),SUM(CASE WHEN dbo.f_is_partner(h.id_persona,1) = 1 THEN ISNULL(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa_socio,tarifa.qtt_tarifa)),0) ELSE ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)) END)) * 100 END)
		END percent_pendiente
    FROM histo_cuotas h
		LEFT JOIN tarifa ON tarifa.id_tarifa = h.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = h.id_cuota_personalizada 
		LEFT JOIN (
			SELECT id_histo_cuota, SUM(ISNULL(qtt_pagada,0)) qtt_pagada
			FROM histo_cuotas_linea_alumno
			GROUP BY id_histo_cuota
		) ha ON ha.id_histo_cuota = h.id_histo_cuota
    WHERE h.id_curso_matricula = (SELECT id_curso_matricula FROM curso_matricula WHERE CAST(GETDATE() AS DATE) BETWEEN fecha_ini AND fecha_fin)
)
GO
/****** Object:  View [dbo].[v_ing_socio_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE view [dbo].[v_ing_socio_current_year] as (
	SELECT 
	SUM(ISNULL(hs.qtt_pagada,0)) pagado
	, CASE WHEN SUM(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0)))-SUM(ISNULL(hs.qtt_pagada,0)) <= 0 
		THEN 0 ELSE dbo.div(SUM(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0))),12) -SUM(ISNULL(hs.qtt_pagada,0)) END Pendiente
	, dbo.div(SUM(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0))),12) total
    FROM histo_cuotas h
		JOIN histo_cuotas_linea_socio hs ON h.id_histo_cuota = hs.id_histo_cuota
        LEFT JOIN tarifa ON tarifa.id_tarifa = h.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON h.id_cuota_personalizada = cp.id_cuota_personalizada  
    WHERE h.anyo = YEAR(GETDATE())
)
GO
/****** Object:  Table [dbo].[erp_from_out]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[erp_from_out](
	[id_erp_from_out] [int] IDENTITY(1,1) NOT NULL,
	[dni] [varchar](25) NULL,
	[nombre] [nvarchar](50) NULL,
	[apellido1] [nvarchar](150) NULL,
	[apellido2] [nvarchar](150) NULL,
	[apellidos] [nvarchar](200) NULL,
	[direccion] [nvarchar](200) NULL,
	[pueblo] [nvarchar](50) NULL,
	[cod_post] [varchar](25) NULL,
	[provincia] [nvarchar](50) NULL,
	[email] [varchar](50) NULL,
	[tel] [varchar](25) NULL,
	[tel2] [varchar](25) NULL,
	[fecha_nacimiento] [datetime] NULL,
	[sexo] [varchar](1) NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_parent] [int] NULL,
	[processed] [tinyint] NULL,
	[date_processed] [datetime] NULL,
	[action] [int] NOT NULL,
	[id_renovacion_asegurado] [int] NULL,
	[num_asegurado] [varchar](25) NULL,
	[fecha_exped] [date] NULL,
	[fecha_expire] [date] NULL,
	[id_renovacion_asegurado_familiar] [int] NULL,
	[id_renovacion_asegurado_i] [int] NULL,
	[id_renovacion_asegurado_familiar_i] [int] NULL,
	[id_entity] [nvarchar](75) NULL,
	[adjunto] [nvarchar](100) NULL,
	[managed] [tinyint] NOT NULL,
	[date_managed] [datetime] NOT NULL,
 CONSTRAINT [PK__erp_from__94DE59A76E57006D] PRIMARY KEY CLUSTERED 
(
	[id_erp_from_out] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[centro]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[centro](
	[id_centro] [int] IDENTITY(1,1) NOT NULL,
	[nombre_centro] [nvarchar](150) NOT NULL,
	[nombre_centro2] [nvarchar](150) NULL,
	[direccion] [nvarchar](250) NULL,
	[poblacion] [nvarchar](150) NULL,
	[cod_post] [nvarchar](50) NULL,
	[provincia] [nvarchar](150) NULL,
	[tel] [nvarchar](50) NULL,
	[fax] [nvarchar](50) NULL,
	[email] [nvarchar](150) NULL,
	[pass] [nvarchar](500) NULL,
	[logo] [nvarchar](500) NULL,
	[observaciones] [nvarchar](max) NULL,
	[id_usr_trans] [int] NULL,
	[tel_seguro] [nvarchar](25) NULL,
	[cuenta_bancaria] [nvarchar](75) NULL,
	[cuenta_bancaria_seguro] [nvarchar](75) NULL,
	[divisa] [varchar](3) NULL,
 CONSTRAINT [PK__centro__7197C04F1F141BEF] PRIMARY KEY CLUSTERED 
(
	[id_centro] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  View [dbo].[v_info_afiliado_card]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE VIEW [dbo].[v_info_afiliado_card] AS
SELECT
	renovacion_asegurado.id_asegurado
	, centro.nombre_centro + (CASE WHEN centro.nombre_centro2 IS NULL or nombre_centro2 = '' THEN '' ELSE ' ' + centro.nombre_centro2 END) nombre_centro
	, dbo.codigo_as_char(asegurado.num_asegurado) num_asegurado
	, TRIM(nombre) + ' ' + TRIM(apellido1) + (CASE WHEN apellido2 IS NULL or apellido2 = '' THEN '' ELSE ' ' + TRIM(apellido2) END) nombre_completo
	, CONVERT(VARCHAR(10),renovacion_asegurado.fecha_renovacion,103) fecha_renovacion
	, CONVERT(VARCHAR(10),renovacion_asegurado.fecha_expire,103) fecha_expire
	, 'https://' + ISNULL(renovacion_asegurado.bd_name,DB_NAME()) + '.likedimi.com' url_app
	, centro.direccion direccion_centro
	, centro.cod_post + ', ' + centro.poblacion + ', ' + centro.provincia poblacion_centro
	, centro.email email_centro
	, centro.tel tel_centro
	, centro.tel_seguro
	, centro.cuenta_bancaria_seguro
	, persona.dni num_doc
FROM (
    SELECT 
        ra.id_asegurado
		, MAX(erp_from_out.direccion) bd_name
        , MAX(ra.fecha_renovacion) fecha_renovacion
        , MAX(ra.fecha_expire) fecha_expire
    FROM renovacion_asegurado ra
		LEFT JOIN erp_from_out ON erp_from_out.id_erp_from_out = ra.id_erp_from_out
	WHERE ISNULL(ra.fecha_expire, GETDATE()-1) > GETDATE()
	GROUP BY id_asegurado
) AS renovacion_asegurado
	JOIN asegurado ON asegurado.id_asegurado = renovacion_asegurado.id_asegurado
	JOIN persona ON persona.id_persona = asegurado.id_asegurado
	JOIN centro ON 1=1
GO
/****** Object:  View [dbo].[v_percent_ing_socio_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE view [dbo].[v_percent_ing_socio_current_year] as (
	SELECT 
		dbo.div(SUM(ISNULL(hs.qtt_pagada,0)),dbo.div(SUM(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0))),12)) * 100 percent_pagado
		, CASE WHEN 100 - (dbo.div(SUM(ISNULL(hs.qtt_pagada,0)),dbo.div(SUM(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0))),12)) * 100) <= 0 THEN 0 ELSE 
		100 - (dbo.div(SUM(ISNULL(hs.qtt_pagada,0)),dbo.div(SUM(ISNULL(cp.tarifa,ISNULL(tarifa.qtt_tarifa,0))),12)) * 100) END percent_pendiente
    FROM histo_cuotas h
		LEFT JOIN tarifa ON tarifa.id_tarifa = h.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = h.id_cuota_personalizada 
		JOIN histo_cuotas_linea_socio hs ON h.id_histo_cuota = hs.id_histo_cuota
    WHERE h.anyo = YEAR(GETDATE())
)
GO
/****** Object:  View [dbo].[v_ing_asegurado_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE view [dbo].[v_ing_asegurado_current_year] as (
	SELECT SUM(pagado) pagado, SUM(pendiente) pendiente, SUM(total) total
	FROM (
		SELECT 
		ISNULL(cp.tarifa,(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * ISNULL(tarifa.beneficio_seguro,0)) pagado
		, CASE 
			WHEN ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) = 0 THEN 0 ELSE 1 END) * ISNULL(tarifa.beneficio_seguro,0)) - ISNULL(cp.tarifa,(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * ISNULL(tarifa.beneficio_seguro,0))  <= 0 
			THEN 0 
			ELSE ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) = 0 THEN 0 ELSE 1 END) * ISNULL(tarifa.beneficio_seguro,0)) - ISNULL(cp.tarifa,(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * ISNULL(tarifa.beneficio_seguro,0))
			END Pendiente
		, ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) <= 0 THEN 0 ELSE 1 END * tarifa.beneficio_seguro)) total
		FROM histo_cuotas h
			JOIN histo_cuotas_linea_asegurado ha ON h.id_histo_cuota = ha.id_histo_cuota
			LEFT JOIN tarifa ON tarifa.id_tarifa = h.id_tarifa
			LEFT JOIN cuotas_personalizadas cp ON h.id_cuota_personalizada = cp.id_cuota_personalizada  
		WHERE h.anyo = YEAR(GETDATE())
	) t
)
GO
/****** Object:  Table [dbo].[nivel]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[nivel](
	[id_nivel] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NOT NULL,
	[orden] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[id_nivel] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_codigo__nivel] UNIQUE NONCLUSTERED 
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_orden__nivel] UNIQUE NONCLUSTERED 
(
	[orden] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  UserDefinedFunction [dbo].[f_getAlumnosFinalMarks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[f_getAlumnosFinalMarks] (
    @id_curso_matricula INT, 
    @id_evaluacion INT, 
    @id_clase INT, 
    @id_materia INT, 
    @id_tema INT, 
    @id_alumno INT
) RETURNS TABLE AS 
RETURN (
    WITH EvalsFinalMarks AS (
        SELECT * 
        FROM [dbo].[f_getEvalsFinalMarks](
            @id_curso_matricula, 
            @id_evaluacion, 
            @id_clase, 
            @id_materia, 
            @id_tema, 
            @id_alumno
        )
    ),
    AlumnoInfo AS (
        SELECT 
            ac.id_alumno_clase,
            ac.id_curso_matricula,
            curso_matricula.codigo AS codigo_curso,
            ac.id_alumno,
            persona.foto,
            ac.forzar_curso,
            ac.id_clase,
            clase.orden orden_clase,
			nivel.id_nivel,
			nivel.orden orden_nivel,
			nivel.codigo codigo_nivel,
            TRIM(persona.nombre) + ' ' + TRIM(persona.apellido1) + 
                CASE 
                    WHEN persona.apellido2 IS NULL OR persona.apellido2 = '' THEN '' 
                    ELSE ' ' + TRIM(persona.apellido2) 
                END AS nombre,
            dbo.f_isAllMarksAbaliable(ac.id_curso_matricula, ac.id_alumno) AS all_marks_available,
            dbo.f_isAllEnrolledMarksAbaliable(ac.id_curso_matricula, ac.id_alumno) AS all_enrolled_marks_available
        FROM 
            alumno_clase ac
            JOIN curso_matricula ON curso_matricula.id_curso_matricula = ac.id_curso_matricula
            JOIN clase ON clase.id_clase = ac.id_clase
			JOIN nivel ON nivel.id_nivel = clase.id_nivel
            JOIN persona ON persona.id_persona = ac.id_alumno
        WHERE 
            ac.activo = 1
            AND (curso_matricula.id_curso_matricula = @id_curso_matricula OR @id_curso_matricula = 0)
            AND (ac.id_clase = @id_clase OR @id_clase = 0)
            AND (ac.id_alumno = @id_alumno OR @id_alumno = 0)
    )
    SELECT
        ai.id_alumno_clase,
        ai.id_curso_matricula,
        ai.codigo_curso,
        ai.id_alumno,
        ai.foto,
        ai.forzar_curso,
        ai.id_clase,
		ai.id_nivel,
		ai.codigo_nivel,
        ai.orden_clase,
        ai.nombre,
        MIN(nota.codigo_clase) AS codigo_clase,
        MIN(nota.codigo_clase_horario) AS codigo_clase_horario,
        CASE 
            WHEN ai.forzar_curso = 1 OR MAX(nota.no_nota_minima) > 0 
                OR (ai.forzar_curso = 0 AND SUM(ISNULL(nota.nota_eval_peso, 0)) < 5) 
            THEN 0 ELSE 1 
        END AS aprueba,
        CASE 
            WHEN ai.forzar_curso = 1 OR MAX(nota.no_nota_minima) > 0 
                OR (ai.forzar_curso = 0 AND SUM(ISNULL(nota.nota_eval_peso, 0)) < 5) 
            THEN 'false' ELSE 'true' 
        END AS apruebaBool,
        CASE 
            WHEN ai.all_marks_available = 1 
            THEN SUM(ISNULL(nota.nota_eval_peso, 0)) 
            ELSE AVG(ISNULL(nota.nota_eval_avg, 0)) 
        END AS nota_final_curso,
        SUM(ISNULL(nota.nota_eval_peso, 0)) AS nota_final_curso_peso,
        MAX(nota.no_nota_minima) AS no_nota_minima,
        ai.all_marks_available,
        ai.all_enrolled_marks_available,
        MAX(ISNULL(nota.ausencias, 0)) AS ausencias,
        MAX(ISNULL(nota.retrasos, 0)) AS retrasos,
        MAX(ISNULL(nota.infracciones, 0)) AS infracciones
    FROM 
        AlumnoInfo ai
        JOIN EvalsFinalMarks nota ON nota.id_curso_matricula = ai.id_curso_matricula
            AND (nota.id_evaluacion = @id_evaluacion OR @id_evaluacion = 0)
            AND nota.id_clase = ai.id_clase
            AND nota.id_alumno = ai.id_alumno
    GROUP BY
        ai.id_alumno_clase,
        ai.id_curso_matricula,
        ai.codigo_curso,
        ai.id_alumno,
        ai.foto,
        ai.forzar_curso,
        ai.id_clase,
		ai.id_nivel,
		ai.codigo_nivel,
        ai.orden_clase,
        ai.nombre,
		ai.all_marks_available,
        ai.all_enrolled_marks_available
);
GO
/****** Object:  View [dbo].[v_percent_ing_asegurado_current_year]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE view [dbo].[v_percent_ing_asegurado_current_year] as (
	SELECT 
		CASE WHEN dbo.div(SUM(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * MAX(tarifa.beneficio_seguro),SUM(ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) <= 0 THEN 0 ELSE 1 END) * tarifa.beneficio_seguro))) <= 0 
		THEN 0 ELSE dbo.div(SUM(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * MAX(tarifa.beneficio_seguro),SUM(ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) <= 0 THEN 0 ELSE 1 END) * tarifa.beneficio_seguro))) * 100 END percent_pagado
		, 100 - (CASE WHEN dbo.div(SUM(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * MAX(tarifa.beneficio_seguro),SUM(ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) <= 0 THEN 0 ELSE 1 END) * tarifa.beneficio_seguro))) <= 0 
		THEN 0 ELSE dbo.div(SUM(CASE WHEN ISNULL(ha.qtt_pagada,0) = 0 THEN 0 ELSE 1 END) * MAX(tarifa.beneficio_seguro),SUM(ISNULL(cp.tarifa,(CASE WHEN ISNULL(tarifa.qtt_tarifa,0) <= 0 THEN 0 ELSE 1 END) * tarifa.beneficio_seguro))) * 100 END) percent_pendiente
    FROM histo_cuotas h
		LEFT JOIN tarifa ON tarifa.id_tarifa = h.id_tarifa
		LEFT JOIN cuotas_personalizadas cp ON cp.id_cuota_personalizada = h.id_cuota_personalizada 
		JOIN histo_cuotas_linea_asegurado ha ON h.id_histo_cuota = ha.id_histo_cuota
    WHERE h.anyo = YEAR(GETDATE())
)
GO
/****** Object:  View [dbo].[v_getYearsAsegurado]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE view [dbo].[v_getYearsAsegurado] as (
	SELECT DISTINCT id_anyo, anyo
	FROM (
		SELECT YEAR(GETDATE())+5 id_anyo, YEAR(GETDATE())+5 anyo
		UNION
		SELECT YEAR(GETDATE())+4 id_anyo, YEAR(GETDATE())+4 anyo
		UNION
		SELECT YEAR(GETDATE())+3 id_anyo, YEAR(GETDATE())+3 anyo
		UNION
		SELECT YEAR(GETDATE())+2 id_anyo, YEAR(GETDATE())+2 anyo
		UNION
		SELECT YEAR(GETDATE())+1 id_anyo, YEAR(GETDATE())+1 anyo
		UNION
		SELECT YEAR(GETDATE()) id_anyo, YEAR(GETDATE()) anyo
		UNION
		SELECT ISNULL(anyo,YEAR(GETDATE())) id_anyo, ISNULL(anyo,YEAR(GETDATE())) anyo
		FROM histo_cuotas
		WHERE id_tipopersona IN (4,5)
			AND ISNULL(anyo,0) != 0
		UNION
		SELECT ISNULL(YEAR(fecha),YEAR(GETDATE())) id_anyo, ISNULL(YEAR(fecha),YEAR(GETDATE())) anyo
		FROM histo_gasto
	) t
)
GO
/****** Object:  View [dbo].[v_getYears]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE view [dbo].[v_getYears] as (
	SELECT DISTINCT id_anyo, id_curso_matricula, anyo, codigo
	FROM (
		SELECT YEAR(GETDATE())+1 id_anyo, YEAR(GETDATE())+1 id_curso_matricula, YEAR(GETDATE())+1 anyo, YEAR(GETDATE())+1 codigo
		UNION
		SELECT YEAR(GETDATE()) id_anyo, YEAR(GETDATE()) id_curso_matricula, YEAR(GETDATE()) anyo, YEAR(GETDATE()) codigo
		UNION
		SELECT ISNULL(anyo,YEAR(GETDATE())) id_anyo, ISNULL(anyo,YEAR(GETDATE())) id_curso_matricula, ISNULL(anyo,YEAR(GETDATE())) anyo, ISNULL(anyo,YEAR(GETDATE())) codigo
		FROM histo_cuotas
		WHERE id_tipopersona IN (4,5)
			AND ISNULL(anyo,0) != 0
		UNION
		SELECT ISNULL(YEAR(fecha),YEAR(GETDATE())) id_anyo, ISNULL(YEAR(fecha),YEAR(GETDATE())) id_curso_matricula, ISNULL(YEAR(fecha),YEAR(GETDATE())) anyo, ISNULL(YEAR(fecha),YEAR(GETDATE())) codigo
		FROM histo_gasto
	) t
)
GO
/****** Object:  View [dbo].[v_months]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

create view [dbo].[v_months] AS 
SELECT 1 mes, 'Enero' mes_string
UNION
SELECT 2 mes, 'Febrero' mes_string
UNION
SELECT 3 mes, 'Marzo' mes_string
UNION
SELECT 4 mes, 'Abril' mes_string
UNION
SELECT 5 mes, 'Mayo' mes_string
UNION
SELECT 6 mes, 'Junio' mes_string
UNION
SELECT 7 mes, 'Julio' mes_string
UNION
SELECT 8 mes, 'Agosto' mes_string
UNION
SELECT 9 mes, 'Septiembre' mes_string
UNION
SELECT 10 mes, 'Octubre' mes_string
UNION
SELECT 11 mes, 'Noviembre' mes_string
UNION
SELECT 12 mes, 'Diciembre' mes_string
GO
/****** Object:  Table [dbo].[alumno_clase_materia]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[alumno_clase_materia](
	[id_alumno_clase_materia] [int] IDENTITY(1,1) NOT NULL,
	[id_alumno_clase] [int] NOT NULL,
	[id_materia] [int] NOT NULL,
	[fecha_alta] [datetime] NOT NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__alumno_clase_materia] PRIMARY KEY CLUSTERED 
(
	[id_alumno_clase_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_id_alumno_clase__id_materia] UNIQUE NONCLUSTERED 
(
	[id_alumno_clase] ASC,
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[asistencias_ignoradas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[asistencias_ignoradas](
	[id_asistencia_ignorada] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[id_evaluacion] [int] NOT NULL,
	[id_clase] [int] NOT NULL,
	[id_materia] [int] NOT NULL,
	[fecha] [date] NULL,
 CONSTRAINT [PK__asistencias_ignoradas] PRIMARY KEY CLUSTERED 
(
	[id_asistencia_ignorada] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_email_h]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_email_h](
	[id_comunicado_email_h] [bigint] IDENTITY(1,1) NOT NULL,
	[asunto_email] [nvarchar](500) NULL,
	[tipo_destinatario] [int] NOT NULL,
	[estado_envio] [nvarchar](25) NULL,
	[insert_date] [datetime] NOT NULL,
	[fecha_ini_process] [datetime] NULL,
	[fecha_fin_process] [datetime] NULL,
	[id_usr_trans] [int] NULL,
	[id_agrupacion_mensaje] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[id_comunicado_email_h] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_email_l]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_email_l](
	[id_comunicado_email_l] [bigint] IDENTITY(1,1) NOT NULL,
	[id_comunicado_email_h] [bigint] NOT NULL,
	[id_persona] [int] NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[nombre_completo] [nvarchar](200) NOT NULL,
	[email] [nvarchar](150) NOT NULL,
	[cuerpo_mensaje_email] [nvarchar](max) NOT NULL,
	[lang] [nvarchar](6) NOT NULL,
	[message_processed] [tinyint] NOT NULL,
	[attempts] [tinyint] NOT NULL,
	[date_processed] [datetime] NULL,
	[response_status] [nvarchar](25) NULL,
	[response_message] [nvarchar](max) NULL,
	[aux1] [nvarchar](max) NULL,
	[aux2] [nvarchar](max) NULL,
	[aux3] [nvarchar](max) NULL,
PRIMARY KEY CLUSTERED 
(
	[id_comunicado_email_l] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_h]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_h](
	[id_comunicado] [int] IDENTITY(1,1) NOT NULL,
	[asunto_email] [nvarchar](255) NULL,
	[cuerpo_mensaje] [nvarchar](max) NULL,
	[cuerpo_mensaje_whatsapp] [nvarchar](max) NULL,
	[enviar_email] [tinyint] NOT NULL,
	[enviar_whatsapp] [tinyint] NOT NULL,
	[enviar_push] [tinyint] NOT NULL,
	[tipo_destinatario] [int] NOT NULL,
	[estado_whatsapp] [nvarchar](50) NOT NULL,
	[estado_push] [nvarchar](50) NOT NULL,
	[estado_email] [nvarchar](50) NOT NULL,
	[insert_date] [datetime] NOT NULL,
	[fecha_ini_process_whatsapp] [datetime] NULL,
	[fecha_fin_process_whatsapp] [datetime] NULL,
	[fecha_ini_process_push] [datetime] NULL,
	[fecha_fin_process_push] [datetime] NULL,
	[fecha_ini_process_email] [datetime] NULL,
	[fecha_fin_process_email] [datetime] NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__comunica__8C6F37947F1282A1] PRIMARY KEY CLUSTERED 
(
	[id_comunicado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_l]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_l](
	[id_linea] [bigint] IDENTITY(1,1) NOT NULL,
	[id_comunicado] [int] NOT NULL,
	[id_persona] [int] NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[nombre_completo] [nvarchar](150) NOT NULL,
	[email] [nvarchar](255) NULL,
	[tel] [nvarchar](20) NULL,
	[push_endpoint] [nvarchar](500) NULL,
	[push_p256dh] [nvarchar](500) NULL,
	[push_auth] [nvarchar](500) NULL,
	[cuerpo_mensaje_whatsapp] [nvarchar](max) NULL,
	[cuerpo_mensaje_email] [nvarchar](max) NULL,
	[cuerpo_mensaje_push] [nvarchar](max) NULL,
	[url_mensaje_push] [nvarchar](max) NULL,
	[lang] [nvarchar](10) NULL,
	[whatsapp_processed] [tinyint] NOT NULL,
	[whatsapp_attempts] [int] NULL,
	[whatsapp_date_processed] [datetime] NULL,
	[whatsapp_response] [nvarchar](max) NULL,
	[whatsapp_error] [nvarchar](500) NULL,
	[email_processed] [tinyint] NOT NULL,
	[email_attempts] [int] NULL,
	[email_date_processed] [datetime] NULL,
	[email_response] [nvarchar](max) NULL,
	[email_error] [nvarchar](500) NULL,
	[push_processed] [tinyint] NOT NULL,
	[push_attempts] [int] NULL,
	[push_date_processed] [datetime] NULL,
	[push_response] [nvarchar](max) NULL,
	[push_error] [nvarchar](500) NULL,
	[aux1] [nvarchar](max) NULL,
	[aux2] [nvarchar](max) NULL,
	[aux3] [nvarchar](max) NULL,
 CONSTRAINT [PK__comunica__E346BA1910A9A862] PRIMARY KEY CLUSTERED 
(
	[id_linea] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_push_h]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_push_h](
	[id_comunicado_push_h] [bigint] IDENTITY(1,1) NOT NULL,
	[tipo_destinatario] [int] NOT NULL,
	[estado_envio] [nvarchar](25) NULL,
	[insert_date] [datetime] NOT NULL,
	[fecha_ini_process] [datetime] NULL,
	[fecha_fin_process] [datetime] NULL,
	[id_usr_trans] [int] NULL,
	[asunto_push] [nvarchar](1000) NULL,
	[id_agrupacion_mensaje] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[id_comunicado_push_h] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_push_l]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_push_l](
	[id_comunicado_push_l] [bigint] IDENTITY(1,1) NOT NULL,
	[id_comunicado_push_h] [bigint] NOT NULL,
	[id_persona] [int] NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[nombre_completo] [nvarchar](200) NOT NULL,
	[push_endpoint] [nvarchar](500) NULL,
	[push_p256dh] [nvarchar](500) NULL,
	[push_auth] [nvarchar](500) NULL,
	[cuerpo_mensaje_push] [nvarchar](max) NOT NULL,
	[url_mensaje_push] [nvarchar](max) NULL,
	[lang] [nvarchar](6) NOT NULL,
	[message_processed] [tinyint] NOT NULL,
	[attempts] [tinyint] NOT NULL,
	[date_processed] [datetime] NULL,
	[response_status] [nvarchar](25) NULL,
	[response_message] [nvarchar](max) NULL,
	[aux1] [nvarchar](max) NULL,
	[aux2] [nvarchar](max) NULL,
	[aux3] [nvarchar](max) NULL,
 CONSTRAINT [PK__comunica__E7944562F98F055D] PRIMARY KEY CLUSTERED 
(
	[id_comunicado_push_l] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_wp_h]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_wp_h](
	[id_comunicado_wp_h] [bigint] IDENTITY(1,1) NOT NULL,
	[tipo_destinatario] [int] NOT NULL,
	[estado_envio] [nvarchar](25) NULL,
	[insert_date] [datetime] NOT NULL,
	[fecha_ini_process] [datetime] NULL,
	[fecha_fin_process] [datetime] NULL,
	[id_usr_trans] [int] NULL,
	[asunto_wp] [nvarchar](1000) NULL,
	[id_agrupacion_mensaje] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[id_comunicado_wp_h] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[comunicado_wp_l]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[comunicado_wp_l](
	[id_comunicado_wp_l] [bigint] IDENTITY(1,1) NOT NULL,
	[id_comunicado_wp_h] [bigint] NOT NULL,
	[id_persona] [int] NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[nombre_completo] [nvarchar](200) NOT NULL,
	[tel] [nvarchar](150) NOT NULL,
	[cuerpo_mensaje_wp] [nvarchar](max) NOT NULL,
	[lang] [nvarchar](6) NOT NULL,
	[message_processed] [tinyint] NOT NULL,
	[attempts] [tinyint] NOT NULL,
	[date_processed] [datetime] NULL,
	[response_status] [nvarchar](25) NULL,
	[response_message] [nvarchar](max) NULL,
	[aux1] [nvarchar](max) NULL,
	[aux2] [nvarchar](max) NULL,
	[aux3] [nvarchar](max) NULL,
PRIMARY KEY CLUSTERED 
(
	[id_comunicado_wp_l] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[dispositivo]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[dispositivo](
	[id_dispositivo] [int] IDENTITY(1,1) NOT NULL,
	[id_persona] [int] NOT NULL,
	[token] [nvarchar](300) NULL,
	[endpoint] [nvarchar](500) NULL,
	[p256dh] [nvarchar](500) NULL,
	[auth] [nvarchar](500) NULL,
 CONSTRAINT [PK__disposit__FD7B94E551BE35EF] PRIMARY KEY CLUSTERED 
(
	[id_dispositivo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[erp_from_in]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[erp_from_in](
	[id_erp_from_in] [int] IDENTITY(1,1) NOT NULL,
	[dni] [varchar](25) NULL,
	[nombre] [nvarchar](50) NULL,
	[apellido1] [nvarchar](150) NULL,
	[apellido2] [nvarchar](150) NULL,
	[apellidos] [nvarchar](200) NULL,
	[direccion] [nvarchar](200) NULL,
	[pueblo] [nvarchar](50) NULL,
	[cod_post] [varchar](25) NULL,
	[provincia] [nvarchar](50) NULL,
	[email] [varchar](50) NULL,
	[tel] [varchar](25) NULL,
	[tel2] [varchar](25) NULL,
	[fecha_nacimiento] [datetime] NULL,
	[sexo] [varchar](1) NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_parent] [int] NULL,
	[processed] [tinyint] NOT NULL,
	[date_processed] [datetime] NULL,
	[action] [int] NOT NULL,
	[id_renovacion_asegurado] [int] NULL,
	[num_asegurado] [varchar](25) NULL,
	[fecha_exped] [date] NULL,
	[fecha_expire] [date] NULL,
	[id_renovacion_asegurado_familiar] [int] NULL,
	[id_renovacion_asegurado_i] [int] NULL,
	[id_renovacion_asegurado_familiar_i] [int] NULL,
	[id_entity] [nvarchar](75) NULL,
	[adjunto] [nvarchar](100) NULL,
PRIMARY KEY CLUSTERED 
(
	[id_erp_from_in] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[horario]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[horario](
	[id_horario] [int] IDENTITY(1,1) NOT NULL,
	[desde] [nvarchar](50) NOT NULL,
	[hasta] [nvarchar](50) NOT NULL,
	[horario_verano] [tinyint] NOT NULL,
	[activo] [int] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__Horario__C5836D69519D9ECA] PRIMARY KEY CLUSTERED 
(
	[id_horario] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_desde_hasta] UNIQUE NONCLUSTERED 
(
	[desde] ASC,
	[hasta] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[integracion]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[integracion](
	[id_integracion] [int] IDENTITY(1,1) NOT NULL,
	[id_tipopersona] [int] NULL,
	[id_persona] [int] NULL,
	[fecha] [datetime] NOT NULL,
	[qtt] [decimal](18, 2) NULL,
	[concepto] [nvarchar](500) NULL,
	[id_histo_cuota] [int] NULL,
	[id_renovacion_asegurado] [int] NULL,
	[id_tarifa] [int] NULL,
	[id_cuota_personalizada] [int] NULL,
	[id_linia] [int] NULL,
	[processed] [tinyint] NOT NULL,
	[email_notif_send] [tinyint] NOT NULL,
	[push_notif_send] [tinyint] NOT NULL,
	[id_usr_trans] [int] NOT NULL,
	[tipo_operacion] [varchar](50) NULL,
	[aux1] [nvarchar](200) NULL,
	[aux2] [nvarchar](200) NULL,
	[aux3] [nvarchar](200) NULL,
	[aux4] [nvarchar](200) NULL,
	[aux5] [nvarchar](200) NULL,
	[aux6] [nvarchar](200) NULL,
	[aux7] [nvarchar](200) NULL,
	[aux8] [nvarchar](200) NULL,
	[aux9] [nvarchar](200) NULL,
	[aux10] [nvarchar](200) NULL,
PRIMARY KEY CLUSTERED 
(
	[id_integracion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[integraciones]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[integraciones](
	[id_integracion] [int] IDENTITY(1,1) NOT NULL,
	[id_tipopersona] [int] NULL,
	[id_persona] [int] NULL,
	[fecha] [datetime] NULL,
	[qtt] [decimal](18, 2) NULL,
	[concepto] [nvarchar](500) NULL,
	[id_histo_cuota] [int] NULL,
	[id_renovacion_asegurado] [int] NULL,
	[id_tarifa] [int] NULL,
	[id_cuota_personalizada] [int] NULL,
	[aux1] [nvarchar](200) NULL,
	[aux2] [nvarchar](200) NULL,
	[aux3] [nvarchar](200) NULL,
	[aux4] [nvarchar](200) NULL,
	[aux5] [nvarchar](200) NULL,
	[aux6] [nvarchar](200) NULL,
	[aux7] [nvarchar](200) NULL,
	[aux8] [nvarchar](200) NULL,
	[aux9] [nvarchar](200) NULL,
	[aux10] [nvarchar](200) NULL,
PRIMARY KEY CLUSTERED 
(
	[id_integracion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[licence]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[licence](
	[id_licence] [int] IDENTITY(1,1) NOT NULL,
	[e_licence] [tinyint] NOT NULL,
	[s_licence] [tinyint] NOT NULL,
	[a_licence] [tinyint] NOT NULL,
	[i_licence] [tinyint] NOT NULL,
	[licence] [nvarchar](200) NOT NULL,
	[e_licence_fecini] [datetime] NOT NULL,
	[e_licence_fecfin] [datetime] NOT NULL,
	[s_licence_fecini] [datetime] NULL,
	[s_licence_fecfin] [datetime] NULL,
	[a_licence_fecini] [datetime] NULL,
	[a_licence_fecfin] [datetime] NULL,
	[i_licence_fecini] [datetime] NULL,
	[i_licence_fecfin] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[id_licence] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[login_attempt]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[login_attempt](
	[id_login_attempt] [int] IDENTITY(1,1) NOT NULL,
	[email] [nvarchar](510) NOT NULL,
	[ip_address] [varchar](45) NOT NULL,
	[attempted_at] [datetime2](7) NOT NULL,
	[success] [bit] NULL,
	[attempt_type] [varchar](20) NOT NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[monitorizacion]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[monitorizacion](
	[id_monitorizacion] [int] IDENTITY(1,1) NOT NULL,
	[tabori] [nvarchar](75) NOT NULL,
	[operation_type] [nvarchar](50) NOT NULL,
	[id_usr_trans] [int] NOT NULL,
	[table_id] [int] NULL,
	[concepto] [nvarchar](max) NOT NULL,
	[fecha] [datetime] NOT NULL,
	[info_registro] [nvarchar](1000) NULL,
	[cambios_json] [nvarchar](max) NULL,
 CONSTRAINT [PK__monitori__C982653BCAA90F07] PRIMARY KEY CLUSTERED 
(
	[id_monitorizacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[origen_seguro]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[origen_seguro](
	[id_origen_seguro] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](75) NULL,
	[descripcion] [nvarchar](500) NULL,
	[id_usr_trans] [int] NOT NULL,
	[comision] [decimal](18, 2) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[id_origen_seguro] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_origenseguro_codigo] UNIQUE NONCLUSTERED 
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[prematricula_alumno]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[prematricula_alumno](
	[id_prematricula_alumno] [int] IDENTITY(1,1) NOT NULL,
	[id_solicitud] [int] NOT NULL,
	[id_alumno] [int] NULL,
	[dni_alumno] [varchar](25) NOT NULL,
	[nombre_alumno] [varchar](50) NOT NULL,
	[apellido1_alumno] [varchar](150) NOT NULL,
	[apellido2_alumno] [varchar](150) NULL,
	[direccion_alumno] [varchar](200) NOT NULL,
	[poblacion_alumno] [varchar](50) NOT NULL,
	[cod_post_alumno] [varchar](25) NOT NULL,
	[provincia_alumno] [varchar](50) NOT NULL,
	[email_alumno] [varchar](50) NULL,
	[tel1_alumno] [varchar](25) NOT NULL,
	[tel2_alumno] [varchar](25) NULL,
	[fecha_nacimiento_alumno] [datetime] NOT NULL,
	[sexo_alumno] [varchar](1) NOT NULL,
	[id_clase] [int] NOT NULL,
	[alumno_poblacion] [varchar](50) NULL,
	[alumno_cod_post] [varchar](25) NULL,
	[alumno_provincia] [varchar](50) NULL,
	[alumno_email] [varchar](50) NULL,
	[alumno_tel] [varchar](25) NULL,
	[alumno_tel2] [varchar](25) NULL,
	[alumno_fecha_nacimiento] [datetime] NULL,
	[alumno_sexo] [varchar](1) NULL,
	[id_nivel] [int] NULL,
	[estado_alumno] [varchar](20) NULL,
	[puntuacion_alumno] [int] NULL,
	[orden_lista] [int] NULL,
	[id_clase_asignada] [int] NULL,
	[es_alumno_existente] [tinyint] NULL,
	[observaciones_centro] [nvarchar](max) NULL,
	[fecha_alta] [datetime] NULL,
	[id_clase_manual] [int] NULL,
	[alumno_dni] [varchar](25) NULL,
	[alumno_nombre] [varchar](50) NULL,
	[alumno_apellido1] [varchar](150) NULL,
	[alumno_apellido2] [varchar](150) NULL,
	[alumno_direccion] [varchar](200) NULL,
 CONSTRAINT [PK_prematricula_alumno] PRIMARY KEY CLUSTERED 
(
	[id_prematricula_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[prematricula_config]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[prematricula_config](
	[id_periodo] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[fecha_ini] [date] NULL,
	[fecha_fin] [date] NULL,
	[puntos_socio] [int] NOT NULL,
	[puntos_asegurado] [int] NOT NULL,
	[puntos_por_hermano] [int] NOT NULL,
	[factor_nota] [int] NOT NULL,
	[anyos_antiguedad] [int] NOT NULL,
	[asistencia] [int] NOT NULL,
	[residencia_local] [int] NOT NULL,
	[penalizacion_deuda] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[id_periodo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_prematricula_config_curso] UNIQUE NONCLUSTERED 
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[prematricula_horario_preferencia]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[prematricula_horario_preferencia](
	[id_preferencia] [int] IDENTITY(1,1) NOT NULL,
	[id_prematricula_alumno] [int] NOT NULL,
	[id_horario_curso] [int] NOT NULL,
	[orden_preferencia] [int] NOT NULL,
 CONSTRAINT [PK_prematricula_horario_preferencia] PRIMARY KEY CLUSTERED 
(
	[id_preferencia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[prematricula_preferencia_horario]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[prematricula_preferencia_horario](
	[id_preferencia] [int] IDENTITY(1,1) NOT NULL,
	[id_prematricula_alumno] [int] NOT NULL,
	[orden_preferencia] [int] NOT NULL,
	[id_clase] [int] NULL,
	[clase_nombre] [nvarchar](200) NULL,
	[horario_descripcion] [nvarchar](510) NULL,
	[fecha_alta] [datetime] NOT NULL,
	[modalidad] [nvarchar](50) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[prematricula_solicitud]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[prematricula_solicitud](
	[id_solicitud] [int] IDENTITY(1,1) NOT NULL,
	[id_tutor] [int] NULL,
	[dni_tutor] [varchar](25) NOT NULL,
	[nombre_tutor] [varchar](50) NOT NULL,
	[apellido1_tutor] [varchar](150) NOT NULL,
	[apellido2_tutor] [varchar](150) NULL,
	[direccion_tutor] [varchar](200) NOT NULL,
	[poblacion_tutor] [varchar](50) NOT NULL,
	[cod_post_tutor] [varchar](25) NOT NULL,
	[provincia_tutor] [varchar](50) NOT NULL,
	[email_tutor] [varchar](50) NOT NULL,
	[tel1_tutor] [varchar](25) NOT NULL,
	[tel2_tutor] [varchar](25) NULL,
	[fecha_nacimiento_tutor] [datetime] NOT NULL,
	[sexo_tutor] [varchar](1) NOT NULL,
	[fecha_solicitud] [datetime] NOT NULL,
	[id_curso_matricula] [int] NOT NULL,
	[estado] [varchar](20) NOT NULL,
	[observaciones] [varchar](max) NULL,
	[ip_solicitud] [varchar](45) NULL,
	[fecha_modificacion] [datetime] NULL,
	[fecha_validacion] [datetime] NULL,
	[observaciones_solicitante] [nvarchar](max) NULL,
	[id_usr_trans] [int] NULL,
	[tutor_dni] [varchar](25) NULL,
	[tutor_nombre] [varchar](50) NULL,
	[tutor_apellido1] [varchar](150) NULL,
	[tutor_apellido2] [varchar](150) NULL,
	[tutor_direccion] [varchar](200) NULL,
	[tutor_poblacion] [varchar](50) NULL,
	[tutor_cod_post] [varchar](25) NULL,
	[tutor_provincia] [varchar](50) NULL,
	[tutor_email] [varchar](50) NULL,
	[tutor_tel] [varchar](25) NULL,
	[tutor_tel2] [varchar](25) NULL,
	[tutor_fecha_nacimiento] [datetime] NULL,
	[tutor_sexo] [varchar](1) NULL,
	[observaciones_centro] [nvarchar](1000) NULL,
	[localizador] [nvarchar](40) NULL,
 CONSTRAINT [PK_prematricula_solicitud] PRIMARY KEY CLUSTERED 
(
	[id_solicitud] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[profesor]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[profesor](
	[id_profesor] [int] NOT NULL,
	[num_profesor] [nvarchar](50) NOT NULL,
	[activo] [int] NOT NULL,
	[fecha_baja] [datetime] NULL,
	[fecha_alta] [datetime] NOT NULL,
	[id_usr_trans] [int] NULL,
	[push_notif] [tinyint] NOT NULL,
	[email_notif] [tinyint] NOT NULL,
	[access] [tinyint] NOT NULL,
	[notif] [tinyint] NULL,
 CONSTRAINT [PK__profesor] PRIMARY KEY CLUSTERED 
(
	[id_profesor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[registro_vencimientos]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[registro_vencimientos](
	[id_registro_vencimiento] [int] IDENTITY(1,1) NOT NULL,
	[id_tipopersona] [int] NOT NULL,
	[id_persona] [int] NOT NULL,
	[id_vencimiento] [int] NOT NULL,
	[insert_date] [datetime] NOT NULL,
	[tipo_notif] [tinyint] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[id_registro_vencimiento] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[renovacion_asegurado_familiar]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[renovacion_asegurado_familiar](
	[id_renovacion_asegurado_familiar] [int] IDENTITY(1,1) NOT NULL,
	[id_renovacion_asegurado] [int] NOT NULL,
	[dni] [nvarchar](70) NULL,
	[fecha_nacimiento] [datetime] NULL,
	[nombre] [nvarchar](75) NULL,
	[apellidos] [nvarchar](150) NULL,
	[id_parent] [int] NULL,
	[activo] [tinyint] NOT NULL,
	[sexo] [char](1) NULL,
	[id_usr_trans] [int] NULL,
	[id_erp_from_out] [int] NULL,
 CONSTRAINT [PK__renovaci__F13CA0F2AAA902EB] PRIMARY KEY CLUSTERED 
(
	[id_renovacion_asegurado_familiar] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_renovacion_dni] UNIQUE NONCLUSTERED 
(
	[id_renovacion_asegurado] ASC,
	[dni] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[renovaciones_ignoradas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[renovaciones_ignoradas](
	[id_renovacion_ignorada] [int] IDENTITY(1,1) NOT NULL,
	[id_renovacion_asegurado] [int] NOT NULL,
	[fecha_insert] [datetime] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[id_renovacion_ignorada] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
UNIQUE NONCLUSTERED 
(
	[id_renovacion_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[sala]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[sala](
	[id_sala] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NOT NULL,
	[capacidad] [int] NULL,
	[metr_cuadrados] [int] NULL,
	[activo] [tinyint] NOT NULL,
	[id_usr_trans] [int] NULL,
 CONSTRAINT [PK__sala] PRIMARY KEY CLUSTERED 
(
	[id_sala] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UC_sala] UNIQUE NONCLUSTERED 
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[system]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[system](
	[id_system] [int] IDENTITY(1,1) NOT NULL,
	[token] [nvarchar](max) NULL,
	[token_len] [int] NOT NULL,
	[activar_alta_notas] [tinyint] NOT NULL,
	[fecha_ini_notas] [datetime] NULL,
	[fecha_fin_notas] [datetime] NULL,
	[dias_renovacion] [int] NOT NULL,
	[dias_renovacion_aviso] [int] NOT NULL,
	[beneficio_asegurado] [decimal](18, 2) NOT NULL,
	[id_usr_trans] [int] NULL,
	[paypal_client_id] [nvarchar](max) NULL,
	[paypal_client_id_test] [nvarchar](max) NULL,
	[enviar_aviso_legal_seguro] [tinyint] NOT NULL,
	[email_aviso_legal] [nvarchar](100) NULL,
	[texto_aviso_legal_seguro] [nvarchar](max) NULL,
	[titulo_email_seguro] [nvarchar](300) NULL,
	[cuerpo_email_seguro] [nvarchar](300) NULL,
	[cabecera_aviso_legal_seguro] [nvarchar](max) NULL,
	[pie_aviso_legal_seguro] [nvarchar](max) NULL,
	[logo_header_seguro] [nvarchar](max) NULL,
	[logo_footer_seguro] [nvarchar](max) NULL,
	[firebase_server_tpn] [nvarchar](max) NULL,
	[google_oauth_client_id] [nvarchar](max) NULL,
	[google_oauth_secret] [nvarchar](max) NULL,
	[google_oauth_refresh] [nvarchar](max) NULL,
	[id_licence] [int] NULL,
	[enable_paypal_studients] [tinyint] NOT NULL,
	[enable_paypal_partners] [tinyint] NOT NULL,
	[enable_paypal_insureds] [tinyint] NOT NULL,
	[enable_inscription_due] [tinyint] NOT NULL,
	[anyos_matricula_alumno] [int] NOT NULL,
	[insured_expire_notif] [tinyint] NOT NULL,
	[insured_recived_notif] [tinyint] NOT NULL,
	[infringement_notif] [tinyint] NOT NULL,
	[attendance_notif] [tinyint] NOT NULL,
	[report_notif] [tinyint] NOT NULL,
	[allow_inscr_same_year] [tinyint] NOT NULL,
	[dly_studient_payment_notif] [tinyint] NOT NULL,
	[modelo_seguro] [int] NOT NULL,
	[mantener_tarifa_alta] [smallint] NOT NULL,
	[edad_max_cubre_hijo] [int] NOT NULL,
	[external_insurance] [tinyint] NOT NULL,
	[token_external_insurance] [nvarchar](max) NULL,
	[db_external_insurance] [varchar](100) NULL,
	[own_token_insurance] [varchar](max) NULL,
	[beneficio_seguro_externo] [decimal](18, 2) NOT NULL,
	[fecha_fin_visual_notas] [datetime] NULL,
	[activar_alta_visual_notas] [tinyint] NOT NULL,
	[fecha_ini_visual_notas] [datetime] NULL,
	[public_push_web_api] [nvarchar](500) NULL,
	[private_push_web_api] [nvarchar](500) NULL,
	[captch_token] [nvarchar](max) NULL,
	[studients_start_course_notif] [tinyint] NULL,
	[partner_debts_notif] [tinyint] NULL,
	[partners_payments_notif] [tinyint] NOT NULL,
	[days_disable_partners] [int] NOT NULL,
	[days_disable_insureds] [int] NOT NULL,
	[captch_token_v2] [nvarchar](max) NULL,
	[captch_token_v3] [nvarchar](max) NULL,
	[captch_site_key_v2] [nvarchar](max) NULL,
	[captch_site_key_v3] [nvarchar](max) NULL,
 CONSTRAINT [PK__system__8FDF587F20EF64FA] PRIMARY KEY CLUSTERED 
(
	[id_system] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[tipo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[tipo_gasto](
	[id_tipogasto] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NULL,
	[descripcion] [nvarchar](100) NULL,
	[activo] [int] NOT NULL,
 CONSTRAINT [PK__TipoGast__BF13E14CE00DFAE9] PRIMARY KEY CLUSTERED 
(
	[id_tipogasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[tipo_persona]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[tipo_persona](
	[id_tipopersona] [int] IDENTITY(1,1) NOT NULL,
	[codigo] [nvarchar](50) NULL,
	[descripcion] [nvarchar](100) NULL,
	[activo] [tinyint] NOT NULL,
 CONSTRAINT [PK__TipoPers__2A9EC10429116C08] PRIMARY KEY CLUSTERED 
(
	[id_tipopersona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[usr]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[usr](
	[id_usr] [int] NOT NULL,
	[activo] [int] NOT NULL,
	[passUpdated] [tinyint] NOT NULL,
	[in_transact] [tinyint] NOT NULL,
	[privilegios] [char](16) NOT NULL,
	[fecha_alta] [datetime] NOT NULL,
	[fecha_baja] [datetime] NULL,
	[id_usr_trans] [int] NULL,
	[access] [tinyint] NOT NULL,
	[notif] [tinyint] NOT NULL,
 CONSTRAINT [PK__usr__DD778C39BAAC5180] PRIMARY KEY CLUSTERED 
(
	[id_usr] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[vencimientos]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[vencimientos](
	[id_vencimiento] [int] IDENTITY(1,1) NOT NULL,
	[id_curso_matricula] [int] NULL,
	[anyo] [int] NULL,
	[id_tipopersona] [int] NOT NULL,
	[num_hijos] [int] NOT NULL,
	[qtt_vencimiento] [decimal](18, 2) NOT NULL,
	[fecha_fin] [datetime] NOT NULL,
	[margen] [decimal](18, 2) NOT NULL,
	[id_usr_trans] [int] NULL,
	[qtt_vencimiento_socio] [decimal](18, 2) NOT NULL,
 CONSTRAINT [PK__Vencimie__3A5DE40C95F5BEE2] PRIMARY KEY CLUSTERED 
(
	[id_vencimiento] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_abono_abono_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_abono_abono_profesor] ON [dbo].[abono_profesor]
(
	[fecha_abono] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_abono_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_abono_profesor] ON [dbo].[abono_profesor]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_profesor] ON [dbo].[abono_profesor]
(
	[id_profesor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_mes_abono_abono_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_mes_abono_abono_profesor] ON [dbo].[abono_profesor]
(
	[mes_abono] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo_alumno] ON [dbo].[alumno]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_alumno] ON [dbo].[alumno]
(
	[id_alumno] ASC,
	[id_tutor] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tutor_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tutor_alumno] ON [dbo].[alumno]
(
	[id_tutor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_num_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_alumno] ON [dbo].[alumno]
(
	[num_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo_alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo_alumno_clase] ON [dbo].[alumno_clase]
(
	[Activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_alumno_clase] ON [dbo].[alumno_clase]
(
	[id_curso_matricula] ASC,
	[id_alumno] ASC,
	[id_clase] ASC,
	[Activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno] ON [dbo].[alumno_clase]
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno_alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno_alumno_clase] ON [dbo].[alumno_clase]
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase_alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase_alumno_clase] ON [dbo].[alumno_clase]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_alumno_clase] ON [dbo].[alumno_clase]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo_alumno_clase_materia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo_alumno_clase_materia] ON [dbo].[alumno_clase_materia]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_alumno_clase_materia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_alumno_clase_materia] ON [dbo].[alumno_clase_materia]
(
	[id_alumno_clase] ASC,
	[id_materia] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno_clase] ON [dbo].[alumno_clase_materia]
(
	[id_alumno_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia] ON [dbo].[alumno_clase_materia]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_asegurado] ON [dbo].[asegurado]
(
	[id_asegurado] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_num_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_asegurado] ON [dbo].[asegurado]
(
	[num_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_asistencia] ON [dbo].[asistencia]
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_asistencia] ON [dbo].[asistencia]
(
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno_asistencia] ON [dbo].[asistencia]
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase_asistencia] ON [dbo].[asistencia]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_asistencia] ON [dbo].[asistencia]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion_asistencia] ON [dbo].[asistencia]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia_asistencia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia_asistencia] ON [dbo].[asistencia]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha] ON [dbo].[asistencias_ignoradas]
(
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase_asistencias_ignoradas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase_asistencias_ignoradas] ON [dbo].[asistencias_ignoradas]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_asistencias_ignoradas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_asistencias_ignoradas] ON [dbo].[asistencias_ignoradas]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion_asistencias_ignoradas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion_asistencias_ignoradas] ON [dbo].[asistencias_ignoradas]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia_ignoradas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia_ignoradas] ON [dbo].[asistencias_ignoradas]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_nombre_centro]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_nombre_centro] ON [dbo].[centro]
(
	[nombre_centro] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[clase]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_clase] ON [dbo].[clase]
(
	[id_clase] ASC,
	[codigo] ASC,
	[activo] ASC,
	[grupo] ASC,
	[prv_grupo] ASC,
	[orden_codigo] ASC,
	[orden_grupo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[clase]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_grupo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_grupo] ON [dbo].[clase]
(
	[grupo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_prv_grupo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_prv_grupo] ON [dbo].[clase]
(
	[prv_grupo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_cuotas_personalizadas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_cuotas_personalizadas] ON [dbo].[cuotas_personalizadas]
(
	[id_cuota_personalizada] ASC,
	[id_persona] ASC,
	[id_tipopersona] ASC,
	[anyo] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_anyo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_anyo] ON [dbo].[cuotas_personalizadas]
(
	[anyo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[cuotas_personalizadas]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_persona]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_persona] ON [dbo].[cuotas_personalizadas]
(
	[id_persona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipopersona]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipopersona] ON [dbo].[cuotas_personalizadas]
(
	[id_tipopersona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[curso_matricula]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_curso_matricula] ON [dbo].[curso_matricula]
(
	[id_curso_matricula] ASC,
	[codigo] ASC,
	[fecha_ini] ASC,
	[fecha_fin] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[curso_matricula]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_fin]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_fin] ON [dbo].[curso_matricula]
(
	[fecha_fin] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_ini]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_ini] ON [dbo].[curso_matricula]
(
	[fecha_ini] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_action]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_action] ON [dbo].[erp_from_in]
(
	[action] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_erp_from_in]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_erp_from_in] ON [dbo].[erp_from_in]
(
	[id_erp_from_in] ASC,
	[id_renovacion_asegurado] ASC,
	[id_parent] ASC,
	[processed] ASC,
	[action] ASC,
	[id_renovacion_asegurado_familiar] ASC,
	[id_entity] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_renovacion_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_renovacion_asegurado] ON [dbo].[erp_from_in]
(
	[id_renovacion_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_processed]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_processed] ON [dbo].[erp_from_in]
(
	[processed] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_action]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_action] ON [dbo].[erp_from_out]
(
	[action] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_erp_from_out]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_erp_from_out] ON [dbo].[erp_from_out]
(
	[id_erp_from_out] ASC,
	[id_renovacion_asegurado] ASC,
	[id_parent] ASC,
	[processed] ASC,
	[action] ASC,
	[id_renovacion_asegurado_familiar] ASC,
	[id_entity] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_renovacion_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_renovacion_asegurado] ON [dbo].[erp_from_out]
(
	[id_renovacion_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_managed]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_managed] ON [dbo].[erp_from_out]
(
	[managed] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_processed]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_processed] ON [dbo].[erp_from_out]
(
	[processed] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[evaluacion]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_evaluacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_evaluacion] ON [dbo].[evaluacion]
(
	[id_evaluacion] ASC,
	[id_curso_matricula] ASC,
	[fecha_ini] ASC,
	[fecha_fin] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[evaluacion]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_fin]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_fin] ON [dbo].[evaluacion]
(
	[fecha_fin] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_ini]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_ini] ON [dbo].[evaluacion]
(
	[fecha_ini] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[evaluacion]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_histo_cuota] ASC,
	[id_tipopersona] ASC,
	[id_persona] ASC,
	[anyo] ASC,
	[id_curso_matricula] ASC,
	[id_renovacion_asegurado] ASC,
	[id_tarifa] ASC,
	[id_cuota_personalizada] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_anyo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_anyo] ON [dbo].[histo_cuotas]
(
	[anyo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_cuota_personalizada_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_cuota_personalizada_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_cuota_personalizada] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_persona_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_persona_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_persona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_renovacion_asegurado_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_renovacion_asegurado_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_renovacion_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tarifa_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tarifa_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_tarifa] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipopersona_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipopersona_histo_cuotas] ON [dbo].[histo_cuotas]
(
	[id_tipopersona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_histo_cuotas_linea_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_histo_cuotas_linea_alumno] ON [dbo].[histo_cuotas_linea_alumno]
(
	[id_histo_cuota_linea_alumno] ASC,
	[id_histo_cuota] ASC,
	[fecha_pago] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_pago]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_pago] ON [dbo].[histo_cuotas_linea_alumno]
(
	[fecha_pago] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_histo_cuota_histo_cuotas_linea_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_histo_cuota_histo_cuotas_linea_alumno] ON [dbo].[histo_cuotas_linea_alumno]
(
	[id_histo_cuota] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_histo_cuotas_linea_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_histo_cuotas_linea_asegurado] ON [dbo].[histo_cuotas_linea_asegurado]
(
	[id_histo_cuota_linea_asegurado] ASC,
	[id_histo_cuota] ASC,
	[fecha_pago] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_pago]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_pago] ON [dbo].[histo_cuotas_linea_asegurado]
(
	[fecha_pago] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_histo_cuota_histo_cuotas_linea_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_histo_cuota_histo_cuotas_linea_asegurado] ON [dbo].[histo_cuotas_linea_asegurado]
(
	[id_histo_cuota] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_pago]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_pago] ON [dbo].[histo_cuotas_linea_socio]
(
	[fecha_pago] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_histo_cuota_histo_cuotas_linea_socio]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_histo_cuota_histo_cuotas_linea_socio] ON [dbo].[histo_cuotas_linea_socio]
(
	[id_histo_cuota] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_mensualidad]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_mensualidad] ON [dbo].[histo_cuotas_linea_socio]
(
	[mensualidad] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[histo_gasto]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_histo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_histo_gasto] ON [dbo].[histo_gasto]
(
	[id_histo_gasto] ASC,
	[id_tipogasto] ASC,
	[id_tipo_concepto_gasto] ASC,
	[id_histo_prevision] ASC,
	[activo] ASC,
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_concepto_histo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_concepto_histo_gasto] ON [dbo].[histo_gasto]
(
	[id_tipo_concepto_gasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_histo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_histo_gasto] ON [dbo].[histo_gasto]
(
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipo_concepto_gasto_histo_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipo_concepto_gasto_histo_gasto] ON [dbo].[histo_gasto]
(
	[id_tipo_concepto_gasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipogasto_histo_cuotas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipogasto_histo_cuotas] ON [dbo].[histo_gasto]
(
	[id_tipogasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[histo_notas]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_histo_notas] ON [dbo].[histo_notas]
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_tema] ASC,
	[id_alumno] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_histo_notas] ON [dbo].[histo_notas]
(
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno_histo_notas] ON [dbo].[histo_notas]
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase_histo_notas] ON [dbo].[histo_notas]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_histo_notas] ON [dbo].[histo_notas]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion_histo_notas] ON [dbo].[histo_notas]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia_histo_notas] ON [dbo].[histo_notas]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tema_histo_notas]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tema_histo_notas] ON [dbo].[histo_notas]
(
	[id_tema] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_histo_prevision]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_histo_prevision] ON [dbo].[histo_prevision]
(
	[id_histo_prevision] ASC,
	[nombre] ASC,
	[id_persona] ASC,
	[id_tipo_concepto_gasto] ASC,
	[anyo_fin] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[horario]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_horario]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_horario] ON [dbo].[horario]
(
	[id_horario] ASC,
	[desde] ASC,
	[hasta] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_desde]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_desde] ON [dbo].[horario]
(
	[desde] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_hasta]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_hasta] ON [dbo].[horario]
(
	[hasta] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[horario_curso]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_horario_curso]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_horario_curso] ON [dbo].[horario_curso]
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_horario] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_dia_semana]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_dia_semana] ON [dbo].[horario_curso]
(
	[dia_semana] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase] ON [dbo].[horario_curso]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[horario_curso]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion] ON [dbo].[horario_curso]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_horario]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_horario] ON [dbo].[horario_curso]
(
	[id_horario] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia] ON [dbo].[horario_curso]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_profesor] ON [dbo].[horario_curso]
(
	[id_profesor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_sala]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_sala] ON [dbo].[horario_curso]
(
	[id_sala] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_infraccion] ON [dbo].[infraccion]
(
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_infraccion] ON [dbo].[infraccion]
(
	[fecha_infraccion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno_infraccion] ON [dbo].[infraccion]
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase_infraccion] ON [dbo].[infraccion]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula_infraccion] ON [dbo].[infraccion]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion_infraccion] ON [dbo].[infraccion]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia_infraccion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia_infraccion] ON [dbo].[infraccion]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[materia]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[materia]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase] ON [dbo].[materia]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[materia]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion] ON [dbo].[materia]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_monitorizacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_monitorizacion] ON [dbo].[monitorizacion]
(
	[id_monitorizacion] ASC,
	[tabori] ASC,
	[operation_type] ASC,
	[id_usr_trans] ASC,
	[table_id] ASC,
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha] ON [dbo].[monitorizacion]
(
	[fecha] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_usr_trans]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_usr_trans] ON [dbo].[monitorizacion]
(
	[id_usr_trans] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_operation_type]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_operation_type] ON [dbo].[monitorizacion]
(
	[operation_type] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_table_id]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_table_id] ON [dbo].[monitorizacion]
(
	[table_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_tabori]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_tabori] ON [dbo].[monitorizacion]
(
	[tabori] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_access_token]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_access_token] ON [dbo].[persona]
(
	[access_token] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_persona]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_persona] ON [dbo].[persona]
(
	[id_persona] ASC,
	[dni] ASC,
	[nombre] ASC,
	[apellido1] ASC,
	[email] ASC,
	[pass] ASC,
	[is_admin] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_apellido1]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_apellido1] ON [dbo].[persona]
(
	[apellido1] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_DNI]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_DNI] ON [dbo].[persona]
(
	[dni] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_email]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_email] ON [dbo].[persona]
(
	[email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_id_persona_access_token]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_persona_access_token] ON [dbo].[persona]
(
	[id_persona] ASC,
	[access_token] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_nombre]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_nombre] ON [dbo].[persona]
(
	[nombre] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_pass]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_pass] ON [dbo].[persona]
(
	[pass] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[profesor]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_profesor] ON [dbo].[profesor]
(
	[id_profesor] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_num_profesor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_profesor] ON [dbo].[profesor]
(
	[num_profesor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_registro_vencimientos]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_registro_vencimientos] ON [dbo].[registro_vencimientos]
(
	[id_registro_vencimiento] ASC,
	[id_tipopersona] ASC,
	[id_persona] ASC,
	[id_vencimiento] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_renovacion_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_renovacion_asegurado] ON [dbo].[renovacion_asegurado]
(
	[id_renovacion_asegurado] ASC,
	[id_asegurado] ASC,
	[fecha_renovacion] ASC,
	[fecha_expire] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_caducidad]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_caducidad] ON [dbo].[renovacion_asegurado]
(
	[fecha_expire] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_fecha_renovacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_fecha_renovacion] ON [dbo].[renovacion_asegurado]
(
	[fecha_renovacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_asegurado] ON [dbo].[renovacion_asegurado]
(
	[id_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_erp_from_out]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_erp_from_out] ON [dbo].[renovacion_asegurado]
(
	[id_erp_from_out] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_renovacion_asegurado_familiar]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_renovacion_asegurado_familiar] ON [dbo].[renovacion_asegurado_familiar]
(
	[id_renovacion_asegurado_familiar] ASC,
	[id_renovacion_asegurado] ASC,
	[id_parent] ASC,
	[id_erp_from_out] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_dni]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_dni] ON [dbo].[renovacion_asegurado_familiar]
(
	[dni] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_renovacion_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_renovacion_asegurado] ON [dbo].[renovacion_asegurado_familiar]
(
	[id_renovacion_asegurado] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[sala]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[socio]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_socio]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_socio] ON [dbo].[socio]
(
	[id_socio] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_num_socio]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_socio] ON [dbo].[socio]
(
	[num_socio] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_tarifa]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_tarifa] ON [dbo].[tarifa]
(
	[id_tarifa] ASC,
	[id_tipopersona] ASC,
	[anyo] ASC,
	[id_curso_matricula] ASC,
	[num_hijos] ASC,
	[activo] ASC,
	[estado] ASC,
	[edad_asegurado] ASC,
	[edad_ini] ASC,
	[edad_fin] ASC,
	[modelo_seguro] ASC,
	[origen] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_anyo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_anyo] ON [dbo].[tarifa]
(
	[anyo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[tarifa]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipopersona]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipopersona] ON [dbo].[tarifa]
(
	[id_tipopersona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_num_hijos]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_hijos] ON [dbo].[tarifa]
(
	[num_hijos] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_all_tema]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_tema] ON [dbo].[tema]
(
	[id_tema] ASC,
	[id_curso_matricula] ASC,
	[id_evaluacion] ASC,
	[id_clase] ASC,
	[id_materia] ASC,
	[codigo] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[tema]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_clase]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_clase] ON [dbo].[tema]
(
	[id_clase] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[tema]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_evaluacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_evaluacion] ON [dbo].[tema]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia] ON [dbo].[tema]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[tipo_concepto_gasto]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_tipo_concepto_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_tipo_concepto_gasto] ON [dbo].[tipo_concepto_gasto]
(
	[id_tipo_concepto_gasto] ASC,
	[id_tipogasto] ASC,
	[activo] ASC,
	[incluir_en_histogasto] ASC,
	[incluir_en_prevision] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_concepto_tipo_concepto_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_concepto_tipo_concepto_gasto] ON [dbo].[tipo_concepto_gasto]
(
	[concepto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipogasto_tipo_concepto_gasto]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipogasto_tipo_concepto_gasto] ON [dbo].[tipo_concepto_gasto]
(
	[id_tipogasto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[tipo_gasto]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_codigo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_codigo] ON [dbo].[tipo_persona]
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[tutor]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_tutor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_tutor] ON [dbo].[tutor]
(
	[id_tutor] ASC,
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_num_tutor]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_tutor] ON [dbo].[tutor]
(
	[num_tutor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_activo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_activo] ON [dbo].[usr]
(
	[activo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_usr]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_usr] ON [dbo].[usr]
(
	[id_usr] ASC,
	[activo] ASC,
	[access] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_evaluacion]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_evaluacion] ON [dbo].[valoracion_eval]
(
	[id_evaluacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_alumno]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_alumno] ON [dbo].[valoracion_eval]
(
	[id_alumno] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_materia]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_materia] ON [dbo].[valoracion_eval]
(
	[id_materia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_all_vencimientos]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_all_vencimientos] ON [dbo].[vencimientos]
(
	[id_vencimiento] ASC,
	[id_curso_matricula] ASC,
	[anyo] ASC,
	[id_tipopersona] ASC,
	[num_hijos] ASC,
	[fecha_fin] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_anyo]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_anyo] ON [dbo].[vencimientos]
(
	[anyo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_curso_matricula]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_curso_matricula] ON [dbo].[vencimientos]
(
	[id_curso_matricula] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_id_tipopersona]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_id_tipopersona] ON [dbo].[vencimientos]
(
	[id_tipopersona] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_num_hijos]    Script Date: 24/04/2026 16:57:03 ******/
CREATE NONCLUSTERED INDEX [IX_num_hijos] ON [dbo].[vencimientos]
(
	[num_hijos] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
ALTER TABLE [dbo].[abono_profesor] ADD  CONSTRAINT [DF__abono_pro__fecha__6D381B7D]  DEFAULT (getdate()) FOR [fecha_abono]
GO
ALTER TABLE [dbo].[abono_profesor] ADD  CONSTRAINT [DF__abono_pro__qtt_a__6E2C3FB6]  DEFAULT ((0)) FOR [qtt_abono]
GO
ALTER TABLE [dbo].[alumno] ADD  CONSTRAINT [DF__Alumno__id_tutor__3B75D760]  DEFAULT ((1)) FOR [id_tutor]
GO
ALTER TABLE [dbo].[alumno] ADD  CONSTRAINT [DF__Alumno__activo__412EB0B6]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[alumno] ADD  CONSTRAINT [DF__Alumno__fecha_al__222B06A9]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[alumno] ADD  CONSTRAINT [DF__alumno__push_not__086BFFFD]  DEFAULT ((1)) FOR [push_notif]
GO
ALTER TABLE [dbo].[alumno] ADD  CONSTRAINT [DF__alumno__email_no__09602436]  DEFAULT ((1)) FOR [email_notif]
GO
ALTER TABLE [dbo].[alumno] ADD  DEFAULT ((1)) FOR [access]
GO
ALTER TABLE [dbo].[alumno] ADD  CONSTRAINT [DF_alumno_notif]  DEFAULT ((1)) FOR [notif]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF__Alumno_cl__id_al__619B8048]  DEFAULT ((1)) FOR [id_alumno]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF__Alumno_cl__id_cl__628FA481]  DEFAULT ((1)) FOR [id_clase]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF__alumno_cl__fecha__23942C2E]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF__Alumno_cl__Activ__6383C8BA]  DEFAULT ((1)) FOR [Activo]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF__alumno_cl__forza__5D378935]  DEFAULT ((0)) FOR [forzar_curso]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF_alumno_clase_whatsapp_begin_course_inserted]  DEFAULT ((0)) FOR [whatsapp_begin_course_inserted]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF_alumno_clase_push_begin_course_inserted]  DEFAULT ((0)) FOR [push_begin_course_inserted]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF_alumno_clase_email_begin_course_inserted]  DEFAULT ((0)) FOR [email_begin_course_inserted]
GO
ALTER TABLE [dbo].[alumno_clase] ADD  CONSTRAINT [DF_alumno_clase_email_boletin_sent]  DEFAULT ((0)) FOR [email_boletin_sent]
GO
ALTER TABLE [dbo].[alumno_clase_materia] ADD  CONSTRAINT [DF__alumno_cl__fecha__22A007F5]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[alumno_clase_materia] ADD  CONSTRAINT [DF__alumno_cl__activ__174363E2]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[asegurado] ADD  CONSTRAINT [DF__Asegurado__activ__4D94879B]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[asegurado] ADD  CONSTRAINT [DF__Asegurado__fecha__25FB978D]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[asegurado] ADD  CONSTRAINT [DF__asegurado__push___100D21C5]  DEFAULT ((1)) FOR [push_notif]
GO
ALTER TABLE [dbo].[asegurado] ADD  CONSTRAINT [DF__asegurado__email__110145FE]  DEFAULT ((1)) FOR [email_notif]
GO
ALTER TABLE [dbo].[asegurado] ADD  DEFAULT ((1)) FOR [access]
GO
ALTER TABLE [dbo].[asegurado] ADD  DEFAULT ((0)) FOR [tipo_asegurado]
GO
ALTER TABLE [dbo].[asegurado] ADD  DEFAULT ((0)) FOR [tipo_cobertura]
GO
ALTER TABLE [dbo].[asegurado] ADD  DEFAULT ((1)) FOR [id_origen_seguro]
GO
ALTER TABLE [dbo].[asegurado] ADD  DEFAULT ((0)) FOR [estado_civil]
GO
ALTER TABLE [dbo].[asegurado] ADD  CONSTRAINT [DF_asegurado_notif]  DEFAULT ((1)) FOR [notif]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF__asistenci__id_ma__2D32A501]  DEFAULT ((1)) FOR [id_materia]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_fecha]  DEFAULT (getdate()) FOR [fecha]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF__Asistenci__asist__0169315C]  DEFAULT ((1)) FOR [asistio]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF__asistenci__retra__61DB776A]  DEFAULT ((0)) FOR [retraso]
GO
ALTER TABLE [dbo].[asistencia] ADD  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[asistencia] ADD  DEFAULT ((0)) FOR [ignore_advise]
GO
ALTER TABLE [dbo].[asistencia] ADD  DEFAULT ((0)) FOR [firebase_tpn_att_sent]
GO
ALTER TABLE [dbo].[asistencia] ADD  DEFAULT ((0)) FOR [firebase_tpn_dly_sent]
GO
ALTER TABLE [dbo].[asistencia] ADD  DEFAULT ((0)) FOR [email_att_sent]
GO
ALTER TABLE [dbo].[asistencia] ADD  DEFAULT ((0)) FOR [email_dly_sent]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_email_att_inserted]  DEFAULT ((0)) FOR [email_att_inserted]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_email_dly_inserted]  DEFAULT ((0)) FOR [email_dly_inserted]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_push_att_inserted]  DEFAULT ((0)) FOR [push_att_inserted]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_push_dly_inserted]  DEFAULT ((0)) FOR [push_dly_inserted]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_whatsapp_att_inserted]  DEFAULT ((0)) FOR [whatsapp_att_inserted]
GO
ALTER TABLE [dbo].[asistencia] ADD  CONSTRAINT [DF_asistencia_whatsapp_dly_inserted]  DEFAULT ((0)) FOR [whatsapp_dly_inserted]
GO
ALTER TABLE [dbo].[clase] ADD  CONSTRAINT [DF__Clase__activo__1F2E9E6D]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[clase] ADD  CONSTRAINT [DF__clase__grupo__2982DB05]  DEFAULT ((0)) FOR [grupo]
GO
ALTER TABLE [dbo].[clase] ADD  CONSTRAINT [DF__clase__prv_grupo__2A76FF3E]  DEFAULT ((0)) FOR [prv_grupo]
GO
ALTER TABLE [dbo].[comunicado_email_h] ADD  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[comunicado_email_l] ADD  DEFAULT ((0)) FOR [message_processed]
GO
ALTER TABLE [dbo].[comunicado_email_l] ADD  DEFAULT ((0)) FOR [attempts]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF__comunicad__envia__2EDC8CFF]  DEFAULT ((0)) FOR [enviar_email]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF__comunicad__envia__2FD0B138]  DEFAULT ((0)) FOR [enviar_whatsapp]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF__comunicad__envia__30C4D571]  DEFAULT ((0)) FOR [enviar_push]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF__comunicad__estad__31B8F9AA]  DEFAULT ('PENDIENTE') FOR [estado_whatsapp]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF_comunicado_h_estado_push]  DEFAULT ('PENDIENTE') FOR [estado_push]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF_comunicado_h_estado_email]  DEFAULT ('PENDIENTE') FOR [estado_email]
GO
ALTER TABLE [dbo].[comunicado_h] ADD  CONSTRAINT [DF__comunicad__fecha__35898A8E]  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[comunicado_l] ADD  CONSTRAINT [DF__comunicad__whats__3A4E3FAB]  DEFAULT ((0)) FOR [whatsapp_processed]
GO
ALTER TABLE [dbo].[comunicado_l] ADD  CONSTRAINT [DF__comunicad__whats__3B4263E4]  DEFAULT ((0)) FOR [whatsapp_attempts]
GO
ALTER TABLE [dbo].[comunicado_l] ADD  CONSTRAINT [DF__comunicad__email__3C36881D]  DEFAULT ((0)) FOR [email_processed]
GO
ALTER TABLE [dbo].[comunicado_l] ADD  CONSTRAINT [DF__comunicad__email__3D2AAC56]  DEFAULT ((0)) FOR [email_attempts]
GO
ALTER TABLE [dbo].[comunicado_l] ADD  CONSTRAINT [DF__comunicad__push___3E1ED08F]  DEFAULT ((0)) FOR [push_processed]
GO
ALTER TABLE [dbo].[comunicado_l] ADD  CONSTRAINT [DF__comunicad__push___3F12F4C8]  DEFAULT ((0)) FOR [push_attempts]
GO
ALTER TABLE [dbo].[comunicado_push_h] ADD  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[comunicado_push_l] ADD  CONSTRAINT [DF__comunicad__messa__7E8E5B5F]  DEFAULT ((0)) FOR [message_processed]
GO
ALTER TABLE [dbo].[comunicado_push_l] ADD  CONSTRAINT [DF__comunicad__attem__7F827F98]  DEFAULT ((0)) FOR [attempts]
GO
ALTER TABLE [dbo].[comunicado_wp_h] ADD  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[comunicado_wp_l] ADD  DEFAULT ((0)) FOR [message_processed]
GO
ALTER TABLE [dbo].[comunicado_wp_l] ADD  DEFAULT ((0)) FOR [attempts]
GO
ALTER TABLE [dbo].[cuotas_personalizadas] ADD  CONSTRAINT [DF__tutor_tar__tarif__4119A21D]  DEFAULT ((0)) FOR [tarifa]
GO
ALTER TABLE [dbo].[cuotas_personalizadas] ADD  CONSTRAINT [DF__CuotasPers__anyo__5708E33C]  DEFAULT (datepart(year,getdate())) FOR [anyo]
GO
ALTER TABLE [dbo].[cuotas_personalizadas] ADD  CONSTRAINT [DF__CuotasPer__activ__57FD0775]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[curso_matricula] ADD  CONSTRAINT [DF__CursoMatr__fecha__68D28DBC]  DEFAULT (getdate()) FOR [fecha_ini]
GO
ALTER TABLE [dbo].[curso_matricula] ADD  CONSTRAINT [DF__CursoMatr__fecha__69C6B1F5]  DEFAULT (getdate()) FOR [fecha_fin]
GO
ALTER TABLE [dbo].[curso_matricula] ADD  CONSTRAINT [DF__CursoMatr__activ__6ABAD62E]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[curso_matricula] ADD  DEFAULT ((0)) FOR [cerrar_curso]
GO
ALTER TABLE [dbo].[erp_from_in] ADD  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[erp_from_in] ADD  DEFAULT ((0)) FOR [processed]
GO
ALTER TABLE [dbo].[erp_from_out] ADD  CONSTRAINT [DF__erp_from___fecha__012AD0E8]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[erp_from_out] ADD  CONSTRAINT [DF__erp_from___proce__021EF521]  DEFAULT ((0)) FOR [processed]
GO
ALTER TABLE [dbo].[erp_from_out] ADD  DEFAULT ((0)) FOR [managed]
GO
ALTER TABLE [dbo].[erp_from_out] ADD  DEFAULT (getdate()) FOR [date_managed]
GO
ALTER TABLE [dbo].[evaluacion] ADD  CONSTRAINT [DF__evaluacio__perso__7B5C1DA2]  DEFAULT ((0)) FOR [peso]
GO
ALTER TABLE [dbo].[evaluacion] ADD  CONSTRAINT [DF__evaluacio__activ__607D3EDD]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[franja] ADD  CONSTRAINT [DF__horario__franja__13E89FA1]  DEFAULT ((1)) FOR [horario_verano]
GO
ALTER TABLE [dbo].[franja] ADD  CONSTRAINT [DF__franja__activo__05F8DC4F]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[histo_cuotas] ADD  CONSTRAINT [DF__Histo_cuo__id_ti__2D7CBDC4]  DEFAULT ((1)) FOR [id_tipopersona]
GO
ALTER TABLE [dbo].[histo_cuotas] ADD  CONSTRAINT [DF__Histo_cuo__id_al__5441852A]  DEFAULT ((1)) FOR [id_persona]
GO
ALTER TABLE [dbo].[histo_cuotas] ADD  CONSTRAINT [DF__Histo_cuo__id_cu__45544755]  DEFAULT ((1)) FOR [id_curso_matricula]
GO
ALTER TABLE [dbo].[histo_cuotas] ADD  CONSTRAINT [DF__Histo_cuo__cuota__3A4CA8FD]  DEFAULT ((0)) FOR [id_tarifa]
GO
ALTER TABLE [dbo].[histo_cuotas] ADD  CONSTRAINT [DF__Histo_cuo__obser__26CFC035]  DEFAULT ('') FOR [observaciones]
GO
ALTER TABLE [dbo].[histo_cuotas] ADD  CONSTRAINT [DF__Histo_cuo__Activ__3B40CD36]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_alumno] ADD  CONSTRAINT [DF__Histo_cuo__qttPa__69FBBC1F]  DEFAULT ((0)) FOR [qtt_pagada]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_alumno] ADD  CONSTRAINT [DF__Histo_cuo__fecha__6AEFE058]  DEFAULT (getdate()) FOR [fecha_pago]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_alumno] ADD  CONSTRAINT [DF__histo_cuo__tipop__07F6FEB1]  DEFAULT ((0)) FOR [tipopago]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_asegurado] ADD  DEFAULT ((0)) FOR [tipopago]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_socio] ADD  DEFAULT ((0)) FOR [tipopago]
GO
ALTER TABLE [dbo].[histo_gasto] ADD  CONSTRAINT [DF__Histo_gas__id_ti__09A971A2]  DEFAULT ((1)) FOR [id_tipogasto]
GO
ALTER TABLE [dbo].[histo_gasto] ADD  CONSTRAINT [DF__Histo_gas__fecha__0B91BA14]  DEFAULT (getdate()) FOR [fecha]
GO
ALTER TABLE [dbo].[histo_gasto] ADD  CONSTRAINT [DF__Histo_gas__fecha__0C85DE4D]  DEFAULT (getdate()) FOR [fecha_insercion]
GO
ALTER TABLE [dbo].[histo_gasto] ADD  CONSTRAINT [DF__Histo_gas__activ__0A9D95DB]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[histo_notas] ADD  CONSTRAINT [DF__histo_not__nota___2E1CA799]  DEFAULT ((0)) FOR [nota_final]
GO
ALTER TABLE [dbo].[histo_notas] ADD  CONSTRAINT [DF__Histo_not__Activ__3C34F16F]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[histo_notas] ADD  CONSTRAINT [DF__histo_not__inser__1EFA5F9A]  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[histo_prevision] ADD  CONSTRAINT [DF__histo_per__qtt_p__346A7DCC]  DEFAULT ((0)) FOR [qtt_pagar]
GO
ALTER TABLE [dbo].[histo_prevision] ADD  CONSTRAINT [DF__histo_per__fecha__3652C63E]  DEFAULT (getdate()) FOR [fecha_insert]
GO
ALTER TABLE [dbo].[horario] ADD  CONSTRAINT [DF__horario__horario__13E89FA1]  DEFAULT ((1)) FOR [horario_verano]
GO
ALTER TABLE [dbo].[horario] ADD  CONSTRAINT [DF__Horario__activo__05F8DC4F]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[horario_curso] ADD  CONSTRAINT [DF__Horarios___activ__08D548FA]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF__Infraccio__fecha__5AA469F6]  DEFAULT (getdate()) FOR [fecha_infraccion]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF__infraccio__gravi__666B225D]  DEFAULT ((0)) FOR [gravity]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF__infraccio__notif__7B51FC01]  DEFAULT ((0)) FOR [notif_sent]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF__infraccio__notif__7C46203A]  DEFAULT ((0)) FOR [notif_date_sent]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF__infraccio__notif__7D3A4473]  DEFAULT ((0)) FOR [notif_push_sent]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF__infraccio__notif__7E2E68AC]  DEFAULT ((0)) FOR [notif_push_date_sent]
GO
ALTER TABLE [dbo].[infraccion] ADD  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF_infraccion_email_inserted]  DEFAULT ((1)) FOR [email_inserted]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF_infraccion_push_inserted]  DEFAULT ((1)) FOR [push_inserted]
GO
ALTER TABLE [dbo].[infraccion] ADD  CONSTRAINT [DF_infraccion_whatsapp_inserted]  DEFAULT ((1)) FOR [whatsapp_inserted]
GO
ALTER TABLE [dbo].[integracion] ADD  DEFAULT (getdate()) FOR [fecha]
GO
ALTER TABLE [dbo].[integracion] ADD  DEFAULT ((0)) FOR [processed]
GO
ALTER TABLE [dbo].[integracion] ADD  DEFAULT ((0)) FOR [email_notif_send]
GO
ALTER TABLE [dbo].[integracion] ADD  DEFAULT ((0)) FOR [push_notif_send]
GO
ALTER TABLE [dbo].[licence] ADD  DEFAULT ((0)) FOR [e_licence]
GO
ALTER TABLE [dbo].[licence] ADD  DEFAULT ((0)) FOR [s_licence]
GO
ALTER TABLE [dbo].[licence] ADD  DEFAULT ((0)) FOR [a_licence]
GO
ALTER TABLE [dbo].[licence] ADD  DEFAULT ((0)) FOR [i_licence]
GO
ALTER TABLE [dbo].[login_attempt] ADD  CONSTRAINT [DF_login_attempt_attempted_at]  DEFAULT (getdate()) FOR [attempted_at]
GO
ALTER TABLE [dbo].[materia] ADD  CONSTRAINT [DF__materia__peso__5497563C]  DEFAULT ((0)) FOR [peso]
GO
ALTER TABLE [dbo].[materia] ADD  CONSTRAINT [DF__materia__actitud__558B7A75]  DEFAULT ((0)) FOR [actitud]
GO
ALTER TABLE [dbo].[materia] ADD  CONSTRAINT [DF__materia__activo__705EA0EB]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[materia] ADD  DEFAULT ((0)) FOR [nota_minima]
GO
ALTER TABLE [dbo].[monitorizacion] ADD  CONSTRAINT [DF__monitoriz__fecha__015F0FBB]  DEFAULT (getdate()) FOR [fecha]
GO
ALTER TABLE [dbo].[nivel] ADD  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[origen_seguro] ADD  DEFAULT ((0)) FOR [comision]
GO
ALTER TABLE [dbo].[persona] ADD  CONSTRAINT [DF__Persona__DNI__3E1D39E1]  DEFAULT ('--') FOR [dni]
GO
ALTER TABLE [dbo].[persona] ADD  CONSTRAINT [DF__Persona__fecha_a__398D8EEE]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[persona] ADD  CONSTRAINT [DF__persona__activat__1D1C38C9]  DEFAULT ((0)) FOR [activated_account]
GO
ALTER TABLE [dbo].[persona] ADD  CONSTRAINT [DF__persona__is_admi__4E498009]  DEFAULT ((0)) FOR [is_admin]
GO
ALTER TABLE [dbo].[persona] ADD  CONSTRAINT [DF_persona_lang]  DEFAULT ('es') FOR [lang]
GO
ALTER TABLE [dbo].[persona] ADD  CONSTRAINT [DF_persona_footerVisible]  DEFAULT ((0)) FOR [footerVisible]
GO
ALTER TABLE [dbo].[persona] ADD  DEFAULT ((0)) FOR [twofa_active]
GO
ALTER TABLE [dbo].[persona] ADD  DEFAULT ((0)) FOR [twofa_setup_done]
GO
ALTER TABLE [dbo].[prematricula_solicitud] ADD  DEFAULT (getdate()) FOR [fecha_solicitud]
GO
ALTER TABLE [dbo].[prematricula_solicitud] ADD  DEFAULT ('PENDIENTE') FOR [estado]
GO
ALTER TABLE [dbo].[profesor] ADD  CONSTRAINT [DF__Profesor__activo__49C3F6B7]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[profesor] ADD  CONSTRAINT [DF__Profesor__fecha___25077354]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[profesor] ADD  CONSTRAINT [DF__profesor__push_n__0C3C90E1]  DEFAULT ((1)) FOR [push_notif]
GO
ALTER TABLE [dbo].[profesor] ADD  CONSTRAINT [DF__profesor__email___0D30B51A]  DEFAULT ((1)) FOR [email_notif]
GO
ALTER TABLE [dbo].[profesor] ADD  DEFAULT ((1)) FOR [access]
GO
ALTER TABLE [dbo].[profesor] ADD  CONSTRAINT [DF_profesor_notif]  DEFAULT ((1)) FOR [notif]
GO
ALTER TABLE [dbo].[registro_vencimientos] ADD  DEFAULT (getdate()) FOR [insert_date]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF__renovacio__fecha__6ECB5E34]  DEFAULT (getdate()) FOR [fecha_renovacion]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF__renovacio__activ__6FBF826D]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF__renovacio__fireb__49AFB375]  DEFAULT ((0)) FOR [firebase_tpn_sent]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF__renovacio__fireb__552C5319]  DEFAULT ((0)) FOR [firebase_tpn_recived_sent]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF__renovacio__email__6FD55C5D]  DEFAULT ((0)) FOR [email_expire_sent]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF__renovacio__email__75CE2CD5]  DEFAULT ((0)) FOR [email_card_recived_sent]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF_renovacion_asegurado_whatsapp_inserted]  DEFAULT ((0)) FOR [whatsapp_expire_inserted]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF_renovacion_asegurado_whatsapp_card_inserted]  DEFAULT ((0)) FOR [whatsapp_card_inserted]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF_renovacion_asegurado_email_inserted]  DEFAULT ((0)) FOR [email_expire_inserted]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF_renovacion_asegurado_email_card_inserted]  DEFAULT ((0)) FOR [email_card_inserted]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF_renovacion_asegurado_push_inserted]  DEFAULT ((0)) FOR [push_expire_inserted]
GO
ALTER TABLE [dbo].[renovacion_asegurado] ADD  CONSTRAINT [DF_renovacion_asegurado_push_card_inserted]  DEFAULT ((0)) FOR [push_card_inserted]
GO
ALTER TABLE [dbo].[renovacion_asegurado_familiar] ADD  CONSTRAINT [DF__renovacio__activ__2DA7A64D]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[renovaciones_ignoradas] ADD  DEFAULT (getdate()) FOR [fecha_insert]
GO
ALTER TABLE [dbo].[sala] ADD  CONSTRAINT [DF__Sala__activo__0F824689]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[socio] ADD  CONSTRAINT [DF__Socio__activo__45F365D3]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[socio] ADD  CONSTRAINT [DF__Socio__fecha_alt__231F2AE2]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[socio] ADD  CONSTRAINT [DF__socio__push_noti__0E24D953]  DEFAULT ((1)) FOR [push_notif]
GO
ALTER TABLE [dbo].[socio] ADD  CONSTRAINT [DF__socio__email_not__0F18FD8C]  DEFAULT ((1)) FOR [email_notif]
GO
ALTER TABLE [dbo].[socio] ADD  CONSTRAINT [DF__socio__access__31E316DC]  DEFAULT ((1)) FOR [access]
GO
ALTER TABLE [dbo].[socio] ADD  CONSTRAINT [DF_socio_notif]  DEFAULT ((1)) FOR [notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__token_le__0E7913B7]  DEFAULT ((10)) FOR [token_len]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__activar___42D7CD5D]  DEFAULT ((0)) FOR [activar_alta_notas]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__dias_ren__43CBF196]  DEFAULT ((0)) FOR [dias_renovacion]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__dias_ren__746F28F1]  DEFAULT ((0)) FOR [dias_renovacion_aviso]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__benefici__40BA7AC1]  DEFAULT ((0)) FOR [beneficio_asegurado]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__enviar_a__573EB8BD]  DEFAULT ((1)) FOR [enviar_aviso_legal_seguro]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__enable_p__0DEFCF29]  DEFAULT ((0)) FOR [enable_paypal_studients]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__enable_p__0EE3F362]  DEFAULT ((0)) FOR [enable_paypal_partners]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__enable_p__0FD8179B]  DEFAULT ((0)) FOR [enable_paypal_insureds]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__enable_i__0060C9E1]  DEFAULT ((0)) FOR [enable_inscription_due]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__anyos_ma__13739E55]  DEFAULT ((0)) FOR [anyos_matricula_alumno]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__insured___683F278D]  DEFAULT ((1)) FOR [insured_expire_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__insured___69334BC6]  DEFAULT ((1)) FOR [insured_recived_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__infringe__6A276FFF]  DEFAULT ((1)) FOR [infringement_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__attendan__6B1B9438]  DEFAULT ((1)) FOR [attendance_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__report_n__6C0FB871]  DEFAULT ((1)) FOR [report_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__allow_in__348A795D]  DEFAULT ((0)) FOR [allow_inscr_same_year]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__dly_stud__00D5CB2D]  DEFAULT ((1)) FOR [dly_studient_payment_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__modelo_s__3F9217B5]  DEFAULT ((0)) FOR [modelo_seguro]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__mantener__40863BEE]  DEFAULT ((0)) FOR [mantener_tarifa_alta]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__edad_max__1EF03DF9]  DEFAULT ((100)) FOR [edad_max_cubre_hijo]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__extarnal__3203126D]  DEFAULT ((0)) FOR [external_insurance]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__benefici__24740D25]  DEFAULT ((0)) FOR [beneficio_seguro_externo]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__activar___3D0AB0C5]  DEFAULT ((0)) FOR [activar_alta_visual_notas]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF_system_studients_start_course_notif]  DEFAULT ((1)) FOR [studients_start_course_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF_system_partner_debts_notif]  DEFAULT ((1)) FOR [partner_debts_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__partners__56806A05]  DEFAULT ((1)) FOR [partners_payments_notif]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__days_dis__2A6CDD9D]  DEFAULT ((0)) FOR [days_disable_partners]
GO
ALTER TABLE [dbo].[system] ADD  CONSTRAINT [DF__system__days_dis__2B6101D6]  DEFAULT ((0)) FOR [days_disable_insureds]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__qtt_tari__503BEA1C]  DEFAULT ((0)) FOR [qtt_tarifa]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__anyo__51300E55]  DEFAULT (datepart(year,getdate())) FOR [anyo]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__id_curso__27AED5D5]  DEFAULT ((1)) FOR [id_curso_matricula]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__num_hijo__3AC1AA49]  DEFAULT ((1)) FOR [num_hijos]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF_tarifa_activo]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__estado__53CD4F35]  DEFAULT ((0)) FOR [estado]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__edad_ase__54C1736E]  DEFAULT ((0)) FOR [edad_asegurado]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__benefici__62BB5861]  DEFAULT ((0)) FOR [beneficio_seguro]
GO
ALTER TABLE [dbo].[tarifa] ADD  DEFAULT ((0)) FOR [edad_ini]
GO
ALTER TABLE [dbo].[tarifa] ADD  DEFAULT ((0)) FOR [edad_fin]
GO
ALTER TABLE [dbo].[tarifa] ADD  DEFAULT ((0)) FOR [tarifa_individual]
GO
ALTER TABLE [dbo].[tarifa] ADD  DEFAULT ((0)) FOR [entrada]
GO
ALTER TABLE [dbo].[tarifa] ADD  DEFAULT ((0)) FOR [modelo_seguro]
GO
ALTER TABLE [dbo].[tarifa] ADD  CONSTRAINT [DF__tarifa__origent__3786E199]  DEFAULT ((1)) FOR [origen]
GO
ALTER TABLE [dbo].[tema] ADD  CONSTRAINT [DF__tema__peso__7D446614]  DEFAULT ((0)) FOR [peso]
GO
ALTER TABLE [dbo].[tema] ADD  CONSTRAINT [DF__tema__activo__64ADC274]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[tema] ADD  CONSTRAINT [DF__tema__conversion__06599A59]  DEFAULT ((10)) FOR [conversion]
GO
ALTER TABLE [dbo].[tipo_concepto_gasto] ADD  CONSTRAINT [DF__tipo_conc__inclu__3746EA77]  DEFAULT ((0)) FOR [incluir_en_prevision]
GO
ALTER TABLE [dbo].[tipo_concepto_gasto] ADD  CONSTRAINT [DF__tipo_conc__inclu__383B0EB0]  DEFAULT ((0)) FOR [incluir_en_histogasto]
GO
ALTER TABLE [dbo].[tipo_concepto_gasto] ADD  CONSTRAINT [DF__tipo_conc__activ__4F72AE6C]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[tipo_gasto] ADD  CONSTRAINT [DF__TipoGasto__activ__5CD6CB2B]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[tipo_persona] ADD  CONSTRAINT [DF__TipoPerso__activ__59063A47]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[tutor] ADD  CONSTRAINT [DF__Tutor__activo__3C69FB99]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[tutor] ADD  CONSTRAINT [DF__Tutor__fecha_alt__24134F1B]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[tutor] ADD  CONSTRAINT [DF__tutor__push_noti__0A54486F]  DEFAULT ((1)) FOR [push_notif]
GO
ALTER TABLE [dbo].[tutor] ADD  CONSTRAINT [DF__tutor__email_not__0B486CA8]  DEFAULT ((1)) FOR [email_notif]
GO
ALTER TABLE [dbo].[tutor] ADD  DEFAULT ((1)) FOR [access]
GO
ALTER TABLE [dbo].[tutor] ADD  CONSTRAINT [DF_tutor_notif]  DEFAULT ((1)) FOR [notif]
GO
ALTER TABLE [dbo].[usr] ADD  CONSTRAINT [DF__usr__Activo__52593CB8]  DEFAULT ((1)) FOR [activo]
GO
ALTER TABLE [dbo].[usr] ADD  CONSTRAINT [DF__usr__passUpdated__5441852A]  DEFAULT ((0)) FOR [passUpdated]
GO
ALTER TABLE [dbo].[usr] ADD  CONSTRAINT [DF_usr_in_transact]  DEFAULT ((0)) FOR [in_transact]
GO
ALTER TABLE [dbo].[usr] ADD  CONSTRAINT [DF__usr__privilegios__4BD727B2]  DEFAULT ('100010001000') FOR [privilegios]
GO
ALTER TABLE [dbo].[usr] ADD  CONSTRAINT [DF__usr__fecha_alta__302F0D3D]  DEFAULT (getdate()) FOR [fecha_alta]
GO
ALTER TABLE [dbo].[usr] ADD  DEFAULT ((1)) FOR [access]
GO
ALTER TABLE [dbo].[usr] ADD  CONSTRAINT [DF_usr_notif]  DEFAULT ((1)) FOR [notif]
GO
ALTER TABLE [dbo].[valoracion_eval] ADD  CONSTRAINT [DF__valoracio__actit__01D41107]  DEFAULT ((0)) FOR [actitud]
GO
ALTER TABLE [dbo].[vencimientos] ADD  CONSTRAINT [DF__Vencimient__anyo__7869D707]  DEFAULT (datepart(year,getdate())) FOR [anyo]
GO
ALTER TABLE [dbo].[vencimientos] ADD  CONSTRAINT [DF__vencimien__num_h__0781FD65]  DEFAULT ((0)) FOR [num_hijos]
GO
ALTER TABLE [dbo].[vencimientos] ADD  CONSTRAINT [DF__Vencimien__fecha__795DFB40]  DEFAULT (getdate()) FOR [fecha_fin]
GO
ALTER TABLE [dbo].[vencimientos] ADD  CONSTRAINT [DF__Vencimien__marge__09946309]  DEFAULT ((0)) FOR [margen]
GO
ALTER TABLE [dbo].[vencimientos] ADD  DEFAULT ((0)) FOR [qtt_vencimiento_socio]
GO
ALTER TABLE [dbo].[abono_profesor]  WITH CHECK ADD  CONSTRAINT [FK__abono_pro__id_cu__6B4FD30B] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[abono_profesor] CHECK CONSTRAINT [FK__abono_pro__id_cu__6B4FD30B]
GO
ALTER TABLE [dbo].[abono_profesor]  WITH CHECK ADD  CONSTRAINT [FK__abono_pro__id_pr__6C43F744] FOREIGN KEY([id_profesor])
REFERENCES [dbo].[profesor] ([id_profesor])
GO
ALTER TABLE [dbo].[abono_profesor] CHECK CONSTRAINT [FK__abono_pro__id_pr__6C43F744]
GO
ALTER TABLE [dbo].[alumno]  WITH CHECK ADD  CONSTRAINT [FK__Alumno__id_alumn__3C69FB99] FOREIGN KEY([id_alumno])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[alumno] CHECK CONSTRAINT [FK__Alumno__id_alumn__3C69FB99]
GO
ALTER TABLE [dbo].[alumno]  WITH CHECK ADD  CONSTRAINT [FK__Alumno__id_tutor__3D5E1FD2] FOREIGN KEY([id_tutor])
REFERENCES [dbo].[tutor] ([id_tutor])
GO
ALTER TABLE [dbo].[alumno] CHECK CONSTRAINT [FK__Alumno__id_tutor__3D5E1FD2]
GO
ALTER TABLE [dbo].[alumno_clase]  WITH CHECK ADD  CONSTRAINT [FK__Alumno_cl__id_al__48CFD27E] FOREIGN KEY([id_alumno])
REFERENCES [dbo].[alumno] ([id_alumno])
GO
ALTER TABLE [dbo].[alumno_clase] CHECK CONSTRAINT [FK__Alumno_cl__id_al__48CFD27E]
GO
ALTER TABLE [dbo].[alumno_clase]  WITH CHECK ADD  CONSTRAINT [FK__Alumno_cl__id_cl__656C112C] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[alumno_clase] CHECK CONSTRAINT [FK__Alumno_cl__id_cl__656C112C]
GO
ALTER TABLE [dbo].[alumno_clase]  WITH CHECK ADD  CONSTRAINT [FK__Alumno_cl__id_cu__6CA31EA0] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[alumno_clase] CHECK CONSTRAINT [FK__Alumno_cl__id_cu__6CA31EA0]
GO
ALTER TABLE [dbo].[alumno_clase_materia]  WITH CHECK ADD  CONSTRAINT [FK__alumno_cl__id_al__733B0D96] FOREIGN KEY([id_alumno_clase])
REFERENCES [dbo].[alumno_clase] ([id_alumno_clase])
GO
ALTER TABLE [dbo].[alumno_clase_materia] CHECK CONSTRAINT [FK__alumno_cl__id_al__733B0D96]
GO
ALTER TABLE [dbo].[alumno_clase_materia]  WITH CHECK ADD  CONSTRAINT [FK__alumno_cl__id_ma__742F31CF] FOREIGN KEY([id_materia])
REFERENCES [dbo].[materia] ([id_materia])
GO
ALTER TABLE [dbo].[alumno_clase_materia] CHECK CONSTRAINT [FK__alumno_cl__id_ma__742F31CF]
GO
ALTER TABLE [dbo].[asegurado]  WITH CHECK ADD  CONSTRAINT [FK__Asegurado__id_as__00AA174D] FOREIGN KEY([id_asegurado])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[asegurado] CHECK CONSTRAINT [FK__Asegurado__id_as__00AA174D]
GO
ALTER TABLE [dbo].[asegurado]  WITH CHECK ADD FOREIGN KEY([id_origen_seguro])
REFERENCES [dbo].[origen_seguro] ([id_origen_seguro])
GO
ALTER TABLE [dbo].[asistencia]  WITH CHECK ADD  CONSTRAINT [FK__Asistenci__id_al__025D5595] FOREIGN KEY([id_alumno])
REFERENCES [dbo].[alumno] ([id_alumno])
GO
ALTER TABLE [dbo].[asistencia] CHECK CONSTRAINT [FK__Asistenci__id_al__025D5595]
GO
ALTER TABLE [dbo].[asistencia]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_cl__0020D2BF] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[asistencia] CHECK CONSTRAINT [FK__asistenci__id_cl__0020D2BF]
GO
ALTER TABLE [dbo].[asistencia]  WITH CHECK ADD  CONSTRAINT [FK__Asistenci__id_cu__035179CE] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[asistencia] CHECK CONSTRAINT [FK__Asistenci__id_cu__035179CE]
GO
ALTER TABLE [dbo].[asistencia]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_ev__3EA8151D] FOREIGN KEY([id_evaluacion])
REFERENCES [dbo].[evaluacion] ([id_evaluacion])
GO
ALTER TABLE [dbo].[asistencia] CHECK CONSTRAINT [FK__asistenci__id_ev__3EA8151D]
GO
ALTER TABLE [dbo].[asistencia]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_ma__2E26C93A] FOREIGN KEY([id_materia])
REFERENCES [dbo].[materia] ([id_materia])
GO
ALTER TABLE [dbo].[asistencia] CHECK CONSTRAINT [FK__asistenci__id_ma__2E26C93A]
GO
ALTER TABLE [dbo].[asistencias_ignoradas]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_cl__45750E3D] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[asistencias_ignoradas] CHECK CONSTRAINT [FK__asistenci__id_cl__45750E3D]
GO
ALTER TABLE [dbo].[asistencias_ignoradas]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_cu__438CC5CB] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[asistencias_ignoradas] CHECK CONSTRAINT [FK__asistenci__id_cu__438CC5CB]
GO
ALTER TABLE [dbo].[asistencias_ignoradas]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_ev__4480EA04] FOREIGN KEY([id_evaluacion])
REFERENCES [dbo].[evaluacion] ([id_evaluacion])
GO
ALTER TABLE [dbo].[asistencias_ignoradas] CHECK CONSTRAINT [FK__asistenci__id_ev__4480EA04]
GO
ALTER TABLE [dbo].[asistencias_ignoradas]  WITH CHECK ADD  CONSTRAINT [FK__asistenci__id_ma__46693276] FOREIGN KEY([id_materia])
REFERENCES [dbo].[materia] ([id_materia])
GO
ALTER TABLE [dbo].[asistencias_ignoradas] CHECK CONSTRAINT [FK__asistenci__id_ma__46693276]
GO
ALTER TABLE [dbo].[clase]  WITH CHECK ADD FOREIGN KEY([id_nivel])
REFERENCES [dbo].[nivel] ([id_nivel])
GO
ALTER TABLE [dbo].[comunicado_email_l]  WITH CHECK ADD FOREIGN KEY([id_comunicado_email_h])
REFERENCES [dbo].[comunicado_email_h] ([id_comunicado_email_h])
GO
ALTER TABLE [dbo].[comunicado_email_l]  WITH CHECK ADD FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[comunicado_l]  WITH CHECK ADD  CONSTRAINT [FK__comunicad__id_co__3865F739] FOREIGN KEY([id_comunicado])
REFERENCES [dbo].[comunicado_h] ([id_comunicado])
GO
ALTER TABLE [dbo].[comunicado_l] CHECK CONSTRAINT [FK__comunicad__id_co__3865F739]
GO
ALTER TABLE [dbo].[comunicado_l]  WITH CHECK ADD  CONSTRAINT [FK__comunicad__id_pe__395A1B72] FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[comunicado_l] CHECK CONSTRAINT [FK__comunicad__id_pe__395A1B72]
GO
ALTER TABLE [dbo].[comunicado_push_l]  WITH CHECK ADD  CONSTRAINT [FK__comunicad__id_co__7CA612ED] FOREIGN KEY([id_comunicado_push_h])
REFERENCES [dbo].[comunicado_push_h] ([id_comunicado_push_h])
GO
ALTER TABLE [dbo].[comunicado_push_l] CHECK CONSTRAINT [FK__comunicad__id_co__7CA612ED]
GO
ALTER TABLE [dbo].[comunicado_push_l]  WITH CHECK ADD  CONSTRAINT [FK__comunicad__id_pe__7D9A3726] FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[comunicado_push_l] CHECK CONSTRAINT [FK__comunicad__id_pe__7D9A3726]
GO
ALTER TABLE [dbo].[comunicado_wp_l]  WITH CHECK ADD FOREIGN KEY([id_comunicado_wp_h])
REFERENCES [dbo].[comunicado_wp_h] ([id_comunicado_wp_h])
GO
ALTER TABLE [dbo].[comunicado_wp_l]  WITH CHECK ADD FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[cuotas_personalizadas]  WITH CHECK ADD  CONSTRAINT [FK__CuotasPer__id_ti__505BE5AD] FOREIGN KEY([id_tipopersona])
REFERENCES [dbo].[tipo_persona] ([id_tipopersona])
GO
ALTER TABLE [dbo].[cuotas_personalizadas] CHECK CONSTRAINT [FK__CuotasPer__id_ti__505BE5AD]
GO
ALTER TABLE [dbo].[cuotas_personalizadas]  WITH CHECK ADD  CONSTRAINT [FK__tutor_tar__id_cu__40257DE4] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[cuotas_personalizadas] CHECK CONSTRAINT [FK__tutor_tar__id_cu__40257DE4]
GO
ALTER TABLE [dbo].[dispositivo]  WITH CHECK ADD  CONSTRAINT [FK__dispositi__id_pe__5EAAD05B] FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[dispositivo] CHECK CONSTRAINT [FK__dispositi__id_pe__5EAAD05B]
GO
ALTER TABLE [dbo].[evaluacion]  WITH CHECK ADD  CONSTRAINT [FK__evaluacio__id_cu__7A67F969] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[evaluacion] CHECK CONSTRAINT [FK__evaluacio__id_cu__7A67F969]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_asegurado]  WITH CHECK ADD  CONSTRAINT [FK__histo_cuo__id_hi__3726238F] FOREIGN KEY([id_histo_cuota])
REFERENCES [dbo].[histo_cuotas] ([id_histo_cuota])
GO
ALTER TABLE [dbo].[histo_cuotas_linea_asegurado] CHECK CONSTRAINT [FK__histo_cuo__id_hi__3726238F]
GO
ALTER TABLE [dbo].[histo_cuotas_linea_socio]  WITH CHECK ADD  CONSTRAINT [FK__histo_cuo__id_hi__3AF6B473] FOREIGN KEY([id_histo_cuota])
REFERENCES [dbo].[histo_cuotas] ([id_histo_cuota])
GO
ALTER TABLE [dbo].[histo_cuotas_linea_socio] CHECK CONSTRAINT [FK__histo_cuo__id_hi__3AF6B473]
GO
ALTER TABLE [dbo].[histo_gasto]  WITH CHECK ADD  CONSTRAINT [FK__histo_gas__id_hi__44A0E595] FOREIGN KEY([id_histo_prevision])
REFERENCES [dbo].[histo_prevision] ([id_histo_prevision])
GO
ALTER TABLE [dbo].[histo_gasto] CHECK CONSTRAINT [FK__histo_gas__id_hi__44A0E595]
GO
ALTER TABLE [dbo].[histo_prevision]  WITH CHECK ADD  CONSTRAINT [FK__histo_per__id_co__355EA205] FOREIGN KEY([id_tipo_concepto_gasto])
REFERENCES [dbo].[tipo_concepto_gasto] ([id_tipo_concepto_gasto])
GO
ALTER TABLE [dbo].[histo_prevision] CHECK CONSTRAINT [FK__histo_per__id_co__355EA205]
GO
ALTER TABLE [dbo].[histo_prevision]  WITH CHECK ADD  CONSTRAINT [FK__histo_per__id_pe__33765993] FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[histo_prevision] CHECK CONSTRAINT [FK__histo_per__id_pe__33765993]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__horario_c__id_ev__63E3BB6D] FOREIGN KEY([id_evaluacion])
REFERENCES [dbo].[evaluacion] ([id_evaluacion])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__horario_c__id_ev__63E3BB6D]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__horario_c__id_ma__79E80B25] FOREIGN KEY([id_materia])
REFERENCES [dbo].[materia] ([id_materia])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__horario_c__id_ma__79E80B25]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__horario_c__id_pr__2AAB3E11] FOREIGN KEY([id_profesor])
REFERENCES [dbo].[profesor] ([id_profesor])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__horario_c__id_pr__2AAB3E11]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_cl__09C96D33] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_cl__09C96D33]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_cl__125EB334] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_cl__125EB334]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_cl__190BB0C3] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_cl__190BB0C3]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_cu__0ABD916C] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_cu__0ABD916C]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_cu__1352D76D] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_cu__1352D76D]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_cu__19FFD4FC] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_cu__19FFD4FC]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_ho__0BB1B5A5] FOREIGN KEY([id_horario])
REFERENCES [dbo].[horario] ([id_horario])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_ho__0BB1B5A5]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_ho__1446FBA6] FOREIGN KEY([id_horario])
REFERENCES [dbo].[horario] ([id_horario])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_ho__1446FBA6]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_ho__1AF3F935] FOREIGN KEY([id_horario])
REFERENCES [dbo].[horario] ([id_horario])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_ho__1AF3F935]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_sa__153B1FDF] FOREIGN KEY([id_sala])
REFERENCES [dbo].[sala] ([id_sala])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_sa__153B1FDF]
GO
ALTER TABLE [dbo].[horario_curso]  WITH CHECK ADD  CONSTRAINT [FK__Horarios___id_sa__1BE81D6E] FOREIGN KEY([id_sala])
REFERENCES [dbo].[sala] ([id_sala])
GO
ALTER TABLE [dbo].[horario_curso] CHECK CONSTRAINT [FK__Horarios___id_sa__1BE81D6E]
GO
ALTER TABLE [dbo].[integracion]  WITH CHECK ADD FOREIGN KEY([id_cuota_personalizada])
REFERENCES [dbo].[cuotas_personalizadas] ([id_cuota_personalizada])
GO
ALTER TABLE [dbo].[integracion]  WITH CHECK ADD FOREIGN KEY([id_histo_cuota])
REFERENCES [dbo].[histo_cuotas] ([id_histo_cuota])
GO
ALTER TABLE [dbo].[integracion]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_pe__6F363DDF] FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[integracion] CHECK CONSTRAINT [FK__integraci__id_pe__6F363DDF]
GO
ALTER TABLE [dbo].[integracion]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_re__7212AA8A] FOREIGN KEY([id_renovacion_asegurado])
REFERENCES [dbo].[renovacion_asegurado] ([id_renovacion_asegurado])
GO
ALTER TABLE [dbo].[integracion] CHECK CONSTRAINT [FK__integraci__id_re__7212AA8A]
GO
ALTER TABLE [dbo].[integracion]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_ta__7306CEC3] FOREIGN KEY([id_tarifa])
REFERENCES [dbo].[tarifa] ([id_tarifa])
GO
ALTER TABLE [dbo].[integracion] CHECK CONSTRAINT [FK__integraci__id_ta__7306CEC3]
GO
ALTER TABLE [dbo].[integracion]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_us__77CB83E0] FOREIGN KEY([id_usr_trans])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[integracion] CHECK CONSTRAINT [FK__integraci__id_us__77CB83E0]
GO
ALTER TABLE [dbo].[integraciones]  WITH CHECK ADD FOREIGN KEY([id_cuota_personalizada])
REFERENCES [dbo].[cuotas_personalizadas] ([id_cuota_personalizada])
GO
ALTER TABLE [dbo].[integraciones]  WITH CHECK ADD FOREIGN KEY([id_histo_cuota])
REFERENCES [dbo].[histo_cuotas] ([id_histo_cuota])
GO
ALTER TABLE [dbo].[integraciones]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_pe__22EAEC0F] FOREIGN KEY([id_persona])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[integraciones] CHECK CONSTRAINT [FK__integraci__id_pe__22EAEC0F]
GO
ALTER TABLE [dbo].[integraciones]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_re__24D33481] FOREIGN KEY([id_renovacion_asegurado])
REFERENCES [dbo].[renovacion_asegurado] ([id_renovacion_asegurado])
GO
ALTER TABLE [dbo].[integraciones] CHECK CONSTRAINT [FK__integraci__id_re__24D33481]
GO
ALTER TABLE [dbo].[integraciones]  WITH CHECK ADD  CONSTRAINT [FK__integraci__id_ta__25C758BA] FOREIGN KEY([id_tarifa])
REFERENCES [dbo].[tarifa] ([id_tarifa])
GO
ALTER TABLE [dbo].[integraciones] CHECK CONSTRAINT [FK__integraci__id_ta__25C758BA]
GO
ALTER TABLE [dbo].[materia]  WITH CHECK ADD  CONSTRAINT [FK__materia__id_clas__53A33203] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[materia] CHECK CONSTRAINT [FK__materia__id_clas__53A33203]
GO
ALTER TABLE [dbo].[materia]  WITH CHECK ADD  CONSTRAINT [FK__materia__id_curs__51BAE991] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[materia] CHECK CONSTRAINT [FK__materia__id_curs__51BAE991]
GO
ALTER TABLE [dbo].[materia]  WITH CHECK ADD  CONSTRAINT [FK__materia__id_eval__52AF0DCA] FOREIGN KEY([id_evaluacion])
REFERENCES [dbo].[evaluacion] ([id_evaluacion])
GO
ALTER TABLE [dbo].[materia] CHECK CONSTRAINT [FK__materia__id_eval__52AF0DCA]
GO
ALTER TABLE [dbo].[prematricula_alumno]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_alumno_alumno] FOREIGN KEY([id_alumno])
REFERENCES [dbo].[alumno] ([id_alumno])
GO
ALTER TABLE [dbo].[prematricula_alumno] CHECK CONSTRAINT [FK_prematricula_alumno_alumno]
GO
ALTER TABLE [dbo].[prematricula_alumno]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_alumno_clase] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[prematricula_alumno] CHECK CONSTRAINT [FK_prematricula_alumno_clase]
GO
ALTER TABLE [dbo].[prematricula_alumno]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_alumno_solicitud] FOREIGN KEY([id_solicitud])
REFERENCES [dbo].[prematricula_solicitud] ([id_solicitud])
GO
ALTER TABLE [dbo].[prematricula_alumno] CHECK CONSTRAINT [FK_prematricula_alumno_solicitud]
GO
ALTER TABLE [dbo].[prematricula_config]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_config_curso] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[prematricula_config] CHECK CONSTRAINT [FK_prematricula_config_curso]
GO
ALTER TABLE [dbo].[prematricula_horario_preferencia]  WITH CHECK ADD  CONSTRAINT [FK_prematr_horario_preferencia_alumno] FOREIGN KEY([id_prematricula_alumno])
REFERENCES [dbo].[prematricula_alumno] ([id_prematricula_alumno])
GO
ALTER TABLE [dbo].[prematricula_horario_preferencia] CHECK CONSTRAINT [FK_prematr_horario_preferencia_alumno]
GO
ALTER TABLE [dbo].[prematricula_horario_preferencia]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_horario_preferencia_horario] FOREIGN KEY([id_horario_curso])
REFERENCES [dbo].[horario_curso] ([id_horario_curso])
GO
ALTER TABLE [dbo].[prematricula_horario_preferencia] CHECK CONSTRAINT [FK_prematricula_horario_preferencia_horario]
GO
ALTER TABLE [dbo].[prematricula_solicitud]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_solicitud_curso] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[prematricula_solicitud] CHECK CONSTRAINT [FK_prematricula_solicitud_curso]
GO
ALTER TABLE [dbo].[prematricula_solicitud]  WITH CHECK ADD  CONSTRAINT [FK_prematricula_solicitud_tutor] FOREIGN KEY([id_tutor])
REFERENCES [dbo].[tutor] ([id_tutor])
GO
ALTER TABLE [dbo].[prematricula_solicitud] CHECK CONSTRAINT [FK_prematricula_solicitud_tutor]
GO
ALTER TABLE [dbo].[profesor]  WITH CHECK ADD  CONSTRAINT [FK__Profesor__id_per__4316F928] FOREIGN KEY([id_profesor])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[profesor] CHECK CONSTRAINT [FK__Profesor__id_per__4316F928]
GO
ALTER TABLE [dbo].[registro_vencimientos]  WITH CHECK ADD FOREIGN KEY([id_vencimiento])
REFERENCES [dbo].[vencimientos] ([id_vencimiento])
GO
ALTER TABLE [dbo].[renovacion_asegurado]  WITH CHECK ADD  CONSTRAINT [FK__renovacio__id_as__6DD739FB] FOREIGN KEY([id_asegurado])
REFERENCES [dbo].[asegurado] ([id_asegurado])
GO
ALTER TABLE [dbo].[renovacion_asegurado] CHECK CONSTRAINT [FK__renovacio__id_as__6DD739FB]
GO
ALTER TABLE [dbo].[renovacion_asegurado_familiar]  WITH CHECK ADD  CONSTRAINT [FK__renovacio__id_re__01DE32A8] FOREIGN KEY([id_renovacion_asegurado])
REFERENCES [dbo].[renovacion_asegurado] ([id_renovacion_asegurado])
GO
ALTER TABLE [dbo].[renovacion_asegurado_familiar] CHECK CONSTRAINT [FK__renovacio__id_re__01DE32A8]
GO
ALTER TABLE [dbo].[renovaciones_ignoradas]  WITH CHECK ADD  CONSTRAINT [FK__renovacio__id_re__583DC9EE] FOREIGN KEY([id_renovacion_asegurado])
REFERENCES [dbo].[renovacion_asegurado] ([id_renovacion_asegurado])
GO
ALTER TABLE [dbo].[renovaciones_ignoradas] CHECK CONSTRAINT [FK__renovacio__id_re__583DC9EE]
GO
ALTER TABLE [dbo].[system]  WITH CHECK ADD  CONSTRAINT [FK__system__id_licen__62465715] FOREIGN KEY([id_licence])
REFERENCES [dbo].[licence] ([id_licence])
GO
ALTER TABLE [dbo].[system] CHECK CONSTRAINT [FK__system__id_licen__62465715]
GO
ALTER TABLE [dbo].[tarifa]  WITH CHECK ADD  CONSTRAINT [FK__tarifa__id_curso__28A2FA0E] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[tarifa] CHECK CONSTRAINT [FK__tarifa__id_curso__28A2FA0E]
GO
ALTER TABLE [dbo].[tarifa]  WITH CHECK ADD  CONSTRAINT [FK__tarifa__id_tipop__5224328E] FOREIGN KEY([id_tipopersona])
REFERENCES [dbo].[tipo_persona] ([id_tipopersona])
GO
ALTER TABLE [dbo].[tarifa] CHECK CONSTRAINT [FK__tarifa__id_tipop__5224328E]
GO
ALTER TABLE [dbo].[tema]  WITH CHECK ADD  CONSTRAINT [FK__tema__id_clase__7F2CAE86] FOREIGN KEY([id_clase])
REFERENCES [dbo].[clase] ([id_clase])
GO
ALTER TABLE [dbo].[tema] CHECK CONSTRAINT [FK__tema__id_clase__7F2CAE86]
GO
ALTER TABLE [dbo].[tema]  WITH CHECK ADD  CONSTRAINT [FK__tema__id_curso_m__63B99E3B] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[tema] CHECK CONSTRAINT [FK__tema__id_curso_m__63B99E3B]
GO
ALTER TABLE [dbo].[tema]  WITH CHECK ADD  CONSTRAINT [FK__tema__id_evaluac__7E388A4D] FOREIGN KEY([id_evaluacion])
REFERENCES [dbo].[evaluacion] ([id_evaluacion])
GO
ALTER TABLE [dbo].[tema] CHECK CONSTRAINT [FK__tema__id_evaluac__7E388A4D]
GO
ALTER TABLE [dbo].[tema]  WITH CHECK ADD  CONSTRAINT [FK__tema__id_materia__65A1E6AD] FOREIGN KEY([id_materia])
REFERENCES [dbo].[materia] ([id_materia])
GO
ALTER TABLE [dbo].[tema] CHECK CONSTRAINT [FK__tema__id_materia__65A1E6AD]
GO
ALTER TABLE [dbo].[tipo_concepto_gasto]  WITH CHECK ADD  CONSTRAINT [FK__tipo_conc__id_ti__4E7E8A33] FOREIGN KEY([id_tipogasto])
REFERENCES [dbo].[tipo_gasto] ([id_tipogasto])
GO
ALTER TABLE [dbo].[tipo_concepto_gasto] CHECK CONSTRAINT [FK__tipo_conc__id_ti__4E7E8A33]
GO
ALTER TABLE [dbo].[tutor]  WITH CHECK ADD  CONSTRAINT [FK__Tutor__id_tutor__38996AB5] FOREIGN KEY([id_tutor])
REFERENCES [dbo].[persona] ([id_persona])
GO
ALTER TABLE [dbo].[tutor] CHECK CONSTRAINT [FK__Tutor__id_tutor__38996AB5]
GO
ALTER TABLE [dbo].[valoracion_eval]  WITH CHECK ADD  CONSTRAINT [FK__valoracio__id_al__02C83540] FOREIGN KEY([id_alumno])
REFERENCES [dbo].[alumno] ([id_alumno])
GO
ALTER TABLE [dbo].[valoracion_eval] CHECK CONSTRAINT [FK__valoracio__id_al__02C83540]
GO
ALTER TABLE [dbo].[valoracion_eval]  WITH CHECK ADD  CONSTRAINT [FK__valoracio__id_ev__03BC5979] FOREIGN KEY([id_evaluacion])
REFERENCES [dbo].[evaluacion] ([id_evaluacion])
GO
ALTER TABLE [dbo].[valoracion_eval] CHECK CONSTRAINT [FK__valoracio__id_ev__03BC5979]
GO
ALTER TABLE [dbo].[valoracion_eval]  WITH CHECK ADD  CONSTRAINT [FK__valoracio__id_ma__12FE9D09] FOREIGN KEY([id_materia])
REFERENCES [dbo].[materia] ([id_materia])
GO
ALTER TABLE [dbo].[valoracion_eval] CHECK CONSTRAINT [FK__valoracio__id_ma__12FE9D09]
GO
ALTER TABLE [dbo].[vencimientos]  WITH CHECK ADD  CONSTRAINT [FK__Vencimien__id_cu__7A521F79] FOREIGN KEY([id_curso_matricula])
REFERENCES [dbo].[curso_matricula] ([id_curso_matricula])
GO
ALTER TABLE [dbo].[vencimientos] CHECK CONSTRAINT [FK__Vencimien__id_cu__7A521F79]
GO
ALTER TABLE [dbo].[vencimientos]  WITH CHECK ADD  CONSTRAINT [FK__Vencimien__id_ti__7B4643B2] FOREIGN KEY([id_tipopersona])
REFERENCES [dbo].[tipo_persona] ([id_tipopersona])
GO
ALTER TABLE [dbo].[vencimientos] CHECK CONSTRAINT [FK__Vencimien__id_ti__7B4643B2]
GO
ALTER TABLE [dbo].[curso_matricula]  WITH CHECK ADD  CONSTRAINT [u_ini_lt_fin] CHECK  (([fecha_ini]<[fecha_fin]))
GO
ALTER TABLE [dbo].[curso_matricula] CHECK CONSTRAINT [u_ini_lt_fin]
GO
ALTER TABLE [dbo].[prematricula_config]  WITH CHECK ADD  CONSTRAINT [CK_prematricula_config_fechas] CHECK  (([fecha_fin]>=[fecha_ini]))
GO
ALTER TABLE [dbo].[prematricula_config] CHECK CONSTRAINT [CK_prematricula_config_fechas]
GO
/****** Object:  StoredProcedure [dbo].[p_pivot_temas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE procedure [dbo].[p_pivot_temas] (
		@id_materia varchar(100)
) as 

DECLARE @cols AS NVARCHAR(MAX),
    @query  AS NVARCHAR(MAX)

select @cols = STUFF((SELECT ',' + QUOTENAME(codigo) 
                    from tema
					where id_curso_matricula = (select id_curso_matricula from curso_matricula WHERE getdate() between fecha_ini and fecha_fin)
						AND id_materia = @id_materia
                    group by codigo
                    order by codigo
            FOR XML PATH(''), TYPE
            ).value('.', 'NVARCHAR(MAX)') 
        ,1,1,'')

set @query = N'SELECT ' + @cols + N' from 
             (
                select codigo
                from tema
				where id_curso_matricula = (select id_curso_matricula from curso_matricula WHERE getdate() between fecha_ini and fecha_fin) and id_materia = '+ @id_materia +'
				group by codigo
            ) x
            pivot 
            (
                max(codigo)
                for codigo in (' + @cols + N')
            ) p '

exec sp_executesql @query;
GO
/****** Object:  StoredProcedure [dbo].[renovar_asegurado]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE procedure [dbo].[renovar_asegurado] (@id_renovacion_asegurado int, @id_asegurado int, @fecha_renovacion datetime, @fecha_exped datetime, @fecha_expire datetime, @id_usr_trans int)
as

DECLARE @dias INT
DECLARE @anyos_renov INT
DECLARE @qtt INT = 1
DECLARE @qtt_exist INT = 0
DECLARE @expire_bult_date DATE
DECLARE @id_renovacion_asegurado_inserted INT

UPDATE renovacion_asegurado SET fecha_exped = @fecha_exped, fecha_expire = @fecha_expire, id_usr_trans = @id_usr_trans WHERE id_renovacion_asegurado = @id_renovacion_asegurado

SELECT @anyos_renov = DATEDIFF(YEAR, @fecha_renovacion, @fecha_expire)

IF @anyos_renov >  1
BEGIN
	WHILE @qtt <= @anyos_renov - 1
	BEGIN
		SELECT @expire_bult_date = DATEADD(year,@qtt, @fecha_renovacion)
		SELECT @expire_bult_date = DATEADD(DAY,-1, @expire_bult_date)

		IF @expire_bult_date < @fecha_expire
		BEGIN
			SELECT @qtt_exist = COUNT(1) FROM renovacion_asegurado WHERE id_asegurado = @id_asegurado AND fecha_expire = @expire_bult_date

			IF @qtt_exist <= 0
			BEGIN
				INSERT INTO renovacion_asegurado (id_asegurado,fecha_renovacion,fecha_exped,fecha_expire,id_usr_trans)
				VALUES(@id_asegurado,@fecha_renovacion,@fecha_exped,@expire_bult_date,@id_usr_trans)

				SELECT @id_renovacion_asegurado_inserted = MAX(id_renovacion_asegurado) FROM renovacion_asegurado

				INSERT INTO renovacion_asegurado_familiar(id_renovacion_asegurado,dni,fecha_nacimiento,nombre,apellidos,id_parent,activo,sexo,id_usr_trans)
				SELECT @id_renovacion_asegurado_inserted,dni,fecha_nacimiento,nombre,apellidos,id_parent,activo,sexo,@id_usr_trans
				FROM renovacion_asegurado_familiar
				WHERE id_renovacion_asegurado = @id_renovacion_asegurado
			END
		END
		ELSE
		BEGIN
			SELECT @dias = DATEDIFF(DAY,@expire_bult_date,@fecha_expire)
			SELECT @expire_bult_date = DATEADD(DAY,-@dias,@fecha_expire)
		END

		SET @qtt = @qtt + 1
	END
END
GO
/****** Object:  StoredProcedure [dbo].[sp_actualizar_tarifas]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE procedure [dbo].[sp_actualizar_tarifas] 
(
     @ID_PERSONA INT
	 , @ID_TIPOPERSONA INT
	 , @ANYO INT
	 , @ID_CURSO_MATRICULA INT
	 , @NUM_HIJOS INT
	 , @ID_RENOVACION_ASEGURADO INT
	 , @TABORI varchar(25)
	 , @OPERATION VARCHAR(15)
	 , @ID_USR_TRANS INT
)
AS
BEGIN
	-- VARIABLES
	DECLARE @id_tarifa	INT 
	DECLARE @id_tarifa_soltero	INT
	DECLARE @edad_asegurado INT
	DECLARE @id_cuota_personalizada INT
	DECLARE @activo		INT
	DECLARE @qtt INT
	DECLARE @ID_HISTO_CUOTA INT
	DECLARE @modelo_seguro INT

	IF UPPER(@TABORI) = 'ALUMNO_CLASE'
	BEGIN
		SELECT @id_tarifa = id_tarifa 
		FROM tarifa 
		WHERE id_tipopersona = @ID_TIPOPERSONA 
			AND id_curso_matricula = @ID_CURSO_MATRICULA
			AND num_hijos = @NUM_HIJOS
			AND activo = 1

		IF UPPER(@OPERATION) = 'INSERT'
		BEGIN
			-- Primer hijo inscrito del tutor. Creamos registro de pago en histo_cuotas.
			INSERT INTO histo_cuotas(id_tipopersona,id_persona,anyo,id_curso_matricula,id_renovacion_asegurado,id_tarifa,id_cuota_personalizada,observaciones,activo,id_usr_trans) 
			VALUES(@ID_TIPOPERSONA,@ID_PERSONA,@ANYO,@ID_CURSO_MATRICULA,null,@id_tarifa,null,null,1,@ID_USR_TRANS)
		END 
		ELSE IF UPPER(@OPERATION) = 'UPDATE'
		BEGIN
			UPDATE histo_cuotas 
			SET id_tarifa = @id_tarifa
				, id_usr_trans = @ID_USR_TRANS
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_persona = @ID_PERSONA
				AND id_curso_matricula = @ID_CURSO_MATRICULA
		END
	END
	ELSE IF UPPER(@TABORI) = 'SOCIO'
	BEGIN
		SELECT @id_tarifa = id_tarifa 
		FROM tarifa 
		WHERE id_tipopersona = @ID_TIPOPERSONA 
			AND anyo = @ANYO
			AND activo = 1

		IF UPPER(@OPERATION) = 'INSERT'
		BEGIN
			-- Año actual
			INSERT INTO histo_cuotas(id_tipopersona,id_persona,anyo,id_curso_matricula,id_renovacion_asegurado,id_tarifa,id_cuota_personalizada,observaciones,activo,id_usr_trans) 
			VALUES(@ID_TIPOPERSONA,@ID_PERSONA,@ANYO,@ID_CURSO_MATRICULA,null,@id_tarifa,null,null,1,@ID_USR_TRANS)

			SELECT @ID_HISTO_CUOTA = MAX(ID_HISTO_CUOTA) FROM histo_cuotas

			EXEC sp_insert_histo_cuotas_linea_socio @ID_HISTO_CUOTA, @ID_USR_TRANS

			-- Próximo año
			INSERT INTO histo_cuotas(id_tipopersona,id_persona,anyo,id_curso_matricula,id_renovacion_asegurado,id_tarifa,id_cuota_personalizada,observaciones,activo,id_usr_trans) 
			VALUES(@ID_TIPOPERSONA,@ID_PERSONA,@ANYO+1,@ID_CURSO_MATRICULA,null,@id_tarifa,null,null,1,@ID_USR_TRANS)

			SELECT @ID_HISTO_CUOTA = MAX(id_histo_cuota) FROM histo_cuotas

			EXEC sp_insert_histo_cuotas_linea_socio @ID_HISTO_CUOTA, @ID_USR_TRANS
		END
		ELSE IF UPPER(@OPERATION) = 'UPDATE'
		BEGIN

				/*
					Si el socio estaba desactivado y se ha vuelto a activar, es posible que si ha estado desactivado por un tiempo prolongado, ahora no tenga 
					las mensualidades dispnibles en histo_cuotas. Por lo tanto, hay que comprobar si estas mensualidades estan disponibles y sinó darlas de alta.
				*/

			SELECT @qtt = COUNT(1)
			FROM histo_cuotas
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_persona = @ID_PERSONA
				AND anyo = @anyo

			IF @qtt = 0
			BEGIN
				
				-- Año actual
				INSERT INTO histo_cuotas(id_tipopersona,id_persona,anyo,id_curso_matricula,id_renovacion_asegurado,id_tarifa,id_cuota_personalizada,observaciones,activo,id_usr_trans) 
				VALUES(@ID_TIPOPERSONA,@ID_PERSONA,@ANYO,@ID_CURSO_MATRICULA,null,@id_tarifa,null,null,1,@ID_USR_TRANS)

				SELECT @ID_HISTO_CUOTA = MAX(ID_HISTO_CUOTA) FROM histo_cuotas

				EXEC sp_insert_histo_cuotas_linea_socio @ID_HISTO_CUOTA, @ID_USR_TRANS

				-- Próximo año
				INSERT INTO histo_cuotas(id_tipopersona,id_persona,anyo,id_curso_matricula,id_renovacion_asegurado,id_tarifa,id_cuota_personalizada,observaciones,activo,id_usr_trans) 
				VALUES(@ID_TIPOPERSONA,@ID_PERSONA,@ANYO+1,@ID_CURSO_MATRICULA,null,@id_tarifa,null,null,1,@ID_USR_TRANS)

				SELECT @ID_HISTO_CUOTA = MAX(id_histo_cuota) FROM histo_cuotas

				EXEC sp_insert_histo_cuotas_linea_socio @ID_HISTO_CUOTA, @ID_USR_TRANS
			END
			ELSE 
			BEGIN
				UPDATE histo_cuotas 
				SET id_tarifa = @id_tarifa
					, id_usr_trans = @ID_USR_TRANS
				WHERE id_tipopersona = @ID_TIPOPERSONA
					AND id_persona = @ID_PERSONA
					AND anyo = @anyo
			END
		END
	END
	ELSE IF UPPER(@TABORI) = 'TARIFA'
	BEGIN
		IF @ID_TIPOPERSONA = 2
		BEGIN
			-- Tarifas de tutor.
			SELECT @id_tarifa = id_tarifa 
				, @activo = activo
			FROM tarifa
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_curso_matricula = @ID_CURSO_MATRICULA
				AND num_hijos = @NUM_HIJOS

			UPDATE histo_cuotas 
			SET id_tarifa = (CASE @activo WHEN 0 THEN NULL ELSE @id_tarifa END)
				, id_usr_trans = @ID_USR_TRANS
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_curso_matricula = @ID_CURSO_MATRICULA
				AND id_persona IN (
					SELECT alumno.id_tutor
					FROM alumno
						JOIN alumno_clase ON alumno_clase.id_alumno = alumno.id_alumno
					WHERE alumno_clase.activo = 1
						AND alumno_clase.id_curso_matricula = @ID_CURSO_MATRICULA
					GROUP BY id_tutor
					HAVING COUNT(1) = @NUM_HIJOS
				)
		END
		ELSE IF @ID_TIPOPERSONA = 4
		BEGIN
			-- Tarifas de socio.
			SELECT @id_tarifa = id_tarifa 
				, @activo = activo
			FROM tarifa
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND anyo = @ANYO

			UPDATE histo_cuotas 
			SET id_tarifa = (CASE @activo WHEN 0 THEN NULL ELSE @id_tarifa END)
				, id_usr_trans = @ID_USR_TRANS
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND anyo = @ANYO
		END 
		ELSE IF @ID_TIPOPERSONA = 5
		BEGIN
			-- Tarifas de asegurado: actualización masiva basada en estado_civil
			UPDATE hc
			SET hc.id_tarifa = CASE WHEN t.activo = 0 THEN NULL ELSE t.id_tarifa END
				, hc.id_usr_trans = @ID_USR_TRANS
			FROM histo_cuotas hc
				JOIN asegurado a ON a.id_asegurado = hc.id_persona
				JOIN tarifa t ON t.id_tipopersona = @ID_TIPOPERSONA
					AND t.anyo = @ANYO
					AND t.estado = a.estado_civil
			WHERE hc.id_tipopersona = @ID_TIPOPERSONA
				AND hc.anyo = @ANYO
		END 	
	END
	ELSE IF UPPER(@TABORI) = 'RENOVACION_ASEGURADO'
	BEGIN
		-- Obtener tarifa según estado_civil del asegurado
		SELECT @id_tarifa = t.id_tarifa
			, @activo = t.activo
		FROM tarifa t
			JOIN asegurado a ON a.estado_civil = t.estado
		WHERE t.id_tipopersona = @ID_TIPOPERSONA
			AND t.anyo = @ANYO
			AND t.origen = 0
			AND a.id_asegurado = @ID_PERSONA

		-- Verificar si ya existe registro en histo_cuotas
		IF EXISTS (SELECT 1 FROM histo_cuotas WHERE id_renovacion_asegurado = @ID_RENOVACION_ASEGURADO)
		BEGIN
			-- Actualizar registro existente
			UPDATE histo_cuotas 
			SET id_tarifa = CASE WHEN @activo = 0 THEN NULL ELSE @id_tarifa END
				, id_usr_trans = @ID_USR_TRANS 
			WHERE id_renovacion_asegurado = @ID_RENOVACION_ASEGURADO
		END
		ELSE
		BEGIN
			-- Insertar nuevo registro
			INSERT INTO histo_cuotas (id_tipopersona, id_persona, anyo, id_curso_matricula, id_renovacion_asegurado, id_tarifa, id_cuota_personalizada, id_usr_trans)
			VALUES (@ID_TIPOPERSONA, @ID_PERSONA, @ANYO, @ID_CURSO_MATRICULA, @ID_RENOVACION_ASEGURADO, CASE WHEN @activo = 0 THEN NULL ELSE @id_tarifa END, @id_cuota_personalizada, @ID_USR_TRANS)

			SELECT @ID_HISTO_CUOTA = MAX(id_histo_cuota) FROM histo_cuotas

			INSERT INTO histo_cuotas_linea_asegurado (id_histo_cuota, qtt_pagada, fecha_pago, observaciones, id_usr_trans)
			VALUES (@ID_HISTO_CUOTA, 0, NULL, NULL, @ID_USR_TRANS)
		END
	END
	ELSE IF UPPER(@TABORI) = 'CUOTAS_PERSONALIZADAS'
	BEGIN
		IF @ID_TIPOPERSONA = 2
		BEGIN
			-- Cuotas personalizadas de tutor.
			SELECT @id_cuota_personalizada = id_cuota_personalizada
				, @activo = activo
			FROM cuotas_personalizadas
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_persona = @ID_PERSONA
				AND id_curso_matricula = @ID_CURSO_MATRICULA

			UPDATE histo_cuotas 
			SET id_cuota_personalizada = (CASE @activo WHEN 0 THEN NULL ELSE @id_cuota_personalizada END)
				, id_usr_trans = @ID_USR_TRANS
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_curso_matricula = @ID_CURSO_MATRICULA
				AND id_persona = @id_persona
		END
		ELSE IF @ID_TIPOPERSONA = 4
		BEGIN
			-- Cuotas personalizadas de socio.
			SELECT @id_cuota_personalizada = id_cuota_personalizada
				, @activo = activo
			FROM cuotas_personalizadas
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_persona = @ID_PERSONA
				AND anyo = @ANYO
				AND activo = 1

			UPDATE histo_cuotas 
			SET id_cuota_personalizada = (CASE @activo WHEN 0 THEN NULL ELSE @id_cuota_personalizada END)
				, id_usr_trans = @ID_USR_TRANS
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND id_persona = @ID_PERSONA
				AND anyo = @ANYO
		END 
		ELSE IF @ID_TIPOPERSONA = 5
		BEGIN
			-- Cuotas personalizadas de asegurado.
			SELECT @id_cuota_personalizada = id_cuota_personalizada 
				, @activo = activo
			FROM cuotas_personalizadas
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND anyo = @ANYO
				AND id_persona = @ID_PERSONA
				AND activo = 1

			UPDATE histo_cuotas 
			SET id_cuota_personalizada = (CASE @activo WHEN 0 THEN NULL ELSE @id_cuota_personalizada END)
				, id_usr_trans = @ID_USR_TRANS
			WHERE id_tipopersona = @ID_TIPOPERSONA
				AND anyo = @ANYO
				AND id_persona = @ID_PERSONA
		END 	
	END
END
GO
/****** Object:  StoredProcedure [dbo].[sp_asignarPreferenciasPrematricula]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_asignarPreferenciasPrematricula]
    @id_curso_matricula INT 
AS
BEGIN
    SET NOCOUNT ON;

    ------------------------------------------------------------
    -- 1. Limpieza previa (solo para el curso especificado)
    ------------------------------------------------------------
    UPDATE prematricula_alumno
    SET id_clase_asignada = NULL, estado_alumno='PENDIENTE'
    WHERE EXISTS (
		SELECT id_solicitud 
		FROM prematricula_solicitud ps 
		WHERE ps.id_solicitud = prematricula_alumno.id_solicitud
			AND ps.id_curso_matricula = @id_curso_matricula
	);

	UPDATE prematricula_solicitud
	SET estado = 'PENDIENTE'
	WHERE id_curso_matricula = @id_curso_matricula;

    ------------------------------------------------------------
    -- 2. Tabla temporal con capacidad disponible por clase y nivel
    --    La capacidad se calcula como la mínima capacidad de las
    --    salas donde se imparte la clase en este curso.
    --    IMPORTANTE: Cargamos TODAS las clases del curso, no solo
    --    las que aparecen en preferencias, para poder asignar
    --    alumnos a clases alternativas si sus preferencias están llenas.
    ------------------------------------------------------------
    CREATE TABLE #capacidad_clase (
        id_clase INT NOT NULL,
        id_nivel INT NOT NULL,
        nivel_nombre NVARCHAR(100) NOT NULL,
        capacidad_total INT NOT NULL,
        capacidad_disponible INT NOT NULL,
        horario_key NVARCHAR(500) NULL,  -- Clave de horario para agrupar clases con mismo horario
        PRIMARY KEY (id_clase, nivel_nombre)
    );

    -- Insertamos la capacidad por clase para TODAS las clases activas del curso
    -- Incluimos una clave de horario para identificar clases con el mismo horario
    INSERT INTO #capacidad_clase (id_clase, id_nivel, nivel_nombre, capacidad_total, capacidad_disponible, horario_key)
    SELECT 
        c.id_clase,
        c.id_nivel,
        nivel.codigo AS nivel_nombre,
        MIN(s.capacidad) AS capacidad_total,
        MIN(s.capacidad) AS capacidad_disponible,
        -- Generamos una clave única basada en el horario (días + horas)
        (SELECT STRING_AGG(
            CAST(CASE WHEN hc2.dia_semana IN (1,2,3,4,5) THEN 1 ELSE 0 END AS CHAR(1)) + '_' + 
            CONVERT(VARCHAR(5), f.desde, 108) + '_' + 
            CONVERT(VARCHAR(5), f.hasta, 108), 
            '|') WITHIN GROUP (ORDER BY CAST(CASE WHEN hc2.dia_semana IN (1,2,3,4,5) THEN 1 ELSE 0 END AS CHAR(1)), f.desde)
         FROM horario_curso hc2 
			JOIN franja f ON f.id_franja = hc2.id_franja
         WHERE hc2.id_clase = c.id_clase 
           AND hc2.id_curso_matricula = @id_curso_matricula
        ) AS horario_key
    FROM clase c
    JOIN nivel ON nivel.id_nivel = c.id_nivel
    JOIN horario_curso hc ON hc.id_clase = c.id_clase
    JOIN sala s ON s.id_sala = hc.id_sala
    WHERE hc.id_curso_matricula = @id_curso_matricula
      AND c.activo = 1
    GROUP BY c.id_clase, c.id_nivel, nivel.codigo;

    ------------------------------------------------------------
    -- 3. Tabla temporal con ranking de alumnos
    --    Calculamos puntos una sola vez por alumno para eficiencia
    ------------------------------------------------------------
    CREATE TABLE #ranking_alumnos (
        id_prematricula_alumno INT PRIMARY KEY,
        id_alumno INT NOT NULL,
        nivel_nombre NVARCHAR(100) NOT NULL,
        puntos INT NOT NULL,
        fecha_solicitud DATETIME NOT NULL,
        orden_proceso INT NOT NULL  -- Orden global de procesamiento
    );

    INSERT INTO #ranking_alumnos (id_prematricula_alumno, id_alumno, nivel_nombre, puntos, fecha_solicitud, orden_proceso)
    SELECT 
        pa.id_prematricula_alumno,
        ISNULL(pa.id_alumno, 0) AS id_alumno,
        nivel.codigo nivel_nombre,
        dbo.f_calcInscriptionRating(@id_curso_matricula, pa.id_prematricula_alumno) AS puntos,
        ps.fecha_solicitud,
        ROW_NUMBER() OVER (
            ORDER BY 
                dbo.f_calcInscriptionRating(@id_curso_matricula, pa.id_prematricula_alumno) DESC,
                ps.fecha_solicitud ASC,
                pa.id_prematricula_alumno ASC
        ) AS orden_proceso
    FROM prematricula_alumno pa
		JOIN prematricula_solicitud ps ON ps.id_solicitud = pa.id_solicitud
		JOIN nivel ON nivel.id_nivel = pa.id_nivel
    WHERE ps.id_curso_matricula = @id_curso_matricula
      AND pa.estado_alumno = 'PENDIENTE';

	------------------------------------------------------------
    -- 4. Guardamos la puntuación obtenida por cada alumno.
    ------------------------------------------------------------
	UPDATE prematricula_alumno
	SET puntuacion_alumno = puntos
	FROM prematricula_alumno pa
		JOIN #ranking_alumnos ra ON ra.id_prematricula_alumno = pa.id_prematricula_alumno

    ------------------------------------------------------------
    -- 4. Tabla temporal con preferencias ordenadas por alumno
    ------------------------------------------------------------
    CREATE TABLE #preferencias_alumno (
        id_prematricula_alumno INT NOT NULL,
        id_clase INT NOT NULL,
        orden_preferencia INT NOT NULL,
        PRIMARY KEY (id_prematricula_alumno, orden_preferencia)
    );

    INSERT INTO #preferencias_alumno (id_prematricula_alumno, id_clase, orden_preferencia)
    SELECT 
        pph.id_prematricula_alumno,
        pph.id_clase,
        pph.orden_preferencia
    FROM prematricula_preferencia_horario pph
    JOIN #ranking_alumnos ra ON ra.id_prematricula_alumno = pph.id_prematricula_alumno;

    ------------------------------------------------------------
    -- 5. Proceso iterativo de asignación
    --    Procesamos nivel por nivel, alumno por alumno según ranking
    --    IMPORTANTE: Si la clase preferida está llena, buscamos primero
    --    en clases con el MISMO HORARIO antes de pasar a la siguiente preferencia.
    ------------------------------------------------------------
    DECLARE @nivel_actual NVARCHAR(100);
    DECLARE @id_prematricula_alumno_actual INT;
    DECLARE @id_clase_asignada INT;
    DECLARE @orden_pref INT;
    DECLARE @id_clase_candidata INT;
    DECLARE @capacidad_disponible INT;
    DECLARE @horario_key_preferencia NVARCHAR(500);

    -- Cursor para recorrer cada nivel
    DECLARE cursor_niveles CURSOR LOCAL FAST_FORWARD FOR
        SELECT DISTINCT nivel_nombre
        FROM #ranking_alumnos
        ORDER BY nivel_nombre;

    OPEN cursor_niveles;
    FETCH NEXT FROM cursor_niveles INTO @nivel_actual;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        -- Cursor para recorrer alumnos de este nivel en orden de ranking
        DECLARE cursor_alumnos CURSOR LOCAL FAST_FORWARD FOR
            SELECT id_prematricula_alumno
            FROM #ranking_alumnos
            WHERE nivel_nombre = @nivel_actual
            ORDER BY puntos DESC, fecha_solicitud ASC, id_prematricula_alumno ASC;

        OPEN cursor_alumnos;
        FETCH NEXT FROM cursor_alumnos INTO @id_prematricula_alumno_actual;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            SET @id_clase_asignada = NULL;

            -- Cursor para recorrer preferencias del alumno en orden
            DECLARE cursor_preferencias CURSOR LOCAL FAST_FORWARD FOR
                SELECT orden_preferencia, id_clase
                FROM #preferencias_alumno
                WHERE id_prematricula_alumno = @id_prematricula_alumno_actual
                ORDER BY orden_preferencia ASC;

            OPEN cursor_preferencias;
            FETCH NEXT FROM cursor_preferencias INTO @orden_pref, @id_clase_candidata;

            WHILE @@FETCH_STATUS = 0 AND @id_clase_asignada IS NULL
            BEGIN
                -- Verificar si hay capacidad disponible en esta clase para este nivel
                SELECT @capacidad_disponible = capacidad_disponible,
                       @horario_key_preferencia = horario_key
                FROM #capacidad_clase
                WHERE id_clase = @id_clase_candidata
                  AND nivel_nombre = @nivel_actual;

                IF @capacidad_disponible IS NOT NULL AND @capacidad_disponible > 0
                BEGIN
                    -- Asignar esta clase al alumno
                    SET @id_clase_asignada = @id_clase_candidata;

                    -- Decrementar capacidad disponible
                    UPDATE #capacidad_clase
                    SET capacidad_disponible = capacidad_disponible - 1
                    WHERE id_clase = @id_clase_candidata
                      AND nivel_nombre = @nivel_actual;
                END
                ELSE IF @horario_key_preferencia IS NOT NULL
                BEGIN
                    -- La clase preferida está llena, buscar OTRA CLASE con el MISMO HORARIO
                    -- Esto permite que si PA (09:00-11:00) está llena, se intente PD (09:00-11:00)
                    SELECT TOP 1 @id_clase_asignada = id_clase
                    FROM #capacidad_clase
                    WHERE nivel_nombre = @nivel_actual
                      AND horario_key = @horario_key_preferencia
                      AND id_clase <> @id_clase_candidata  -- Excluir la clase original
                      AND capacidad_disponible > 0
                    ORDER BY capacidad_disponible DESC;  -- Priorizar clases con más espacio

                    IF @id_clase_asignada IS NOT NULL
                    BEGIN
                        -- Decrementar capacidad de la clase alternativa con mismo horario
                        UPDATE #capacidad_clase
                        SET capacidad_disponible = capacidad_disponible - 1
                        WHERE id_clase = @id_clase_asignada
                          AND nivel_nombre = @nivel_actual;
                    END
                END

                FETCH NEXT FROM cursor_preferencias INTO @orden_pref, @id_clase_candidata;
            END

            CLOSE cursor_preferencias;
            DEALLOCATE cursor_preferencias;

            -- Si no se pudo asignar ninguna preferencia, buscar CUALQUIER clase
            -- del mismo nivel que tenga espacio disponible
            IF @id_clase_asignada IS NULL
            BEGIN
                SELECT TOP 1 @id_clase_asignada = id_clase
                FROM #capacidad_clase
                WHERE nivel_nombre = @nivel_actual
                  AND capacidad_disponible > 0
                ORDER BY capacidad_disponible DESC;  -- Priorizar clases con más espacio
                
                -- Si encontramos una clase alternativa, decrementar su capacidad
                IF @id_clase_asignada IS NOT NULL
                BEGIN
                    UPDATE #capacidad_clase
                    SET capacidad_disponible = capacidad_disponible - 1
                    WHERE id_clase = @id_clase_asignada
                      AND nivel_nombre = @nivel_actual;
                END
            END

            -- Actualizar la asignación del alumno y su estado
            IF @id_clase_asignada IS NOT NULL
            BEGIN
                UPDATE prematricula_alumno
                SET id_clase_asignada = @id_clase_asignada,
                    estado_alumno = 'ASIGNADO'
                WHERE id_prematricula_alumno = @id_prematricula_alumno_actual;
            END
            ELSE
            BEGIN
                -- No hay espacio en NINGUNA clase del nivel -> Lista de espera
                UPDATE prematricula_alumno
                SET id_clase_asignada = NULL,
                    estado_alumno = 'LISTA_ESPERA'
                WHERE id_prematricula_alumno = @id_prematricula_alumno_actual;
            END

            FETCH NEXT FROM cursor_alumnos INTO @id_prematricula_alumno_actual;
        END

        CLOSE cursor_alumnos;
        DEALLOCATE cursor_alumnos;

        FETCH NEXT FROM cursor_niveles INTO @nivel_actual;
    END

    CLOSE cursor_niveles;
    DEALLOCATE cursor_niveles;

    ------------------------------------------------------------
    -- 6. Asignar a lista de espera los alumnos que no fueron procesados
    --    (aquellos que no tenían preferencias válidas o no entraron en el ranking)
    --    IMPORTANTE: Solo los que estaban en el ranking (tienen nivel válido)
    ------------------------------------------------------------
    UPDATE prematricula_alumno
    SET id_clase_asignada = NULL,
        estado_alumno = 'LISTA_ESPERA'
    FROM prematricula_alumno pa
	JOIN prematricula_solicitud ps ON ps.id_solicitud = pa.id_solicitud
	JOIN #ranking_alumnos ra ON ra.id_prematricula_alumno = pa.id_prematricula_alumno
    WHERE ps.id_curso_matricula = @id_curso_matricula
      AND pa.estado_alumno = 'PENDIENTE';

    ------------------------------------------------------------
    -- 7. Actualizar estado de las solicitudes a RESUELTA
    --    Una solicitud se marca como RESUELTA cuando todos sus
    --    alumnos han sido procesados (ya no hay PENDIENTES)
    ------------------------------------------------------------
    UPDATE prematricula_solicitud
    SET estado = 'RESUELTA'
    WHERE id_curso_matricula = @id_curso_matricula
      AND estado = 'PENDIENTE'
      AND NOT EXISTS (
          SELECT 1 FROM prematricula_alumno pa
          WHERE pa.id_solicitud = prematricula_solicitud.id_solicitud
            AND pa.estado_alumno = 'PENDIENTE'
      );

    ------------------------------------------------------------
    -- 8. Limpieza de tablas temporales
    ------------------------------------------------------------
    DROP TABLE #preferencias_alumno;
    DROP TABLE #ranking_alumnos;
    DROP TABLE #capacidad_clase;

END
GO
/****** Object:  StoredProcedure [dbo].[sp_disable_inactive_persons]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =============================================
-- Author:		EntityManager
-- Create date: 2026-01-01
-- Description:	Desactiva socios y asegurados inactivos según configuración del sistema
-- Parameters:
--   @disable_partners: 1 = desactivar socios con mensualidades impagadas, 0 = no hacer nada
--   @disable_insureds: 1 = desactivar asegurados con seguro caducado, 0 = no hacer nada
-- =============================================
CREATE PROCEDURE [dbo].[sp_disable_inactive_persons]
	@disable_partners BIT = 0,
	@disable_insureds BIT = 0
AS
BEGIN
	SET NOCOUNT ON;

	DECLARE @days_disable_partner INT
	DECLARE @days_disable_insured INT
	DECLARE @cutoff_date_partner DATE
	DECLARE @cutoff_date_insured DATE
	DECLARE @affected_partners INT = 0
	DECLARE @affected_insureds INT = 0

	-- Obtener configuración del sistema
	SELECT 
		@days_disable_partner = ISNULL(days_disable_partners, 0),
		@days_disable_insured = ISNULL(days_disable_insureds, 0)
	FROM [system]

	-- Calcular fechas límite
	SET @cutoff_date_partner = DATEADD(DAY, -@days_disable_partner, GETDATE())
	SET @cutoff_date_insured = DATEADD(DAY, -@days_disable_insured, GETDATE())

	-- =============================================
	-- DESACTIVAR SOCIOS
	-- Socios cuya última mensualidad pagada sea anterior o igual a la fecha límite
	-- =============================================
	IF @disable_partners = 1 AND @days_disable_partner > 0
	BEGIN
		UPDATE socio
		SET 
			activo = 0,
			fecha_baja = GETDATE()
		WHERE activo = 1
			AND id_socio IN (
				-- Socios cuya última mensualidad pagada es anterior a la fecha límite
				SELECT s.id_socio
				FROM socio s
					JOIN histo_cuotas hc ON hc.id_persona = s.id_socio 
						AND hc.id_tipopersona = 4
						AND hc.activo = 1
					JOIN histo_cuotas_linea_socio hcls ON hcls.id_histo_cuota = hc.id_histo_cuota
				WHERE s.activo = 1
				GROUP BY s.id_socio
				-- La última fecha de pago es anterior o igual a la fecha límite
				HAVING MAX(hcls.fecha_pago) <= @cutoff_date_partner
					-- O no tiene ningún pago (todos NULL)
					OR MAX(hcls.fecha_pago) IS NULL
			)

		SET @affected_partners = @@ROWCOUNT
	END

	-- =============================================
	-- DESACTIVAR ASEGURADOS
	-- Asegurados cuyo seguro caducó en fecha_expire <= fecha límite
	-- =============================================
	IF @disable_insureds = 1 AND @days_disable_insured > 0
	BEGIN
		UPDATE asegurado
		SET 
			activo = 0,
			fecha_baja = GETDATE()
		WHERE activo = 1
			AND id_asegurado IN (
				-- Asegurados cuya última renovación ha caducado
				SELECT a.id_asegurado
				FROM asegurado a
					JOIN (
						-- Última renovación de cada asegurado
						SELECT 
							id_asegurado,
							MAX(fecha_expire) as ultima_fecha_expire
						FROM renovacion_asegurado
						WHERE activo = 1
						GROUP BY id_asegurado
					) ultima_renovacion ON ultima_renovacion.id_asegurado = a.id_asegurado
				WHERE a.activo = 1
					-- La fecha de expiración es anterior o igual a la fecha límite
					AND ultima_renovacion.ultima_fecha_expire <= @cutoff_date_insured
			)

		SET @affected_insureds = @@ROWCOUNT
	END

	-- Devolver resumen de la operación
	SELECT 
		@disable_partners as disable_partners_enabled,
		@disable_insureds as disable_insureds_enabled,
		@days_disable_partner as days_disable_partner,
		@days_disable_insured as days_disable_insured,
		@cutoff_date_partner as cutoff_date_partner,
		@cutoff_date_insured as cutoff_date_insured,
		@affected_partners as partners_disabled,
		@affected_insureds as insureds_disabled

END
GO
/****** Object:  StoredProcedure [dbo].[sp_generarDatosPruebaPrematricula]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_generarDatosPruebaPrematricula]
    @id_curso_matricula INT,
    @cantidad_alumnos INT = 100, 
    @porcentaje_inventados INT = 70  -- Por defecto 70% inventados, 30% de BD
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Variables
    DECLARE @id_solicitud INT;
    DECLARE @id_prematricula_alumno INT;
    DECLARE @localizador NVARCHAR(20);
    DECLARE @alumnos_generados INT = 0;
    DECLARE @i INT, @j INT;
    DECLARE @num_hijos INT;
    DECLARE @pref_orden INT;
    DECLARE @preferencia_turno INT;
    DECLARE @es_tutor_existente BIT;
    DECLARE @max_alumnos_existentes INT;
    DECLARE @alumnos_existentes_usados INT = 0;
    DECLARE @max_alumnos_existentes_a_usar INT;  -- Límite basado en porcentaje
    
    DECLARE @tutor_id INT, @tutor_dni VARCHAR(25), @tutor_nombre VARCHAR(50);
    DECLARE @tutor_apellido1 VARCHAR(150), @tutor_apellido2 VARCHAR(150);
    DECLARE @tutor_direccion VARCHAR(200), @tutor_poblacion VARCHAR(50);
    DECLARE @tutor_cod_post VARCHAR(25), @tutor_provincia VARCHAR(50);
    DECLARE @tutor_email VARCHAR(50), @tutor_tel VARCHAR(25);
    DECLARE @tutor_fecha_nac DATETIME, @tutor_sexo VARCHAR(1);
    
    DECLARE @alumno_id INT, @alumno_dni VARCHAR(25), @alumno_nombre VARCHAR(50);
    DECLARE @alumno_apellido1 VARCHAR(150), @alumno_apellido2 VARCHAR(150);
    DECLARE @alumno_fecha_nac DATETIME, @alumno_sexo VARCHAR(1);
    DECLARE @es_alumno_existente BIT;
    
    DECLARE @clase_id INT, @clase_codigo NVARCHAR(50), @clase_nivel INT;
    DECLARE @clase_horario NVARCHAR(50);
    
    -- =============================================
    -- TABLAS TEMPORALES
    -- =============================================
    
    -- Clases con info basada en CSV clases_capacidades.csv
    -- id_nivel;orden;codigo;nivel_nombre;horario;capacidad
    CREATE TABLE #ClasesInfo (
        id INT IDENTITY(1,1),
        id_clase INT,
        codigo NVARCHAR(50),
        id_nivel INT,
        nivel_nombre NVARCHAR(50),
        horario NVARCHAR(50),
        capacidad INT,
        demanda_factor DECIMAL(3,2)
    );
    
    -- Tutores existentes de la BD
    CREATE TABLE #TutoresExistentes (
        id INT IDENTITY(1,1),
        id_tutor INT,
        dni VARCHAR(25),
        nombre VARCHAR(50),
        apellido1 VARCHAR(150),
        apellido2 VARCHAR(150),
        direccion VARCHAR(200),
        poblacion VARCHAR(50),
        cod_post VARCHAR(25),
        provincia VARCHAR(50),
        email VARCHAR(50),
        tel VARCHAR(25),
        fecha_nacimiento DATETIME,
        sexo VARCHAR(1),
        usado BIT DEFAULT 0
    );
    
    -- Alumnos existentes de la BD
    CREATE TABLE #AlumnosExistentes (
        id INT IDENTITY(1,1),
        id_alumno INT,
        id_tutor INT,
        dni VARCHAR(25),
        nombre VARCHAR(50),
        apellido1 VARCHAR(150),
        apellido2 VARCHAR(150),
        direccion VARCHAR(200),
        poblacion VARCHAR(50),
        cod_post VARCHAR(25),
        provincia VARCHAR(50),
        email VARCHAR(50),
        tel VARCHAR(25),
        fecha_nacimiento DATETIME,
        sexo VARCHAR(1),
        usado BIT DEFAULT 0
    );
    
    -- Nombres de tutores (ampliado)
    CREATE TABLE #NombresTutor (id INT IDENTITY(1,1), nombre VARCHAR(50), sexo VARCHAR(1));
    INSERT INTO #NombresTutor (nombre, sexo) VALUES 
        ('María', 'F'), ('Carmen', 'F'), ('Ana', 'F'), ('Laura', 'F'), ('Isabel', 'F'),
        ('Lucía', 'F'), ('Elena', 'F'), ('Rosa', 'F'), ('Marta', 'F'), ('Patricia', 'F'),
        ('Cristina', 'F'), ('Sara', 'F'), ('Raquel', 'F'), ('Beatriz', 'F'), ('Silvia', 'F'),
        ('Nuria', 'F'), ('Eva', 'F'), ('Mónica', 'F'), ('Alicia', 'F'), ('Sandra', 'F'),
        ('Pilar', 'F'), ('Teresa', 'F'), ('Rocío', 'F'), ('Amparo', 'F'), ('Inmaculada', 'F'),
        ('Antonio', 'M'), ('José', 'M'), ('Manuel', 'M'), ('Francisco', 'M'), ('David', 'M'),
        ('Juan', 'M'), ('Carlos', 'M'), ('Miguel', 'M'), ('Pedro', 'M'), ('Rafael', 'M'),
        ('Javier', 'M'), ('Ángel', 'M'), ('Fernando', 'M'), ('Luis', 'M'), ('Pablo', 'M'),
        ('Sergio', 'M'), ('Jorge', 'M'), ('Alberto', 'M'), ('Andrés', 'M'), ('Roberto', 'M'),
        ('Enrique', 'M'), ('Vicente', 'M'), ('Ramón', 'M'), ('Jesús', 'M'), ('Alejandro', 'M');
    
    -- Nombres de alumnos (ampliado)
    CREATE TABLE #NombresAlumno (id INT IDENTITY(1,1), nombre VARCHAR(50), sexo VARCHAR(1));
    INSERT INTO #NombresAlumno (nombre, sexo) VALUES 
        ('Pablo', 'M'), ('Hugo', 'M'), ('Martín', 'M'), ('Lucas', 'M'), ('Leo', 'M'),
        ('Daniel', 'M'), ('Alejandro', 'M'), ('Adrián', 'M'), ('Álvaro', 'M'), ('Diego', 'M'),
        ('Mario', 'M'), ('Manuel', 'M'), ('Marcos', 'M'), ('Sergio', 'M'), ('Iván', 'M'),
        ('Iker', 'M'), ('Nicolás', 'M'), ('Enzo', 'M'), ('Marco', 'M'), ('Gonzalo', 'M'),
        ('Bruno', 'M'), ('Eric', 'M'), ('Oliver', 'M'), ('Álex', 'M'), ('Samuel', 'M'),
        ('Sofía', 'F'), ('Martina', 'F'), ('Lucía', 'F'), ('María', 'F'), ('Paula', 'F'),
        ('Julia', 'F'), ('Valeria', 'F'), ('Emma', 'F'), ('Carla', 'F'), ('Alba', 'F'),
        ('Daniela', 'F'), ('Sara', 'F'), ('Noa', 'F'), ('Carmen', 'F'), ('Claudia', 'F'),
        ('Valentina', 'F'), ('Laia', 'F'), ('Alma', 'F'), ('Vega', 'F'), ('Olivia', 'F'),
        ('Chloe', 'F'), ('Aitana', 'F'), ('Vera', 'F'), ('Lola', 'F'), ('Mía', 'F');
    
    -- Apellidos (ampliado)
    CREATE TABLE #Apellidos (id INT IDENTITY(1,1), apellido VARCHAR(150));
    INSERT INTO #Apellidos (apellido) VALUES 
        ('García'), ('Rodríguez'), ('Martínez'), ('López'), ('González'),
        ('Hernández'), ('Pérez'), ('Sánchez'), ('Ramírez'), ('Torres'),
        ('Flores'), ('Rivera'), ('Gómez'), ('Díaz'), ('Reyes'),
        ('Moreno'), ('Jiménez'), ('Ruiz'), ('Álvarez'), ('Romero'),
        ('Navarro'), ('Domínguez'), ('Vázquez'), ('Serrano'), ('Molina'),
        ('Blanco'), ('Castro'), ('Ortiz'), ('Rubio'), ('Marín'),
        ('Núñez'), ('Iglesias'), ('Medina'), ('Garrido'), ('Santos'),
        ('Castillo'), ('Cortés'), ('Gil'), ('Lozano'), ('Guerrero'),
        ('Cano'), ('Prieto'), ('Méndez'), ('Cruz'), ('Calvo'),
        ('Gallego'), ('Vidal'), ('León'), ('Herrera'), ('Márquez');
    
    -- Calles (ampliado)
    CREATE TABLE #Calles (id INT IDENTITY(1,1), calle VARCHAR(200));
    INSERT INTO #Calles (calle) VALUES 
        ('Calle Mayor'), ('Avenida de la Constitución'), ('Calle del Sol'),
        ('Plaza España'), ('Calle San Juan'), ('Avenida Libertad'),
        ('Calle Nueva'), ('Paseo Marítimo'), ('Calle Real'),
        ('Avenida de los Naranjos'), ('Calle del Carmen'), ('Calle Colón'),
        ('Avenida del Puerto'), ('Calle Paz'), ('Gran Vía'),
        ('Calle de la Reina'), ('Avenida Blasco Ibáñez'), ('Calle Xàtiva'),
        ('Calle Ruzafa'), ('Calle Poeta Querol'), ('Avenida del Cid'),
        ('Calle Almirante'), ('Calle Cirilo Amorós'), ('Calle Sorní'),
        ('Calle Jorge Juan'), ('Calle Isabel la Católica'), ('Calle Conde Salvatierra'),
        ('Calle Grabador Esteve'), ('Calle Císcar'), ('Calle Salamanca');
    
    -- Poblaciones
    CREATE TABLE #Poblaciones (id INT IDENTITY(1,1), poblacion VARCHAR(50), cod_post VARCHAR(25), provincia VARCHAR(50));
    INSERT INTO #Poblaciones (poblacion, cod_post, provincia) VALUES 
        ('Valencia', '46001', 'Valencia'), ('Valencia', '46002', 'Valencia'),
        ('Valencia', '46003', 'Valencia'), ('Valencia', '46004', 'Valencia'),
        ('Valencia', '46005', 'Valencia'), ('Valencia', '46006', 'Valencia'),
        ('Valencia', '46007', 'Valencia'), ('Valencia', '46008', 'Valencia'),
        ('Valencia', '46009', 'Valencia'), ('Valencia', '46010', 'Valencia'),
        ('Paterna', '46980', 'Valencia'), ('Torrent', '46900', 'Valencia'),
        ('Mislata', '46920', 'Valencia'), ('Burjassot', '46100', 'Valencia'),
        ('Alboraya', '46120', 'Valencia'), ('Manises', '46940', 'Valencia'),
        ('Quart de Poblet', '46930', 'Valencia'), ('Xirivella', '46950', 'Valencia'),
        ('Aldaia', '46960', 'Valencia'), ('Catarroja', '46470', 'Valencia');
    
    -- =============================================
    -- CARGAR CLASES CON HORARIOS Y CAPACIDADES
    -- Basado en clases_capacidades.csv
    -- =============================================
    
    INSERT INTO #ClasesInfo (id_clase, codigo, id_nivel, nivel_nombre, horario, capacidad, demanda_factor)
    SELECT 
        c.id_clase,
        c.codigo,
        c.id_nivel,
        n.codigo AS nivel_nombre,
        CASE 
            WHEN c.codigo LIKE '%A' THEN '09:00 - 11:00'
            WHEN c.codigo LIKE '%B' THEN '11:00 - 13:00'
            WHEN c.codigo LIKE '%C' THEN '13:30 - 15:30'
            WHEN c.codigo LIKE '%D' THEN '13:30 - 15:30'
            WHEN c.codigo LIKE '%E' THEN '15:30 - 17:30'
            WHEN c.codigo LIKE '%F' THEN '17:30 - 19:30'
            WHEN c.codigo LIKE '%G' THEN '15:30 - 17:30'
            WHEN c.codigo LIKE '%H' THEN '15:30 - 17:30'
            WHEN c.codigo LIKE '%I' THEN '15:30 - 17:30'
            ELSE '09:00 - 11:00'
        END,
        20, -- Capacidad por defecto
        -- Factor de demanda: horarios de mañana más demandados
        CASE 
            WHEN c.codigo LIKE '%A' THEN 1.5  -- 09:00-11:00 muy demandado
            WHEN c.codigo LIKE '%B' THEN 1.3  -- 11:00-13:00 demandado
            WHEN c.codigo LIKE '%C' THEN 1.0  -- 13:30-15:30 normal
            WHEN c.codigo LIKE '%D' THEN 1.0
            WHEN c.codigo LIKE '%E' THEN 0.8  -- tarde menos demandado
            WHEN c.codigo LIKE '%F' THEN 0.7
            ELSE 0.9
        END
    FROM clase c
    LEFT JOIN nivel n ON c.id_nivel = n.id_nivel
    WHERE c.activo = 1
    ORDER BY c.id_nivel, c.orden, c.codigo;
    
    -- =============================================
    -- CARGAR TUTORES Y ALUMNOS EXISTENTES
    -- =============================================
    
    INSERT INTO #TutoresExistentes (id_tutor, dni, nombre, apellido1, apellido2, 
        direccion, poblacion, cod_post, provincia, email, tel, fecha_nacimiento, sexo)
    SELECT 
        t.id_tutor, 
        p.dni, 
        p.nombre, 
        p.apellido1, 
        p.apellido2,
        ISNULL(p.direccion, 'Calle Principal 1'),
        ISNULL(p.pueblo, 'Valencia'),
        ISNULL(p.cod_post, '46001'),
        ISNULL(p.provincia, 'Valencia'),
        ISNULL(p.email, 'tutor@email.com'),
        ISNULL(p.tel, '600000000'),
        ISNULL(p.fecha_nacimiento, '1980-01-01'),
        ISNULL(p.sexo, 'M')
    FROM tutor t
    INNER JOIN persona p ON t.id_tutor = p.id_persona
    WHERE t.activo = 1;
    
    INSERT INTO #AlumnosExistentes (id_alumno, id_tutor, dni, nombre, apellido1, apellido2,
        direccion, poblacion, cod_post, provincia, email, tel, fecha_nacimiento, sexo)
    SELECT 
        a.id_alumno,
        a.id_tutor,
        p.dni,
        p.nombre,
        p.apellido1,
        p.apellido2,
        ISNULL(p.direccion, 'Calle Principal 1'),
        ISNULL(p.pueblo, 'Valencia'),
        ISNULL(p.cod_post, '46001'),
        ISNULL(p.provincia, 'Valencia'),
        p.email,
        ISNULL(p.tel, '600000000'),
        ISNULL(p.fecha_nacimiento, '2015-01-01'),
        ISNULL(p.sexo, 'M')
    FROM alumno a
    INNER JOIN persona p ON a.id_alumno = p.id_persona
    WHERE a.activo = 1;
    
    SELECT @max_alumnos_existentes = COUNT(*) FROM #AlumnosExistentes;
    
    -- Calcular cuántos alumnos existentes usar según el porcentaje
    -- Si @porcentaje_inventados = 20, entonces 80% serán de BD
    SET @max_alumnos_existentes_a_usar = (@cantidad_alumnos * (100 - @porcentaje_inventados)) / 100;
    
    -- No podemos usar más alumnos existentes de los que hay disponibles
    IF @max_alumnos_existentes_a_usar > @max_alumnos_existentes
        SET @max_alumnos_existentes_a_usar = @max_alumnos_existentes;
    
    -- =============================================
    -- LIMPIAR DATOS ANTERIORES
    -- =============================================
    
    DELETE FROM prematricula_solicitud WHERE id_curso_matricula = @id_curso_matricula;
    
    PRINT 'Generando ' + CAST(@cantidad_alumnos AS VARCHAR(10)) + ' alumnos de prematrícula...';
    PRINT 'Porcentaje inventados: ' + CAST(@porcentaje_inventados AS VARCHAR(10)) + '%';
    PRINT 'Alumnos existentes disponibles en BD: ' + CAST(@max_alumnos_existentes AS VARCHAR(10));
    PRINT 'Alumnos existentes a usar (máx): ' + CAST(@max_alumnos_existentes_a_usar AS VARCHAR(10));
    
    -- =============================================
    -- BUCLE PRINCIPAL: GENERAR @cantidad_alumnos
    -- =============================================
    
    SET @i = 1;
    WHILE @alumnos_generados < @cantidad_alumnos
    BEGIN
        -- Decidir si usar tutor/alumno existente o inventar según el porcentaje
        SET @es_tutor_existente = 0;
        SET @es_alumno_existente = 0;
        
        -- Usar alumno existente si aún no hemos alcanzado el límite
        IF @alumnos_existentes_usados < @max_alumnos_existentes_a_usar
        BEGIN
            -- Usar alumno existente
            SELECT TOP 1 
                @alumno_id = id_alumno,
                @tutor_id = id_tutor,
                @alumno_dni = dni,
                @alumno_nombre = nombre,
                @alumno_apellido1 = apellido1,
                @alumno_apellido2 = apellido2,
                @tutor_direccion = direccion,
                @tutor_poblacion = poblacion,
                @tutor_cod_post = cod_post,
                @tutor_provincia = provincia,
                @tutor_email = email,
                @tutor_tel = tel,
                @alumno_fecha_nac = fecha_nacimiento,
                @alumno_sexo = sexo
            FROM #AlumnosExistentes
            WHERE usado = 0
            ORDER BY NEWID();
            
            IF @alumno_id IS NOT NULL
            BEGIN
                SET @es_alumno_existente = 1;
                UPDATE #AlumnosExistentes SET usado = 1 WHERE id_alumno = @alumno_id;
                SET @alumnos_existentes_usados = @alumnos_existentes_usados + 1;
                
                -- Obtener datos del tutor existente
                SELECT TOP 1
                    @tutor_dni = dni,
                    @tutor_nombre = nombre,
                    @tutor_apellido1 = apellido1,
                    @tutor_apellido2 = apellido2,
                    @tutor_direccion = direccion,
                    @tutor_poblacion = poblacion,
                    @tutor_cod_post = cod_post,
                    @tutor_provincia = provincia,
                    @tutor_email = email,
                    @tutor_tel = tel,
                    @tutor_fecha_nac = fecha_nacimiento,
                    @tutor_sexo = sexo
                FROM #TutoresExistentes
                WHERE id_tutor = @tutor_id;
                
                IF @tutor_dni IS NOT NULL
                    SET @es_tutor_existente = 1;
            END
        END
        
        -- Si no hay alumno existente, inventar datos
        IF @es_alumno_existente = 0
        BEGIN
            SET @alumno_id = NULL;
            SET @tutor_id = NULL;
            
            -- Generar datos del tutor
            SELECT TOP 1 @tutor_nombre = nombre, @tutor_sexo = sexo FROM #NombresTutor ORDER BY NEWID();
            SELECT TOP 1 @tutor_apellido1 = apellido FROM #Apellidos ORDER BY NEWID();
            SELECT TOP 1 @tutor_apellido2 = apellido FROM #Apellidos ORDER BY NEWID();
            SELECT TOP 1 @tutor_direccion = calle FROM #Calles ORDER BY NEWID();
            SELECT TOP 1 @tutor_poblacion = poblacion, @tutor_cod_post = cod_post, @tutor_provincia = provincia 
            FROM #Poblaciones ORDER BY NEWID();
            
            SET @tutor_dni = RIGHT('00000000' + CAST(10000000 + ABS(CHECKSUM(NEWID())) % 90000000 AS VARCHAR(8)), 8) + 
                CHAR(65 + ABS(CHECKSUM(NEWID())) % 26);
            SET @tutor_email = LOWER(REPLACE(REPLACE(@tutor_nombre, ' ', ''), 'á', 'a')) + '.' + 
                LOWER(REPLACE(REPLACE(@tutor_apellido1, ' ', ''), 'á', 'a')) + 
                CAST(@i AS VARCHAR(5)) + '@email.com';
            SET @tutor_tel = '6' + RIGHT('00000000' + CAST(ABS(CHECKSUM(NEWID())) % 100000000 AS VARCHAR(8)), 8);
            SET @tutor_fecha_nac = DATEADD(YEAR, -(30 + ABS(CHECKSUM(NEWID())) % 20), GETDATE());
            SET @tutor_direccion = @tutor_direccion + ', ' + CAST(1 + ABS(CHECKSUM(NEWID())) % 150 AS VARCHAR(3));
            
            -- Generar datos del alumno
            SELECT TOP 1 @alumno_nombre = nombre, @alumno_sexo = sexo FROM #NombresAlumno ORDER BY NEWID();
            SET @alumno_dni = RIGHT('00000000' + CAST(10000000 + ABS(CHECKSUM(NEWID())) % 90000000 AS VARCHAR(8)), 8) + 
                CHAR(65 + ABS(CHECKSUM(NEWID())) % 26);
            SET @alumno_fecha_nac = DATEADD(YEAR, -(4 + ABS(CHECKSUM(NEWID())) % 10), GETDATE());
            SET @alumno_apellido1 = @tutor_apellido1;
            SET @alumno_apellido2 = @tutor_apellido2;
        END
        
        -- Generar localizador único
        SET @localizador = 'PRE' + FORMAT(GETDATE(), 'yyMM') + '-' + 
            RIGHT('00000' + CAST(ABS(CHECKSUM(NEWID())) % 100000 AS VARCHAR(5)), 5);
        WHILE EXISTS (SELECT 1 FROM prematricula_solicitud WHERE localizador = @localizador)
        BEGIN
            SET @localizador = 'PRE' + FORMAT(GETDATE(), 'yyMM') + '-' + 
                RIGHT('00000' + CAST(ABS(CHECKSUM(NEWID())) % 100000 AS VARCHAR(5)), 5);
        END
        
        -- Insertar solicitud
        INSERT INTO prematricula_solicitud (
            localizador, id_curso_matricula, id_tutor,
            tutor_dni, tutor_nombre, tutor_apellido1, tutor_apellido2,
            tutor_direccion, tutor_poblacion, tutor_cod_post, tutor_provincia,
            tutor_email, tutor_tel, tutor_tel2, tutor_fecha_nacimiento, tutor_sexo,
            estado, fecha_solicitud, ip_solicitud, observaciones_solicitante
        )
        VALUES (
            @localizador, @id_curso_matricula, 
            CASE WHEN @es_tutor_existente = 1 THEN @tutor_id ELSE NULL END,
            @tutor_dni, @tutor_nombre, @tutor_apellido1, @tutor_apellido2,
            @tutor_direccion, @tutor_poblacion, @tutor_cod_post, @tutor_provincia,
            @tutor_email, @tutor_tel, NULL, @tutor_fecha_nac, @tutor_sexo,
            'PENDIENTE', 
            DATEADD(MINUTE, -ABS(CHECKSUM(NEWID())) % 40000, GETDATE()),
            '192.168.1.' + CAST(ABS(CHECKSUM(NEWID())) % 255 AS VARCHAR(3)),
            CASE WHEN ABS(CHECKSUM(NEWID())) % 8 = 0 
                THEN 'Preferimos horario de mañana si es posible.' 
                WHEN ABS(CHECKSUM(NEWID())) % 8 = 1
                THEN 'Tenemos otro hijo en el centro.'
                ELSE NULL END
        );
        SET @id_solicitud = SCOPE_IDENTITY();
        
        -- Determinar cuántos hijos en esta solicitud (1-3)
        SET @num_hijos = 1;
        IF ABS(CHECKSUM(NEWID())) % 10 < 3 SET @num_hijos = 2;
        IF ABS(CHECKSUM(NEWID())) % 20 = 0 SET @num_hijos = 3;
        
        -- Determinar preferencia de turno para esta familia
        -- Simular demanda realista: 50% mañana, 35% tarde, 15% otros
        SET @preferencia_turno = CASE 
            WHEN ABS(CHECKSUM(NEWID())) % 100 < 50 THEN 1  -- Mañana (alta demanda)
            WHEN ABS(CHECKSUM(NEWID())) % 100 < 85 THEN 2  -- Tarde
            ELSE 3  -- Otros horarios
        END;
        
        SET @j = 1;
        WHILE @j <= @num_hijos AND @alumnos_generados < @cantidad_alumnos
        BEGIN
            -- Para hijos adicionales, generar nuevos datos de alumno
            IF @j > 1
            BEGIN
                SELECT TOP 1 @alumno_nombre = nombre, @alumno_sexo = sexo FROM #NombresAlumno ORDER BY NEWID();
                SET @alumno_dni = RIGHT('00000000' + CAST(10000000 + ABS(CHECKSUM(NEWID())) % 90000000 AS VARCHAR(8)), 8) + 
                    CHAR(65 + ABS(CHECKSUM(NEWID())) % 26);
                SET @alumno_fecha_nac = DATEADD(YEAR, -(4 + ABS(CHECKSUM(NEWID())) % 10), GETDATE());
                SET @alumno_id = NULL;
                SET @es_alumno_existente = 0;
            END
            
            -- Seleccionar nivel aleatorio
            SELECT TOP 1 @clase_nivel = id_nivel FROM #ClasesInfo ORDER BY NEWID();
            
            -- Insertar alumno
            INSERT INTO prematricula_alumno (
                id_solicitud, id_alumno, alumno_dni, alumno_nombre, alumno_apellido1, alumno_apellido2,
                alumno_direccion, alumno_poblacion, alumno_cod_post, alumno_provincia,
                alumno_email, alumno_tel, alumno_tel2, alumno_fecha_nacimiento, alumno_sexo,
                id_nivel, estado_alumno, es_alumno_existente, puntuacion_alumno
            )
            VALUES (
                @id_solicitud, @alumno_id, @alumno_dni, @alumno_nombre, @alumno_apellido1, @alumno_apellido2,
                @tutor_direccion, @tutor_poblacion, @tutor_cod_post, @tutor_provincia,
                NULL, @tutor_tel, NULL, @alumno_fecha_nac, @alumno_sexo,
                @clase_nivel, 'PENDIENTE', 
                CASE WHEN @es_alumno_existente = 1 THEN 1 ELSE 0 END,
                CASE WHEN @es_alumno_existente = 1 THEN 50 + ABS(CHECKSUM(NEWID())) % 100 
                     ELSE 10 + ABS(CHECKSUM(NEWID())) % 60 END
            );
            SET @id_prematricula_alumno = SCOPE_IDENTITY();
            
            -- Generar preferencias de horario (2-3 preferencias)
            SET @pref_orden = 1;
            
            -- Insertar preferencias basadas en demanda_factor
            INSERT INTO prematricula_preferencia_horario (
                id_prematricula_alumno, orden_preferencia, id_clase,
                clase_nombre, horario_descripcion, modalidad
            )
            SELECT TOP 3
                @id_prematricula_alumno,
                ROW_NUMBER() OVER (ORDER BY 
                    CASE @preferencia_turno
                        WHEN 1 THEN -- Mañana: priorizar clases A y B
                            CASE WHEN codigo LIKE '%A' THEN demanda_factor * 2.0
                                 WHEN codigo LIKE '%B' THEN demanda_factor * 1.5
                                 ELSE demanda_factor * 0.5 END
                        WHEN 2 THEN -- Tarde: priorizar clases E, F, G
                            CASE WHEN codigo LIKE '%E' OR codigo LIKE '%F' OR codigo LIKE '%G' THEN demanda_factor * 2.0
                                 WHEN codigo LIKE '%C' OR codigo LIKE '%D' THEN demanda_factor * 1.5
                                 ELSE demanda_factor * 0.5 END
                        ELSE -- Otros: más aleatorio
                            demanda_factor
                    END DESC,
                    NEWID()
                ),
                id_clase,
                codigo,
                horario,
                CASE WHEN horario LIKE '%09:%' OR horario LIKE '%11:%' THEN 'ENTRE_SEMANA'
                     WHEN horario LIKE '%13:%' OR horario LIKE '%15:%' OR horario LIKE '%17:%' THEN 'ENTRE_SEMANA'
                     ELSE 'FIN_SEMANA' END
            FROM #ClasesInfo
            WHERE id_nivel = @clase_nivel OR @clase_nivel IS NULL;
            
            SET @alumnos_generados = @alumnos_generados + 1;
            SET @j = @j + 1;
        END
        
        SET @i = @i + 1;
    END
    
    -- =============================================
    -- LIMPIAR TABLAS TEMPORALES
    -- =============================================
    
    DROP TABLE #ClasesInfo;
    DROP TABLE #TutoresExistentes;
    DROP TABLE #AlumnosExistentes;
    DROP TABLE #NombresTutor;
    DROP TABLE #NombresAlumno;
    DROP TABLE #Apellidos;
    DROP TABLE #Calles;
    DROP TABLE #Poblaciones;
    
    -- =============================================
    -- RESUMEN FINAL
    -- =============================================
    
    PRINT '';
    PRINT '========================================';
    PRINT 'RESUMEN DE DATOS GENERADOS';
    PRINT '========================================';
    
    SELECT 
        'Solicitudes totales' AS Concepto,
        COUNT(*) AS Cantidad
    FROM prematricula_solicitud
    WHERE id_curso_matricula = @id_curso_matricula
    
    UNION ALL
    
    SELECT 
        'Solicitudes con tutor existente',
        COUNT(*)
    FROM prematricula_solicitud
    WHERE id_curso_matricula = @id_curso_matricula AND id_tutor IS NOT NULL
    
    UNION ALL
    
    SELECT 
        'Solicitudes con tutor nuevo',
        COUNT(*)
    FROM prematricula_solicitud
    WHERE id_curso_matricula = @id_curso_matricula AND id_tutor IS NULL
    
    UNION ALL
    
    SELECT 
        'Alumnos totales',
        COUNT(*)
    FROM prematricula_alumno pa
    INNER JOIN prematricula_solicitud ps ON pa.id_solicitud = ps.id_solicitud
    WHERE ps.id_curso_matricula = @id_curso_matricula
    
    UNION ALL
    
    SELECT 
        'Alumnos existentes',
        COUNT(*)
    FROM prematricula_alumno pa
    INNER JOIN prematricula_solicitud ps ON pa.id_solicitud = ps.id_solicitud
    WHERE ps.id_curso_matricula = @id_curso_matricula AND pa.es_alumno_existente = 1
    
    UNION ALL
    
    SELECT 
        'Alumnos nuevos',
        COUNT(*)
    FROM prematricula_alumno pa
    INNER JOIN prematricula_solicitud ps ON pa.id_solicitud = ps.id_solicitud
    WHERE ps.id_curso_matricula = @id_curso_matricula AND pa.es_alumno_existente = 0
    
    UNION ALL
    
    SELECT 
        'Preferencias de horario',
        COUNT(*)
    FROM prematricula_preferencia_horario pph
    INNER JOIN prematricula_alumno pa ON pph.id_prematricula_alumno = pa.id_prematricula_alumno
    INNER JOIN prematricula_solicitud ps ON pa.id_solicitud = ps.id_solicitud
    WHERE ps.id_curso_matricula = @id_curso_matricula;
    
    -- Mostrar demanda por clase
    PRINT '';
    PRINT 'DEMANDA POR CLASE (preferencias):';
    
    SELECT 
        c.codigo AS Clase,
        COUNT(pph.id_preferencia) AS TotalPreferencias,
        SUM(CASE WHEN pph.orden_preferencia = 1 THEN 1 ELSE 0 END) AS PrimeraOpcion,
        SUM(CASE WHEN pph.orden_preferencia = 2 THEN 1 ELSE 0 END) AS SegundaOpcion,
        SUM(CASE WHEN pph.orden_preferencia = 3 THEN 1 ELSE 0 END) AS TerceraOpcion
    FROM clase c
    LEFT JOIN prematricula_preferencia_horario pph ON c.id_clase = pph.id_clase
    LEFT JOIN prematricula_alumno pa ON pph.id_prematricula_alumno = pa.id_prematricula_alumno
    LEFT JOIN prematricula_solicitud ps ON pa.id_solicitud = ps.id_solicitud AND ps.id_curso_matricula = @id_curso_matricula
    WHERE c.activo = 1
    GROUP BY c.id_clase, c.codigo, c.orden
    ORDER BY c.orden, c.codigo;
    
    PRINT '';
    PRINT 'Datos de prueba generados correctamente.';
    PRINT 'Ejecute sp_asignarPreferenciasPrematricula para asignar clases.';
    
END
GO
/****** Object:  StoredProcedure [dbo].[sp_insert_cuotas_socio_anual]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE procedure [dbo].[sp_insert_cuotas_socio_anual] as 

DECLARE @error NVARCHAR(MAX)
DECLARE @anyo_actual int
DECLARE @max_anyo_db int
DECLARE @mes int  

SELECT @anyo_actual = YEAR(GETDATE())
SELECT @max_anyo_db = ISNULL(MAX(anyo),YEAR(GETDATE())) FROM histo_cuotas WHERE id_tipopersona = 4

IF @anyo_actual = @max_anyo_db
BEGIN

	
	BEGIN TRANSACTION;

	BEGIN TRY

	-- Insertamos cabezera
	INSERT INTO Histo_cuotas(id_persona, anyo, Activo, id_tarifa, observaciones, id_tipopersona, id_usr_trans)
	SELECT 
		histo_cuotas.id_persona
		, YEAR(GETDATE()) + 1
		, 1
		, null
		, null
		, 4
		, -1
	FROM histo_cuotas
		JOIN socio ON socio.id_socio = histo_cuotas.id_persona
	WHERE histo_cuotas.anyo = YEAR(GETDATE())
		AND histo_cuotas.id_tipopersona  = 4
		AND socio.activo=1

	SET @MES = 1

	WHILE @MES <= 12
	BEGIN
		
		--  Insertamos lineas.
		INSERT INTO histo_cuotas_linea_socio(id_histo_cuota, mensualidad,qtt_pagada,fecha_pago,observaciones,id_usr_trans)
		SELECT id_histo_cuota, @mes, 0, NULL, NULL, -1
		FROM histo_cuotas
		WHERE id_tipopersona=4
			AND anyo = YEAR(GETDATE())+1

		SET @MES = @MES + 1
	END

	IF @@TRANCOUNT > 0  
	COMMIT TRANSACTION;

	BEGIN TRANSACTION;

	-- Creamos la tarifa copiando la del año anterior. Pero solo lo hacemos en caso que no se haya cofigurado una tarifa para el año siguiente.
	-- Al insertar la tarifa ya actualizará automáticamente toda la histo_cuotas debido al trigger que tiene (ver trigger: tg_tarifa_ins de tabla tarifa).
	INSERT INTO tarifa (id_tipopersona,qtt_tarifa,anyo,id_curso_matricula,num_hijos,activo,estado,edad_asegurado,id_usr_trans)
	SELECT 4
		, qtt_tarifa
		, year(getdate())+1
		, NULL
		, 0
		, 1
		, 0
		, 0
		, -1
	FROM tarifa
	WHERE id_tipopersona=4
		AND anyo= YEAR(GETDATE())
		AND not exists (
			SELECT id_tarifa 
			FROM tarifa 
			WHERE id_tipopersona=4 
				AND anyo = @anyo_actual
	)

	IF @@TRANCOUNT > 0  
    COMMIT TRANSACTION

	END TRY
	BEGIN CATCH
 
        SET @Error = 'Error Number: ' + CAST(ERROR_NUMBER() AS VARCHAR(10)) + '; ' + Char(10) +
        'Error Severity: ' + CAST(ERROR_SEVERITY() AS VARCHAR(10)) + '; ' + Char(10) +
        'Error State: ' + CAST(ERROR_STATE() AS VARCHAR(10)) + '; ' + Char(10) +
        'Error Line: ' + CAST(ERROR_LINE() AS VARCHAR(10)) + '; ' + Char(10) +
        'Error Message: ' + ERROR_MESSAGE()

		SELECT @error
 
        IF @@TRANCOUNT > 0  
        ROLLBACK TRANSACTION;
    END CATCH
END
GO
/****** Object:  StoredProcedure [dbo].[sp_insert_histo_cuotas_linea_socio]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_insert_histo_cuotas_linea_socio](@ID_HISTO_CUOTA int, @ID_USR_TRANS int) as

DECLARE @MES INT = 1
DECLARE @MENSUALIDAD NVARCHAR(50)


WHILE @MES <= 12
BEGIN
	INSERT INTO histo_cuotas_linea_socio(id_histo_cuota, mensualidad,qtt_pagada,fecha_pago,observaciones,id_usr_trans)
	SELECT @ID_HISTO_CUOTA, @MES, 0, NULL, NULL, @ID_USR_TRANS

	SET @MES = @MES + 1
END
GO
/****** Object:  StoredProcedure [dbo].[sp_pivot_course_balance]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE procedure [dbo].[sp_pivot_course_balance] (
		@id_curso_matricula int
		, @id_clase int
) as 
DECLARE @sql_sentence nvarchar(max)
DECLARE @clases nvarchar(max) = ''

IF OBJECT_ID('tempdb..#tmp_clases') IS NOT NULL
DROP TABLE #tmp_clases
SELECT * INTO #tmp_clases FROM clase WHERE(id_clase = @id_clase OR 0 = @id_clase) 

SELECT @clases = @clases + ',[' + codigo + ']' FROM #tmp_clases ORDER BY orden_codigo 
SET @clases = STUFF(@clases,1,1,'')

IF OBJECT_ID('tempdb..#tmp_resultados') IS NOT NULL
DROP TABLE #tmp_resultados

SELECT clase.codigo
	, sum(CASE WHEN (notas.forzar_curso = 0 AND notas.nota_final_curso >= 5) OR notas.forzar_curso = 2 THEN 1 ELSE 0 END) aprobados
	, sum(CASE WHEN (notas.forzar_curso = 0 AND notas.nota_final_curso < 5) OR notas.forzar_curso = 1 THEN 1 ELSE 0 END) suspendidos
INTO #tmp_resultados
FROM f_getAlumnosFinalMarks(@id_curso_matricula,0,@id_clase,0,0,0) notas
	JOIN clase ON clase.id_clase = notas.id_clase
GROUP BY clase.codigo

SET @sql_sentence = 'SELECT *
FROM  
(
	SELECT codigo
		, aprobados
	FROM #tmp_resultados
) AS tabla  
PIVOT  
(  
	SUM(aprobados)
	FOR codigo IN ('+@clases+')
) AS PivotTable
UNION ALL
SELECT *
FROM  
(
	SELECT codigo
	, suspendidos
	FROM #tmp_resultados
) AS tabla  
PIVOT  
(  
	SUM(suspendidos)
	FOR codigo IN ('+@clases+')
) AS PivotTable'

exec(@sql_sentence)

GO
/****** Object:  StoredProcedure [dbo].[sp_pivot_course_final_marks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE procedure [dbo].[sp_pivot_course_final_marks] (
		@id_curso_matricula int
		, @id_clase int
) as 
DECLARE @sql_sentence nvarchar(max)
DECLARE @clases nvarchar(max) = ''

IF OBJECT_ID('tempdb..#tmp_clases') IS NOT NULL
DROP TABLE #tmp_clases
SELECT * INTO #tmp_clases FROM CLASE WHERE(id_clase = @id_clase OR 0 = @id_clase) ORDER BY codigo 

SELECT @clases = @clases + ',[' + codigo + ']' FROM #tmp_clases ORDER BY codigo 
SET @clases = STUFF(@clases,1,1,'')

SET @sql_sentence = '
SELECT *
FROM  
(
	SELECT clase.codigo
	, CAST(avg(nota_final_curso) AS DECIMAL(5,2)) nota_final_curso
	FROM f_getAlumnosFinalMarks('+cast(@id_curso_matricula as varchar(25))+',0,'+cast(@id_clase as varchar(25))+',0,0,0) notas
		JOIN clase ON clase.id_clase = notas.id_clase
	GROUP BY clase.codigo
) AS tabla  
PIVOT  
(  
	SUM(nota_final_curso)
	FOR codigo IN ('+@clases+')
) AS PivotTable
'

exec(@sql_sentence)

GO
/****** Object:  StoredProcedure [dbo].[sp_pivot_future_inscription]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE procedure [dbo].[sp_pivot_future_inscription] (
		@id_curso_matricula int
		, @id_clase int
) as 
DECLARE @sql_sentence nvarchar(max)
DECLARE @grupos nvarchar(max) = ''

IF OBJECT_ID('tempdb..#tmp_dist_grupos') IS NOT NULL
DROP TABLE #tmp_dist_grupos
SELECT DISTINCT orden_grupo, grupo INTO #tmp_dist_grupos FROM CLASE WHERE(id_clase = @id_clase OR 0 = @id_clase) ORDER BY orden_grupo, grupo 

SELECT @grupos = @grupos + ',[' + CAST(grupo AS VARCHAR(25)) + ']' FROM #tmp_dist_grupos
SET @grupos = STUFF(@grupos,1,1,'')

IF @id_clase = 0
BEGIN

	IF OBJECT_ID('tempdb..#tmp_grupos') IS NOT NULL     
	DROP TABLE #tmp_grupos 

	SELECT clase.grupo
		, clase.prv_grupo
		, clase.orden_grupo
		, SUM(CASE WHEN notas.aprueba = 1 THEN 1 ELSE 0 END) aprobados
		, SUM(CASE WHEN notas.aprueba = 0 THEN 1 ELSE 0 END) suspendidos 
	INTO #tmp_grupos 
	FROM f_getAlumnosFinalMarks(@id_curso_matricula,0,@id_clase,0,0,0) notas 
		JOIN clase ON clase.id_clase = notas.id_clase
	WHERE (notas.id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
	GROUP BY clase.grupo
		, clase.prv_grupo
		, clase.orden_grupo
	ORDER BY orden_grupo

	SET @sql_sentence = 'SELECT * 
	FROM  
	(
		SELECT grupo
			, MAX(aprobados) aprobados
		from #tmp_grupos
		GROUP BY grupo
	) AS tabla  
	PIVOT  
	(  
		MAX(aprobados)
		FOR grupo IN ('+@grupos+')
	) AS PivotTable
	UNION
	SELECT *
	FROM  
	(
		SELECT grupo
			, MAX(suspendidos) suspendidos
		from #tmp_grupos
		GROUP BY grupo
	) AS tabla  
	PIVOT  
	(  
		SUM(suspendidos)
		FOR grupo IN ('+@grupos+')
	) AS PivotTable
	UNION
	SELECT *
	FROM  
	(
		SELECT curso.grupo
		, MAX(CASE WHEN curso.grupo = curso_anterior.grupo THEN curso.suspendidos
			ELSE curso_anterior.aprobados + curso.suspendidos
			END) nuevo_curso
		FROM #tmp_grupos curso_anterior
			JOIN #tmp_grupos curso ON curso.prv_grupo = curso_anterior.grupo
		GROUP BY curso.grupo
	) AS tabla  
	PIVOT  
	(  
		SUM(nuevo_curso)
		FOR grupo IN ('+@grupos+')
	) AS PivotTable'
END 
ELSE 
BEGIN

	DECLARE @grupo NVARCHAR(75)

	SELECT @grupo = grupo FROM clase WHERE id_clase = @id_clase

	IF OBJECT_ID('tempdb..#tmp_grupos_unique') IS NOT NULL     
	DROP TABLE #tmp_grupos_unique 

	SELECT clase.grupo
		, clase.prv_grupo
		, clase.orden_grupo
		, SUM(CASE WHEN notas.aprueba = 1 THEN 1 ELSE 0 END) aprobados
		, SUM(CASE WHEN notas.aprueba = 0 THEN 1 ELSE 0 END) suspendidos 
	INTO #tmp_grupos_unique
	FROM f_getAlumnosFinalMarks(@id_curso_matricula,0,@id_clase,0,0,0) notas 
		JOIN clase ON clase.id_clase = notas.id_clase
	WHERE (notas.id_curso_matricula = @id_curso_matricula OR 0 = @id_curso_matricula)
	GROUP BY clase.grupo
		, clase.prv_grupo
		, clase.orden_grupo
	ORDER BY orden_grupo

	IF OBJECT_ID('tempdb..#tmp_grupo_clase_anterior') IS NOT NULL     
	DROP TABLE #tmp_grupo_clase_anterior 

	SELECT clase.grupo
		, clase.prv_grupo
		, clase.orden_grupo
		, SUM(CASE WHEN aprueba = 1 THEN 1 ELSE 0 END) aprobados
	INTO #tmp_grupo_clase_anterior
	FROM alumno_clase 
		JOIN f_getAlumnosFinalMarks(@id_curso_matricula,0,0,0,0,0) notas ON notas.id_curso_matricula = alumno_clase.id_curso_matricula
			AND notas.id_clase = alumno_clase.id_clase
			AND notas.id_alumno = alumno_clase.id_alumno
		JOIN clase ON clase.id_clase = alumno_clase.id_clase
	GROUP BY clase.grupo
		, clase.prv_grupo
		, clase.orden_grupo
	HAVING clase.grupo = (SELECT prv_grupo FROM #tmp_grupos_unique)

	SET @sql_sentence = 'SELECT * 
	FROM  
	(
		SELECT grupo
			, MAX(aprobados) aprobados
		from #tmp_grupos_unique
		GROUP BY grupo
	) AS tabla  
	PIVOT  
	(  
		MAX(aprobados)
		FOR grupo IN ('+@grupos+')
	) AS PivotTable
	UNION ALL
	SELECT *
	FROM  
	(
		SELECT grupo
			, MAX(suspendidos) suspendidos
		from #tmp_grupos_unique
		GROUP BY grupo
	) AS tabla  
	PIVOT  
	(  
		SUM(suspendidos)
		FOR grupo IN ('+@grupos+')
	) AS PivotTable
	UNION ALL
	SELECT *
	FROM  
	(
		SELECT curso.grupo
		, MAX(CASE WHEN curso.grupo = curso_anterior.grupo THEN curso.suspendidos
			ELSE curso_anterior.aprobados + curso.suspendidos
			END) nuevo_curso
		FROM #tmp_grupo_clase_anterior curso_anterior
			JOIN #tmp_grupos_unique curso ON curso.prv_grupo = curso_anterior.grupo
		GROUP BY curso.grupo
	) AS tabla  
	PIVOT  
	(  
		SUM(nuevo_curso)
		FOR grupo IN ('+@grupos+')
	) AS PivotTable'
END

exec(@sql_sentence)

GO
/****** Object:  StoredProcedure [dbo].[sp_pivot_studient_marks]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_pivot_studient_marks](
	@id_curso_matricula INT
	, @id_evaluacion INT 
	, @id_clase INT
	, @id_materia INT
	, @fecha varchar(10)
) AS
BEGIN
	DECLARE @columnas NVARCHAR(MAX);
	DECLARE @sql NVARCHAR(MAX);

	-- 1. Construimos la lista dinámica de columnas (id_tema)
	select @columnas = STUFF((SELECT ',' + QUOTENAME(codigo) 
	from tema
	where id_curso_matricula = (select id_curso_matricula from curso_matricula WHERE getdate() between fecha_ini and fecha_fin)
		AND id_materia = 181
	group by codigo
	order by codigo
	FOR XML PATH(''), TYPE
	).value('.', 'NVARCHAR(MAX)'),1,1,'')

	SET @sql = '
	SELECT 
		id_alumno,
		nombre_completo,
		dni,
		num_alumno,
		foto,
		' + @columnas + '
	FROM (
		SELECT 
			ac.id_alumno,
			TRIM(a.nombre) + '' '' + TRIM(a.apellido1) +
				(CASE WHEN a.apellido2 IS NULL OR a.apellido2 = '''' THEN '''' ELSE '' '' + TRIM(a.apellido2) END) AS nombre_completo,
			a.dni,
			dbo.codigo_as_char(num_alumno) AS num_alumno,
			a.foto,
			tema.codigo,
			ISNULL(CAST(hn.nota_numerica AS VARCHAR(6)), '''') AS nota_numerica
		FROM tema
		JOIN alumno_clase ac ON ac.id_curso_matricula = tema.id_curso_matricula
			AND tema.id_clase = ac.id_clase
		JOIN alumno_clase_materia acm ON ac.id_alumno_clase = acm.id_alumno_clase
			AND acm.id_materia = tema.id_materia
		JOIN persona a ON a.id_persona = ac.id_alumno
		JOIN alumno ON alumno.id_alumno = ac.id_alumno
		LEFT JOIN histo_notas hn ON hn.id_curso_matricula = ac.id_curso_matricula
			AND hn.id_alumno = ac.id_alumno
			AND hn.id_clase = ac.id_clase
			AND hn.id_materia = acm.id_materia
			AND hn.id_tema = tema.id_tema
			AND CAST(hn.fecha AS DATE) = ''' + CAST(@fecha AS VARCHAR) + '''
		WHERE tema.id_curso_matricula = ' + CAST(@id_curso_matricula AS VARCHAR) + '
			AND tema.id_evaluacion = ' + CAST(@id_evaluacion AS VARCHAR) + '
			AND tema.id_clase = ' + CAST(@id_clase AS VARCHAR) + '
			AND tema.id_materia = ' + CAST(@id_materia AS VARCHAR) + '
			AND ac.activo = 1
			AND acm.activo = 1
	) AS fuente
	pivot 
	(
		max(nota_numerica)
		for codigo in (' + @columnas + N')
	) p '

	-- 4. Ejecutamos
	EXEC sp_executesql @sql;
END
GO
/****** Object:  StoredProcedure [dbo].[sp_process_erp_from_in]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_process_erp_from_in]
AS
BEGIN

	DECLARE @id_erp_from_in INT
    DECLARE @id_renovacion_asegurado INT
	DECLARE @id_renovacion_asegurado_i INT
	DECLARE @id_renovacion_asegurado_familiar INT
	DECLARE @id_renovacion_asegurado_familiar_i INT
    DECLARE @id_renovacion_asegurado_ins INT
	DECLARE @id_renovacion_asegurado_familiar_ins INT
    DECLARE @dni VARCHAR(25)
    DECLARE @nombre NVARCHAR(50)
    DECLARE @apellido1 NVARCHAR(150)
    DECLARE @apellido2 NVARCHAR(150)
    DECLARE @apellidos NVARCHAR(200)
    DECLARE @direccion NVARCHAR(200)
    DECLARE @pueblo NVARCHAR(50)
    DECLARE @cod_post NVARCHAR(25)
    DECLARE @provincia NVARCHAR(50)
    DECLARE @email NVARCHAR(50)
    DECLARE @tel NVARCHAR(25)
    DECLARE @tel2 NVARCHAR(25)
    DECLARE @fecha_nacimiento DATETIME
    DECLARE @sexo VARCHAR(1)
    DECLARE @fecha_alta DATETIME
    DECLARE @id_parent INT
    DECLARE @action INT
    DECLARE @id_asegurado INT
	DECLARE @id_persona INT
	DECLARE @id_usr_trans INT
	DECLARE @qtt INT = 0
	DECLARE @id_tarifa INT = 0
	DECLARE @num_asegurado INT
	DECLARE @fecha_exped DATE
	DECLARE @fecha_expire DATE

	SET @id_usr_trans = -2;

	DECLARE cur_efi CURSOR FOR
    SELECT id_erp_from_in, id_renovacion_asegurado, dni, nombre, apellido1, apellido2, apellidos, direccion, pueblo
        , cod_post, provincia, email, tel, tel2, fecha_nacimiento, sexo, fecha_alta, id_parent, action, num_asegurado, fecha_exped, fecha_expire
		, id_renovacion_asegurado_familiar, id_renovacion_asegurado_i, id_renovacion_asegurado_familiar_i
	FROM erp_from_in WHERE processed = 0 ORDER BY id_renovacion_asegurado, id_parent, fecha_alta ASC

	BEGIN TRY

        OPEN cur_efi

        FETCH NEXT FROM cur_efi INTO @id_erp_from_in, @id_renovacion_asegurado, @dni, @nombre, @apellido1, @apellido2, @apellidos, @direccion, @pueblo
        , @cod_post, @provincia, @email, @tel, @tel2, @fecha_nacimiento, @sexo, @fecha_alta, @id_parent, @action, @num_asegurado, @fecha_exped, @fecha_expire
		, @id_renovacion_asegurado_familiar, @id_renovacion_asegurado_i, @id_renovacion_asegurado_familiar_i

		BEGIN TRANSACTION

		SELECT @qtt = COUNT(1) FROM tarifa WHERE id_tipopersona = 5 AND origen != 0 AND anyo = YEAR(GETDATE())

		IF @qtt = 0
		BEGIN
			INSERT INTO tarifa (id_tipopersona, id_curso_matricula, qtt_tarifa, anyo, activo, beneficio_seguro, id_usr_trans, origen)
			SELECT 5,NULL,beneficio_seguro_externo,YEAR(GETDATE()),1,beneficio_seguro_externo,-2,1
			FROM system
		END

		SELECT @id_tarifa = MAX(id_tarifa) FROM tarifa WHERE id_tipopersona = 5 AND origen != 0 AND anyo = YEAR(GETDATE())

		SELECT @id_persona = id_persona FROM persona WHERE dni = @dni

        WHILE @@FETCH_STATUS = 0
        BEGIN
            IF @action = 0
            BEGIN
				SELECT 1
            END
			ELSE IF @action = 1
			BEGIN
				IF ISNULL(@num_asegurado,'') != '' 
				BEGIN
					UPDATE asegurado 
					SET num_asegurado = @num_asegurado 
					WHERE id_asegurado = (SELECT TOP 1 id_asegurado FROM renovacion_asegurado WHERE id_renovacion_asegurado = @id_renovacion_asegurado)
				END

				IF ISNULL(@fecha_exped,'') != ''
				BEGIN
					UPDATE renovacion_asegurado 
					SET fecha_exped = @fecha_exped
						, fecha_expire = @fecha_expire
					WHERE id_renovacion_asegurado = @id_renovacion_asegurado
				END
			END

			UPDATE erp_from_in SET processed = 1, date_processed = GETDATE() WHERE id_erp_from_in = @id_erp_from_in

			FETCH NEXT FROM cur_efi INTO @id_erp_from_in, @id_renovacion_asegurado, @dni, @nombre, @apellido1, @apellido2, @apellidos, @direccion, @pueblo
			, @cod_post, @provincia, @email, @tel, @tel2, @fecha_nacimiento, @sexo, @fecha_alta, @id_parent, @action, @num_asegurado, @fecha_exped, @fecha_expire
			, @id_renovacion_asegurado_familiar, @id_renovacion_asegurado_i, @id_renovacion_asegurado_familiar_i
			END

		COMMIT TRANSACTION

        CLOSE cur_efi
        DEALLOCATE cur_efi

    END TRY
    BEGIN CATCH

        -- Rollback in case of error
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

		-- Cerramos y liberamos cursos
		CLOSE cur_efi
        DEALLOCATE cur_efi

        -- Optionally, you can log the error or raise it further
        DECLARE @ErrorMessage NVARCHAR(4000);
        DECLARE @ErrorSeverity INT;
        DECLARE @ErrorState INT;

        SELECT 
            @ErrorMessage = ERROR_MESSAGE(),
            @ErrorSeverity = ERROR_SEVERITY(),
            @ErrorState = ERROR_STATE();

        RAISERROR (@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [dbo].[sp_process_erp_from_out]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_process_erp_from_out]
AS
BEGIN

	DECLARE @id_erp_from_out INT
    DECLARE @id_renovacion_asegurado INT
	DECLARE @id_renovacion_asegurado_i INT
	DECLARE @id_renovacion_asegurado_familiar INT
	DECLARE @id_renovacion_asegurado_familiar_i INT
    DECLARE @id_renovacion_asegurado_ins INT
	DECLARE @id_renovacion_asegurado_familiar_ins INT
    DECLARE @dni VARCHAR(25)
    DECLARE @nombre NVARCHAR(50)
    DECLARE @apellido1 NVARCHAR(150)
    DECLARE @apellido2 NVARCHAR(150)
    DECLARE @apellidos NVARCHAR(200)
    DECLARE @direccion NVARCHAR(200)
    DECLARE @pueblo NVARCHAR(50)
    DECLARE @cod_post NVARCHAR(25)
    DECLARE @provincia NVARCHAR(50)
    DECLARE @email NVARCHAR(50)
    DECLARE @tel NVARCHAR(25)
    DECLARE @tel2 NVARCHAR(25)
    DECLARE @fecha_nacimiento DATETIME
    DECLARE @sexo VARCHAR(1)
    DECLARE @fecha_alta DATETIME
    DECLARE @id_parent INT
    DECLARE @action INT
    DECLARE @id_asegurado INT
	DECLARE @id_persona INT
	DECLARE @id_usr_trans INT
	DECLARE @qtt INT = 0
	DECLARE @id_tarifa INT = 0
	DECLARE @num_asegurado INT
	DECLARE @fecha_exped DATE
	DECLARE @fecha_expire DATE
	DECLARE @id_erp_from_out_aux INT
	DECLARE @adjunto NVARCHAR(100)

	SET @id_usr_trans = -2;

    DECLARE cur_efo CURSOR FOR
    SELECT id_erp_from_out, id_renovacion_asegurado, dni, nombre, apellido1, apellido2, apellidos, direccion, pueblo
        , cod_post, provincia, email, tel, tel2, fecha_nacimiento, sexo, fecha_alta, id_parent, action, num_asegurado, fecha_exped, fecha_expire
		, id_renovacion_asegurado_familiar, id_renovacion_asegurado_i, id_renovacion_asegurado_familiar_i, adjunto
	FROM erp_from_out WHERE processed = 0 ORDER BY id_renovacion_asegurado, id_parent ASC

    BEGIN TRY

        OPEN cur_efo

        FETCH NEXT FROM cur_efo INTO @id_erp_from_out, @id_renovacion_asegurado, @dni, @nombre, @apellido1, @apellido2, @apellidos, @direccion, @pueblo
        , @cod_post, @provincia, @email, @tel, @tel2, @fecha_nacimiento, @sexo, @fecha_alta, @id_parent, @action, @num_asegurado, @fecha_exped, @fecha_expire
		, @id_renovacion_asegurado_familiar, @id_renovacion_asegurado_i, @id_renovacion_asegurado_familiar_i, @adjunto

		BEGIN TRANSACTION

		SELECT @qtt = COUNT(1) FROM tarifa WHERE id_tipopersona = 5 AND origen != 0 AND anyo = YEAR(GETDATE())

		IF @qtt = 0
		BEGIN
			INSERT INTO tarifa (id_tipopersona, id_curso_matricula, qtt_tarifa, anyo, activo, beneficio_seguro, id_usr_trans, origen)
			SELECT 5,NULL,beneficio_seguro_externo,YEAR(GETDATE()),1,beneficio_seguro_externo,-2,1
			FROM system
		END

		SELECT @id_tarifa = MAX(id_tarifa) FROM tarifa WHERE id_tipopersona = 5 AND origen != 0 AND anyo = YEAR(GETDATE())

		SELECT @id_persona = id_persona FROM persona WHERE dni = @dni

        WHILE @@FETCH_STATUS = 0
        BEGIN
            IF @action = 0
            BEGIN

                IF(@id_parent = -1)
                BEGIN

					IF ISNULL(@id_persona,0) <= 0
					BEGIN

						INSERT INTO persona(dni,nombre,apellido1,apellido2,fecha_nacimiento,direccion,cod_post,pueblo,provincia,tel,tel2,email,sexo,fecha_alta)
						VALUES(@dni,@nombre,@apellido1,@apellido2,@fecha_nacimiento,@direccion,@cod_post,@pueblo,@provincia,@tel,@tel2,@email,@sexo,@fecha_alta)

						SELECT @id_asegurado = MAX(id_persona) FROM persona
						SELECT @id_persona = @id_asegurado

						INSERT INTO asegurado (id_asegurado,num_asegurado,activo,fecha_alta,id_usr_trans,push_notif,email_notif,access,tipo_asegurado,id_erp_from_out)
						VALUES(@id_asegurado,'0',1,@fecha_alta,@id_usr_trans,0,0,0,1,@id_erp_from_out);

						SELECT @id_renovacion_asegurado_ins = MAX(id_renovacion_asegurado) FROM renovacion_asegurado WHERE id_asegurado = @id_persona

						UPDATE histo_cuotas SET id_tarifa = @id_tarifa, id_usr_trans = @id_usr_trans WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins
						UPDATE renovacion_asegurado SET email_expire_sent=1, email_card_recived_sent=1, firebase_tpn_sent = 1, firebase_tpn_recived_sent=1, id_erp_from_out = @id_erp_from_out
								, id_usr_trans = @id_usr_trans WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins
						UPDATE histo_cuotas_linea_asegurado 
						SET qtt_pagada = (SELECT beneficio_seguro_externo FROM system), fecha_pago = GETDATE(), id_usr_trans = @id_usr_trans 
						WHERE id_histo_cuota = (SELECT id_histo_cuota FROM histo_cuotas WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins)
						UPDATE erp_from_out SET id_renovacion_asegurado_i = @id_renovacion_asegurado_ins WHERE id_erp_from_out = @id_erp_from_out
					END
					ELSE
					BEGIN

						INSERT INTO renovacion_asegurado(id_asegurado,fecha_renovacion,id_usr_trans,firebase_tpn_sent,firebase_tpn_date_sent,firebase_tpn_recived_sent,firebase_tpn_recived_date_sent
									,email_expire_sent,email_expire_date_sent,email_card_recived_sent,email_card_recived_date_sent,id_erp_from_out)
						VALUES(@id_persona,@fecha_alta,@id_usr_trans,1,GETDATE(),1,GETDATE(),1,GETDATE(),1,GETDATE(),@id_erp_from_out)

						SELECT @id_renovacion_asegurado_ins = MAX(id_renovacion_asegurado) FROM renovacion_asegurado WHERE id_asegurado = @id_persona

						UPDATE histo_cuotas SET id_tarifa = @id_tarifa, id_usr_trans = @id_usr_trans WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins
						UPDATE histo_cuotas_linea_asegurado 
						SET qtt_pagada = (SELECT beneficio_seguro_externo FROM system), fecha_pago = GETDATE(), id_usr_trans = @id_usr_trans 
						WHERE id_histo_cuota = (SELECT id_histo_cuota FROM histo_cuotas WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins)
						UPDATE erp_from_out SET id_renovacion_asegurado_i = @id_renovacion_asegurado_ins WHERE id_erp_from_out = @id_erp_from_out
					END
				END
                ELSE
                BEGIN
                    SELECT @id_renovacion_asegurado_ins = id_renovacion_asegurado_i 
					FROM erp_from_out 
					WHERE id_parent = -1 AND action = 0 AND id_renovacion_asegurado = @id_renovacion_asegurado AND id_renovacion_asegurado_i IS NOT NULL

                    INSERT INTO renovacion_asegurado_familiar(id_renovacion_asegurado,dni,fecha_nacimiento,nombre,apellidos,id_parent,activo,sexo,id_usr_trans,id_erp_from_out)
                    VALUES(@id_renovacion_asegurado_ins,@dni,@fecha_nacimiento,@nombre,@apellidos,@id_parent,1,@sexo,@id_usr_trans,@id_erp_from_out)

					SELECT @id_renovacion_asegurado_familiar_ins = MAX(id_renovacion_asegurado_familiar) FROM renovacion_asegurado_familiar WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins

					UPDATE histo_cuotas SET id_tarifa = @id_tarifa, id_usr_trans = @id_usr_trans WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins
					UPDATE histo_cuotas_linea_asegurado SET qtt_pagada = (SELECT beneficio_seguro_externo FROM system), fecha_pago = GETDATE(), id_usr_trans = @id_usr_trans WHERE id_histo_cuota = (SELECT id_histo_cuota FROM histo_cuotas WHERE id_renovacion_asegurado = @id_renovacion_asegurado_ins)
					UPDATE erp_from_out SET id_renovacion_asegurado_i = @id_renovacion_asegurado_ins, id_renovacion_asegurado_familiar_i = @id_renovacion_asegurado_familiar_ins WHERE id_erp_from_out = @id_erp_from_out
				END
            END
			ELSE IF @action = 1
			BEGIN
				IF @id_parent = -1
				BEGIN
					SELECT @id_erp_from_out_aux = id_erp_from_out FROM erp_from_out WHERE id_renovacion_asegurado = @id_renovacion_asegurado AND id_parent = -1 AND action=0 ORDER BY id_erp_from_out ASC
					SELECT @id_persona = id_asegurado FROM renovacion_asegurado WHERE id_erp_from_out = @id_erp_from_out_aux

					UPDATE persona 
					SET dni = @dni, nombre = @nombre, apellido1 = @apellido1, apellido2 = @apellido2, fecha_nacimiento = @fecha_nacimiento, direccion = @direccion, 
						cod_post = @cod_post, pueblo = @pueblo, provincia = @provincia, tel = @tel, tel2 = @tel2, email = @email, sexo = @sexo, id_usr_trans = @id_usr_trans
					WHERE id_persona = @id_persona
				END
				ELSE
				BEGIN
					SELECT @id_renovacion_asegurado_familiar_ins = MIN(id_renovacion_asegurado_familiar_i) 
					FROM erp_from_out 
					WHERE id_renovacion_asegurado_familiar = @id_renovacion_asegurado_familiar 
						AND action = 0
						AND id_renovacion_asegurado_familiar_i IS NOT NULL

					UPDATE renovacion_asegurado_familiar 
					SET nombre = @nombre, apellidos = @apellidos, id_parent = @id_parent, sexo = @sexo, id_usr_trans = @id_usr_trans
					WHERE id_renovacion_asegurado_familiar = @id_renovacion_asegurado_familiar_ins
				END
			END
			ELSE IF @action = 4
			BEGIN
				SELECT @id_erp_from_out_aux = id_erp_from_out FROM erp_from_out WHERE id_renovacion_asegurado = @id_renovacion_asegurado AND id_parent = -1 AND action=0 ORDER BY id_erp_from_out ASC

				UPDATE renovacion_asegurado SET adjunto = @adjunto WHERE id_erp_from_out = @id_erp_from_out_aux
			END

			UPDATE erp_from_out SET processed = 1, date_processed = GETDATE() WHERE id_erp_from_out = @id_erp_from_out

			FETCH NEXT FROM cur_efo INTO @id_erp_from_out, @id_renovacion_asegurado, @dni, @nombre, @apellido1, @apellido2, @apellidos, @direccion, @pueblo
			, @cod_post, @provincia, @email, @tel, @tel2, @fecha_nacimiento, @sexo, @fecha_alta, @id_parent, @action, @num_asegurado, @fecha_exped, @fecha_expire
			, @id_renovacion_asegurado_familiar, @id_renovacion_asegurado_i, @id_renovacion_asegurado_familiar_i, @adjunto
			END

		COMMIT TRANSACTION

        CLOSE cur_efo
        DEALLOCATE cur_efo

    END TRY
    BEGIN CATCH

        -- Rollback in case of error
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

		-- Cerramos y liberamos cursos
		CLOSE cur_efo
        DEALLOCATE cur_efo

        -- Optionally, you can log the error or raise it further
        DECLARE @ErrorMessage NVARCHAR(4000);
        DECLARE @ErrorSeverity INT;
        DECLARE @ErrorState INT;

        SELECT 
            @ErrorMessage = ERROR_MESSAGE(),
            @ErrorSeverity = ERROR_SEVERITY(),
            @ErrorState = ERROR_STATE();

        RAISERROR (@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [dbo].[sp_updateStudientClass]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE procedure [dbo].[sp_updateStudientClass] (@id_clase INT, @id_alumno_clase INT, @id_usr_trans INT)
as
begin

	IF OBJECT_ID('tempdb.dbo.#tmp_old_class_subjects', 'U') IS NOT NULL DROP TABLE #tmp_old_class_subjects
	SELECT ac.id_alumno_clase, ac.id_curso_matricula, materia.id_evaluacion, materia.id_materia, materia.codigo codigo_materia
	INTO #tmp_old_class_subjects
	FROM alumno_clase ac
		JOIN alumno_clase_materia acm ON ac.id_alumno_clase = acm.id_alumno_clase
		JOIN materia ON materia.id_materia = acm.id_materia
 	WHERE ac.id_alumno_clase = @id_alumno_clase;

	IF OBJECT_ID('tempdb.dbo.#tmp_new_class_subjects', 'U') IS NOT NULL DROP TABLE #tmp_new_class_subjects
	SELECT id_curso_matricula, id_evaluacion, id_materia, codigo codigo_materia
	INTO #tmp_new_class_subjects
	FROM materia 
	WHERE id_curso_matricula = (SELECT id_curso_matricula FROM alumno_clase WHERE id_alumno_clase = @id_alumno_clase)
		AND id_clase = @id_clase;

	BEGIN TRANSACTION;

	UPDATE alumno_clase_materia
	SET id_materia = new.id_materia
		, id_usr_trans = @id_usr_trans
	FROM alumno_clase ac
		JOIN alumno_clase_materia acm on ac.id_alumno_clase = acm.id_alumno_clase
			AND ac.id_alumno_clase = @id_alumno_clase
		JOIN #tmp_old_class_subjects old on old.id_alumno_clase = ac.id_alumno_clase
			AND old.id_alumno_clase = acm.id_alumno_clase
			AND old.id_curso_matricula = ac.id_curso_matricula
			AND old.id_materia = acm.id_materia
		JOIN #tmp_new_class_subjects new ON new.id_curso_matricula = old.id_curso_matricula
			AND new.id_curso_matricula = ac.id_curso_matricula
			AND new.id_evaluacion = old.id_evaluacion
			AND new.codigo_materia = old.codigo_materia;

	UPDATE alumno_clase SET id_clase = @id_clase, id_usr_trans = @id_usr_trans WHERE id_alumno_clase = @id_alumno_clase;

	COMMIT;
end
GO
/****** Object:  Trigger [dbo].[tg_abono_profesor_ins]    Script Date: 24/04/2026 16:57:03 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_abono_profesor_ins] on [dbo].[abono_profesor] after insert as

DECLARE @id_usr_trans INT

SELECT @id_usr_trans = id_usr_trans FROM inserted

/*Monitorización de la actividad del usuario */
IF @id_usr_trans != -1
BEGIN
	INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
	SELECT 
		'abono_profesor'
		, 'insert'
		, id_usr_trans
		, id_profesor
		, 'Abono cuota profesor'
		, GETDATE()
	FROM inserted
END



	
GO
ALTER TABLE [dbo].[abono_profesor] ENABLE TRIGGER [tg_abono_profesor_ins]
GO
/****** Object:  Trigger [dbo].[tg_abono_profesor_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_abono_profesor_upd] on [dbo].[abono_profesor] after update as

DECLARE @id_usr_trans INT

SELECT @id_usr_trans = id_usr_trans FROM inserted

/*Monitorización de la actividad del usuario */
IF @id_usr_trans != -1
BEGIN
	INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
	SELECT 
		'abono_profesor'
		, 'insert'
		, id_usr_trans
		, id_profesor
		, 'Modificación abono cuota profesor'
		, GETDATE()
	FROM inserted
END
--Update abono_profesor SET id_usr_trans = NULL where id_abono_profesor = (SELECT id_abono_profesor FROM deleted)



	
GO
ALTER TABLE [dbo].[abono_profesor] ENABLE TRIGGER [tg_abono_profesor_upd]
GO
/****** Object:  Trigger [dbo].[tg_alumno_ins]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_alumno_ins] on [dbo].[alumno] after insert as

DECLARE @id_usr_trans INT

SELECT @id_usr_trans = id_usr_trans FROM inserted

/*Monitorización de la actividad del usuario */
IF @id_usr_trans != -1
BEGIN
	INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
	SELECT 
		'alumno'
		, 'insert'
		, id_usr_trans
		, id_alumno
		, 'Alta alumno'
		, GETDATE()
	FROM inserted
END
GO
ALTER TABLE [dbo].[alumno] ENABLE TRIGGER [tg_alumno_ins]
GO
/****** Object:  Trigger [dbo].[tg_alumno_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_alumno_upd] on [dbo].[alumno] after update as

DECLARE @id_tutor INT
DECLARE @id_tutor_del INT
DECLARE @id_usr_trans INT

SELECT @id_tutor = id_tutor, @id_usr_trans = id_usr_trans FROM inserted 
SELECT @id_tutor_del = id_tutor FROM deleted

/*Monitorización de la actividad del usuario */
IF @id_usr_trans != -1
BEGIN
	INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
	SELECT 
		'alumno'
		, 'update'
		, id_usr_trans
		, id_alumno
		, 'Modificación alumno'
		, GETDATE()
	FROM inserted
END 

IF @id_tutor <> @id_tutor_del
BEGIN
	UPDATE histo_cuotas
	SET id_persona = @id_tutor
		, id_usr_trans = @id_usr_trans
	WHERE id_tipopersona = 2 
		AND id_persona = @id_tutor_del
END
GO
ALTER TABLE [dbo].[alumno] ENABLE TRIGGER [tg_alumno_upd]
GO
/****** Object:  Trigger [dbo].[tg_alumno_clase_ins]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   TRIGGER [dbo].[tg_alumno_clase_ins] ON [dbo].[alumno_clase]
AFTER INSERT AS

DECLARE @id_alumno INT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @id_curso_matricula INT 
DECLARE @num_hijos INT
DECLARE @id_usr_trans INT
DECLARE @qtt INT

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'alumno_clase'
	, 'insert'
	, id_usr_trans
	, id_alumno_clase
	, 'Matriculación alumno'
	, GETDATE()
FROM inserted

SELECT 
	@id_alumno = id_alumno
	, @id_tipopersona = 2
	, @id_curso_matricula = id_curso_matricula
	, @id_usr_trans = id_usr_trans
FROM inserted

SELECT @id_persona = id_tutor FROM alumno WHERE id_alumno = @id_alumno

SELECT @num_hijos = COUNT(1) 
FROM alumno 
	JOIN alumno_clase ON alumno.id_alumno = alumno_clase.id_alumno
WHERE alumno.id_tutor = @id_persona 
	AND alumno_clase.activo = 1
	AND alumno_clase.id_curso_matricula = @id_curso_matricula

SELECT @qtt = COUNT(1)
FROM histo_cuotas
WHERE id_tipopersona = @id_tipopersona
	AND id_persona = @id_persona
	AND id_curso_matricula = @id_curso_matricula

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
IF @qtt > 0 
BEGIN
	-- El tutor del alumno ya tiene registro en histo_cuotas porque tiene otros hijos matriculados. Actualizamos su tarifa.
	EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,0,@id_curso_matricula,@num_hijos,NULL,'alumno_clase','update', @id_usr_trans
END
ELSE 
BEGIN
	-- Se trata del primer hijos matriculado del tutor. Les insertamos nueva tarifa.
	EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,0,@id_curso_matricula,@num_hijos,NULL,'alumno_clase','insert', @id_usr_trans
END
GO
ALTER TABLE [dbo].[alumno_clase] ENABLE TRIGGER [tg_alumno_clase_ins]
GO
/****** Object:  Trigger [dbo].[tg_alumno_clase_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_alumno_clase_upd] ON [dbo].[alumno_clase]
AFTER UPDATE AS

DECLARE @id_alumno INT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @id_curso_matricula INT 
DECLARE @activo_old TINYINT
DECLARE @activo_new TINYINT
DECLARE @num_hijos INT
DECLARE @id_usr_trans INT
DECLARE @id_clase INT
DECLARE @id_clase_prv INT
DECLARE @id_alumno_clase INT

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'alumno_clase'
	, 'update'
	, id_usr_trans
	, id_alumno_clase
	, 'Modificación matrícula alumno'
	, GETDATE()
FROM inserted

/* id_alumno, id_curso_matricula no cambian*/
/* id_clase puede cambiar, pero es indiferente des de el punto de vista de las tarifas.*/
SELECT 
	@id_alumno = id_alumno
	, @id_tipopersona = 2
	, @id_curso_matricula = id_curso_matricula
	, @activo_new = activo
	, @id_usr_trans = id_usr_trans
	, @id_clase = id_clase
FROM inserted

SELECT @id_clase_prv = id_clase 
	, @id_alumno_clase = id_alumno_clase
	, @activo_old = activo
FROM deleted

SELECT @id_persona = id_tutor FROM alumno WHERE id_alumno = @id_alumno

SELECT @num_hijos = COUNT(1) 
FROM alumno 
	JOIN alumno_clase ON alumno.id_alumno = alumno_clase.id_alumno
WHERE alumno.id_tutor = @id_persona 
	AND alumno_clase.activo = 1
	AND alumno_clase.id_curso_matricula = @id_curso_matricula

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
IF @activo_old <> @activo_new
	BEGIN
		EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,0,@id_curso_matricula,@num_hijos,NULL,'alumno_clase','update', @id_usr_trans
	END

IF @id_clase != @id_clase_prv
	BEGIN
	/*
		-- Esta parte se ha migrado al procedure sp_updateStudientClass
		UPDATE alumno_clase_materia 
		SET id_materia = materia.id_materia
			, id_usr_trans = @id_usr_trans
		FROM alumno_clase_materia acm
			JOIN alumno_clase ac ON ac.id_alumno_clase = acm.id_alumno_clase
			JOIN materia mat_anterior ON mat_anterior.id_materia = acm.id_materia
			JOIN materia ON materia.id_curso_matricula = ac.id_curso_matricula
				AND materia.id_clase = @id_clase
				AND mat_anterior.codigo = materia.codigo
		WHERE acm.id_alumno_clase = @id_alumno_clase*/

		UPDATE asistencia
		SET id_clase = @id_clase
			, id_usr_trans = -1
		WHERE id_curso_matricula = @id_curso_matricula
			AND id_clase = @id_clase_prv
			AND id_alumno = @id_alumno

		UPDATE asistencia 
		SET id_materia = materia.id_materia
			, id_usr_trans = -1
		FROM alumno_clase_materia acm
			JOIN alumno_clase ac ON ac.id_alumno_clase = acm.id_alumno_clase
			JOIN materia mat_anterior ON mat_anterior.id_materia = acm.id_materia
			JOIN materia ON materia.id_curso_matricula = ac.id_curso_matricula
				AND materia.id_clase = @id_clase
				AND mat_anterior.codigo = materia.codigo
		WHERE acm.id_alumno_clase = @id_alumno_clase
			AND asistencia.id_curso_matricula = @id_curso_matricula
			AND asistencia.id_clase = @id_clase 
			AND asistencia.id_alumno = @id_alumno

		UPDATE infraccion 
		SET id_clase = @id_clase
			, id_usr_trans = -1
		WHERE id_curso_matricula = @id_curso_matricula
			AND id_clase = @id_clase_prv
			AND id_alumno = @id_alumno

		UPDATE infraccion 
		SET id_materia = materia.id_materia
			, id_usr_trans = -1
		FROM alumno_clase_materia acm
			JOIN alumno_clase ac ON ac.id_alumno_clase = acm.id_alumno_clase
			JOIN materia mat_anterior ON mat_anterior.id_materia = acm.id_materia
			JOIN materia ON materia.id_curso_matricula = ac.id_curso_matricula
				AND materia.id_clase = @id_clase
				AND mat_anterior.codigo = materia.codigo
		WHERE acm.id_alumno_clase = @id_alumno_clase
			AND infraccion.id_curso_matricula = @id_curso_matricula
			AND infraccion.id_clase = @id_clase 
			AND infraccion.id_alumno = @id_alumno
	END
GO
ALTER TABLE [dbo].[alumno_clase] ENABLE TRIGGER [tg_alumno_clase_upd]
GO
/****** Object:  Trigger [dbo].[tg_alumno_clase_materia_ins]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_alumno_clase_materia_ins] on [dbo].[alumno_clase_materia] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'alumno_clase_materia'
	, 'insert'
	, id_usr_trans
	, id_alumno_clase_materia
	, 'Asignación materia a alumno'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[alumno_clase_materia] ENABLE TRIGGER [tg_alumno_clase_materia_ins]
GO
/****** Object:  Trigger [dbo].[tg_alumno_clase_materia_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_alumno_clase_materia_upd] on [dbo].[alumno_clase_materia] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'alumno_clase_materia'
	, 'update'
	, id_usr_trans
	, id_alumno_clase_materia
	, 'Modificación materias alumno'
	, GETDATE()
FROM inserted
GO
ALTER TABLE [dbo].[alumno_clase_materia] ENABLE TRIGGER [tg_alumno_clase_materia_upd]
GO
/****** Object:  Trigger [dbo].[tg_asegurado_ins]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_asegurado_ins] ON [dbo].[asegurado] AFTER insert
as

DECLARE @id_asegurado int
DECLARE @id_usr_trans int

SELECT @id_asegurado = id_asegurado, @id_usr_trans = id_usr_trans FROM inserted

INSERT INTO renovacion_asegurado (id_asegurado,fecha_renovacion,fecha_exped,fecha_expire,observaciones,activo,id_usr_trans) 
VALUES(@id_asegurado,GETDATE(),NULL,NULL,NULL,1,@id_usr_trans)

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'asegurado'
	, 'insert'
	, id_usr_trans
	, id_asegurado
	, 'Alta asegurado'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[asegurado] ENABLE TRIGGER [tg_asegurado_ins]
GO
/****** Object:  Trigger [dbo].[tg_asegurado_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_asegurado_upd] ON [dbo].[asegurado] AFTER UPDATE
AS
BEGIN
    DECLARE @id_asegurado INT;
    DECLARE @num_asegurado NVARCHAR(50);
    DECLARE @num_asegurado_prv NVARCHAR(50);
    DECLARE @id_erp_from_out INT;
    DECLARE @id_entity NVARCHAR(50);
    DECLARE @id_renovacion_asegurado INT;

    SELECT 
        @id_asegurado = i.id_asegurado,
        @num_asegurado = i.num_asegurado,
        @id_erp_from_out = i.id_erp_from_out,
        @num_asegurado_prv = d.num_asegurado
    FROM inserted i
    INNER JOIN deleted d ON i.id_asegurado = d.id_asegurado;

    IF ISNULL(@id_erp_from_out, 0) > 0 AND ((@num_asegurado IS NOT NULL AND @num_asegurado_prv IS NULL) OR @num_asegurado_prv != @num_asegurado)
    BEGIN
        SELECT 
            @id_entity = id_entity,
            @id_renovacion_asegurado = id_renovacion_asegurado
        FROM erp_from_out
        WHERE id_erp_from_out = @id_erp_from_out;

        DECLARE @sql NVARCHAR(MAX);
        SET @sql = 'INSERT INTO ' + QUOTENAME(@id_entity) + '.dbo.erp_from_in (num_asegurado, id_renovacion_asegurado, action) VALUES (@num_asegurado, @id_renovacion_asegurado, 1)';

        -- Ejecutar la consulta dinámica con parámetros
        EXEC sp_executesql @sql, 
                           N'@num_asegurado NVARCHAR(50), @id_renovacion_asegurado INT', 
                           @num_asegurado, @id_renovacion_asegurado;
    END;

    INSERT INTO monitorizacion (tabori, operation_type, id_usr_trans, table_id, concepto, fecha) 
    SELECT 
        'asegurado',
        'update',
        i.id_usr_trans,
        i.id_asegurado,
        'Modificación asegurado',
        GETDATE()
    FROM inserted i
    INNER JOIN deleted d ON i.id_asegurado = d.id_asegurado;
END;
GO
ALTER TABLE [dbo].[asegurado] ENABLE TRIGGER [tg_asegurado_upd]
GO
/****** Object:  Trigger [dbo].[tg_asistencia_ins]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_asistencia_ins] on [dbo].[asistencia]
after insert as 
begin
	/*Monitorización de la actividad del usuario */
	INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
	SELECT 
		'asistencia'
		, 'insert'
		, id_usr_trans
		, id_asistencia
		, 'Registro asistencia'
		, GETDATE()
	FROM inserted;
end
GO
ALTER TABLE [dbo].[asistencia] ENABLE TRIGGER [tg_asistencia_ins]
GO
/****** Object:  Trigger [dbo].[tg_asistencia_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_asistencia_upd] on [dbo].[asistencia] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'asistencia'
	, 'update' 
	, id_usr_trans
	, id_asistencia
	, 'Modificación asistencia alumno'
	, GETDATE()
FROM inserted;

GO
ALTER TABLE [dbo].[asistencia] ENABLE TRIGGER [tg_asistencia_upd]
GO
/****** Object:  Trigger [dbo].[tgg_asistencia_actividad_user]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tgg_asistencia_actividad_user] on [dbo].[asistencia]
after insert as 
begin
	declare @id_usr as int
	declare @fecha as varchar(10);

	select @id_usr = id_usr from usr where in_transact = 1;
	select @fecha = CONVERT(VARCHAR(10),fecha,103) from inserted;

	/*insert into histo_actividad_user (id_usr,id_tipopersona,concepto,descripcion,fecha)
	values(@id_usr,1,'Registro asistencia','Registro asistencia del '+@fecha+'.',getdate());*/
end
GO
ALTER TABLE [dbo].[asistencia] ENABLE TRIGGER [tgg_asistencia_actividad_user]
GO
/****** Object:  Trigger [dbo].[tg_centro_ins]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_centro_ins] on [dbo].[centro] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'centro'
	, 'insert' 
	, id_usr_trans
	, id_centro
	, 'Alta datos centro'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[centro] ENABLE TRIGGER [tg_centro_ins]
GO
/****** Object:  Trigger [dbo].[tg_centro_upd]    Script Date: 24/04/2026 16:57:04 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_centro_upd] on [dbo].[centro] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'centro'
	, 'update' 
	, id_usr_trans
	, id_centro
	, 'Modificación datos centro'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[centro] ENABLE TRIGGER [tg_centro_upd]
GO
/****** Object:  Trigger [dbo].[tg_clase_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_clase_ins] on [dbo].[clase] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'clase'
	, 'insert' 
	, id_usr_trans
	, id_clase
	, 'Alta clase'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[clase] ENABLE TRIGGER [tg_clase_ins]
GO
/****** Object:  Trigger [dbo].[tg_clase_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_clase_upd] on [dbo].[clase] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'clase'
	, 'update' 
	, id_usr_trans
	, id_clase
	, 'Modificación clase'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[clase] ENABLE TRIGGER [tg_clase_upd]
GO
/****** Object:  Trigger [dbo].[tg_cuotas_personalizadas_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE   TRIGGER [dbo].[tg_cuotas_personalizadas_ins] ON [dbo].[cuotas_personalizadas]
AFTER INSERT AS

DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @id_curso_matricula INT 
DECLARE @anyo INT
DECLARE @id_usr_trans INT 

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'cuotas_personalizadas'
	, 'insert' 
	, id_usr_trans
	, id_cuota_personalizada
	, 'Alta cuota personalizada'
	, GETDATE()
FROM inserted;

SELECT 
	@id_persona = id_persona
	, @id_tipopersona = id_tipopersona 
	, @id_curso_matricula = id_curso_matricula
	, @anyo = anyo
	, @id_usr_trans = id_usr_trans
FROM inserted

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,@id_curso_matricula,0,NULL,'cuotas_personalizadas','insert', @id_usr_trans
GO
ALTER TABLE [dbo].[cuotas_personalizadas] ENABLE TRIGGER [tg_cuotas_personalizadas_ins]
GO
/****** Object:  Trigger [dbo].[tg_cuotas_personalizadas_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE   TRIGGER [dbo].[tg_cuotas_personalizadas_upd] ON [dbo].[cuotas_personalizadas]
AFTER UPDATE AS

DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @id_curso_matricula INT 
DECLARE @anyo INT
DECLARE @id_usr_trans INT

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'cuotas_personalizadas'
	, 'update' 
	, id_usr_trans
	, id_cuota_personalizada
	, 'Modificación cuota personalizada'
	, GETDATE()
FROM inserted;

SELECT 
	@id_persona = id_persona
	, @id_tipopersona = id_tipopersona 
	, @id_curso_matricula = id_curso_matricula
	, @anyo = anyo
	, @id_usr_trans = id_usr_trans
FROM inserted

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,@id_curso_matricula,0,NULL,'cuotas_personalizadas','update', @id_usr_trans
GO
ALTER TABLE [dbo].[cuotas_personalizadas] ENABLE TRIGGER [tg_cuotas_personalizadas_upd]
GO
/****** Object:  Trigger [dbo].[tg_curso_matricula_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_curso_matricula_ins] on [dbo].[curso_matricula] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'curso_matricula'
	, 'insert' 
	, id_usr_trans
	, id_curso_matricula
	, 'Alta curso'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[curso_matricula] ENABLE TRIGGER [tg_curso_matricula_ins]
GO
/****** Object:  Trigger [dbo].[tg_curso_matricula_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_curso_matricula_upd] on [dbo].[curso_matricula] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'curso_matricula'
	, 'update' 
	, id_usr_trans
	, id_curso_matricula
	, 'Modificación curso'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[curso_matricula] ENABLE TRIGGER [tg_curso_matricula_upd]
GO
/****** Object:  Trigger [dbo].[tg_evaluacion_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_evaluacion_ins] on [dbo].[evaluacion] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'evaluacion'
	, 'insert' 
	, id_usr_trans
	, id_evaluacion
	, 'Alta evaluación'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[evaluacion] ENABLE TRIGGER [tg_evaluacion_ins]
GO
/****** Object:  Trigger [dbo].[tg_evaluacion_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_evaluacion_upd] on [dbo].[evaluacion] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'evaluacion'
	, 'update' 
	, id_usr_trans
	, id_evaluacion
	, 'Modificación evaluación'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[evaluacion] ENABLE TRIGGER [tg_evaluacion_upd]
GO
/****** Object:  Trigger [dbo].[tg_franja_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_franja_ins] ON [dbo].[franja]  AFTER INSERT AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)          SELECT               'franja',              'insert',              i.id_usr_trans,              i.id_franja,              'ALTA_FRANJA',              GETDATE(),              CONCAT(i.desde, ' - ', i.hasta),              NULL          FROM inserted i;      END  END     

GO
ALTER TABLE [dbo].[franja] ENABLE TRIGGER [tg_franja_ins]
GO
/****** Object:  Trigger [dbo].[tg_franja_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_franja_upd] ON [dbo].[franja]  AFTER UPDATE AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      DECLARE @cambios_json NVARCHAR(MAX);        SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          SELECT @cambios_json = (              SELECT campo, anterior, nuevo              FROM (                  SELECT 'FRANJA_DESDE' AS campo, d.desde AS anterior, i.desde AS nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_franja = i.id_franja                  WHERE ISNULL(d.desde, '') != ISNULL(i.desde, '')                    UNION ALL                  SELECT 'FRANJA_HASTA', d.hasta, i.hasta                  FROM inserted i INNER JOIN deleted d ON d.id_franja = i.id_franja                  WHERE ISNULL(d.hasta, '') != ISNULL(i.hasta, '')                    UNION ALL                  SELECT 'ACTIVO',                          CASE WHEN d.activo = 1 THEN 'SI' ELSE 'NO' END,                          CASE WHEN i.activo = 1 THEN 'SI' ELSE 'NO' END                  FROM inserted i INNER JOIN deleted d ON d.id_franja = i.id_franja                  WHERE ISNULL(d.activo, 0) != ISNULL(i.activo, 0)              ) cambios              FOR JSON PATH          );            IF @cambios_json IS NOT NULL AND @cambios_json != '[]'          BEGIN              INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)              SELECT                   'franja',                  'update',                  i.id_usr_trans,                  i.id_franja,                  'MODIFICACION_FRANJA',                  GETDATE(),                  CONCAT(i.desde, ' - ', i.hasta),                  @cambios_json              FROM inserted i;          END      END  END      

GO
ALTER TABLE [dbo].[franja] ENABLE TRIGGER [tg_franja_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_histo_cuotas_ins] on [dbo].[histo_cuotas] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_cuota
	, 'Pago cuota'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas] ENABLE TRIGGER [tg_histo_cuotas_ins]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_histo_cuotas_upd] on [dbo].[histo_cuotas] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas'
	, 'update' 
	, id_usr_trans
	, id_histo_cuota
	, 'Modificación pago cuota'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas] ENABLE TRIGGER [tg_histo_cuotas_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_linea_alumno_ins]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_histo_cuotas_linea_alumno_ins] on [dbo].[histo_cuotas_linea_alumno] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas_linea_alumno'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_cuota_linea_alumno
	, 'Pago cuota alumno'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas_linea_alumno] ENABLE TRIGGER [tg_histo_cuotas_linea_alumno_ins]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_linea_alumno_upd]    Script Date: 24/04/2026 16:57:05 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_histo_cuotas_linea_alumno_upd] on [dbo].[histo_cuotas_linea_alumno] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas_linea_alumno'
	, 'update' 
	, id_usr_trans
	, id_histo_cuota_linea_alumno
	, 'Modificación pago cuota alumno'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas_linea_alumno] ENABLE TRIGGER [tg_histo_cuotas_linea_alumno_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_linea_asegurado_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_histo_cuotas_linea_asegurado_ins] on [dbo].[histo_cuotas_linea_asegurado] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas_linea_asegurado'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_cuota_linea_asegurado
	, 'Pago cuota asegurado'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas_linea_asegurado] ENABLE TRIGGER [tg_histo_cuotas_linea_asegurado_ins]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_linea_asegurado_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_histo_cuotas_linea_asegurado_upd] on [dbo].[histo_cuotas_linea_asegurado] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas_linea_asegurado'
	, 'update' 
	, id_usr_trans
	, id_histo_cuota_linea_asegurado
	, 'Modificación pago cuota asegurado'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas_linea_asegurado] ENABLE TRIGGER [tg_histo_cuotas_linea_asegurado_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_linea_socio_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_histo_cuotas_linea_socio_ins] on [dbo].[histo_cuotas_linea_socio] after insert as

SELECT 1
GO
ALTER TABLE [dbo].[histo_cuotas_linea_socio] ENABLE TRIGGER [tg_histo_cuotas_linea_socio_ins]
GO
/****** Object:  Trigger [dbo].[tg_histo_cuotas_linea_socio_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_histo_cuotas_linea_socio_upd] on [dbo].[histo_cuotas_linea_socio] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_cuotas_linea_socio'
	, 'update' 
	, id_usr_trans
	, id_histo_cuota_linea_socio
	, 'Modificación pago cuota socio'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_cuotas_linea_socio] ENABLE TRIGGER [tg_histo_cuotas_linea_socio_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_gasto_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_histo_gasto_ins] on [dbo].[histo_gasto] after insert as

/*Monitorización de la actividad del usuario */

declare @descripcion varchar(150)

SELECT @descripcion = CASE id_tipogasto WHEN 2 THEN 'Alta ingreso' WHEN 3 THEN 'Alta gasto' END FROM inserted

INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_gasto'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_gasto
	, @descripcion
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_gasto] ENABLE TRIGGER [tg_histo_gasto_ins]
GO
/****** Object:  Trigger [dbo].[tg_histo_gasto_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_histo_gasto_upd] on [dbo].[histo_gasto] after update as

/*Monitorización de la actividad del usuario */

declare @descripcion varchar(150)

SELECT @descripcion = CASE id_tipogasto WHEN 2 THEN 'Modificación ingreso' WHEN 3 THEN 'Modificación gasto' END FROM inserted

INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_gasto'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_gasto
	, @descripcion
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_gasto] ENABLE TRIGGER [tg_histo_gasto_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_notas_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_histo_notas_ins] on [dbo].[histo_notas] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_notas'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_notas
	, 'Alta calificación'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_notas] ENABLE TRIGGER [tg_histo_notas_ins]
GO
/****** Object:  Trigger [dbo].[tg_histo_notas_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_histo_notas_upd] on [dbo].[histo_notas] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'histo_notas'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_histo_notas
	, 'Modificación calificación'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[histo_notas] ENABLE TRIGGER [tg_histo_notas_upd]
GO
/****** Object:  Trigger [dbo].[tg_histo_prevision_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE TRIGGER [dbo].[tg_histo_prevision_upd] ON [dbo].[histo_prevision]  AFTER UPDATE AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      DECLARE @cambios_json NVARCHAR(MAX);        SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          SELECT @cambios_json = (              SELECT campo, anterior, nuevo              FROM (                  SELECT 'NOMBRE' AS campo,                          ISNULL(d.nombre, '-') AS anterior,                          ISNULL(i.nombre, '-') AS nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision                  WHERE ISNULL(d.nombre, '') != ISNULL(i.nombre, '')                    UNION ALL                  SELECT 'IMPORTE',                          CAST(d.qtt_pagar AS NVARCHAR(20)),                          CAST(i.qtt_pagar AS NVARCHAR(20))                  FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision                  WHERE d.qtt_pagar != i.qtt_pagar                    UNION ALL                  SELECT 'DESCRIPCION',                          ISNULL(d.descripcion, '-'),                          ISNULL(i.descripcion, '-')                  FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision                  WHERE ISNULL(d.descripcion, '') != ISNULL(i.descripcion, '')                    UNION ALL                  SELECT 'ANYO_FIN',                          ISNULL(CAST(d.anyo_fin AS NVARCHAR(10)), '-'),                          ISNULL(CAST(i.anyo_fin AS NVARCHAR(10)), '-')                  FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision                  WHERE ISNULL(d.anyo_fin, 0) != ISNULL(i.anyo_fin, 0)              ) cambios              FOR JSON PATH          );            IF @cambios_json IS NOT NULL AND @cambios_json != '[]'          BEGIN              INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)              SELECT                   'histo_prevision',                  'update',                  i.id_usr_trans,                  i.id_histo_prevision,                  'MODIFICACION_PREVISION',                  GETDATE(),                  CONCAT(ISNULL(i.nombre, ISNULL(p.nombre + ' ' + p.apellido1, '-')), ' - ', tcg.concepto, ' (', CAST(i.qtt_pagar AS NVARCHAR(20)), '€)'),                  @cambios_json              FROM inserted i              LEFT JOIN persona p ON p.id_persona = i.id_persona              LEFT JOIN tipo_concepto_gasto tcg ON tcg.id_tipo_concepto_gasto = i.id_tipo_concepto_gasto;          END      END  END   





GO
ALTER TABLE [dbo].[histo_prevision] ENABLE TRIGGER [tg_histo_prevision_upd]
GO
/****** Object:  Trigger [dbo].[tg_horario_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_horario_ins] on [dbo].[horario] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'horario'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_horario
	, 'Alta horario'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[horario] ENABLE TRIGGER [tg_horario_ins]
GO
/****** Object:  Trigger [dbo].[tg_horario_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_horario_upd] on [dbo].[horario] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'horario'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_horario
	, 'Modificación horario'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[horario] ENABLE TRIGGER [tg_horario_upd]
GO
/****** Object:  Trigger [dbo].[tg_horario_curso_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_horario_curso_ins] on [dbo].[horario_curso] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'horario_curso'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_horario_curso
	, 'Alta horario'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[horario_curso] ENABLE TRIGGER [tg_horario_curso_ins]
GO
/****** Object:  Trigger [dbo].[tg_horario_curso_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_horario_curso_upd] on [dbo].[horario_curso] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'horario_curso'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_horario_curso
	, 'Modificación horario'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[horario_curso] ENABLE TRIGGER [tg_horario_curso_upd]
GO
/****** Object:  Trigger [dbo].[tg_infraccion_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_infraccion_ins] on [dbo].[infraccion] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'infraccion'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_infraccion
	, 'Alta infraccion'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[infraccion] ENABLE TRIGGER [tg_infraccion_ins]
GO
/****** Object:  Trigger [dbo].[tg_infraccion_upd]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_infraccion_upd] on [dbo].[infraccion] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'infraccion'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_infraccion
	, 'Modificación infracción'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[infraccion] ENABLE TRIGGER [tg_infraccion_upd]
GO
/****** Object:  Trigger [dbo].[tg_materia_ins]    Script Date: 24/04/2026 16:57:06 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_materia_ins] on [dbo].[materia] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'materia'
	, 'insert' 
	, id_usr_trans
	, id_materia
	, 'Alta materia'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[materia] ENABLE TRIGGER [tg_materia_ins]
GO
/****** Object:  Trigger [dbo].[tg_materia_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_materia_upd] on [dbo].[materia] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'materia'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_materia
	, 'Modificación materia'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[materia] ENABLE TRIGGER [tg_materia_upd]
GO
/****** Object:  Trigger [dbo].[tg_nivel_ins]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE TRIGGER [dbo].[tg_nivel_ins] ON [dbo].[nivel]  AFTER INSERT AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)          SELECT               'nivel',              'insert',              i.id_usr_trans,              i.id_nivel,              'ALTA_NIVEL',              GETDATE(),              i.codigo,              NULL          FROM inserted i;      END  END   



GO
ALTER TABLE [dbo].[nivel] ENABLE TRIGGER [tg_nivel_ins]
GO
/****** Object:  Trigger [dbo].[tg_nivel_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE TRIGGER [dbo].[tg_nivel_upd] ON [dbo].[nivel]  AFTER UPDATE AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      DECLARE @cambios_json NVARCHAR(MAX);        SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          SELECT @cambios_json = (              SELECT campo, anterior, nuevo              FROM (        SELECT 'ORDEN' AS campo, ISNULL(CAST(d.orden AS VARCHAR), '-') AS anterior, ISNULL(CAST(i.orden AS VARCHAR), '-') AS nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_nivel = i.id_nivel                  WHERE ISNULL(d.orden, -1) != ISNULL(i.orden, -1)        UNION ALL                  SELECT 'CODIGO' AS campo, d.codigo AS anterior, i.codigo AS nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_nivel = i.id_nivel                  WHERE ISNULL(d.codigo, '') != ISNULL(i.codigo, '')                    UNION ALL                  SELECT 'ACTIVO',                          CASE WHEN d.activo = 1 THEN 'SI' ELSE 'NO' END,                          CASE WHEN i.activo = 1 THEN 'SI' ELSE 'NO' END                  FROM inserted i INNER JOIN deleted d ON d.id_nivel = i.id_nivel                  WHERE ISNULL(d.activo, 0) != ISNULL(i.activo, 0)              ) cambios              FOR JSON PATH           );            IF @cambios_json IS NOT NULL AND @cambios_json != '[]'          BEGIN              INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)              SELECT                   'nivel',                  'update',                  i.id_usr_trans,                  i.id_nivel,                  'MODIFICACION_NIVEL',                  GETDATE(),                  i.codigo,                  @cambios_json              FROM inserted i;          END      END  END   


GO
ALTER TABLE [dbo].[nivel] ENABLE TRIGGER [tg_nivel_upd]
GO
/****** Object:  Trigger [dbo].[tg_origen_seguro_ins]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_origen_seguro_ins] ON [dbo].[origen_seguro]  AFTER INSERT AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)          SELECT               'origen_seguro',              'insert',              i.id_usr_trans,              i.id_origen_seguro,              'ALTA_ORIGEN_SEGURO',              GETDATE(),              CONCAT(i.codigo, ' - ', i.descripcion),              NULL          FROM inserted i;      END  END  



GO
ALTER TABLE [dbo].[origen_seguro] ENABLE TRIGGER [tg_origen_seguro_ins]
GO
/****** Object:  Trigger [dbo].[tg_origen_seguro_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE TRIGGER [dbo].[tg_origen_seguro_upd] ON [dbo].[origen_seguro]  AFTER UPDATE AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      DECLARE @cambios_json NVARCHAR(MAX);        SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          SELECT @cambios_json = (              SELECT campo, anterior, nuevo              FROM (                  SELECT 'CODIGO' AS campo, ISNULL(d.codigo, '-') AS anterior, ISNULL(i.codigo, '-') AS nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_origen_seguro = i.id_origen_seguro                  WHERE ISNULL(d.codigo, '') != ISNULL(i.codigo, '')                    UNION ALL                  SELECT 'DESCRIPCION', ISNULL(d.descripcion, '-'), ISNULL(i.descripcion, '-')                  FROM inserted i INNER JOIN deleted d ON d.id_origen_seguro = i.id_origen_seguro                  WHERE ISNULL(d.descripcion, '') != ISNULL(i.descripcion, '')                    UNION ALL                  SELECT 'COMISION',                          CAST(d.comision AS NVARCHAR(20)),                          CAST(i.comision AS NVARCHAR(20))                  FROM inserted i INNER JOIN deleted d ON d.id_origen_seguro = i.id_origen_seguro                  WHERE d.comision != i.comision              ) cambios              FOR JSON PATH          );            IF @cambios_json IS NOT NULL AND @cambios_json != '[]'          BEGIN              INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)              SELECT                   'origen_seguro',                  'update',                  i.id_usr_trans,                  i.id_origen_seguro,                  'MODIFICACION_ORIGEN_SEGURO',                  GETDATE(),                  CONCAT(i.codigo, ' - ', i.descripcion),                  @cambios_json              FROM inserted i;          END      END  END  
GO
ALTER TABLE [dbo].[origen_seguro] ENABLE TRIGGER [tg_origen_seguro_upd]
GO
/****** Object:  Trigger [dbo].[tg_persona_ins]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   TRIGGER [dbo].[tg_persona_ins]
ON [dbo].[persona]
AFTER INSERT
AS
BEGIN
  SET NOCOUNT ON;

  UPDATE persona
  SET
    nombre    = dbo.f_firstCapitalLetter(i.nombre),
    apellido1 = dbo.f_firstCapitalLetter(i.apellido1),
    apellido2 = dbo.f_firstCapitalLetter(i.apellido2),
    tel = CASE
            WHEN i.tel IS NULL THEN NULL
            ELSE
              -- limpiar comunes
              CASE
                WHEN LEFT(c.clean,2) = '00' THEN SUBSTRING(c.clean,3,50) -- 0034... -> 34...
                ELSE c.clean
              END
          END
  FROM dbo.persona 
	JOIN inserted i ON persona.id_persona = i.id_persona
  CROSS APPLY (
      SELECT REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(i.tel)),
                 ' ',''),
                 '-',''),
                 '(' ,''),')',''),'+','') AS clean
  ) c;
END
GO
ALTER TABLE [dbo].[persona] ENABLE TRIGGER [tg_persona_ins]
GO
/****** Object:  Trigger [dbo].[tg_persona_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_persona_upd]
   ON  [dbo].[persona]
  AFTER UPDATE
AS 
BEGIN
	DECLARE @id_renovacion_asegurado INT = 0
	DECLARE @id_persona INT
	DECLARE @id_tipopersona INT
	DECLARE @anyo INT
	DECLARE @id_usr_trans INT
	DECLARE @prv_fecha_nacimiento DATETIME
	DECLARE @nxt_fecha_nacimiento DATETIME

	SELECT 
		@prv_fecha_nacimiento = fecha_nacimiento
	FROM deleted

	SELECT 
		@id_tipopersona = 5
		, @id_persona = id_persona
		, @anyo = (SELECT MAX(YEAR(fecha_renovacion)) FROM renovacion_asegurado WHERE GETDATE() BETWEEN fecha_exped AND fecha_expire)
		, @id_usr_trans = id_usr_trans
		, @nxt_fecha_nacimiento = fecha_nacimiento
	FROM inserted

	UPDATE persona
	  SET
		nombre    = dbo.f_firstCapitalLetter(i.nombre),
		apellido1 = dbo.f_firstCapitalLetter(i.apellido1),
		apellido2 = dbo.f_firstCapitalLetter(i.apellido2),
		tel = CASE
				WHEN i.tel IS NULL THEN NULL
				ELSE
				  -- limpiar comunes
				  CASE
					WHEN LEFT(c.clean,2) = '00' THEN SUBSTRING(c.clean,3,50) -- 0034... -> 34...
					ELSE c.clean
				  END
			  END
	  FROM dbo.persona 
		JOIN inserted i ON persona.id_persona = i.id_persona
	  CROSS APPLY (
		  SELECT REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(i.tel)),
					 ' ',''),
					 '-',''),
					 '(' ,''),')',''),'+','') AS clean
	  ) c;

	SELECT @id_renovacion_asegurado = MAX(id_renovacion_asegurado) FROM renovacion_asegurado WHERE id_asegurado = @id_persona
	
	IF @prv_fecha_nacimiento != @nxt_fecha_nacimiento AND ISNULL(@id_renovacion_asegurado,0) > 0
	BEGIN
		SELECT @anyo = YEAR(fecha_renovacion)
		FROM renovacion_asegurado 
		WHERE id_renovacion_asegurado = @id_renovacion_asegurado

		-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
		EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,@id_renovacion_asegurado,'renovacion_asegurado','update', @id_usr_trans
	END
END
GO
ALTER TABLE [dbo].[persona] ENABLE TRIGGER [tg_persona_upd]
GO
/****** Object:  Trigger [dbo].[tg_profesor_ins]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_profesor_ins] on [dbo].[profesor] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'profesor'
	, 'insert' 
	, id_usr_trans
	, id_profesor
	, 'Alta profesor'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[profesor] ENABLE TRIGGER [tg_profesor_ins]
GO
/****** Object:  Trigger [dbo].[tg_profesor_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_profesor_upd] on [dbo].[profesor] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'profesor'
	, 'update' 
	, id_usr_trans
	, id_profesor
	, 'Modificación profesor'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[profesor] ENABLE TRIGGER [tg_profesor_upd]
GO
/****** Object:  Trigger [dbo].[tg_renovacion_asegurado_ins]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   TRIGGER [dbo].[tg_renovacion_asegurado_ins] ON [dbo].[renovacion_asegurado]
AFTER INSERT AS

DECLARE @id_renovacion_asegurado INT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @anyo INT
DECLARE @id_usr_trans INT

SELECT 
	@id_renovacion_asegurado = id_renovacion_asegurado
	, @id_persona = id_asegurado
	, @id_tipopersona = 5
	, @anyo = YEAR(fecha_renovacion)
	, @id_usr_trans = id_usr_trans
FROM inserted

IF @id_persona is not null AND @id_tipopersona is not null AND @anyo is not null AND @id_renovacion_asegurado is not null
BEGIN
-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
	EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,@id_renovacion_asegurado,'renovacion_asegurado','insert', @id_usr_trans
END

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'renovacion_asegurado'
	, 'insert' 
	, id_usr_trans
	, id_renovacion_asegurado
	, 'Renovación asegurado'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[renovacion_asegurado] ENABLE TRIGGER [tg_renovacion_asegurado_ins]
GO
/****** Object:  Trigger [dbo].[tg_renovacion_asegurado_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_renovacion_asegurado_upd] ON [dbo].[renovacion_asegurado]
AFTER UPDATE
AS
BEGIN
    DECLARE @id_renovacion_asegurado INT	
    DECLARE @activo_old TINYINT
    DECLARE @activo_new TINYINT
    DECLARE @id_persona INT
    DECLARE @id_tipopersona INT
    DECLARE @anyo INT
    DECLARE @id_usr_trans INT
    DECLARE @fecha_exped DATETIME
    DECLARE @fecha_exped_prv DATETIME
    DECLARE @fecha_expire DATETIME
    DECLARE @fecha_expire_prv DATETIME
    DECLARE @id_erp_from_out INT
    DECLARE @id_entity NVARCHAR(50)

    SELECT 
        @activo_old = activo,
        @fecha_exped_prv = fecha_exped,
        @fecha_expire_prv = fecha_expire,
		@id_erp_from_out = id_erp_from_out
    FROM deleted

    SELECT 
        @id_renovacion_asegurado = id_renovacion_asegurado,
        @id_persona = id_asegurado,
        @id_tipopersona = 5,
        @activo_new = activo,
        @anyo = YEAR(fecha_renovacion),
        @id_usr_trans = id_usr_trans,
        @fecha_exped = fecha_exped,
        @fecha_expire = fecha_expire
    FROM inserted

	print cast(@id_erp_from_out as varchar(25))
	print cast(@fecha_exped as varchar(25))
	print cast(@fecha_exped_prv as varchar(25))
	print cast(@fecha_expire as varchar(25))
	print cast(@fecha_expire_prv as varchar(25))

    IF ISNULL(@id_erp_from_out, 0) > 0 AND ((@fecha_exped IS NOT NULL AND @fecha_exped_prv IS NULL) OR (@fecha_expire IS NOT NULL AND @fecha_expire_prv IS NULL) OR @fecha_exped != @fecha_exped_prv OR @fecha_expire != @fecha_expire_prv)
    BEGIN
        SELECT 
            @id_entity = id_entity,
            @id_renovacion_asegurado = id_renovacion_asegurado
        FROM erp_from_out
        WHERE id_erp_from_out = @id_erp_from_out;

        DECLARE @sql NVARCHAR(MAX);
        SET @sql = 'INSERT INTO ' + QUOTENAME(@id_entity) + '.dbo.erp_from_in (fecha_exped, fecha_expire, id_renovacion_asegurado, action) VALUES (@fecha_exped, @fecha_expire, @id_renovacion_asegurado, 1)';

        -- Ejecutar la consulta dinámica con parámetros
        EXEC sp_executesql @sql, 
                           N'@fecha_exped DATETIME, @fecha_expire DATETIME, @id_renovacion_asegurado INT', 
                           @fecha_exped, @fecha_expire, @id_renovacion_asegurado;

    END;

	
	IF @id_persona IS NOT NULL AND @id_tipopersona IS NOT NULL AND @anyo IS NOT NULL AND @id_renovacion_asegurado IS NOT NULL
    BEGIN
        -- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
        EXEC sp_actualizar_tarifas @id_persona, @id_tipopersona, @anyo, NULL, 0, @id_renovacion_asegurado, 'renovacion_asegurado', 'update', @id_usr_trans
    END
	

    /* Monitorización de la actividad del usuario */
    INSERT INTO monitorizacion (tabori, operation_type, id_usr_trans, table_id, concepto, fecha) 
    SELECT 
        'renovacion_asegurado',
        'update',
        i.id_usr_trans,
        i.id_renovacion_asegurado,
        'Modificación renovación asegurado',
        GETDATE()
    FROM inserted i
    INNER JOIN deleted d ON i.id_renovacion_asegurado = d.id_renovacion_asegurado;
END;
GO
ALTER TABLE [dbo].[renovacion_asegurado] ENABLE TRIGGER [tg_renovacion_asegurado_upd]
GO
/****** Object:  Trigger [dbo].[tg_renovacion_asegurado_familiar_del]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_renovacion_asegurado_familiar_del] ON [dbo].[renovacion_asegurado_familiar]
AFTER DELETE AS

DECLARE @id_renovacion_asegurado INT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @anyo INT
DECLARE @id_usr_trans INT

SELECT 
	@id_renovacion_asegurado = id_renovacion_asegurado
	, @id_tipopersona = 5
	, @id_usr_trans = ISNULL(id_usr_trans,-1)
FROM deleted

SELECT @id_persona = id_asegurado 
	, @anyo = YEAR(fecha_renovacion)
FROM renovacion_asegurado 
WHERE id_renovacion_asegurado = @id_renovacion_asegurado

IF @id_persona is not null AND @id_tipopersona is not null AND @anyo is not null AND @id_renovacion_asegurado is not null
BEGIN
	-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
	EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,@id_renovacion_asegurado,'renovacion_asegurado','delete', @id_usr_trans
END
GO
ALTER TABLE [dbo].[renovacion_asegurado_familiar] ENABLE TRIGGER [tg_renovacion_asegurado_familiar_del]
GO
/****** Object:  Trigger [dbo].[tg_renovacion_asegurado_familiar_ins]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_renovacion_asegurado_familiar_ins] ON [dbo].[renovacion_asegurado_familiar]
AFTER INSERT AS

DECLARE @id_renovacion_asegurado_familiar INT
DECLARE @id_renovacion_asegurado INT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @anyo INT
DECLARE @id_usr_trans INT

SELECT
	@id_renovacion_asegurado_familiar = id_renovacion_asegurado_familiar
	, @id_renovacion_asegurado = id_renovacion_asegurado
	, @id_tipopersona = 5
	, @id_usr_trans = id_usr_trans
FROM inserted

UPDATE renovacion_asegurado_familiar 
SET nombre = dbo.f_firstCapitalLetter(nombre), apellidos = dbo.f_firstCapitalLetter(apellidos) 
WHERE id_renovacion_asegurado_familiar = @id_renovacion_asegurado_familiar

SELECT @id_persona = id_asegurado 
	, @anyo = YEAR(fecha_renovacion)
FROM renovacion_asegurado 
WHERE id_renovacion_asegurado = @id_renovacion_asegurado

IF @id_persona is not null AND @id_tipopersona is not null AND @anyo is not null AND @id_renovacion_asegurado is not null
BEGIN
	-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
	EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,@id_renovacion_asegurado,'renovacion_asegurado','insert', @id_usr_trans
END

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'renovacion_asegurado_familiar'
	, 'update' 
	, id_usr_trans
	, id_renovacion_asegurado_familiar
	, 'Modificación asegurado familiar'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[renovacion_asegurado_familiar] ENABLE TRIGGER [tg_renovacion_asegurado_familiar_ins]
GO
/****** Object:  Trigger [dbo].[tg_renovacion_asegurado_familiar_upd]    Script Date: 24/04/2026 16:57:07 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_renovacion_asegurado_familiar_upd] ON [dbo].[renovacion_asegurado_familiar]
AFTER UPDATE AS

DECLARE @id_renovacion_asegurado INT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @anyo INT
DECLARE @id_usr_trans INT 

SELECT 
	@id_renovacion_asegurado = id_renovacion_asegurado
	, @id_tipopersona = 5
	, @id_usr_trans = id_usr_trans
FROM inserted

SELECT @id_persona = id_asegurado 
	, @anyo = YEAR(fecha_renovacion)
FROM renovacion_asegurado 
WHERE id_renovacion_asegurado = @id_renovacion_asegurado

IF @id_persona is not null AND @id_tipopersona is not null AND @anyo is not null AND @id_renovacion_asegurado is not null
BEGIN
	-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
	EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,@id_renovacion_asegurado,'renovacion_asegurado','update', @id_usr_trans
END

/* Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'renovacion_asegurado_familiar'
	, 'update' 
	, id_usr_trans
	, id_renovacion_asegurado_familiar
	, 'Modificación asegurado familiar'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[renovacion_asegurado_familiar] ENABLE TRIGGER [tg_renovacion_asegurado_familiar_upd]
GO
/****** Object:  Trigger [dbo].[tg_sala_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_sala_ins] on [dbo].[sala] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'sala'
	, 'insert' 
	, id_usr_trans
	, id_sala
	, 'Alta sala'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[sala] ENABLE TRIGGER [tg_sala_ins]
GO
/****** Object:  Trigger [dbo].[tg_sala_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_sala_upd] on [dbo].[sala] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'sala'
	, 'update' 
	, id_usr_trans
	, id_sala
	, 'Modificación sala'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[sala] ENABLE TRIGGER [tg_sala_upd]
GO
/****** Object:  Trigger [dbo].[tg_socio_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   TRIGGER [dbo].[tg_socio_ins] ON [dbo].[socio]
AFTER INSERT AS

DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @anyo INT
DECLARE @id_usr_trans INT

SELECT 
	@id_persona = id_socio
	, @id_tipopersona = 4
	, @anyo = YEAR(GETDATE())
	, @id_usr_trans = id_usr_trans
FROM inserted

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,NULL,'socio','insert', @id_usr_trans

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'socio'
	, 'insert' 
	, id_usr_trans
	, id_socio
	, 'Alta socio'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[socio] ENABLE TRIGGER [tg_socio_ins]
GO
/****** Object:  Trigger [dbo].[tg_socio_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_socio_upd] ON [dbo].[socio]
AFTER UPDATE AS

DECLARE @activo_old TINYINT
DECLARE @activo_new TINYINT
DECLARE @id_persona INT
DECLARE @id_tipopersona INT
DECLARE @id_usr_trans INT
DECLARE @anyo INT

SELECT 
	@activo_old = activo
FROM deleted

SELECT 
	@id_persona = id_socio
	, @id_tipopersona = 4
	, @activo_new = activo
	, @anyo = YEAR(GETDATE())
	, @id_usr_trans = id_usr_trans
FROM inserted

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
IF @activo_old <> @activo_new
	BEGIN
		EXEC sp_actualizar_tarifas @id_persona,@id_tipopersona,@anyo,NULL,0,NULL,'socio','update',@id_usr_trans
	END

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'socio'
	, 'update' 
	, id_usr_trans
	, id_socio
	, 'Modificación socio'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[socio] ENABLE TRIGGER [tg_socio_upd]
GO
/****** Object:  Trigger [dbo].[TGG_INSERT_NEW_PARTNER_IN_HISTO_CUOTAS]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[TGG_INSERT_NEW_PARTNER_IN_HISTO_CUOTAS]  
ON [dbo].[socio] 
AFTER INSERT
AS  

select 1
/*
-- Variables 
DECLARE @MES INT = 1
DECLARE @MENSUALIDAD NVARCHAR(50)
DECLARE @ID_PERSONA INT 
DECLARE @CUOTA_A_PAGAR_PREV DECIMAL(18,2)
DECLARE @CUOTA_A_PAGAR_POST DECIMAL(18,2)
	
SELECT @ID_PERSONA = id_socio FROM INSERTED

SELECT @CUOTA_A_PAGAR_PREV = ISNULL(qtt_tarifa,0)/12 FROM tarifa WHERE id_tipopersona =  4 AND anyo = YEAR(GETDATE())+1
SELECT @CUOTA_A_PAGAR_POST = ISNULL(qtt_tarifa,0)/12 FROM tarifa WHERE id_tipopersona =  4 AND anyo = YEAR(GETDATE())

WHILE @MES <= 12
	BEGIN
			-- Obtenemos el mes en texto.
		IF @mes=1
		BEGIN
			SET @MENSUALIDAD = 'Enero'
		END
		ELSE
		IF @mes=2
		BEGIN
			SET @MENSUALIDAD = 'Febrero'
		END
		ELSE
		IF @mes=3
		BEGIN
			SET @MENSUALIDAD = 'Marzo'
		END
		ELSE
		IF @mes=4
		BEGIN
			SET @MENSUALIDAD = 'Abril'
		END
		ELSE
		IF @mes=5
		BEGIN
			SET @MENSUALIDAD = 'Mayo'
		END
		ELSE
		IF @mes=6
		BEGIN
			SET @MENSUALIDAD = 'Junio'
		END
		ELSE
		IF @mes=7
		BEGIN
			SET @MENSUALIDAD = 'Julio'
		END
		ELSE
		IF @mes=8
		BEGIN
			SET @MENSUALIDAD = 'Agosto'
		END
		ELSE
		IF @mes=9
		BEGIN
			SET @MENSUALIDAD = 'Septiembre'
		END
		ELSE
		IF @mes=10
		BEGIN
			SET @MENSUALIDAD = 'Octubre'
		END
		ELSE
		IF @mes=11
		BEGIN
			SET @MENSUALIDAD = 'Noviembre'
		END
		ELSE
		IF @mes=12
		BEGIN
			SET @MENSUALIDAD = 'Diciembre'
		END 

		-- AÑO QUE VIENE
		INSERT INTO Histo_cuotas(id_persona, fecha, mensualidad, id_tipopersona, cuota_a_pagar)
		SELECT @ID_PERSONA, ''+CAST(DATEPART(YEAR,GETDATE())+1 AS VARCHAR(4)) +'-01-'+''+CAST(@mes AS VARCHAR(2)), @MENSUALIDAD, 4, @CUOTA_A_PAGAR_POST

		-- AÑO ACTUAL
		INSERT INTO Histo_cuotas(id_persona, fecha, mensualidad, id_tipopersona, cuota_a_pagar)
		SELECT @ID_PERSONA, ''+CAST(DATEPART(YEAR,GETDATE()) AS VARCHAR(4)) +'-01-'+''+CAST(@mes AS VARCHAR(2)), @MENSUALIDAD, 4, @CUOTA_A_PAGAR_PREV

		SET @MES = @MES + 1
	END*/
GO
ALTER TABLE [dbo].[socio] ENABLE TRIGGER [TGG_INSERT_NEW_PARTNER_IN_HISTO_CUOTAS]
GO
/****** Object:  Trigger [dbo].[tg_tarifa_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   TRIGGER [dbo].[tg_tarifa_ins] ON [dbo].[tarifa]
AFTER INSERT AS

DECLARE @id_tipopersona INT
DECLARE @id_curso_matricula INT 
DECLARE @anyo INT
DECLARE @num_hijos INT
DECLARE @id_usr_trans INT 

/*Monitorización de la actividad del usuario */
/*
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'tarifa'
	, 'insert' 
	, ISNULL(id_usr_trans,-1)
	, id_tarifa
	, 'Alta tarifa'
	, GETDATE()
FROM inserted;
*/
SELECT 
	@id_tipopersona = id_tipopersona 
	, @id_curso_matricula = id_curso_matricula
	, @anyo = anyo
	, @num_hijos = num_hijos
	, @id_usr_trans = id_usr_trans
FROM inserted

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
EXEC sp_actualizar_tarifas 0,@id_tipopersona,@anyo,@id_curso_matricula,@num_hijos,NULL,'tarifa','insert', @id_usr_trans
GO
ALTER TABLE [dbo].[tarifa] ENABLE TRIGGER [tg_tarifa_ins]
GO
/****** Object:  Trigger [dbo].[tg_tarifa_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_tarifa_upd] ON [dbo].[tarifa]
AFTER UPDATE AS

DECLARE @id_tipopersona INT
DECLARE @anyo INT
DECLARE @id_curso_matricula INT
DECLARE @num_hijos INT
DECLARE @id_usr_trans INT 

/*Monitorización de la actividad del usuario */
/*
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'tarifa'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_tarifa
	, 'Modificación tarifa'
	, GETDATE()
FROM inserted;
*/
SELECT 
	@id_tipopersona = id_tipopersona
	, @anyo = anyo
	, @id_curso_matricula = id_curso_matricula
	, @num_hijos = num_hijos
	, @id_usr_trans = id_usr_trans
FROM inserted

-- Procedure params (id_persona, id_tipopersona, anyo, id_curso_matricula, num_hijos, id_renovacion_asegurado, tabori, operation)
EXEC sp_actualizar_tarifas 0,@id_tipopersona,@anyo,@id_curso_matricula,@num_hijos,NULL,'tarifa','update', @id_usr_trans
GO
ALTER TABLE [dbo].[tarifa] ENABLE TRIGGER [tg_tarifa_upd]
GO
/****** Object:  Trigger [dbo].[tg_tema_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_tema_ins] ON [dbo].[tema]  AFTER INSERT AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)          SELECT               'tema',              'insert',              i.id_usr_trans,              i.id_tema,              'ALTA_TEMA',              GETDATE(),              CONCAT(cm.codigo, ' - ', e.codigo, ' - ', cl.codigo, ' - ', m.codigo, ' - ', i.codigo),              NULL          FROM inserted i              JOIN curso_matricula cm ON cm.id_curso_matricula = i.id_curso_matricula              JOIN evaluacion e ON e.id_evaluacion = i.id_evaluacion              JOIN clase cl ON cl.id_clase = i.id_clase              JOIN materia m ON m.id_materia = i.id_materia;      END  END   
GO
ALTER TABLE [dbo].[tema] ENABLE TRIGGER [tg_tema_ins]
GO
/****** Object:  Trigger [dbo].[tg_tema_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_tema_upd] ON [dbo].[tema]  AFTER UPDATE AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      DECLARE @cambios_json NVARCHAR(MAX);        SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          SELECT @cambios_json = (              SELECT campo, anterior, nuevo              FROM (                  SELECT 'CURSO' AS campo,                          cmo.codigo AS anterior,                          cmn.codigo AS nuevo                  FROM inserted i                       JOIN deleted d ON d.id_tema = i.id_tema                      JOIN curso_matricula cmo ON cmo.id_curso_matricula = d.id_curso_matricula                      JOIN curso_matricula cmn ON cmn.id_curso_matricula = i.id_curso_matricula                  WHERE ISNULL(d.id_curso_matricula, 0) != ISNULL(i.id_curso_matricula, 0)                    UNION ALL                  SELECT 'EVALUACION',                          eo.codigo,                          en.codigo                  FROM inserted i                       JOIN deleted d ON d.id_tema = i.id_tema                      JOIN evaluacion eo ON eo.id_evaluacion = d.id_evaluacion                      JOIN evaluacion en ON en.id_evaluacion = i.id_evaluacion                  WHERE ISNULL(d.id_evaluacion, 0) != ISNULL(i.id_evaluacion, 0)                    UNION ALL                  SELECT 'CLASE',                          co.codigo,                          cn.codigo                  FROM inserted i                       JOIN deleted d ON d.id_tema = i.id_tema                      JOIN clase co ON co.id_clase = d.id_clase                      JOIN clase cn ON cn.id_clase = i.id_clase                  WHERE ISNULL(d.id_clase, 0) != ISNULL(i.id_clase, 0)                    UNION ALL                  SELECT 'MATERIA',                          mo.codigo,                          mn.codigo                  FROM inserted i                       JOIN deleted d ON d.id_tema = i.id_tema                      JOIN materia mo ON mo.id_materia = d.id_materia                      JOIN materia mn ON mn.id_materia = i.id_materia                  WHERE ISNULL(d.id_materia, 0) != ISNULL(i.id_materia, 0)                    UNION ALL                  SELECT 'CODIGO', ISNULL(d.codigo, '-'), ISNULL(i.codigo, '-')                  FROM inserted i INNER JOIN deleted d ON d.id_tema = i.id_tema                  WHERE ISNULL(d.codigo, '') != ISNULL(i.codigo, '')                    UNION ALL                  SELECT 'PESO',                          CAST(ISNULL(d.peso, 0) AS NVARCHAR(10)),                          CAST(ISNULL(i.peso, 0) AS NVARCHAR(10))                  FROM inserted i INNER JOIN deleted d ON d.id_tema = i.id_tema                  WHERE ISNULL(d.peso, 0) != ISNULL(i.peso, 0)                    UNION ALL                  SELECT 'CONVERSION',                          CAST(ISNULL(d.conversion, 0) AS NVARCHAR(10)),                          CAST(ISNULL(i.conversion, 0) AS NVARCHAR(10))                  FROM inserted i INNER JOIN deleted d ON d.id_tema = i.id_tema                  WHERE ISNULL(d.conversion, 0) != ISNULL(i.conversion, 0)                    UNION ALL                  SELECT 'ACTIVO',                          CASE WHEN d.activo = 1 THEN 'SI' ELSE 'NO' END,                          CASE WHEN i.activo = 1 THEN 'SI' ELSE 'NO' END                  FROM inserted i INNER JOIN deleted d ON d.id_tema = i.id_tema                  WHERE ISNULL(d.activo, 0) != ISNULL(i.activo, 0)              ) cambios              FOR JSON PATH          );            IF @cambios_json IS NOT NULL AND @cambios_json != '[]'          BEGIN              INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)              SELECT                   'tema',                  'update',                  i.id_usr_trans,                  i.id_tema,                  'MODIFICACION_TEMA',                  GETDATE(),                  CONCAT(cm.codigo, ' - ', e.codigo, ' - ', cl.codigo, ' - ', m.codigo, ' - ', i.codigo),                  @cambios_json              FROM inserted i                  JOIN curso_matricula cm ON cm.id_curso_matricula = i.id_curso_matricula                  JOIN evaluacion e ON e.id_evaluacion = i.id_evaluacion                  JOIN clase cl ON cl.id_clase = i.id_clase                  JOIN materia m ON m.id_materia = i.id_materia;          END      END  END   

GO
ALTER TABLE [dbo].[tema] ENABLE TRIGGER [tg_tema_upd]
GO
/****** Object:  Trigger [dbo].[tg_tipo_concepto_gasto_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_tipo_concepto_gasto_ins] on [dbo].[tipo_concepto_gasto] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'tipo_concepto_gasto'
	, 'insert' 
	, id_usr_trans
	, id_tipo_concepto_gasto
	, 'Alta concepto gasto'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[tipo_concepto_gasto] ENABLE TRIGGER [tg_tipo_concepto_gasto_ins]
GO
/****** Object:  Trigger [dbo].[tg_tipo_concepto_gasto_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_tipo_concepto_gasto_upd] on [dbo].[tipo_concepto_gasto] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'tipo_concepto_gasto'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_tipo_concepto_gasto
	, 'Modificación concepto gasto'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[tipo_concepto_gasto] ENABLE TRIGGER [tg_tipo_concepto_gasto_upd]
GO
/****** Object:  Trigger [dbo].[tg_tutor_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_tutor_ins] on [dbo].[tutor] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'tutor'
	, 'insert' 
	, id_usr_trans
	, id_tutor
	, 'Alta tutor'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[tutor] ENABLE TRIGGER [tg_tutor_ins]
GO
/****** Object:  Trigger [dbo].[tg_tutor_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE trigger [dbo].[tg_tutor_upd] on [dbo].[tutor] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'tutor'
	, 'update' 
	, ISNULL(id_usr_trans,-1)
	, id_tutor
	, 'Modificación tutor'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[tutor] ENABLE TRIGGER [tg_tutor_upd]
GO
/****** Object:  Trigger [dbo].[tg_usr_ins]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_usr_ins] on [dbo].[usr] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'usr'
	, 'insert' 
	, id_usr_trans
	, id_usr
	, 'Alta usuario'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[usr] ENABLE TRIGGER [tg_usr_ins]
GO
/****** Object:  Trigger [dbo].[tg_usr_upd]    Script Date: 24/04/2026 16:57:08 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_usr_upd] on [dbo].[usr] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'usr'
	, 'update' 
	, id_usr_trans
	, id_usr
	, 'Modificación usuario'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[usr] ENABLE TRIGGER [tg_usr_upd]
GO
/****** Object:  Trigger [dbo].[tg_valoracion_eval_ins]    Script Date: 24/04/2026 16:57:09 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_valoracion_eval_ins] ON [dbo].[valoracion_eval]  AFTER INSERT AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)          SELECT               'valoracion_eval',              'insert',              i.id_usr_trans,              i.id_valoracion_eval,              'ALTA_VALORACION_EVAL',              GETDATE(),              CONCAT(e.codigo, ' - ', m.codigo, ' - ', p.nombre, ' ', p.apellido1),              NULL          FROM inserted i              JOIN evaluacion e ON e.id_evaluacion = i.id_evaluacion              JOIN materia m ON m.id_materia = i.id_materia              JOIN alumno a ON a.id_alumno = i.id_alumno              JOIN persona p ON p.id_persona = a.id_alumno;      END  END   

GO
ALTER TABLE [dbo].[valoracion_eval] ENABLE TRIGGER [tg_valoracion_eval_ins]
GO
/****** Object:  Trigger [dbo].[tg_valoracion_eval_upd]    Script Date: 24/04/2026 16:57:09 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[tg_valoracion_eval_upd] ON [dbo].[valoracion_eval]  AFTER UPDATE AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      DECLARE @cambios_json NVARCHAR(MAX);        SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          SELECT @cambios_json = (              SELECT campo, anterior, nuevo              FROM (                  SELECT 'NOTA' AS campo,                          CAST(ISNULL(d.actitud, 0) AS NVARCHAR(10)) AS anterior,                          CAST(ISNULL(i.actitud, 0) AS NVARCHAR(10)) AS nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_valoracion_eval = i.id_valoracion_eval                  WHERE ISNULL(d.actitud, 0) != ISNULL(i.actitud, 0)                    UNION ALL                  SELECT 'OBSERVACIONES',                          d.observaciones anterior,                         i.observaciones nuevo                  FROM inserted i INNER JOIN deleted d ON d.id_valoracion_eval = i.id_valoracion_eval                  WHERE ISNULL(d.observaciones, 0) != ISNULL(i.observaciones, 0)              ) cambios              FOR JSON PATH          );            IF @cambios_json IS NOT NULL AND @cambios_json != '[]'          BEGIN              INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)              SELECT                   'valoracion_eval',                  'update',                  i.id_usr_trans,                  i.id_valoracion_eval,                  'MODIFICACION_VALORACION_EVAL',                  GETDATE(),                  CONCAT(e.codigo, ' - ', m.codigo, ' - ', p.nombre, ' ', p.apellido1),                  @cambios_json              FROM inserted i                  JOIN evaluacion e ON e.id_evaluacion = i.id_evaluacion                  JOIN materia m ON m.id_materia = i.id_materia                  JOIN alumno a ON a.id_alumno = i.id_alumno                  JOIN persona p ON p.id_persona = a.id_alumno;          END      END  END   

GO
ALTER TABLE [dbo].[valoracion_eval] ENABLE TRIGGER [tg_valoracion_eval_upd]
GO
/****** Object:  Trigger [dbo].[tg_vencimiento_ins]    Script Date: 24/04/2026 16:57:09 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_vencimiento_ins] on [dbo].[vencimientos] after insert as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'vencimientos'
	, 'insert' 
	, id_usr_trans
	, id_vencimiento
	, 'Alta vencimientos'
	, GETDATE()
FROM inserted;
GO
ALTER TABLE [dbo].[vencimientos] ENABLE TRIGGER [tg_vencimiento_ins]
GO
/****** Object:  Trigger [dbo].[tg_vencimientos_ins]    Script Date: 24/04/2026 16:57:09 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE TRIGGER [dbo].[tg_vencimientos_ins] ON [dbo].[vencimientos]  AFTER INSERT AS  BEGIN      SET NOCOUNT ON;        DECLARE @id_usr_trans INT;      SELECT @id_usr_trans = id_usr_trans FROM inserted;        IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1      BEGIN          INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)          SELECT               'vencimientos',              'insert',              i.id_usr_trans,              i.id_vencimiento,              'ALTA_VENCIMIENTO',              GETDATE(),              CONCAT(tp.codigo, ' - ', CONVERT(VARCHAR(10), i.fecha_fin, 103), ' (', CAST(i.qtt_vencimiento AS NVARCHAR(20)), '€)'),              NULL          FROM inserted i          LEFT JOIN tipo_persona tp ON tp.id_tipopersona = i.id_tipopersona;      END  END   

GO
ALTER TABLE [dbo].[vencimientos] ENABLE TRIGGER [tg_vencimientos_ins]
GO
/****** Object:  Trigger [dbo].[tg_vencimientos_upd]    Script Date: 24/04/2026 16:57:09 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE trigger [dbo].[tg_vencimientos_upd] on [dbo].[vencimientos] after update as

/*Monitorización de la actividad del usuario */
INSERT INTO monitorizacion(tabori,operation_type,id_usr_trans,table_id,concepto,fecha) 
SELECT 
	'vencimientos'
	, 'update' 
	, id_usr_trans
	, id_vencimiento
	, 'Modificación vencimientos'
	, GETDATE()
FROM inserted;


GO
ALTER TABLE [dbo].[vencimientos] ENABLE TRIGGER [tg_vencimientos_upd]
GO
USE [master]
GO
ALTER DATABASE [devvex] SET  READ_WRITE 
GO