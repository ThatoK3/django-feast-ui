@ECHO OFF

pushd %~dp0

REM Command file for Sphinx documentation

if "%SPHINXBUILD%" == "" (
	set SPHINXBUILD=sphinx-build
)
set SOURCEDIR=.
set BUILDDIR=_build


if "%1" == "" goto help

"C:\Users\F ANAME\Downloads\portable-python-64\version3.12.2\agent-stats-django\Scripts\sphinx-build" -M %1 "C:\Users\F ANAME\Downloads\portable-python-64\version3.12.2\agent-stats-django\Scripts\DataSenseHub\Documentation" "C:\Users\F ANAME\Downloads\portable-python-64\version3.12.2\agent-stats-django\Scripts\DataSenseHub\Documentation\_build" %SPHINXOPTS% %O%
goto end

:help
%SPHINXBUILD% -M help %SOURCEDIR% %BUILDDIR% %SPHINXOPTS% %O%

:end
popd
